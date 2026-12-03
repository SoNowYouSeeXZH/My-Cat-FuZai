"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import BounceCards from "../bits/BounceCards";
import LanyardFixed from "../bits/LanyardFixed";
import { CountUp } from "../motion/CountUp";
import { HeroDecorations } from "../motion/HeroDecorations";
import { CartoonFuzai } from "./CartoonFuzai";
import { UploadPetPhotoForm } from "./UploadPetPhotoForm";
import { DiaryBackupPanel } from "./DiaryBackupPanel";
import { DiaryCover } from "./DiaryCover";
import { useLocalDiary } from "./LocalDiaryProvider";
import {
  formatDateLabel,
  formatDateTimeLabel,
  groupPhotosByUploadDay,
  photoHref,
  type DiaryPhoto,
} from "@/app/lib/photo-diary";

function PhotoTile({ photo }: { photo: DiaryPhoto }) {
  return (
    <Link
      href={photoHref(photo.id)}
      data-reveal="pop"
      className="xhs-photo-card group relative grid overflow-hidden rounded-lg border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(232,101,90,0.18)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-emerald-50">
        <Image
          src={photo.image_url}
          alt={photo.title}
          fill
          unoptimized
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(min-width: 1024px) 31vw, (min-width: 768px) 45vw, 100vw"
        />
      </div>
      <div className="grid gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-black text-slate-900">{photo.title}</h3>
            <p className="mt-1 text-sm font-semibold text-rose-600">{photo.pet_name}</p>
          </div>
          <span className="xhs-pill bg-[#B5E5CF]/75 text-xs font-bold text-emerald-800">
            日常
          </span>
        </div>
        {photo.note ? <p className="line-clamp-2 text-sm leading-6 text-slate-500">{photo.note}</p> : null}
        <time className="text-xs font-medium text-slate-400" dateTime={photo.uploaded_at}>
          {formatDateTimeLabel(photo.uploaded_at)}
        </time>
      </div>
    </Link>
  );
}

const diaryTags = ["猫咪专属", "每日一拍", "按日期归档"];

