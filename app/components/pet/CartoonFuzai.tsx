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

// CSS-drawn 福仔. Blinks and twitches its ears on its own, follows a mouse with
// its eyes, and sends up hearts when tapped.
export function CartoonFuzai() {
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
    <div className="fuzai-card" aria-label="福仔卡通头像">
      <span className="xhs-sparkle xhs-sparkle-one" aria-hidden="true" />
      <span className="xhs-sparkle xhs-sparkle-two" aria-hidden="true" />
      <button ref={faceRef} type="button" className="fuzai-face" aria-label="摸摸福仔" onClick={handlePet}>
        <span className="fuzai-ear fuzai-ear-left" />
        <span className="fuzai-ear fuzai-ear-right" />
        <span className="fuzai-eye fuzai-eye-left" />
        <span className="fuzai-eye fuzai-eye-right" />
        <span className="fuzai-nose" />
        <span className="fuzai-mouth" />
        <span className="fuzai-whisker fuzai-whisker-left-one" />
        <span className="fuzai-whisker fuzai-whisker-left-two" />
        <span className="fuzai-whisker fuzai-whisker-right-one" />
        <span className="fuzai-whisker fuzai-whisker-right-two" />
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
      <div>
        <p className="xhs-pill w-fit bg-[#F8D5C4] text-xs font-black text-rose-700">今日主角</p>
        <p className="mt-1 text-2xl font-black text-slate-950">福仔</p>
      </div>
    </div>
  );
}
