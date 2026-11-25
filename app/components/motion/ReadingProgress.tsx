"use client";

import { useEffect, useRef } from "react";

// Thin bar along the top edge with a paw that walks while the reader scrolls.
export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let raf = 0;
    let walkTimer: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      element.style.setProperty("--progress", progress.toFixed(4));
    };

    const handleScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
      element.dataset.walking = "";
      clearTimeout(walkTimer);
      walkTimer = setTimeout(() => {
        delete element.dataset.walking;
      }, 160);
    };

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      cancelAnimationFrame(raf);
      clearTimeout(walkTimer);
    };
  }, []);

  return (
    <div ref={ref} className="reading-progress" aria-hidden="true">
      <div className="reading-progress-bar" />
      <div className="reading-progress-paw-track">
        <span className="reading-progress-paw paw-shape" />
      </div>
    </div>
  );
}
