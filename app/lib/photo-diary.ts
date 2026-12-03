export type PhotoMetadata = {
  id: string;
  title: string;
  pet_name: string;
  note: string | null;
  uploaded_at: string;
  uploaded_on: string;
};

export type LocalPhotoRecord = PhotoMetadata & { image: Blob };
export type DiaryPhoto = PhotoMetadata & { image_url: string };
export type PhotoUpdates = Pick<PhotoMetadata, "title" | "note">;
export type PhotoActionState = { status: "idle" | "success" | "error"; message: string };

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
export const MAX_BACKUP_SIZE = 150 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function getShanghaiDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(date);
}

export function formatDateLabel(date: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai", month: "long", day: "numeric", weekday: "long",
  }).format(new Date(`${date}T00:00:00+08:00`));
}

export function formatDateTimeLabel(date: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "long", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(new Date(date));
}

export function groupPhotosByUploadDay<T extends PhotoMetadata>(photos: T[]) {
  const groups = new Map<string, { date: string; photos: T[] }>();
  for (const photo of [...photos].sort((a, b) => Date.parse(b.uploaded_at) - Date.parse(a.uploaded_at) || a.id.localeCompare(b.id))) {
    const group = groups.get(photo.uploaded_on) ?? { date: photo.uploaded_on, photos: [] };
    group.photos.push(photo);
    groups.set(photo.uploaded_on, group);
  }
  return [...groups.values()];
}

export function photoHref(id: string) {
  return `/photos/view/?id=${encodeURIComponent(id)}`;
}

export function readPhotoText(formData: FormData) {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const title = text("title");
  const pet_name = text("petName") || "猫咪";
  const note = text("note") || null;
  if (!title || title.length > 120) throw new Error("照片标题不能为空，且不能超过 120 个字。");
  if (pet_name.length > 40) throw new Error("猫咪名字不能超过 40 个字。");
  if (note && note.length > 5000) throw new Error("日记内容不能超过 5000 个字。");
  return { title, pet_name, note };
}

export function validatePhotoMetadata(value: unknown): PhotoMetadata {
  if (!value || typeof value !== "object") throw new Error("备份中存在无效的照片记录。");
  const row = value as Record<string, unknown>;
  if (typeof row.id !== "string" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(row.id)) {
    throw new Error("备份中的记录编号无效。");
  }
  if (typeof row.title !== "string" || !row.title.trim() || row.title.length > 120 ||
      typeof row.pet_name !== "string" || !row.pet_name.trim() || row.pet_name.length > 40 ||
      !(row.note === null || (typeof row.note === "string" && row.note.length <= 5000))) {
    throw new Error("备份中的标题、猫咪名字或日记内容无效。");
  }
  if (typeof row.uploaded_at !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(row.uploaded_at) ||
      !Number.isFinite(Date.parse(row.uploaded_at))) throw new Error("备份中的记录时间无效。");
  const date = new Date(row.uploaded_at);
  if (date.toISOString() !== row.uploaded_at) throw new Error("备份中的记录时间不是有效的标准时间。");
  if (row.uploaded_on !== getShanghaiDateKey(date)) throw new Error("备份中的日期与记录时间不一致。");
  return {
    id: row.id.toLowerCase(), title: row.title.trim(), pet_name: row.pet_name.trim(),
    note: typeof row.note === "string" ? row.note.trim() || null : null,
    uploaded_at: date.toISOString(), uploaded_on: row.uploaded_on as string,
  };
}

export function diaryErrorMessage(error: unknown) {
  const name = error && typeof error === "object" && "name" in error ? error.name : "";
  if (name === "QuotaExceededError") return "浏览器存储空间不足。请先导出备份，再清理不需要的记录。";
  if (name === "SecurityError" || name === "InvalidStateError") return "当前浏览器不允许本地存储，请退出无痕模式或检查网站存储权限。";
  return error instanceof Error ? error.message : "本地存储操作失败，请重试并检查浏览器设置。";
}
