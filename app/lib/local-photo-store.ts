import {
  IMAGE_TYPES, MAX_IMAGE_SIZE, MAX_BACKUP_SIZE, getShanghaiDateKey, readPhotoText, validatePhotoMetadata,
  type LocalPhotoRecord, type PhotoUpdates,
} from "./photo-diary";
import { imageFromDataUrl, imageToDataUrl, prepareDiaryImage, verifyImage } from "./diary-images";

const DB_NAME = "fuzai-photo-diary";
const STORE_NAME = "photos";
const BACKUP_KIND = "fuzai-photo-diary";
let database: Promise<IDBDatabase> | undefined;

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") return Promise.reject(new Error("当前浏览器不支持本地相册，请使用新版 Chrome、Safari 或 Firefox。"));
  if (database) return database;
  database = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onerror = () => { database = undefined; reject(request.error); };
    request.onblocked = () => {
      blocked = true;
      database = undefined;
      reject(new Error("本地相册被其他标签页占用，请关闭其他页面后重试。"));
    };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      db.onversionchange = () => { db.close(); database = undefined; };
      resolve(db);
    };
  }).catch((error) => { database = undefined; throw error; });
  return database;
}

async function transaction<T>(
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore, result: (value: T) => void, fail: (error: unknown) => void) => void,
): Promise<T> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    let result: T;
    let failure: unknown;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(failure ?? tx.error ?? new Error("本地保存未完成，请重试。"));
    tx.onerror = () => { /* onabort reports the final transaction failure */ };
    const fail = (error: unknown) => { failure = error; tx.abort(); };
    try { work(tx.objectStore(STORE_NAME), (value) => { result = value; }, fail); }
    catch (error) { fail(error); }
  });
}

export async function listLocalPhotos(): Promise<LocalPhotoRecord[]> {
  const rows = await transaction<LocalPhotoRecord[]>("readonly", (store, done) => {
    const request = store.getAll();
    request.onsuccess = () => done(request.result as LocalPhotoRecord[]);
  });
  return rows.map((row) => {
    const metadata = validatePhotoMetadata(row);
    if (!(row.image instanceof Blob) || !IMAGE_TYPES.includes(row.image.type) || !row.image.size || row.image.size > MAX_IMAGE_SIZE) {
      throw new Error("本机照片内容损坏，请使用完整备份恢复，不要清理现有数据。");
    }
    return { ...metadata, image: row.image };
  });
}

export async function addLocalPhoto(formData: FormData) {
  const text = readPhotoText(formData);
  const file = formData.get("photo");
  if (!(file instanceof File) || !file.size) throw new Error("请选择一张猫咪照片。");
  const image = await prepareDiaryImage(file);
  const now = new Date();
  const photo: LocalPhotoRecord = {
    ...text, id: crypto.randomUUID(), image,
    uploaded_at: now.toISOString(), uploaded_on: getShanghaiDateKey(now),
  };
  await transaction<void>("readwrite", (store) => { store.add(photo); });
  return photo.id;
}

export async function updateLocalPhoto(id: string, updates: PhotoUpdates, expected?: PhotoUpdates) {
  if (!updates.title.trim() || updates.title.length > 120 || (updates.note && updates.note.length > 5000)) {
    throw new Error("标题不能为空且不能超过 120 个字，日记不能超过 5000 个字。");
  }
  return transaction<void>("readwrite", (store, _, fail) => {
    const request = store.get(id);
    request.onsuccess = () => {
      if (!request.result) { fail(new Error("这条日记已不存在，可能在其他标签页被删除。")); return; }
      if (expected && (request.result.title !== expected.title || request.result.note !== expected.note)) {
        fail(new Error("这条日记已被其他页面更新，请检查最新文字后再保存。"));
        return;
      }
      try { store.put({ ...request.result, title: updates.title.trim(), note: updates.note?.trim() || null }); }
      catch (error) { fail(error); }
    };
  });
}

export function removeLocalPhoto(id: string) {
  return transaction<void>("readwrite", (store) => { store.delete(id); });
}

export async function* exportLocalPhotos(partLimit = 24 * 1024 * 1024): AsyncGenerator<{ blob: Blob; last: boolean }> {
  const photos = await listLocalPhotos();
  if (!photos.length) throw new Error("相册还是空的，先添加一条日记再备份吧。");
  let entries: string[] = [];
  let size = 0;
  const exportedAt = new Date().toISOString();
  const flush = () => {
    const blob = new Blob([
      `{"kind":"${BACKUP_KIND}","version":1,"exported_at":"${exportedAt}","photos":[`,
      ...entries.flatMap((entry, index) => index ? [",", entry] : [entry]), "]}",
    ], { type: "application/json" });
    entries = [];
    size = 0;
    return blob;
  };
  for (const { image, ...metadata } of photos) {
    const image_data_url = await imageToDataUrl(image);
    const entry = JSON.stringify({ ...metadata, image_data_url });
    const entrySize = new Blob([entry]).size + 1;
    if (entrySize > partLimit - 1024) throw new Error("单张照片超过备份分卷上限。");
    // Generate only one part at a time. The next part is requested after download.
    if (size + entrySize > partLimit - 1024 || entries.length >= 2000) yield { blob: flush(), last: false };
    size += entrySize;
    entries.push(entry);
  }
  yield { blob: flush(), last: true };
}

export async function importLocalPhotos(file: File): Promise<{ added: number; skipped: number }> {
  if (!file.size || file.size > MAX_BACKUP_SIZE) throw new Error("请选择 150MB 以内的日记 JSON 备份。");
  let backup: unknown;
  try { backup = JSON.parse(await file.text()); } catch { throw new Error("备份不是有效的 JSON 文件，请重新选择。"); }
  if (!backup || typeof backup !== "object") throw new Error("这不是猫咪日记的备份文件。");
  const payload = backup as Record<string, unknown>;
  if (payload.kind !== BACKUP_KIND || payload.version !== 1 || !Array.isArray(payload.photos) ||
      !payload.photos.length || payload.photos.length > 2000) throw new Error("备份格式或版本不支持，或记录数量无效。");
  const ids = new Set<string>();
  const records: LocalPhotoRecord[] = [];
  // Decode and validate everything before opening the atomic write transaction.
  for (const entry of payload.photos) {
    const metadata = validatePhotoMetadata(entry);
    if (ids.has(metadata.id)) throw new Error("备份包含重复编号，请检查备份文件。");
    ids.add(metadata.id);
    const image = imageFromDataUrl((entry as Record<string, unknown>).image_data_url);
    await verifyImage(image);
    records.push({ ...metadata, image });
  }
  return transaction("readwrite", (store, done, fail) => {
    const counts = { added: 0, skipped: 0 };
    for (const record of records) {
      const request = store.get(record.id);
      request.onsuccess = () => {
        if (request.result) counts.skipped++;
        else {
          try { store.add(record); counts.added++; }
          catch (error) { fail(error); }
        }
      };
    }
    done(counts);
  });
}
