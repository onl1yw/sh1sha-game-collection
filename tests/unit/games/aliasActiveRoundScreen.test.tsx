/** @vitest-environment jsdom */

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ActiveRoundScreen, type ActiveRoundScreenProps } from "../../../src/games/alias/features/round/ActiveRoundScreen";
import type { AliasSession } from "../../../src/games/alias/domain/types";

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

describe("Alias active round screen", () => {
  it.each([
    { action: "button", outcome: "correct" },
    { action: "button", outcome: "skipped" },
    { action: "swipe", outcome: "correct" },
    { action: "swipe", outcome: "skipped" },
  ] as const)("commits $outcome via $action only after animation", ({ action, outcome }) => {
    const onMark = vi.fn();
    renderActive({ onMark });
    const card = wordCard();
    if (action === "button") {
      act(() => findButton(outcome === "correct" ? "Угадано" : "Пропустить").click());
    } else swipe(card, outcome === "correct" ? 180 : 20);
    expect(card.dataset.exiting).toBe(outcome);
    expect(onMark).not.toHaveBeenCalled();
    expect(findButton("Угадано").disabled).toBe(true);
    expect(findButton("Пропустить").disabled).toBe(true);
    finishAnimation(card);
    expect(onMark).toHaveBeenCalledExactlyOnceWith(outcome);
    expect(findButton("Угадано").disabled).toBe(false);
  });

  it.each(["correct", "skipped"] as const)("preserves a pending %s outcome when time runs out", (outcome) => {
    const calls: string[] = [];
    renderActive({ onMark: (value) => calls.push(value), onExpire: () => calls.push("expired") });
    act(() => vi.advanceTimersByTime(59_800));
    swipe(wordCard(), outcome === "correct" ? 180 : 20);
    act(() => vi.advanceTimersByTime(400));
    expect(container.querySelector("h1")?.textContent).toBe("0:00");
    expect(calls).toEqual([]);
    finishAnimation(wordCard());
    expect(calls).toEqual([outcome, "expired"]);
    expect(findButton("Угадано").disabled).toBe(true);
    swipe(wordCard(), 180);
    finishAnimation(wordCard());
    expect(calls).toEqual([outcome, "expired"]);
  });

  it.each(["settings", "exit"])("blocks card gestures during %s and allows them after resume", (pause) => {
    const onMark = vi.fn();
    renderActive({ onMark, paused: pause === "settings" });
    if (pause === "exit") act(() => findButton("Прервать игру").click());
    swipe(wordCard(), 180);
    finishAnimation(wordCard());
    expect(onMark).not.toHaveBeenCalled();
    expect(findButton("Угадано").disabled).toBe(true);
    if (pause === "exit") act(() => findButton("Продолжить игру").click());
    else renderActive({ onMark });
    swipe(wordCard(), 180);
    finishAnimation(wordCard());
    expect(onMark).toHaveBeenCalledExactlyOnceWith("correct");
  });

  it("lets the host confirm leaving an active timed round", () => {
    const onExit = vi.fn();
    const onOpenSettings = vi.fn();
    act(() => root.render(
      <ActiveRoundScreen
        session={session} correctCount={0}
        paused={false}
        onExit={onExit}
        onOpenSettings={onOpenSettings}
        onMark={vi.fn()}
        onExpire={vi.fn()}
      />,
    ));

    act(() => document.querySelector<HTMLButtonElement>(
      'button[aria-label="Настройки"]',
    )?.click());
    expect(onOpenSettings).toHaveBeenCalledOnce();

    act(() => findButton("Прервать игру").click());
    expect(document.querySelector('[role="dialog"]')?.textContent)
      .toContain("Текущая партия завершится");

    act(() => findButton("Да, прервать игру").click());
    expect(onExit).toHaveBeenCalledOnce();
  });

  it("pauses the round countdown while the host overlay is open", () => {
    const onExpire = vi.fn();
    act(() => root.render(
      <ActiveRoundScreen
        session={session} correctCount={0}
        paused={false}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
        onMark={vi.fn()}
        onExpire={onExpire}
      />,
    ));

    act(() => vi.advanceTimersByTime(1_200));
    expect(container.querySelector("h1")?.textContent).toBe("0:59");

    act(() => root.render(
      <ActiveRoundScreen
        session={session} correctCount={0}
        paused
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
        onMark={vi.fn()}
        onExpire={onExpire}
      />,
    ));
    act(() => vi.advanceTimersByTime(70_000));
    expect(onExpire).not.toHaveBeenCalled();
    expect(container.querySelector("h1")?.textContent).toBe("0:59");

    act(() => root.render(
      <ActiveRoundScreen
        session={session} correctCount={0}
        paused={false}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
        onMark={vi.fn()}
        onExpire={onExpire}
      />,
    ));
    act(() => vi.advanceTimersByTime(60_200));
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it("pauses the round countdown while exit confirmation is open", () => {
    const onExpire = vi.fn();
    act(() => root.render(
      <ActiveRoundScreen
        session={session} correctCount={0}
        paused={false}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
        onMark={vi.fn()}
        onExpire={onExpire}
      />,
    ));

    act(() => findButton("Прервать игру").click());
    act(() => vi.advanceTimersByTime(70_000));
    expect(onExpire).not.toHaveBeenCalled();

    act(() => findButton("Продолжить игру").click());
    act(() => vi.advanceTimersByTime(60_200));
    expect(onExpire).toHaveBeenCalledOnce();
  });
});

function renderActive(overrides: Partial<ActiveRoundScreenProps> = {}): void {
  act(() => root.render(<ActiveRoundScreen
    session={session} correctCount={0} paused={false} onExit={vi.fn()} onOpenSettings={vi.fn()}
    onMark={vi.fn()} onExpire={vi.fn()} {...overrides}
  />));
}

function wordCard(): HTMLElement {
  const card = container.querySelector<HTMLElement>('[role="group"]');
  if (!card) throw new Error("Missing word card");
  card.setPointerCapture = vi.fn();
  return card;
}

function swipe(card: HTMLElement, clientX: number): void {
  act(() => {
    for (const type of ["pointerdown", "pointermove", "pointerup"]) {
      card.dispatchEvent(new PointerEvent(type, {
        bubbles: true, pointerId: 1, isPrimary: true, clientX: type === "pointerdown" ? 100 : clientX,
      }));
    }
  });
}

function finishAnimation(card: HTMLElement): void {
  act(() => {
    card.dispatchEvent(new Event("animationend", { bubbles: true }));
    card.dispatchEvent(new Event("animationend", { bubbles: true }));
    card.dispatchEvent(new Event("webkitAnimationEnd", { bubbles: true }));
  });
}

const session: AliasSession = {
  setup: {
    teams: [{ id: "team-1", name: "Команда 1" }],
    selectedThemeIds: ["cinema"],
    durationSeconds: 60,
    penalizeSkips: false,
    winCondition: { type: "points", target: 30 },
  },
  scores: { "team-1": 0 },
  roundsPlayed: { "team-1": 0 },
  activeTeamIndex: 0,
  roundNumber: 1,
  deck: [{ id: "word-1", text: "Комедия", themeId: "cinema" }],
  cursor: 0,
};

function findButton(label: string): HTMLButtonElement {
  const button = Array.from(document.querySelectorAll("button"))
    .find((candidate) => candidate.textContent?.includes(label));
  if (!button) throw new Error(`Missing button: ${label}`);
  return button;
}
