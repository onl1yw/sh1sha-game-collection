/** @vitest-environment jsdom */

import { act, createRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  SwipeWordCard, type SwipeWordCardHandle, type SwipeWordCardProps,
} from "../../src/shared/ui/SwipeWordCard";

let container: HTMLDivElement;
let root: Root;
const firstWord = { id: "first", text: "Каскадёр" };
const nextWord = { id: "next", text: "Режиссёр" };

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("shared swipe word card", () => {
  it.each([
    { endX: 164, endY: 0, outcome: "correct" },
    { endX: 36, endY: 0, outcome: "skipped" },
    { endX: 164, endY: 240, outcome: "correct" },
    { endX: 164, endY: -240, outcome: "correct" },
    { endX: 36, endY: 240, outcome: "skipped" },
    { endX: 36, endY: -240, outcome: "skipped" },
  ] as const)("commits $outcome at ($endX, $endY) after animation and preserves the outgoing word", ({ endX, endY, outcome }) => {
    const onOutcome = vi.fn();
    const onTransitionChange = vi.fn();
    const props = { onOutcome, onTransitionChange };
    const card = renderCard(props);
    act(() => {
      pointer(card, "pointerdown", 100);
      pointer(card, "pointermove", endX, { clientY: endY });
    });
    expect(card.dataset.direction).toBe(outcome);
    act(() => pointer(card, "pointerup", endX, { clientY: endY }));
    expect(card.dataset.exiting).toBe(outcome);
    expect(onOutcome).not.toHaveBeenCalled();
    expect(onTransitionChange).toHaveBeenCalledWith(true);

    renderCard({ ...props, word: nextWord });
    expect(card.querySelector("strong")?.textContent).toBe(firstWord.text);
    act(() => {
      card.querySelector("strong")?.dispatchEvent(new Event("animationend", { bubbles: true }));
      card.querySelector("strong")?.dispatchEvent(new Event("webkitAnimationEnd", { bubbles: true }));
    });
    expect(onOutcome).not.toHaveBeenCalled();
    finishAnimation(card);
    expect(onOutcome).toHaveBeenCalledExactlyOnceWith(outcome);
    expect(onTransitionChange.mock.calls).toEqual([[true], [false]]);
    expect(card.dataset.direction).toBe("idle");
    expect(card.querySelector("strong")?.textContent).toBe(nextWord.text);
    expect(card.querySelector("strong")?.getAttribute("aria-live")).toBe("polite");
  });

  it.each([37, 163])("resets an incomplete swipe ending at %s", (endX) => {
    const onOutcome = vi.fn();
    const onTransitionChange = vi.fn();
    const card = renderCard({ onOutcome, onTransitionChange });
    swipe(card, endX);
    finishAnimation(card);
    expect(onOutcome).not.toHaveBeenCalled();
    expect(onTransitionChange).not.toHaveBeenCalled();
    expect(card.dataset.direction).toBe("idle");
    expect(card.style.translate).toBe("0px 0");
  });

  it.each(["pointercancel", "lostpointercapture"])("discards a gesture on %s", (eventType) => {
    const onOutcome = vi.fn();
    const card = renderCard({ onOutcome });
    act(() => {
      pointer(card, "pointerdown", 100);
      pointer(card, "pointermove", 220);
      pointer(card, eventType, 220);
      pointer(card, "pointerup", 220);
    });
    finishAnimation(card);
    expect(onOutcome).not.toHaveBeenCalled();
    expect(card.dataset.direction).toBe("idle");
  });

  it("ignores secondary pointers and non-primary mouse buttons", () => {
    const onOutcome = vi.fn();
    const card = renderCard({ onOutcome });
    act(() => {
      pointer(card, "pointerdown", 100, { button: 2 });
      pointer(card, "pointermove", 220);
      pointer(card, "pointerup", 220);
      pointer(card, "pointerdown", 100);
      pointer(card, "pointerdown", 100, { pointerId: 2, isPrimary: false });
      pointer(card, "pointermove", 220, { pointerId: 2 });
      pointer(card, "pointercancel", 220, { pointerId: 2 });
      pointer(card, "pointerup", 220, { pointerId: 2 });
    });
    expect(card.dataset.direction).toBe("idle");
    expect(card.dataset.exiting).toBeUndefined();
    act(() => {
      pointer(card, "pointermove", 180);
      pointer(card, "pointerup", 180);
    });
    finishAnimation(card);
    expect(onOutcome).toHaveBeenCalledExactlyOnceWith("correct");
  });

  it("ignores repeated button requests and swipes during an exit", () => {
    const onOutcome = vi.fn();
    const onTransitionChange = vi.fn();
    const ref = createRef<SwipeWordCardHandle>();
    const card = renderCard({ onOutcome, onTransitionChange }, ref);
    act(() => {
      ref.current?.exit("correct");
      ref.current?.exit("skipped");
      pointer(card, "pointerdown", 100);
      pointer(card, "pointermove", 20);
      pointer(card, "pointerup", 20);
    });
    expect(card.dataset.exiting).toBe("correct");
    expect(onOutcome).not.toHaveBeenCalled();
    expect(onTransitionChange).toHaveBeenCalledExactlyOnceWith(true);
    finishAnimation(card);
    expect(onOutcome).toHaveBeenCalledExactlyOnceWith("correct");

    renderCard({ word: nextWord, onOutcome, onTransitionChange }, ref);
    act(() => ref.current?.exit("skipped"));
    finishAnimation(card);
    expect(onOutcome.mock.calls).toEqual([["correct"], ["skipped"]]);
  });

  it("blocks button requests and swipes while disabled", () => {
    const onOutcome = vi.fn();
    const ref = createRef<SwipeWordCardHandle>();
    const card = renderCard({ disabled: true, onOutcome }, ref);
    act(() => ref.current?.exit("correct"));
    swipe(card, 180);
    finishAnimation(card);
    expect(onOutcome).not.toHaveBeenCalled();
    expect(card.getAttribute("aria-disabled")).toBe("true");
    expect(card.dataset.exiting).toBeUndefined();
  });

  it("finishes an already accepted outcome if paused during its animation", () => {
    const onOutcome = vi.fn();
    const card = renderCard({ onOutcome });
    swipe(card, 180);
    renderCard({ disabled: true, onOutcome });
    expect(onOutcome).not.toHaveBeenCalled();
    finishAnimation(card);
    expect(onOutcome).toHaveBeenCalledExactlyOnceWith("correct");
  });

  it("discards a partial gesture when paused and accepts a fresh swipe after resume", () => {
    const onOutcome = vi.fn();
    const card = renderCard({ onOutcome });
    act(() => {
      pointer(card, "pointerdown", 100);
      pointer(card, "pointermove", 180);
    });
    renderCard({ disabled: true, onOutcome });
    expect(card.dataset.direction).toBe("idle");
    renderCard({ onOutcome });
    act(() => pointer(card, "pointerup", 180));
    finishAnimation(card);
    expect(onOutcome).not.toHaveBeenCalled();
    swipe(card, 180);
    finishAnimation(card);
    expect(onOutcome).toHaveBeenCalledExactlyOnceWith("correct");
  });
});

