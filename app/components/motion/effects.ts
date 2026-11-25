// One-shot animations triggered from client components. Every helper is a no-op
// when the user asks the system to reduce motion.

const CONFETTI_COLORS = ["#e8655a", "#fb7185", "#f8d5c4", "#a8d8ea", "#d5c6e0", "#b5e5cf"];
const CONFETTI_SHAPES = ["is-paw paw-shape", "is-dot", "is-strip"];

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function shake(element: Element | null) {
  if (!element || prefersReducedMotion()) return;
  element.animate(
    [
      { translate: "0 0" },
      { translate: "-9px 0" },
      { translate: "8px 0" },
      { translate: "-6px 0" },
      { translate: "4px 0" },
      { translate: "0 0" },
    ],
    { duration: 460, easing: "ease-in-out" },
  );
}

export function pop(element: Element | null) {
  if (!element || prefersReducedMotion()) return;
  element.animate([{ scale: "1" }, { scale: "1.025" }, { scale: "0.99" }, { scale: "1" }], {
    duration: 520,
    easing: "ease-out",
  });
}

export function stamp(element: Element | null) {
  if (!element || prefersReducedMotion()) return;
  element.animate(
    [
      { scale: "1.4", rotate: "-6deg", opacity: 0 },
      { scale: "0.94", rotate: "1deg", opacity: 1, offset: 0.55 },
      { scale: "1", rotate: "0deg", opacity: 1 },
    ],
    { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  );
}

// Throws paws, dots and strips out of `origin`, then lets them fall.
export function burstConfetti(origin: Element | null) {
  if (!origin || prefersReducedMotion()) return;

  const rect = origin.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const count = window.matchMedia("(pointer: coarse)").matches ? 16 : 28;

  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.appendChild(layer);

  let remaining = count;
  const finishPiece = (piece: HTMLElement) => {
    piece.remove();
    remaining -= 1;
    if (remaining === 0) layer.remove();
  };

  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement("span");
    piece.className = `confetti-piece ${CONFETTI_SHAPES[i % CONFETTI_SHAPES.length]}`;
    piece.style.setProperty("--piece-color", CONFETTI_COLORS[i % CONFETTI_COLORS.length]);
    layer.appendChild(piece);

    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.2;
    const speed = 90 + Math.random() * 130;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed;
    const spin = (Math.random() - 0.5) * 600;

    const animation = piece.animate(
      [
        {
          transform: `translate(${x}px, ${y}px) scale(0.3) rotate(0deg)`,
          opacity: 1,
          easing: "cubic-bezier(0.33, 1, 0.68, 1)",
        },
        {
          transform: `translate(${x + dx}px, ${y + dy}px) scale(1) rotate(${spin / 2}deg)`,
          opacity: 1,
          offset: 0.38,
          easing: "cubic-bezier(0.32, 0, 0.67, 0)",
        },
        {
          transform: `translate(${x + dx * 1.25}px, ${y + dy + 190}px) scale(0.9) rotate(${spin}deg)`,
          opacity: 0,
        },
      ],
      { duration: 1100 + Math.random() * 500, fill: "forwards" },
    );
    animation.onfinish = () => finishPiece(piece);
    animation.oncancel = () => finishPiece(piece);
  }
}

// Tosses a card away; resolves when it is gone so callers can navigate afterwards.
export function flyAway(element: Element | null): Promise<void> {
  if (!element || prefersReducedMotion()) return Promise.resolve();
  const animation = element.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: "translateY(-18px) rotate(-2deg) scale(1.02)", opacity: 1, offset: 0.3 },
      { transform: "translateY(90px) rotate(7deg) scale(0.55)", opacity: 0 },
    ],
    { duration: 560, easing: "cubic-bezier(0.5, 0, 0.75, 0)", fill: "forwards" },
  );
  return animation.finished.then(
    () => undefined,
    () => undefined,
  );
}
