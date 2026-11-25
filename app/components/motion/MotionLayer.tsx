"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "./effects";

const REVEAL_SELECTOR = "[data-reveal]";
const PAW_STEP = 72;
const PAW_LIMIT = 24;

// Mounted once in the root layout. Runs the scroll reveal for every [data-reveal]
// element on any page, and leaves a paw-print trail behind a mouse pointer.
export function MotionLayer() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = document.documentElement;

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          element.style.setProperty("--reveal-delay", `${Math.min(order, 6) * 70}ms`);
          element.dataset.revealState = "in";
          observer.unobserve(element);
          order += 1;
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    // Elements already on screen keep their server-rendered look (the page enter
    // animation covers them); only elements further down wait to be revealed.
    const track = (element: HTMLElement) => {
      if (element.dataset.revealState) return;
      if (element.getBoundingClientRect().top < window.innerHeight) {
        element.dataset.revealState = "skip";
      } else {
        observer.observe(element);
      }
    };

    const trackWithin = (node: Element | Document) => {
      if (node instanceof HTMLElement && node.matches(REVEAL_SELECTOR)) track(node);
      node.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach(track);
    };

    trackWithin(document);
    root.dataset.motion = "ready";

    // Client navigations and router.refresh() insert new content; track it too.
    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) trackWithin(node);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
      delete root.dataset.motion;
    };
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches || prefersReducedMotion()) return;

    const layer = document.createElement("div");
    layer.className = "paw-print-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    let lastX = Number.NaN;
    let lastY = Number.NaN;
    let side = 1;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const { clientX: x, clientY: y } = event;
      if (Number.isNaN(lastX)) {
        lastX = x;
        lastY = y;
        return;
      }

      const dx = x - lastX;
      const dy = y - lastY;
      if (Math.hypot(dx, dy) < PAW_STEP) return;

      // Alternate left and right feet on either side of the movement direction.
      const angle = Math.atan2(dy, dx);
      const paw = document.createElement("span");
      paw.className = "cursor-paw paw-shape";
      paw.style.left = `${x - Math.sin(angle) * 7 * side}px`;
      paw.style.top = `${y + Math.cos(angle) * 7 * side}px`;
      paw.style.rotate = `${angle + Math.PI / 2}rad`;
      paw.addEventListener("animationend", () => paw.remove(), { once: true });
      layer.appendChild(paw);
      if (layer.childElementCount > PAW_LIMIT) layer.firstElementChild?.remove();

      lastX = x;
      lastY = y;
      side *= -1;
    };

    const resetTrail = () => {
      lastX = Number.NaN;
      lastY = Number.NaN;
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", resetTrail);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("mouseleave", resetTrail);
      layer.remove();
    };
  }, []);

  return null;
}
