"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { diaryErrorMessage, getShanghaiDateKey } from "@/app/lib/photo-diary";
import { useLocalDiary } from "./LocalDiaryProvider";

export function DiaryBackupPanel() {
  const { photos, ready, error, exportBackup, importBackup } = useLocalDiary();
  const [busy, setBusy] = useState<"export" | "import" | null>(null);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  const locked = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const [part, setPart] = useState<{ url: string; name: string; number: number; last: boolean } | null>(null);
  const stream = useRef<AsyncGenerator<{ blob: Blob; last: boolean }> | null>(null);
  const mounted = useRef(false);
  const ownedUrls = useRef(new Set<string>());
  const exportNumber = useRef(0);
  const exportDate = useRef("");

  useEffect(() => {
    mounted.current = true;
    const urls = ownedUrls.current;
    return () => {
      mounted.current = false;
      void stream.current?.return(undefined);
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  async function handleExport(nextPart = false) {
    if (locked.current) return;
    locked.current = true;
    setBusy("export");
    setMessage("");
    try {
      if (!nextPart) {
        await stream.current?.return(undefined);
        stream.current = exportBackup();
        exportNumber.current = 0;
        exportDate.current = getShanghaiDateKey(new Date());
      }
      const result = await stream.current!.next();
      if (!mounted.current) { void stream.current?.return(undefined); return; }
      if (result.done) throw new Error("备份已经完成，请重新导出。");
      const { blob, last } = result.value;
      const number = ++exportNumber.current;
      const url = URL.createObjectURL(blob);
      ownedUrls.current.forEach((old) => URL.revokeObjectURL(old));
      ownedUrls.current.clear();
      ownedUrls.current.add(url);
      const name = `猫咪日记备份-${exportDate.current}-${number}.json`;
      setPart({ url, name, number, last });
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setFailed(false);
      setMessage(last && number === 1
        ? "已生成含照片和文字的完整备份，请确认文件下载完成并妥善保存。"
        : last
          ? `全部 ${number} 份备份已生成。请确认每份文件都已下载，恢复时逐份导入。`
          : `已生成第 ${number} 份备份，相册尚未备份完。保存本卷后点击“准备下一份”，直到提示全部完成。`);
      if (last) { void stream.current?.return(undefined); stream.current = null; }
    } catch (cause) {
      if (mounted.current) { setFailed(true); setMessage(diaryErrorMessage(cause)); }
    }
    finally { locked.current = false; if (mounted.current) setBusy(null); }
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || locked.current) return;
    locked.current = true;
    setBusy("import");
    setMessage("正在检查并恢复备份…");
    setFailed(false);
    try {
      const { added, skipped } = await importBackup(file);
      setMessage(`已恢复 ${added} 条日记，跳过 ${skipped} 条已有记录。原有日记没有被覆盖。`);
    } catch (cause) { setFailed(true); setMessage(diaryErrorMessage(cause)); }
    finally { locked.current = false; setBusy(null); }
  }

  return (
    <section id="backup" className="scroll-mt-24 px-5 pb-10 md:px-8">
      <div data-reveal="up" className="mx-auto grid max-w-6xl gap-5 rounded-lg border border-[#B7DCEB] bg-[#eef7fa] p-5 md:grid-cols-[1fr_auto] md:items-center md:p-7">
        <div>
          <p className="xhs-section-label">把回忆多存一份</p>
          <h2 className="mt-3 text-2xl font-black text-slate-900">日记备份与恢复</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            导出会包含全部照片与文字。换设备、清理浏览器或更换网站地址前，请先备份。
            导入只补充新记录，同编号的日记会跳过，不会清空或覆盖现有相册。
          </p>
          <p className="mt-2 text-xs leading-6 text-slate-500">备份含私人照片，请自行保管；大相册按需分卷，每份不超过 150MB，下载完本卷再准备下一卷。</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => void handleExport()} disabled={!ready || Boolean(error) || !photos.length || Boolean(busy)} className="xhs-button rounded-md px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
            {busy === "export" ? "正在打包…" : "导出完整备份"}
          </button>
          <button type="button" onClick={() => input.current?.click()} disabled={!ready || Boolean(error) || Boolean(busy)} className="motion-press rounded-md border border-[#B7DCEB] bg-white px-5 py-3 text-sm font-bold text-sky-900 disabled:cursor-not-allowed disabled:opacity-50">
            {busy === "import" ? "正在恢复…" : "导入备份"}
          </button>
          <input ref={input} type="file" accept=".json,application/json" aria-label="选择日记备份文件" className="hidden" onChange={(event) => void handleImport(event)} />
        </div>
        <p role={failed ? "alert" : "status"} className={`text-sm leading-7 md:col-span-2 ${failed ? "text-rose-700" : "text-sky-900"}`}>{message}</p>
        {part && (
          <div className="flex flex-wrap gap-3 md:col-span-2">
            <a href={part.url} download={part.name} className="rounded-md border border-[#B7DCEB] bg-white px-4 py-2 text-sm font-bold text-sky-900">重新下载第 {part.number} 份备份</a>
            {!part.last && <button type="button" disabled={Boolean(busy)} onClick={() => void handleExport(true)} className="rounded-md border border-[#B7DCEB] bg-white px-4 py-2 text-sm font-bold text-sky-900 disabled:opacity-50">已保存这一份，准备下一份</button>}
          </div>
        )}
      </div>
    </section>
  );
}
