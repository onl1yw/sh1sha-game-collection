/** Scroll over 520 ms with zero speed/acceleration at both ends; returns cancel. */
export function animateIntroScroll(target: number, isActive: () => boolean): () => void {
  const start = window.scrollY;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(target - start) < 1) {
    window.scrollTo({ top: target, behavior: "instant" });
    return () => {};
  }

  let frame = 0;
  const startedAt = performance.now();
  const step = (now: number) => {
    if (!isActive()) return;
    const progress = Math.min(1, Math.max(0, (now - startedAt) / 520));
    const eased = progress ** 3 * (progress * (progress * 6 - 15) + 10);
    window.scrollTo({ top: start + (target - start) * eased, behavior: "instant" });
    if (progress < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
  return () => cancelAnimationFrame(frame);
}
