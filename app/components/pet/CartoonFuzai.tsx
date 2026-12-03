"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { prefersReducedMotion } from "../motion/effects";

type Heart = {
  id: number;
  x: number;
  drift: number;
  rotate: number;
};

const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

type CartoonFuzaiProps = {
  /** 今日主角使用最新照片记录中的猫名；空相册才使用默认名称 */
  petName?: string;
  /** 首页已经记录的照片数，用来做「今日主角」卡片上的小统计 */
  photoCount?: number;
  /** 记录过的天数 */
  dayCount?: number;
};

// Round-faced blue cat. Blinks and twitches its ears on its own, follows a mouse with
// its eyes, and sends up hearts when tapped.
export function CartoonFuzai({ petName = "猫咪", photoCount = 0, dayCount = 0 }: CartoonFuzaiProps = {}) {
  const faceRef = useRef<HTMLButtonElement>(null);
  const nextHeartId = useRef(0);
  const [hearts, setHearts] = useState<Heart[]>([]);
  const [meowCount, setMeowCount] = useState(0);

  useEffect(() => {
    const face = faceRef.current;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!face || !finePointer.matches || prefersReducedMotion()) return;

    let raf = 0;
    let pointerX = 0;
    let pointerY = 0;

    const update = () => {
      raf = 0;
      const rect = face.getBoundingClientRect();
      const dx = pointerX - (rect.left + rect.width / 2);
      const dy = pointerY - (rect.top + rect.height / 2);
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(distance / 120, 1);
      face.style.setProperty("--look-x", `${((dx / distance) * 3 * reach).toFixed(2)}px`);
      face.style.setProperty("--look-y", `${((dy / distance) * 2.5 * reach).toFixed(2)}px`);
    };

    const handleMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!raf) raf = requestAnimationFrame(update);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handleMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  function handlePet() {
    setMeowCount((count) => count + 1);
    if (prefersReducedMotion()) return;

    faceRef.current?.animate(
      [{ scale: "1" }, { scale: "1.14 0.86" }, { scale: "0.94 1.06" }, { scale: "1" }],
      { duration: 480, easing: "ease-out" },
    );

    const batch = Array.from({ length: 3 }, () => ({
      id: nextHeartId.current++,
      x: 20 + Math.random() * 60,
      drift: (Math.random() - 0.5) * 36,
      rotate: (Math.random() - 0.5) * 40,
    }));
    setHearts((current) => [...current.slice(-9), ...batch]);
  }

  function removeHeart(id: number) {
    setHearts((current) => current.filter((heart) => heart.id !== id));
  }

  return (
    <div className="fuzai-card" aria-label="猫咪卡通头像">
      <span className="xhs-sparkle xhs-sparkle-one" aria-hidden="true" />
      <span className="xhs-sparkle xhs-sparkle-two" aria-hidden="true" />
      <button ref={faceRef} type="button" className="fuzai-face" aria-label="摸摸猫咪" onClick={handlePet}>
        <svg className="fuzai-face-svg" viewBox="0 0 112 104" aria-hidden="true">
          <circle cx="56" cy="55" r="46" fill="#edf5f5" />
          <g className="fuzai-ear fuzai-ear-left">
            <path d="M21 43 22 17Q22 11 27 15L45 34Z" fill="#91a8bb" stroke="#455e74" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M27 33V22L38 34Z" fill="#e2b5b5" />
          </g>
          <g className="fuzai-ear fuzai-ear-right">
            <path d="m91 43-1-26q0-6-5-2L67 34Z" fill="#91a8bb" stroke="#455e74" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M85 33V22L74 34Z" fill="#e2b5b5" />
          </g>
          <path
            d="M21 40C28 31 41 28 56 28s28 3 35 12c7 8 11 18 10 28-1 17-18 27-45 27S12 85 11 68c-1-10 3-20 10-28Z"
            fill="#91a8bb"
            stroke="#455e74"
            strokeWidth="2.4"
          />
          <path d="M18 73c8 11 21 16 38 16s30-5 38-16c-4 14-18 22-38 22S22 87 18 73Z" fill="#7e97ad" />
          <path d="M47 34 49 40m7-8v7m9-5-2 6" fill="none" stroke="#718ba2" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="28" cy="70" rx="9" ry="4.5" fill="#d7b2bd" opacity=".7" />
          <ellipse cx="84" cy="70" rx="9" ry="4.5" fill="#d7b2bd" opacity=".7" />
          <g className="fuzai-eye">
            <ellipse cx="38" cy="56" rx="8.5" ry="10" fill="#f5d18a" stroke="#455e74" strokeWidth="1.8" />
            <g className="fuzai-pupil">
              <ellipse cx="38" cy="57" rx="3.5" ry="6.5" fill="#2f4355" />
              <circle cx="36.5" cy="53" r="1.8" fill="#fffaf0" />
            </g>
          </g>
          <g className="fuzai-eye">
            <ellipse cx="74" cy="56" rx="8.5" ry="10" fill="#f5d18a" stroke="#455e74" strokeWidth="1.8" />
            <g className="fuzai-pupil">
              <ellipse cx="74" cy="57" rx="3.5" ry="6.5" fill="#2f4355" />
              <circle cx="72.5" cy="53" r="1.8" fill="#fffaf0" />
            </g>
          </g>
          <ellipse cx="49" cy="72" rx="10" ry="7" fill="#dce6ed" />
          <ellipse cx="63" cy="72" rx="10" ry="7" fill="#dce6ed" />
          <path d="M52 66q4-2 8 0l-4 4Z" fill="#9e6f7d" stroke="#805a68" strokeWidth="1" strokeLinejoin="round" />
          <path d="M56 70v4m-9 1q5 5 9-1 4 6 9 1" fill="none" stroke="#455e74" strokeWidth="1.8" strokeLinecap="round" />
          <path d="m14 64 14 3m-15 7 15-1m70-9-14 3m15 7-15-1" fill="none" stroke="#526c81" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {hearts.map((heart) => (
          <span
            key={heart.id}
            className="fuzai-heart"
            aria-hidden="true"
            style={
              {
                "--heart-x": `${heart.x}%`,
                "--heart-drift": `${heart.drift}px`,
                "--heart-rotate": `${heart.rotate}deg`,
              } as CSSProperties
            }
            onAnimationEnd={() => removeHeart(heart.id)}
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d={HEART_PATH} />
            </svg>
          </span>
        ))}
      </button>
      {meowCount > 0 ? (
        <span key={meowCount} className="fuzai-meow" aria-hidden="true">
          喵~
        </span>
      ) : null}
      <div className="min-w-0 flex-1 sm:pr-20">
        <div className="flex items-center gap-2">
          <p className="xhs-pill w-fit bg-[#F8D5C4] text-xs font-black text-rose-700">今日主角</p>
          <span className="text-[11px] font-black tracking-wider text-emerald-800/55">No.001</span>
        </div>
        <p className="mt-1.5 break-words text-2xl font-black text-slate-950">{petName}</p>
        <p className="mt-1 text-xs font-semibold text-slate-500">首席治愈官 · 今天也想被好好记录</p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="xhs-pill bg-white/85 text-[11px] font-bold text-slate-600">照片 {photoCount} 张</span>
          <span className="xhs-pill bg-white/85 text-[11px] font-bold text-slate-600">记录 {dayCount} 天</span>
          <span className="xhs-pill bg-white/85 text-[11px] font-bold text-slate-600">心情 晴</span>
        </div>
      </div>

      {/* 右侧印章：把卡片右边收住，别让它空着 */}
      <div
        className="pointer-events-none absolute right-5 top-1/2 hidden -translate-y-1/2 rotate-[-8deg] sm:block"
        aria-hidden="true"
      >
        <div className="grid place-items-center gap-1 rounded-lg border-2 border-dashed border-rose-300/80 px-3 py-2">
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-rose-400">
            <ellipse cx="12" cy="16" rx="5" ry="4" />
            <circle cx="7" cy="10" r="2" />
            <circle cx="17" cy="10" r="2" />
            <circle cx="5" cy="14" r="1.5" />
            <circle cx="19" cy="14" r="1.5" />
          </svg>
          <p className="text-[10px] font-black tracking-[0.18em] text-rose-400">已认证</p>
        </div>
      </div>
    </div>
  );
}
