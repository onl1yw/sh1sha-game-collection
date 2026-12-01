import { Check, X } from "lucide-react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type AnimationEvent,
  type PointerEvent,
} from "react";

import { useFitText } from "../hooks/useFitText";
import styles from "./SwipeWordCard.module.css";

export type SwipeWordOutcome = "correct" | "skipped";

export interface SwipeWordCardHandle {
  exit: (outcome: SwipeWordOutcome) => void;
}

export interface SwipeWordCardProps {
  word: { id: string; text: string };
  prompt: string;
  disabled?: boolean;
  onOutcome: (outcome: SwipeWordOutcome) => void;
  onTransitionChange?: (transitioning: boolean) => void;
}

export const SwipeWordCard = forwardRef<SwipeWordCardHandle, SwipeWordCardProps>(
  function SwipeWordCard({
    word, prompt, disabled = false, onOutcome, onTransitionChange,
  }, ref) {
    const pointerRef = useRef<{ id: number; originX: number } | null>(null);
    const offsetRef = useRef(0);
    const exitOutcomeRef = useRef<SwipeWordOutcome | null>(null);
    const [offset, setOffset] = useState(0);
    const [exitOutcome, setExitOutcome] = useState<SwipeWordOutcome | null>(null);
    const [exitingWord, setExitingWord] = useState<SwipeWordCardProps["word"] | null>(null);
    const displayedWord = exitingWord ?? word;
    const wordRef = useFitText<HTMLElement>(displayedWord.text);

    const resetPointer = useCallback(() => {
      pointerRef.current = null;
      offsetRef.current = 0;
      setOffset(0);
    }, []);

    useEffect(() => {
      if (disabled && !exitOutcomeRef.current) resetPointer();
    }, [disabled, resetPointer]);

    const startExit = useCallback((outcome: SwipeWordOutcome) => {
      if (disabled || exitOutcomeRef.current) return;
      pointerRef.current = null;
      exitOutcomeRef.current = outcome;
      setExitingWord(word);
      setExitOutcome(outcome);
      onTransitionChange?.(true);
    }, [disabled, onTransitionChange, word]);

    useImperativeHandle(ref, () => ({ exit: startExit }), [startExit]);

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
      if (disabled || exitOutcomeRef.current || pointerRef.current
        || event.button !== 0 || event.isPrimary === false) return;
      pointerRef.current = { id: event.pointerId, originX: event.clientX };
      event.currentTarget.setPointerCapture(event.pointerId);
    };
    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
      const pointer = pointerRef.current;
      if (!pointer || pointer.id !== event.pointerId || disabled) return;
      const nextOffset = event.clientX - pointer.originX;
      offsetRef.current = nextOffset;
      setOffset(nextOffset);
    };
    const finishPointer = (event: PointerEvent<HTMLDivElement>) => {
      if (pointerRef.current?.id !== event.pointerId) return;
      const outcome = swipeOutcome(offsetRef.current);
      if (disabled || !outcome) resetPointer();
      else startExit(outcome);
    };
    const cancelPointer = (event: PointerEvent<HTMLDivElement>) => {
      if (pointerRef.current?.id === event.pointerId) resetPointer();
    };
    const finishExit = (event: AnimationEvent<HTMLDivElement>) => {
      const outcome = exitOutcomeRef.current;
      if (event.target !== event.currentTarget || !outcome) return;
      exitOutcomeRef.current = null;
      setExitOutcome(null);
      setExitingWord(null);
      resetPointer();
      onTransitionChange?.(false);
      onOutcome(outcome);
    };

    const direction = offset > 8 ? "correct" : offset < -8 ? "skipped" : "idle";
    const visualDirection = exitOutcome ?? direction;
    return (
      <div
        className={styles.card}
        data-direction={visualDirection}
        data-exiting={exitOutcome ?? undefined}
        data-disabled={disabled || undefined}
        role="group"
        aria-disabled={disabled}
        aria-label={`${displayedWord.text}. Смахните влево для пропуска или вправо, если слово угадано`}
        style={{ translate: `${offset}px 0`, rotate: `${offset / 30}deg` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={cancelPointer}
        onLostPointerCapture={cancelPointer}
        onAnimationEnd={finishExit}
      >
        <span className={styles.feedback} aria-hidden="true">
          {visualDirection === "correct" ? <Check size={42} /> : null}
          {visualDirection === "skipped" ? <X size={42} /> : null}
        </span>
        <p>{prompt}</p>
        <strong ref={wordRef} aria-atomic="true" aria-live="polite">
          {displayedWord.text.split(/(\s+)/).map((part, index) => /^\s+$/.test(part)
            ? part : <span className={styles.wordPart} key={index}>{part}</span>)}
        </strong>
      </div>
    );
  },
);

function swipeOutcome(offset: number): SwipeWordOutcome | null {
  if (offset >= 64) return "correct";
  if (offset <= -64) return "skipped";
  return null;
}
