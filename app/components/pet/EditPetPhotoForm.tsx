"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { diaryErrorMessage, readPhotoText, type PhotoActionState } from "@/app/lib/photo-diary";
import { useLocalDiary } from "./LocalDiaryProvider";
import { burstConfetti, shake, stamp } from "@/app/components/motion/effects";

const initialState: PhotoActionState = {
  status: "idle",
  message: "",
};

type EditPetPhotoFormProps = {
  id: string;
  title: string;
  note: string | null;
};

export function EditPetPhotoForm({ id, title, note }: EditPetPhotoFormProps) {
  const { updatePhoto, error } = useLocalDiary();
  const [state, setState] = useState(initialState);
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const [editor, setEditor] = useState({
    sourceTitle: title, sourceNote: note ?? "", title, note: note ?? "", conflict: false,
  });
  if (editor.sourceTitle !== title || editor.sourceNote !== (note ?? "")) {
    const titleDirty = editor.title !== editor.sourceTitle;
    const noteDirty = editor.note !== editor.sourceNote;
    setEditor({
      sourceTitle: title, sourceNote: note ?? "",
      title: titleDirty ? editor.title : title,
      note: noteDirty ? editor.note : (note ?? ""),
      conflict: editor.conflict || (titleDirty && editor.title !== title) || (noteDirty && editor.note !== (note ?? "")),
    });
  }
  const formRef = useRef<HTMLFormElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || error) return;
    if (editor.conflict && !window.confirm("其他页面更新了这条日记。继续保存会用你的草稿覆盖当前文字，确定继续吗？")) return;
    saving.current = true;
    setPending(true);
    try {
      const { title: newTitle, note: newNote } = readPhotoText(new FormData(event.currentTarget));
      await updatePhoto(id, { title: newTitle, note: newNote }, { title: editor.sourceTitle, note: editor.sourceNote || null });
      setEditor({ sourceTitle: newTitle, sourceNote: newNote ?? "", title: newTitle, note: newNote ?? "", conflict: false });
      setState({ status: "success", message: "文字修改已保存到本机。" });
    } catch (cause) {
      setState({ status: "error", message: diaryErrorMessage(cause) });
    } finally { saving.current = false; setPending(false); }
  }

  // Each submission returns a new state object, so this runs once per result.
  useEffect(() => {
    if (state.status === "success") {
      stamp(messageRef.current);
      burstConfetti(submitRef.current);
    } else if (state.status === "error") {
      shake(formRef.current);
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      data-reveal="up"
      className="grid gap-4 border-t border-[#F8D5C4] bg-[#FFFAF0]/70 p-5 md:p-7"
    >
      <input type="hidden" name="id" value={id} />

      <div>
        <p className="xhs-section-label">编辑记录</p>
        <p className="mt-3 text-sm leading-7 text-slate-500">
          可以随时修正这张照片的标题和描述，保存后首页时间线也会同步更新。
        </p>
      </div>

      {editor.conflict && (
        <div role="status" className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm leading-7 text-amber-900">
          <p>其他页面更新了这条日记，已保留你正在编辑的草稿。保存前会再次确认。</p>
          <button type="button" className="font-bold underline underline-offset-4" onClick={() => setEditor({ sourceTitle: title, sourceNote: note ?? "", title, note: note ?? "", conflict: false })}>放弃草稿，使用最新文字</button>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          照片标题
          <input
            required
            maxLength={120}
            name="title"
            value={editor.title}
            disabled={pending}
            onChange={(event) => setEditor({ ...editor, title: event.currentTarget.value })}
            className="motion-input h-11 rounded-md border border-[#F8D5C4] bg-white px-3 text-sm outline-none transition focus:border-[#E8655A] focus:ring-4 focus:ring-[#F8D5C4]/60"
          />
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-700 md:row-span-2">
          图片描述
          <textarea
            name="note"
            maxLength={5000}
            value={editor.note}
            disabled={pending}
            onChange={(event) => setEditor({ ...editor, note: event.currentTarget.value })}
            rows={5}
            placeholder="写一点小记忆..."
            className="motion-input min-h-28 resize-none rounded-md border border-[#B5E5CF] bg-white px-3 py-3 text-sm outline-none transition focus:border-[#E8655A] focus:ring-4 focus:ring-[#B5E5CF]/60"
          />
        </label>

        <div className="flex flex-col justify-end gap-3">
          <p
            ref={messageRef}
            aria-live="polite"
            className={`min-h-5 origin-left text-sm ${
              state.status === "success"
                ? "text-emerald-700"
                : state.status === "error"
                  ? "text-rose-700"
                  : "text-slate-500"
            }`}
          >
            {state.message || "只会更新文字记录，不会改变图片和记录时间。"}
          </p>
          <button
            ref={submitRef}
            type="submit"
            disabled={pending || Boolean(error)}
            className="xhs-button inline-flex h-11 w-fit items-center justify-center rounded-md px-5 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "保存中..." : "保存修改"}
          </button>
        </div>
      </div>
    </form>
  );
}
