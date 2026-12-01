import { useCallback, useEffect, useRef, type RefObject } from "react";
import { getIntroScrollTarget } from "./collectionIntroGeometry";
import { animateIntroScroll } from "./animateIntroScroll";

/** Settle a released intro gesture; never intercept scrolling within the game list. */
export function useIntroSnap(enabled: boolean, gamesRef: RefObject<HTMLElement | null>) {
  const scrollToGamesRef = useRef(() => {});
  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    let armed = false;
    let touching = false;
    let direction = 1;
    let previousY = window.scrollY;
    let cancelScroll = () => {};
    const startScroll = (target: number) => {
      cancelScroll();
      armed = false;
      window.clearTimeout(timer);
      cancelScroll = animateIntroScroll(target, () => (
        (gamesRef.current?.getBoundingClientRect().width ?? 0) > 0
      ));
    };
    scrollToGamesRef.current = () => {
      const games = gamesRef.current;
      if (games) startScroll(getIntroScrollTarget(games));
    };

    const settle = () => {
      timer = 0;
      if (!armed || touching) return;
      armed = false;
      const games = gamesRef.current;
      if (!games) return;
      const target = getIntroScrollTarget(games);
      const position = window.scrollY;
      if (position <= 0 || position >= target || target <= 0) return;
      const threshold = Math.min(80, target * 0.18);
      const open = direction > 0 ? position >= threshold : position > target - threshold;
      startScroll(open ? target : 0);
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (armed && !touching) timer = window.setTimeout(settle, 70);
    };
    const onScroll = () => {
      if (armed && window.scrollY !== previousY) direction = Math.sign(window.scrollY - previousY);
      previousY = window.scrollY;
      schedule();
    };
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      cancelScroll();
      armed = true;
      previousY = window.scrollY;
      direction = Math.sign(event.deltaY);
      schedule();
    };
    const onTouchStart = () => {
      cancelScroll();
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
      cancelScroll();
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
      cancelScroll();
      scrollToGamesRef.current = () => {};
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
      window.removeEventListener("keydown", onKey);
    };
  }, [enabled, gamesRef]);
  return useCallback(() => scrollToGamesRef.current(), []);
}
