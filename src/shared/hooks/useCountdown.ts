import { useEffect, useRef, useState } from "react";

export interface CountdownOptions {
  tickMs?: number;
  resolutionMs?: number;
}

export function useCountdown(
  durationMs: number,
  onExpire: () => void,
  paused = false,
  { tickMs = 100, resolutionMs = 1 }: CountdownOptions = {},
): number {
  const [remainingMs, setRemainingMs] = useState(durationMs);
  const onExpireRef = useRef(onExpire);
  const expiredRef = useRef(false);
  const durationRef = useRef(durationMs);
  const remainingRef = useRef(durationMs);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (durationRef.current !== durationMs) {
      durationRef.current = durationMs;
      remainingRef.current = durationMs;
      expiredRef.current = false;
      setRemainingMs(durationMs);
    }
    const displayTime = (remaining: number) => Math.ceil(remaining / resolutionMs) * resolutionMs;
    if (paused) {
      setRemainingMs(displayTime(remainingRef.current));
      return;
    }

    const deadline = performance.now() + remainingRef.current;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, deadline - performance.now());
      setRemainingMs(displayTime(remaining));
      if (remaining === 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current();
      }
    }, tickMs);
    return () => {
      remainingRef.current = Math.max(0, deadline - performance.now());
      window.clearInterval(interval);
    };
  }, [durationMs, paused, resolutionMs, tickMs]);

  return remainingMs;
}
