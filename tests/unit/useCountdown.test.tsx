/** @vitest-environment jsdom */

import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useCountdown, type CountdownOptions } from "../../src/shared/hooks/useCountdown";
import { formatDuration } from "../../src/shared/lib/formatDuration";

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.useFakeTimers();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

describe("shared countdown", () => {
  it("preserves time between ticks across a long pause and expires once", () => {
    const onExpire = vi.fn();
    renderTimer({ onExpire });
    advance(1_250);
    expect(remaining()).toBe(8_800);
    renderTimer({ onExpire, paused: true });
    expect(remaining()).toBe(8_750);
    advance(60_000);
    expect(remaining()).toBe(8_750);
    expect(onExpire).not.toHaveBeenCalled();
    renderTimer({ onExpire });
    advance(8_700);
    expect(remaining()).toBe(50);
    expect(onExpire).not.toHaveBeenCalled();
    advance(100);
    expect(remaining()).toBe(0);
    expect(onExpire).toHaveBeenCalledOnce();
    renderTimer({ onExpire, paused: true });
    renderTimer({ onExpire });
    advance(20_000);
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it("rounds displayed seconds without rounding away the remaining budget", () => {
    const onExpire = vi.fn();
    const props = { onExpire, options: { tickMs: 200, resolutionMs: 1000 } };
    renderTimer(props);
    advance(1_250);
    expect(remaining()).toBe(9_000);
    expect(container.querySelector("time")?.textContent).toBe("0:09");
    renderTimer({ ...props, paused: true });
    advance(60_000);
    renderTimer(props);
    advance(8_800);
    expect(onExpire).toHaveBeenCalledOnce();
    expect(remaining()).toBe(0);
  });

  it("uses the latest expiry callback without restarting the clock", () => {
    const original = vi.fn();
    const latest = vi.fn();
    renderTimer({ onExpire: original });
    advance(5_000);
    renderTimer({ onExpire: latest });
    advance(5_000);
    expect(original).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledOnce();
  });

  it("starts a new budget when duration changes, including while paused", () => {
    const onExpire = vi.fn();
    renderTimer({ durationMs: 1_000, onExpire });
    advance(1_000);
    expect(onExpire).toHaveBeenCalledOnce();
    renderTimer({ durationMs: 3_000, paused: true, onExpire });
    expect(remaining()).toBe(3_000);
    advance(10_000);
    expect(onExpire).toHaveBeenCalledOnce();
    renderTimer({ durationMs: 3_000, onExpire });
    advance(3_000);
    expect(onExpire).toHaveBeenCalledTimes(2);
  });

  it("does not start while paused and releases its interval on unmount", () => {
    const onExpire = vi.fn();
    renderTimer({ paused: true, onExpire });
    expect(vi.getTimerCount()).toBe(0);
    advance(20_000);
    expect(remaining()).toBe(10_000);
    renderTimer({ onExpire });
    expect(vi.getTimerCount()).toBe(1);
    act(() => root.render(null));
    expect(vi.getTimerCount()).toBe(0);
    advance(20_000);
    expect(onExpire).not.toHaveBeenCalled();
  });
});

interface TimerProps {
  durationMs?: number;
  paused?: boolean;
  onExpire: () => void;
  options?: CountdownOptions;
}

function Timer({ durationMs = 10_000, paused = false, onExpire, options }: TimerProps) {
  const remainingMs = useCountdown(durationMs, onExpire, paused, options);
  return <><output>{remainingMs}</output><time>{formatDuration(remainingMs)}</time></>;
}

function renderTimer(props: TimerProps): void {
  act(() => root.render(<StrictMode><Timer {...props} /></StrictMode>));
}

function remaining(): number {
  return Number(container.querySelector("output")?.textContent);
}

function advance(milliseconds: number): void {
  act(() => vi.advanceTimersByTime(milliseconds));
}
