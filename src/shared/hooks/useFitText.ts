import { useLayoutEffect, useRef } from "react";

/** Shrink overflowing text to its available width; restore its CSS size when it fits. */
export function useFitText<T extends HTMLElement>(text: string) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    let disposed = false;
    const fit = () => {
      if (disposed) return;
      element.style.removeProperty("font-size");
      const width = element.clientWidth;
      if (width <= 0 || element.scrollWidth <= width) return;
      const base = Number.parseFloat(getComputedStyle(element).fontSize);
      if (!Number.isFinite(base)) return;
      let size = base;
      // Font hinting and pixel rounding can leave a small residual overflow.
      for (let attempt = 0; attempt < 4 && element.scrollWidth > width; attempt++) {
        size = Math.max(1, Math.floor(size * (width - 1) / element.scrollWidth * 100) / 100);
        element.style.fontSize = `${size}px`;
      }
    };
    fit();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    observer?.observe(element);
    window.addEventListener("resize", fit);
    document.fonts?.addEventListener("loadingdone", fit);
    void document.fonts?.ready.then(fit);
    return () => {
      disposed = true;
      observer?.disconnect();
      window.removeEventListener("resize", fit);
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, [text]);
  return ref;
}
