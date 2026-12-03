"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DeletePetPhotoForm } from "@/app/components/pet/DeletePetPhotoForm";
import { EditPetPhotoForm } from "@/app/components/pet/EditPetPhotoForm";
import { formatDateTimeLabel } from "@/app/lib/photo-diary";
import { useLocalDiary } from "./LocalDiaryProvider";

export function LocalPhotoDetail() {
  const id = useSearchParams().get("id");
  const { photos, ready, error, refresh } = useLocalDiary();
  const photo = photos.find((entry) => entry.id === id);

  return (
    <div className="xhs-shell min-h-screen px-5 pb-12 pt-28 text-slate-900 md:px-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/#gallery"
          className="motion-back motion-press inline-flex h-10 items-center gap-1.5 rounded-md border border-[#F8D5C4] bg-white px-4 text-sm font-bold text-slate-600 transition hover:-translate-y-0.5 hover:border-[#E8655A] hover:text-rose-600"
        >
          <span className="motion-back-arrow" aria-hidden="true">
            ←
          </span>
          返回相册
        </Link>

        {!ready && <p role="status" className="mt-6 rounded-lg border border-[#F8D5C4] bg-white p-6 text-slate-600">正在打开本机的照片…</p>}
        {error && (
          <div role="alert" className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-6 text-rose-800">
            <p>{error}</p>
            <button type="button" className="mt-3 rounded-md border border-rose-300 px-4 py-2 font-bold" onClick={() => void refresh()}>重新读取</button>
          </div>
        )}
        {ready && !error && !photo && (
          <div className="mt-6 rounded-lg border border-[#F8D5C4] bg-[#FFFAF0] p-8">
            <h1 className="text-2xl font-black">这张照片不在当前浏览器里</h1>
            <p className="mt-4 text-sm leading-7 text-slate-600">照片只保存在添加它的浏览器与网站地址下。请回到原来的设备和网址，或导入包含这张照片的备份。也可能是记录已被删除。</p>
            <Link href="/#backup" className="mt-5 inline-flex font-bold text-sky-900 underline underline-offset-4">去导入日记备份</Link>
          </div>
        )}
        {photo && !error && <article className="xhs-feature-card mt-6 overflow-hidden rounded-lg border bg-white">
          <div className="xhs-polaroid-frame motion-zoom relative aspect-[4/3] overflow-hidden bg-emerald-50 md:aspect-[16/10]">
            <Image
              src={photo.image_url}
              alt={photo.title}
              fill
              priority
              unoptimized
              className="object-cover"
              sizes="(min-width: 1024px) 960px, 100vw"
            />
          </div>

          <div className="grid gap-8 p-5 md:grid-cols-[1fr_280px] md:p-7">
            <div>
              <p className="xhs-pill w-fit bg-[#B5E5CF]/80 text-sm font-black text-emerald-800">{photo.pet_name}的照片 · 本机保存</p>
              <h1 className="mt-3 text-4xl font-black text-slate-950 md:text-5xl">{photo.title}</h1>
              {photo.note ? <p className="mt-5 text-base leading-8 text-slate-600">{photo.note}</p> : null}
            </div>

            <aside className="grid gap-4 rounded-lg border border-[#F8D5C4] bg-[#FFF5F7] p-4 shadow-[6px_6px_0_rgba(248,213,196,0.65)]">
              <div>
                <p className="text-xs font-black uppercase text-rose-500">猫咪</p>
                <p className="mt-1 text-lg font-black text-slate-950">{photo.pet_name}</p>
              </div>
              <div className="border-t border-rose-100 pt-4">
                <p className="text-xs font-black uppercase text-rose-500">记录时间</p>
                <time className="mt-1 block text-sm font-semibold leading-6 text-slate-600" dateTime={photo.uploaded_at}>
                  {formatDateTimeLabel(photo.uploaded_at)}
                </time>
              </div>
              <div className="border-t border-rose-100 pt-4">
                <p className="text-xs font-black uppercase text-rose-500">记录编号</p>
                <p className="mt-1 break-all font-mono text-xs text-slate-500">{photo.id}</p>
              </div>
            </aside>
          </div>

          <EditPetPhotoForm id={photo.id} title={photo.title} note={photo.note} />
          <DeletePetPhotoForm id={photo.id} title={photo.title} />
        </article>}
      </div>
    </div>
  );
}