export function LocalDiaryHome({ notes, promotion }: { notes: ReactNode; promotion: ReactNode }) {
  const { photos, ready, error, refresh } = useLocalDiary();
  const groupedPhotos = groupPhotosByUploadDay(photos);
  const totalDays = groupedPhotos.length;
  const latestPhoto = photos[0];
  const bounceImages = photos.slice(0, 5).map((p) => p.image_url);
  const bounceTransforms = [
    "rotate(5deg) translate(-150px)",
    "rotate(0deg) translate(-70px)",
    "rotate(-5deg)",
    "rotate(5deg) translate(70px)",
    "rotate(-5deg) translate(150px)",
  ];

  return (
    <div className="xhs-shell min-h-screen text-slate-900">
      <LanyardFixed occlusionTargetId="cat-keeper" />
      <section className="xhs-hero border-b border-[#F8D5C4] px-5 pb-12 pt-28 md:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <div className="relative">
            <HeroDecorations />
            <p className="xhs-section-label">猫咪日常相册</p>
            <h1 className="mt-4 max-w-3xl text-5xl font-black leading-[1.02] text-slate-950 md:text-7xl">
              把<span className="xhs-highlight">猫咪</span>每天的小瞬间收好
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
              添加照片、写下当天的小故事。在自己的浏览器里，把你家猫咪的日常整理成一本私人的日记。
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {diaryTags.map((tag) => (
                <span key={tag} className="xhs-pill motion-sticker bg-white/85 text-sm font-bold text-slate-700">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#gallery" className="xhs-button inline-flex min-h-11 items-center rounded-md px-5 text-sm font-bold text-white">
                翻开猫咪的相册 <span aria-hidden="true" className="ml-2">↓</span>
              </a>
              <a href="#upload" className="motion-press inline-flex min-h-11 items-center rounded-md border border-[#F8D5C4] bg-white/85 px-5 text-sm font-bold text-slate-700">
                记录今天
              </a>
            </div>
            <div className="mt-7 grid max-w-xl grid-cols-3 gap-3">
              <div className="xhs-stat-card motion-sticker bg-[#A8D8EA]/55">
                <p className="text-2xl font-black text-slate-950">
                  <CountUp key={photos.length} value={photos.length} />
                </p>
                <p className="mt-1 text-xs font-bold text-slate-500">张照片</p>
              </div>
              <div className="xhs-stat-card motion-sticker bg-[#D5C6E0]/55">
                <p className="text-2xl font-black text-slate-950">
                  <CountUp key={totalDays} value={totalDays} />
                </p>
                <p className="mt-1 text-xs font-bold text-slate-500">个日期</p>
              </div>
              <div className="xhs-stat-card motion-sticker bg-[#B5E5CF]/55">
                <p className="text-2xl font-black text-slate-950">
                  本机
                </p>
                <p className="mt-1 text-xs font-bold text-slate-500">私人日记</p>
              </div>
            </div>
          </div>

          <div className="grid min-w-0 gap-4">
            {latestPhoto ? (
              <div className="xhs-feature-card motion-lift grid overflow-hidden rounded-lg border bg-white md:grid-cols-[0.95fr_1fr]">
                <div className="xhs-polaroid-frame motion-zoom relative min-h-72 overflow-hidden bg-emerald-50">
                  <Image
                    src={latestPhoto.image_url}
                    alt={latestPhoto.title}
                    fill
                    priority
                    unoptimized
                    className="object-cover"
                    sizes="(min-width: 1024px) 40vw, 100vw"
                  />
                </div>
                <div className="flex flex-col justify-between gap-8 p-5">
                  <div>
                    <p className="xhs-pill w-fit bg-[#B5E5CF]/80 text-xs font-black text-emerald-800">最新记录</p>
                    <h2 className="mt-3 text-3xl font-black text-slate-950">{latestPhoto.title}</h2>
                    <p className="mt-3 text-sm font-bold text-rose-600">{latestPhoto.pet_name}</p>
                    {latestPhoto.note ? (
                      <p className="mt-4 text-sm leading-7 text-slate-600">{latestPhoto.note}</p>
                    ) : null}
                  </div>
                  <Link
                    href={photoHref(latestPhoto.id)}
                    className="xhs-button inline-flex h-10 w-fit items-center rounded-md px-4 text-sm font-bold text-white transition hover:-translate-y-0.5"
                  >
                    查看照片
                  </Link>
                </div>
              </div>
            ) : <DiaryCover />}

            {/* photos 已按记录时间倒序排列，主角和上方「最新记录」使用同一条记录的猫名 */}
            <CartoonFuzai petName={latestPhoto?.pet_name} photoCount={photos.length} dayCount={totalDays} />

            <div className="rounded-lg border border-[#B5E5CF]/70 bg-white/60 px-4 py-3 text-xs leading-6 text-slate-600">
              <p>照片只保存在当前浏览器，不会上传。换设备、换网址或清理数据前，<a href="#backup" className="font-bold text-emerald-800 underline underline-offset-4">记得备份日记</a>。</p>
            </div>
          </div>
        </div>
      </section>

      <section id="gallery" className="scroll-mt-24 border-b border-[#F8D5C4] bg-white/70 px-5 py-12 md:px-8">
        <div className="mx-auto max-w-6xl">
          <div data-reveal="up" className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-6">
            <div>
              <p className="xhs-section-label">猫咪的日常</p>
              <h2 className="mt-3 text-3xl font-black text-slate-950">一页页，都是它的小日子</h2>
            </div>
            <p className="xhs-pill w-fit bg-[#F8D5C4]/80 text-sm font-semibold text-slate-600">最新的日常会排在前面</p>
          </div>

          {!ready && <p role="status" className="rounded-lg border border-[#F8D5C4] bg-[#FFFAF0] p-6 text-slate-600">正在打开本机的日记簿…</p>}
          {error && (
            <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-5 text-rose-800">
              <p>{error} 未能读取时不会把相册当作空库。</p>
              <button type="button" onClick={() => void refresh()} className="mt-3 rounded-md border border-rose-300 px-4 py-2 font-bold">重新读取</button>
            </div>
          )}
          {ready && !error && photos.length === 0 && (
            <div className="grid justify-items-center gap-3 rounded-lg border border-dashed border-[#F8D5C4] bg-[#FFFAF0] p-10 text-center">
              <span aria-hidden="true" className="text-4xl">🐾</span>
              <h3 className="text-xl font-black text-slate-800">猫咪的第一篇日记，等你来写</h3>
              <p className="text-sm leading-7 text-slate-500">从一张照片开始，或者导入以前导出的日记备份。原有云端照片不会自动迁入，也不会被删除。</p>
              <a href="#upload" className="xhs-button rounded-md px-5 py-3 text-sm font-bold text-white">添加第一张照片</a>
            </div>
          )}
          <div className="grid gap-10">
            {groupedPhotos.map((group) => (
              <section key={group.date} className="grid gap-4">
                <div className="flex items-center gap-3">
                  <time
                    data-reveal="slap"
                    className="xhs-date-label text-sm font-black text-emerald-900"
                    dateTime={group.date}
                  >
                    {formatDateLabel(group.date)}
                  </time>
                  <div className="h-px flex-1 bg-emerald-100" />
                  <span className="text-xs font-bold text-slate-400">{group.photos.length} 张</span>
                </div>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {group.photos.map((photo) => (
                    <PhotoTile
                      key={photo.id}
                      photo={photo}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
          {bounceImages.length > 0 ? (
            <div className="mt-10 flex flex-col items-center gap-3">
              <p className="text-xs font-bold text-slate-500">翻翻最近的小瞬间</p>
              <div className="bounce-fit">
                <BounceCards
                  key={photos.slice(0, 5).map((photo) => photo.id).join(",")}
                  images={bounceImages}
                  containerWidth={500}
                  containerHeight={250}
                  animationDelay={0.1}
                  animationStagger={0.08}
                  easeType="elastic.out(1, 0.5)"
                  transformStyles={bounceTransforms}
                  enableHover
                />
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section id="upload" className="scroll-mt-24 px-5 py-10 md:px-8">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-[320px_1fr] lg:items-start">
          <div data-reveal="up">
            <div className="paw-trail mb-4" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <p className="xhs-section-label">添加照片</p>
            <h2 className="mt-3 text-3xl font-black text-slate-950">记录今天的猫咪</h2>
            <p className="mt-4 text-sm leading-7 text-slate-500">
              保存到本机后，最新照片会立即出现在时间线最上方。图片会在浏览器里适度压缩，不需要后端。
            </p>
          </div>
          <UploadPetPhotoForm />
        </div>
      </section>

      {promotion}
      <DiaryBackupPanel />
      {notes}
    </div>
  );
}
