import test from "node:test";
import assert from "node:assert/strict";
import {
  diaryErrorMessage, getShanghaiDateKey, groupPhotosByUploadDay, photoHref,
  readPhotoText, validatePhotoMetadata, MAX_IMAGE_SIZE,
} from "./photo-diary.ts";
import { imageFromDataUrl } from "./diary-images.ts";
import { inspectImageHeader } from "./image-metadata.ts";

const metadata = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "福仔打盹", pet_name: "福仔", note: "阳光刚刚好",
  uploaded_at: "2026-12-02T16:01:00.000Z", uploaded_on: "2026-12-03",
};

test("日记分日使用上海时区，不用 UTC 日期截取", () => {
  assert.equal(getShanghaiDateKey(new Date("2026-12-02T15:59:00Z")), "2026-12-02");
  assert.equal(getShanghaiDateKey(new Date("2026-12-02T16:01:00Z")), "2026-12-03");
});
test("分组先排序且不会修改原数组", () => {
  const older = { ...metadata, id: "00000000-0000-4000-8000-000000000002", uploaded_at: "2026-12-01T12:00:00.000Z", uploaded_on: "2026-12-01" };
  const input = [older, metadata];
  assert.deepEqual(groupPhotosByUploadDay(input).map((group) => group.date), ["2026-12-03", "2026-12-01"]);
  assert.equal(input[0], older);
});
test("表单去除空格、默认名称猫咪、空描述存 null", () => {
  const data = new FormData();
  data.set("title", "  打盹  "); data.set("petName", " "); data.set("note", "");
  assert.deepEqual(readPhotoText(data), { title: "打盹", pet_name: "猫咪", note: null });
  data.set("title", " ");
  assert.throws(() => readPhotoText(data), /标题/);
  data.set("title", "字".repeat(121));
  assert.throws(() => readPhotoText(data), /120/);
});
test("通用化不改写用户填写的名字或旧记录", () => {
  const data = new FormData();
  data.set("title", "自家的猫咪"); data.set("petName", "福仔");
  assert.equal(readPhotoText(data).pet_name, "福仔");
  assert.equal(validatePhotoMetadata(metadata).pet_name, "福仔");
  assert.equal(validatePhotoMetadata(metadata).title, "福仔打盹");
});
test("元数据校验保留日期与内容，拒绝不完整和非法记录", () => {
  assert.deepEqual(validatePhotoMetadata(metadata), metadata);
  for (const invalid of [
    null, {}, { ...metadata, id: "../secret" }, { ...metadata, title: "" },
    { ...metadata, note: 12 }, { ...metadata, uploaded_on: "2026-12-02" },
    { ...metadata, uploaded_at: "garbage" },
    { ...metadata, uploaded_at: "2026-02-30T16:01:00.000Z", uploaded_on: "2026-03-03" },
  ]) assert.throws(() => validatePhotoMetadata(invalid));
});
test("图片备份解码保留原始字节和类型", async () => {
  const restored = imageFromDataUrl("data:image/png;base64,AAEC/f7/");
  assert.deepEqual(new Uint8Array(await restored.arrayBuffer()), new Uint8Array([0, 1, 2, 253, 254, 255]));
  assert.equal(restored.type, "image/png");
});
test("拒绝远端链接、脚本图片、坏编码和超大图片备份", () => {
  for (const invalid of [
    "https://example.com/photo.png", "blob:http://localhost/test",
    "data:image/svg+xml;base64,PHN2Zz4=", "data:text/html;base64,YQ==",
    "data:image/png;base64,@", "data:image/png;base64,", "data:image/png;base64,YQ=",
    "data:image/png;base64," + "A".repeat(Math.ceil(MAX_IMAGE_SIZE / 3) * 4 + 100),
  ]) assert.throws(() => imageFromDataUrl(invalid));
});
test("容量和权限错误提供明确的恢复建议", () => {
  assert.match(diaryErrorMessage(new DOMException("", "QuotaExceededError")), /备份/);
  assert.match(diaryErrorMessage(new DOMException("", "SecurityError")), /无痕/);
  assert.equal(diaryErrorMessage(new Error("坏备份")), "坏备份");
});
test("详情链接使用可静态部署的固定入口", () => {
  assert.equal(photoHref("a&b"), "/photos/view/?id=a%26b");
});
test("预览前从图片头读取尺寸并拦截超大分辨率", () => {
  const png = new Uint8Array(33);
  png.set([137, 80, 78, 71, 13, 10, 26, 10]);
  const view = new DataView(png.buffer);
  view.setUint32(8, 13);
  png.set([73, 72, 68, 82], 12);
  view.setUint32(16, 1920); view.setUint32(20, 1200);
  assert.deepEqual(inspectImageHeader(png, "image/png"), { width: 1920, height: 1200 });
  view.setUint32(16, 12000); view.setUint32(20, 12000);
  assert.throws(() => inspectImageHeader(png, "image/png"), /分辨率/);
  assert.throws(() => inspectImageHeader(new Uint8Array([1, 2, 3]), "image/png"), /文件头/);
});
