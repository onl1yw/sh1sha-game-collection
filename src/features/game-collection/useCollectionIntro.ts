import { useLayoutEffect, type RefObject } from "react";
import { getIntroTitleOffset } from "./collectionIntroOffset";
import { getIntroScrollTarget } from "./collectionIntroGeometry";

/** Move centered title lines into a left-aligned sticky header without reflow. */
export function useCollectionIntro(
  enabled: boolean,
  titleRef: RefObject<HTMLHeadingElement | null>,
  spacerRef: RefObject<HTMLDivElement | null>,
  restoreScroll?: { x: number; y: number },
) {
  useLayoutEffect(() => {
    const title = titleRef.current;
    const spacer = spacerRef.current;
    const bar = title?.closest<HTMLElement>('[data-ui="app-bar"]');
    const main = bar?.parentElement;
    const viewport = main?.parentElement;
    if (!enabled || !title || !spacer || !bar || !main || !viewport) return;

    let frame = 0;
    let shiftX = 0;
    let shiftY = 0;
    let distance = 1;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const words = Array.from(title.querySelectorAll<HTMLElement>('[data-intro-word]'));
    let lineOffsets: Array<{ word: HTMLElement; x: number }> = [];
    const update = () => {
      frame = 0;
      const progress = Math.min(1, Math.max(0, window.scrollY / distance));
      const y = getIntroTitleOffset(progress, shiftY, reducedMotion?.matches);
      title.style.transform = `translate(${shiftX * (1 - progress)}px, ${y}px)`;
      for (const { word, x } of lineOffsets) {
        word.style.transform = `translateX(${x * (1 - progress)}px)`;
      }
    };
    const measure = () => {
      title.style.transform = "";
      words.forEach((word) => { word.style.transform = ""; });
      const rect = title.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      if (rect.width === 0 || barRect.height === 0) return;
      const pageStyle = getComputedStyle(viewport);
      const top = Number.parseFloat(pageStyle.paddingTop) || 0;
      const bottom = Number.parseFloat(pageStyle.paddingBottom) || 0;
      const gap = Number.parseFloat(getComputedStyle(main).rowGap) || 0;
      const height = Math.max(0, window.innerHeight - top - bottom - barRect.height - gap);
      spacer.style.height = `${height}px`;
      main.style.setProperty("--collection-header-height", `${barRect.height + gap}px`);
      const games = spacer.nextElementSibling;
      distance = Math.max(1, games ? getIntroScrollTarget(games) : height);
      shiftX = (window.innerWidth - rect.width) / 2 - rect.left;
      const restingTop = rect.top + top - barRect.top;
      shiftY = Math.max(0, (window.innerHeight - rect.height) / 2 - restingTop);
      const lines: Array<{ top: number; left: number; right: number; words: HTMLElement[] }> = [];
      for (const word of words) {
        const bounds = word.getBoundingClientRect();
        const line = lines.find((candidate) => Math.abs(candidate.top - bounds.top) < 1);
        if (line) {
          line.right = bounds.right;
          line.words.push(word);
        } else {
          lines.push({ top: bounds.top, left: bounds.left, right: bounds.right, words: [word] });
        }
      }
      lineOffsets = lines.flatMap((line) => line.words.map((word) => ({
        word, x: (rect.width - (line.right - line.left)) / 2,
      })));
      update();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(title);
    observer?.observe(bar);
    words.forEach((word) => observer?.observe(word));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    if (restoreScroll) {
      window.scrollTo({ left: restoreScroll.x, top: restoreScroll.y, behavior: "instant" });
      update();
    }
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      title.style.transform = "";
      words.forEach((word) => { word.style.transform = ""; });
      spacer.style.height = "";
      main.style.removeProperty("--collection-header-height");
    };
  }, [enabled, titleRef, spacerRef, restoreScroll]);
}
