"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { diaryErrorMessage, type PhotoActionState } from "@/app/lib/photo-diary";
import { useLocalDiary } from "./LocalDiaryProvider";
import { inspectDiaryImage } from "@/app/lib/diary-images";
import { burstConfetti, pop, shake } from "@/app/components/motion/effects";

const initialState: PhotoActionState = {
  status: "idle",
  message: "",
};

export function UploadPetPhotoForm() {
  const { addPhoto, ready, error } = useLocalDiary();
  const [state, setState] = useState(initialState);
  const [pending, setPending] = useState(false);
  const saving = useRef(false);
  const selection = useRef(0);
  const mounted = useRef(false);
  const [checking, setChecking] = useState(false);
  const [fileName, setFileName] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [dragging, setDragging] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Each submission returns a new state object, so this runs once per result.
  useEffect(() => {
    if (state.status === "success") {
      burstConfetti(submitRef.current);
      pop(formRef.current);
    } else if (state.status === "error") {
      shake(formRef.current);
    }
  }, [state]);

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const current = ++selection.current;
    const file = event.currentTarget.files?.[0];
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setDragging(false);
    setFileName(file?.name ?? "");
    setPreviewUrl("");
    if (!file) { setChecking(false); return; }
    setChecking(true);
    try {
      await inspectDiaryImage(file);
      if (mounted.current && selection.current === current) {
        setPreviewUrl(URL.createObjectURL(file));
        setState(initialState);
      }
    } catch (cause) {
      if (mounted.current && selection.current === current) setState({ status: "error", message: diaryErrorMessage(cause) });
    } finally {
      if (mounted.current && selection.current === current) setChecking(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current || checking || !ready || error) return;
    saving.current = true;
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      await addPhoto(data);
      formRef.current?.reset();
      setPreviewUrl("");
      setFileName("");
      setState({ status: "success", message: "已保存到当前浏览器，猫咪的新日记记好啦。" });
    } catch (cause) {
      setState({ status: "error", message: diaryErrorMessage(cause) });
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      data-reveal="up"
      className="xhs-form-card grid gap-4 rounded-lg border bg-white/88 p-4 backdrop-blur md:grid-cols-[1fr_1fr] md:p-5"
    >
      <label className="grid gap-2 text-sm font-semibold text-slate-700">
        照片标题
        <input
          required
          maxLength={120}
          name="title"
          placeholder="例如：午后晒太阳"
          className="motion-input h-11 rounded-md border border-[#F8D5C4] bg-[#FFFAF0] px-3 text-sm outline-none transition focus:border-[#E8655A] focus:ring-4 focus:ring-[#F8D5C4]/60"
        />
      </label>

      <label className="grid gap-2 text-sm font-semibold text-slate-700">
        猫咪名字（默认猫咪）
        <input
          name="petName"
          maxLength={40}
          placeholder="例如：小橘、奶糖"
          className="motion-input h-11 rounded-md border border-[#D5C6E0] bg-[#FFFAF0] px-3 text-sm outline-none transition focus:border-[#E8655A] focus:ring-4 focus:ring-[#D5C6E0]/60"
        />
      </label>

      <label className="grid gap-2 text-sm font-semibold text-slate-700 md:col-span-2">
        今天发生了什么
        <textarea
          name="note"
          maxLength={5000}
          placeholder="写一点小记忆..."
          rows={3}
          className="motion-input resize-none rounded-md border border-[#B5E5CF] bg-[#FFFAF0] px-3 py-3 text-sm outline-none transition focus:border-[#E8655A] focus:ring-4 focus:ring-[#B5E5CF]/60"
        />
      </label>

      <div className="grid gap-2 text-sm font-semibold text-slate-700 md:col-span-2">
        <label htmlFor="pet-photo-upload">添加图片（仅保存在本机）</label>
        <div
          className={`xhs-upload-drop relative grid gap-4 overflow-hidden rounded-md border border-dashed p-4 transition focus-within:border-[#E8655A] focus-within:ring-4 focus-within:ring-[#F8D5C4]/60 sm:grid-cols-[132px_1fr] sm:items-center ${
            dragging ? "is-dragging" : ""
          }`}
        >
          <div className="relative aspect-square overflow-hidden rounded-md border border-white/80 bg-white/70 shadow-[4px_4px_0_rgba(248,213,196,0.65)]">
            {previewUrl ? (
              <Image
                key={previewUrl}
                src={previewUrl}
                alt="待保存图片预览"
                fill
                unoptimized
                className="photo-develop object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,rgba(248,213,196,0.62),rgba(181,229,207,0.45))] px-4 text-center text-xs font-black leading-5 text-slate-500">
                图片预览
              </div>
            )}
          </div>
          <input
            id="pet-photo-upload"
            required
            name="photo"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={pending}
            className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
            aria-describedby="pet-photo-upload-hint"
            onChange={handlePhotoChange}
            onDragEnter={() => setDragging(true)}
            onDragLeave={() => setDragging(false)}
            onDrop={() => setDragging(false)}
          />
          <div className="pointer-events-none flex flex-col gap-2 sm:items-start">
            <span className="xhs-button inline-flex h-10 w-fit items-center rounded-md px-4 text-sm font-bold text-white">
              选择相册图片
            </span>
            <span id="pet-photo-upload-hint" className="text-sm font-medium text-slate-500">
              {fileName || "点这里打开手机相册"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:col-span-2 md:flex-row md:items-center md:justify-between">
        <p
          aria-live="polite"
          className={`min-h-5 text-sm ${
            state.status === "success"
              ? "text-emerald-700"
              : state.status === "error"
                ? "text-rose-700"
                : "text-slate-500"
          }`}
        >
          {state.message || "支持 JPG、PNG、WebP、GIF，单张不超过 10MB。照片不会上传。"}
        </p>
        <button
          ref={submitRef}
          type="submit"
          disabled={pending || checking || !ready || Boolean(error)}
          className="xhs-button inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? (
            <span className="paw-loader" aria-hidden="true">
              <i className="paw-shape" />
              <i className="paw-shape" />
              <i className="paw-shape" />
            </span>
          ) : (
            <span aria-hidden="true" className="text-lg leading-none">+</span>
          )}
          {pending ? "保存中..." : "保存到本机"}
        </button>
      </div>
    </form>
  );
}
