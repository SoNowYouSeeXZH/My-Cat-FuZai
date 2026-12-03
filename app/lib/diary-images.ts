import { IMAGE_TYPES, MAX_IMAGE_SIZE } from "./photo-diary";
import { inspectImageHeader } from "./image-metadata";

export async function inspectDiaryImage(blob: Blob) {
  if (!IMAGE_TYPES.includes(blob.type) || !blob.size || blob.size > MAX_IMAGE_SIZE) {
    throw new Error("请选择 10MB 以内的 JPG、PNG、WebP 或 GIF 图片。");
  }
  return inspectImageHeader(new Uint8Array(await blob.slice(0, 256 * 1024).arrayBuffer()), blob.type);
}

export async function verifyImage(blob: Blob) {
  await inspectDiaryImage(blob);
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight || image.naturalWidth * image.naturalHeight > 40_000_000) {
      throw new Error("图片分辨率过大，请先缩小图片后再添加。");
    }
    return image;
  } catch (error) {
    if (error instanceof Error && error.message.includes("分辨率")) throw error;
    throw new Error("图片无法读取，请换一张图片，或转换为 JPG、PNG 格式。");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepareDiaryImage(file: File): Promise<Blob> {
  const image = await verifyImage(file);
  // Preserve animation. Other formats are downscaled and encoded locally.
  if (file.type === "image/gif") return file;
  const scale = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("浏览器无法处理图片，请使用较新的浏览器。");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const compressed = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
  canvas.width = canvas.height = 0;
  return compressed && compressed.size < file.size ? compressed : file;
}

export function imageToDataUrl(image: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("备份时读取照片失败，请重试。"));
    reader.readAsDataURL(image);
  });
}

export function imageFromDataUrl(value: unknown): Blob {
  if (typeof value !== "string" || value.length > Math.ceil(MAX_IMAGE_SIZE / 3) * 4 + 100) {
    throw new Error("备份中的图片内容无效或过大。");
  }
  const match = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match || match[2].length % 4 !== 0) throw new Error("备份必须包含完整图片，不能只包含图片链接。");
  let binary: string;
  try { binary = atob(match[2]); } catch { throw new Error("备份中的图片编码损坏。"); }
  if (!binary.length || binary.length > MAX_IMAGE_SIZE) throw new Error("备份中的图片为空或超过 10MB。");
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return new Blob([bytes], { type: match[1] });
}
