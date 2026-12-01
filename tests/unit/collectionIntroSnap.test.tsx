/** @vitest-environment jsdom */
import { act, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useIntroSnap } from "../../src/features/game-collection/useIntroSnap";

let container: HTMLDivElement;
let root: Root;
let reducedMotion = false;
let scrollTo: ReturnType<typeof vi.fn>;

function Fixture({ enabled = true }: { enabled?: boolean }) {
  const games = useRef<HTMLElement>(null);
  useIntroSnap(enabled, games);
  return <section ref={games} aria-label="Games" style={{ scrollMarginTop: 200 }} />;
}
function scroll(y: number) {
  Object.defineProperty(window, "scrollY", { configurable: true, value: y });
  window.dispatchEvent(new Event("scroll"));
}
function wheel(deltaY: number) {
  window.dispatchEvent(new WheelEvent("wheel", { deltaY }));
}
function settle() { act(() => vi.advanceTimersByTime(700)); }

beforeEach(() => {
  vi.useFakeTimers();
  reducedMotion = false;
  scrollTo = vi.fn();
  vi.stubGlobal("scrollTo", scrollTo);
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: reducedMotion })));
  scroll(0);
  container = document.createElement("div"); document.body.append(container);
  root = createRoot(container);
  act(() => root.render(<Fixture />));
  container.querySelector("section")!.getBoundingClientRect = () => ({
    top: 840 - window.scrollY, width: 300,
  }) as DOMRect;
});
afterEach(() => {
  act(() => root.unmount()); container.remove();
  vi.unstubAllGlobals(); vi.useRealTimers(); scroll(0);
});

describe("collection intro gesture settling", () => {
  it("completes a deliberate downward gesture below the sticky header", () => {
    wheel(100); scroll(100);
    act(() => vi.advanceTimersByTime(69));
    expect(scrollTo).not.toHaveBeenCalled();
    settle();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 640, behavior: "instant" });
    const calls = scrollTo.mock.calls.length;
    expect(calls).toBeGreaterThan(1);
    scroll(400); settle();
    expect(scrollTo).toHaveBeenCalledTimes(calls);
  });

  it("returns a short gesture to the centered intro", () => {
    wheel(20); scroll(20); settle();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "instant" });
  });

  it("waits for the finger to release before finishing a swipe", () => {
    window.dispatchEvent(new Event("touchstart"));
    scroll(100); settle();
    expect(scrollTo).not.toHaveBeenCalled();
    window.dispatchEvent(new Event("touchend")); settle();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 640, behavior: "instant" });
  });

  it("does not settle a cancelled touch", () => {
    window.dispatchEvent(new Event("touchstart")); scroll(100);
    window.dispatchEvent(new Event("touchcancel")); settle();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("can return to the intro on a deliberate upward gesture", () => {
    scroll(640); wheel(-100); scroll(530); settle();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "instant" });
  });

  it("leaves the game list and programmatic scrolling alone", () => {
    scroll(200); settle();
    expect(scrollTo).not.toHaveBeenCalled();
    wheel(200); scroll(850); settle();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("supports keyboard scrolling and reduced motion", () => {
    reducedMotion = true;
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown" }));
    scroll(150); settle();
    expect(scrollTo).toHaveBeenCalledWith({ top: 640, behavior: "instant" });
  });

  it("cancels a pending settle when the intro is disabled", () => {
    wheel(100); scroll(100);
    act(() => root.render(<Fixture enabled={false} />)); settle();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("interrupts automatic motion as soon as the user touches the page", () => {
    wheel(100); scroll(100);
    act(() => vi.advanceTimersByTime(200));
    expect(scrollTo.mock.lastCall?.[0].top).toBeGreaterThan(100);
    expect(scrollTo.mock.lastCall?.[0].top).toBeLessThan(640);
    const calls = scrollTo.mock.calls.length;
    window.dispatchEvent(new Event("touchstart")); settle();
    expect(scrollTo).toHaveBeenCalledTimes(calls);
  });

  it("cancels an active animation on unmount", () => {
    wheel(100); scroll(100);
    act(() => vi.advanceTimersByTime(200));
    const calls = scrollTo.mock.calls.length;
    act(() => root.render(<Fixture enabled={false} />)); settle();
    expect(scrollTo).toHaveBeenCalledTimes(calls);
  });

  it("stops scrolling when settings hide the collection", () => {
    wheel(100); scroll(100);
    act(() => vi.advanceTimersByTime(200));
    const calls = scrollTo.mock.calls.length;
    container.querySelector("section")!.getBoundingClientRect = () => ({ width: 0 }) as DOMRect;
    settle();
    expect(scrollTo).toHaveBeenCalledTimes(calls);
  });
});
