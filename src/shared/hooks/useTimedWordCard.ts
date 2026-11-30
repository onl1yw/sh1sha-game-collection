import { useCallback, useRef, useState } from "react";

import type { SwipeWordCardHandle, SwipeWordOutcome } from "../ui/SwipeWordCard";
import { useCountdown, type CountdownOptions } from "./useCountdown";

export interface TimedWordCardOptions {
  durationMs: number;
  paused: boolean;
  onOutcome: (outcome: SwipeWordOutcome, remainingMs: number) => void;
  onExpire: () => void;
  countdownOptions?: CountdownOptions;
}

export function useTimedWordCard({
  durationMs, paused, onOutcome, onExpire, countdownOptions,
}: TimedWordCardOptions) {
  const cardRef = useRef<SwipeWordCardHandle>(null);
  const cardExitingRef = useRef(false);
  const deferredExpireRef = useRef(false);
  const [cardExiting, setCardExiting] = useState(false);

  const handleExpire = useCallback(() => {
    if (cardExitingRef.current) {
      deferredExpireRef.current = true;
      return;
    }
    onExpire();
  }, [onExpire]);
  const remainingMs = useCountdown(durationMs, handleExpire, paused, countdownOptions);
  const handleTransitionChange = useCallback((transitioning: boolean) => {
    cardExitingRef.current = transitioning;
    setCardExiting(transitioning);
  }, []);

  const handleOutcome = (outcome: SwipeWordOutcome) => {
    const expiredDuringTransition = deferredExpireRef.current;
    deferredExpireRef.current = false;
    // Commit an accepted swipe before expiry can unmount the current screen.
    onOutcome(outcome, expiredDuringTransition ? 0 : remainingMs);
    if (expiredDuringTransition) onExpire();
  };
  const disabled = paused || remainingMs === 0;

  return {
    remainingMs,
    cardProps: {
      ref: cardRef,
      disabled,
      onOutcome: handleOutcome,
      onTransitionChange: handleTransitionChange,
    },
    controlsProps: {
      disabled: cardExiting || disabled,
      onSkip: () => cardRef.current?.exit("skipped"),
      onCorrect: () => cardRef.current?.exit("correct"),
    },
  };
}
