import type { Metadata } from "next";
import Link from "next/link";
import { MotionLayer } from "./components/motion/MotionLayer";
import { LocalDiaryProvider } from "./components/pet/LocalDiaryProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "猫咪日记",
  description: "为你家的猫咪记录照片和日常，把每一个可爱瞬间保存在自己的浏览器里。",
};

function homeSectionHref(id: string) {
  return `${process.env.NEXT_PUBLIC_SITE_BASE_PATH ?? ""}/#${id}`;
}

function Navbar() {
  return (
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-[#F8D5C4] bg-[#F5F0E8]/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 md:px-8">
        <Link href="/" className="nav-brand flex items-center gap-3">
          <span className="nav-logo flex h-9 w-9 items-center justify-center rounded-md bg-[#E8655A] text-sm font-black text-white shadow-[4px_4px_0_rgba(44,62,80,0.14)]">
            喵
          </span>
          <span className="text-sm font-black text-slate-950">猫咪日记</span>
        </Link>

        <div className="flex items-center gap-2">
          <a
            href={homeSectionHref("gallery")}
            className="nav-link inline-flex rounded-md px-2 py-2 text-xs font-bold text-slate-700 transition [--nav-link-bg:rgba(181,229,207,0.45)] hover:text-emerald-800 sm:px-3 sm:text-sm"
          >
            相册
          </a>
          <a
            href={homeSectionHref("cat-keeper")}
            className="nav-link hidden whitespace-nowrap rounded-md px-3 py-2 text-sm font-bold text-[#a14f25] transition [--nav-link-bg:rgba(253,231,216,0.7)] sm:inline-flex"
          >
            我家猫的日记簿
          </a>
          <Link
            href="/notes"
            className="nav-link hidden rounded-md px-3 py-2 text-sm font-bold text-slate-600 transition [--nav-link-bg:rgba(168,216,234,0.45)] hover:text-sky-900 sm:inline-flex"
          >
            知识日记
          </Link>
          <a
            href={homeSectionHref("upload")}
            className="xhs-button inline-flex h-9 items-center rounded-md px-4 text-sm font-bold text-white transition hover:-translate-y-0.5"
          >
            记一笔
          </a>
        </div>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[#F8D5C4] bg-[#F5F0E8]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between md:px-8">
        <p>© 2026 猫咪日记 · 每只猫咪都值得被记录</p>
        <div className="flex gap-4">
          <a className="footer-link font-semibold transition hover:text-rose-600" href={homeSectionHref("upload")}>
            添加照片
          </a>
          <a className="footer-link font-semibold transition hover:text-emerald-700" href={homeSectionHref("gallery")}>
            浏览时间线
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased" data-scroll-behavior="smooth">
      <body className="flex min-h-full flex-col">
        <MotionLayer />
        <Navbar />
        <main className="flex-1"><LocalDiaryProvider>{children}</LocalDiaryProvider></main>
        <Footer />
      </body>
    </html>
  );
}
