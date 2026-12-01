import { useEffect, type RefObject } from "react";

/** Settle a released intro gesture; never intercept scrolling within the game list. */
export function useIntroSnap(enabled: boolean, gamesRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    let armed = false;
    let touching = false;
    let direction = 1;
    let previousY = window.scrollY;

    const settle = () => {
      timer = 0;
      if (!armed || touching) return;
      armed = false;
      const games = gamesRef.current;
      if (!games) return;
      const rect = games.getBoundingClientRect();
      if (rect.width === 0) return;
      const margin = Number.parseFloat(getComputedStyle(games).scrollMarginTop) || 0;
      const target = rect.top + window.scrollY - margin;
      const position = window.scrollY;
      if (position <= 0 || position >= target || target <= 0) return;
      const threshold = Math.min(80, target * 0.18);
      const open = direction > 0 ? position >= threshold : position > target - threshold;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: open ? target : 0, behavior: reducedMotion ? "instant" : "smooth" });
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (armed && !touching) timer = window.setTimeout(settle, 120);
    };
    const onScroll = () => {
      if (armed && window.scrollY !== previousY) direction = Math.sign(window.scrollY - previousY);
      previousY = window.scrollY;
      schedule();
    };
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      armed = true;
      previousY = window.scrollY;
      direction = Math.sign(event.deltaY);
      schedule();
    };
    const onTouchStart = () => {
      touching = true;
      armed = true;
      previousY = window.scrollY;
      window.clearTimeout(timer);
    };
    const onTouchEnd = () => { touching = false; schedule(); };
    const onTouchCancel = () => { touching = false; armed = false; window.clearTimeout(timer); };
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey
        || (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]"))) return;
      if (!["ArrowDown", "ArrowUp", "PageDown", "PageUp", " ", "Home", "End"].includes(event.key)) return;
      armed = true;
      previousY = window.scrollY;
      direction = ["ArrowUp", "PageUp", "Home"].includes(event.key) || (event.key === " " && event.shiftKey) ? -1 : 1;
      schedule();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchCancel, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
      window.removeEventListener("keydown", onKey);
    };
  }, [enabled, gamesRef]);
}