function renderCard(
  props: Partial<SwipeWordCardProps>,
  ref = createRef<SwipeWordCardHandle>(),
): HTMLElement {
  act(() => root.render(
    <SwipeWordCard ref={ref} word={firstWord} prompt="Объясните слово" onOutcome={vi.fn()} {...props} />,
  ));
  const card = container.querySelector<HTMLElement>('[role="group"]');
  if (!card) throw new Error("Missing word card");
  card.setPointerCapture = vi.fn();
  return card;
}

function pointer(target: HTMLElement, type: string, clientX: number, extra: PointerEventInit = {}): void {
  target.dispatchEvent(new PointerEvent(type, {
    bubbles: true, clientX, pointerId: 1, isPrimary: true, ...extra,
  }));
}

function swipe(card: HTMLElement, endX: number): void {
  act(() => {
    pointer(card, "pointerdown", 100);
    pointer(card, "pointermove", endX);
    pointer(card, "pointerup", endX);
  });
}

function finishAnimation(card: HTMLElement): void {
  act(() => {
    card.dispatchEvent(new Event("animationend", { bubbles: true }));
    card.dispatchEvent(new Event("animationend", { bubbles: true }));
    card.dispatchEvent(new Event("webkitAnimationEnd", { bubbles: true }));
  });
}
