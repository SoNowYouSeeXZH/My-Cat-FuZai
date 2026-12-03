# 猫咪日记

每个人都能使用的本地猫咪照片日记、知识笔记与「我家猫的日记簿」（cat-keeper）小程序介绍。
照片功能使用浏览器 IndexedDB，无需配置 Supabase 或运行上传后端。

## 开发与验证

```bash
pnpm dev
pnpm lint
pnpm test:diary
pnpm test:lanyard
pnpm build
pnpm start
```

`scripts/check-local-diary.mjs` 可通过 Playwright MCP 的 `browser_run_code_unsafe`
使用 `filename` 执行。它在临时浏览器上下文内验证 CRUD、压缩、跨标签、草稿冲突、
备份往返、损坏/配额失败原子回滚和分卷，不改动实际用户的浏览器数据。

开发或构建后预览地址为 http://localhost:3000。`pnpm build` 导出静态站点到 `out/`，
`pnpm start` 用 Node 静态文件服务预览产物，不运行照片后端。

## 照片保存与备份

- 图片以 Blob 保存，标题、猫名、日记和时间一起写入 IndexedDB。只在事务提交后显示保存成功。
- 支持 JPG、PNG、WebP、GIF；原文件上限 10MB、4000 万像素。预览前校验图片头和分辨率。普通静态图片在本机适度压缩，GIF 保留动画。HEIC / AVIF 请先转为 JPG / PNG。
- 数据属于当前浏览器与网站 origin（协议、域名、端口），不同设备、浏览器、域名或预览地址不会自动共享。
- 清理网站数据、无痕窗口结束、浏览器回收存储都可能导致数据丢失。申请持久化仅为尽力保护，不能代替备份。
- 导出 JSON 包含图片本身而不是链接；大相册按需分卷，每卷最多 150MB、2000 条记录。保存本卷后点“准备下一份”，直到提示全部完成，恢复时逐份导入。
- 导入先校验全部数据和图片，再以单个事务合并；同编号记录跳过，不清空、不覆盖现有日记。
- 删除后的记录只有通过之前导出的备份才能恢复。导入旧备份不会回滚已存在记录的文字修改。
- 本地照片详情入口为 `/photos/view/?id=…`，分享链接不能把本机照片分享给别人。
- 首次打开为空相册，不会自动填充示例照片，也不会自动迁移或删除原有 Supabase 数据。

## 部署

Netlify 发布目录为 `out/`，跳过 Next.js 服务端插件；不再需要照片 Server Action 或 Supabase 环境变量。
GitHub Pages 使用 `pnpm build:github`，会根据 `GITHUB_REPOSITORY` 自动设置子路径。
部署配置已修改，但不会自动发布：需要正常提交／触发部署后线上才会更新。

本地存储不会自动让页面离线可访问；要离线打开整个网站还需要另行加入 Service Worker。
旧云端实现仍保留在 `app/actions.ts` 与 `app/lib/pet-photos.ts`，但首页、表单和详情不再引用。
静态站点不提供这些服务端操作入口。保留它们不代表旧照片自动成为本机照片，也不应把服务端密钥导入客户端。

## 主要入口

- `app/page.tsx`：服务端构建知识笔记预览，组合本地相册与宣传模块。
- `app/components/pet/LocalDiaryProvider.tsx`：客户端状态、刷新和跨标签更新。
- `app/lib/local-photo-store.ts`：IndexedDB 事务与完整备份。
- `app/lib/photo-diary.ts`、`diary-images.ts`：纯数据规则、日期与图片处理。

用同一个网址记录日记，并定期导出备份。

站点文案和新记录的默认猫名为“猫咪”，也可以填写自家猫咪的名字。
已有记录的名字与日记内容不会自动替换。IndexedDB 数据库名、备份 kind 与版本保持原样，
因此过去的记录和备份仍然可用。每位使用者的数据仅保存在各自的浏览器里，不共享相册。
