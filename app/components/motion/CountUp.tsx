"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./effects";

type CountUpProps = {
  value: number;
  suffix?: string;
  duration?: number;
};

// Renders the final value on the server, then counts up from 0 once it scrolls into view.
export function CountUp({ value, suffix = "", duration = 1200 }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [frame, setFrame] = useState<number | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || value <= 0 || prefersReducedMotion()) return;

    let raf = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();

      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setFrame(progress < 1 ? Math.round(eased * value) : null);
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {frame ?? value}
      {suffix}
    </span>
  );
}
