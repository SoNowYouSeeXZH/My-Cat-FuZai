"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { diaryErrorMessage, type PhotoActionState } from "@/app/lib/photo-diary";
import { useLocalDiary } from "./LocalDiaryProvider";
import { shake } from "@/app/components/motion/effects";

const initialState: PhotoActionState = {
  status: "idle",
  message: "",
};

type DeletePetPhotoFormProps = {
  id: string;
  title: string;
};

export function DeletePetPhotoForm({ id, title }: DeletePetPhotoFormProps) {
  const router = useRouter();
  const { removePhoto, error } = useLocalDiary();
  const [state, setState] = useState(initialState);
  const [pending, setPending] = useState(false);
  const deleting = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "error") {
      shake(formRef.current);
    }
  }, [state]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (deleting.current || error) return;
    if (!window.confirm(`确定要删除「${title}」这条本地记录吗？只有已有备份才能恢复。`)) return;
    deleting.current = true;
    setPending(true);
    try {
      await removePhoto(id);
      router.replace("/#gallery");
    } catch (cause) {
      setState({ status: "error", message: diaryErrorMessage(cause) });
    } finally { deleting.current = false; setPending(false); }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      data-reveal="up"
      className="grid gap-4 border-t border-rose-100 bg-[#FFF5F7]/78 p-5 md:p-7"
    >
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-black text-rose-600">危险操作</p>
          <p className="mt-2 text-sm leading-7 text-slate-500">
            仅删除本机记录，不影响原有云端数据。删除后只能通过事先导出的备份恢复，请先备份。
          </p>
          <p
            aria-live="polite"
            className={`mt-2 min-h-5 text-sm ${
              state.status === "success"
                ? "text-emerald-700"
                : state.status === "error"
                  ? "text-rose-700"
                  : "text-slate-500"
            }`}
          >
            {state.message}
          </p>
        </div>
        <button
          type="submit"
          disabled={pending || Boolean(error)}
          className="motion-press motion-wobble inline-flex h-11 w-fit items-center justify-center rounded-md border border-rose-200 bg-white px-5 text-sm font-black text-rose-600 shadow-[4px_4px_0_rgba(248,213,196,0.65)] transition hover:-translate-y-0.5 hover:border-rose-400 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "删除中..." : "删除这条记录"}
        </button>
      </div>
    </form>
  );
}
