/** @vitest-environment jsdom */

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createHatTeam, createInitialHatSetup } from "../../../src/games/hat/domain/setup";
import type { HatSession } from "../../../src/games/hat/domain/types";
import { HatLeaderboard } from "../../../src/games/hat/features/HatLeaderboard";
import { HatResultsScreen } from "../../../src/games/hat/features/results/HatResultsScreen";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function makeSession(scores: number[]): HatSession {
  const teams = scores.map((_, index) => createHatTeam(index));
  const zeros = Object.fromEntries(teams.map((team) => [team.id, 0]));
  return {
    setup: { ...createInitialHatSetup(), teams },
    scores: Object.fromEntries(teams.map((team, index) => [team.id, scores[index] ?? 0])),
    masterWords: [], remainingWordIds: [], stageIndex: 2, activeTeamIndex: 0,
    stageScores: { describe: zeros, gestures: zeros, "one-word": zeros },
    timeCreditsMs: zeros, turnsStarted: zeros,
    activePlayMs: { describe: 0, gestures: 0, "one-word": 0 },
  };
}

function renderResults(scores = [10, 20]) {
  act(() => root.render(<HatResultsScreen session={makeSession(scores)}
    onExit={vi.fn()} onOpenSettings={vi.fn()} onPlayAgain={vi.fn()} />));
}

describe("Hat ranking and winner", () => {
  it("sorts every team by score, retains tied places, and identifies the active team", () => {
    const session = makeSession([1, 5, 3, 5, 0, 3, 8, 0]);
    act(() => root.render(<HatLeaderboard session={session} activeTeamId="team-1" />));
    const list = container.querySelector('ol[aria-label="Счёт команд"]');
    const rows = Array.from(list?.querySelectorAll("li") ?? []);
    expect(list?.getAttribute("tabindex")).toBe("0");
    expect(rows.map((row) => row.querySelector("strong")?.textContent))
      .toEqual(["Команда 7", "Команда 2", "Команда 4", "Команда 3", "Команда 6", "Команда 1", "Команда 5", "Команда 8"]);
    expect(rows[1]?.querySelector("span")?.getAttribute("aria-label")).toBe("2 место");
    expect(rows[2]?.querySelector("span")?.getAttribute("aria-label")).toBe("2 место");
    expect(list?.querySelector('[aria-current="true"]')?.textContent).toContain("Команда 1");
    expect(session.setup.teams[0]?.id).toBe("team-1");
  });

  it("does not show winner medals before any points have been earned", () => {
    act(() => root.render(<HatLeaderboard session={makeSession([0, 0])} />));
    expect(container.querySelectorAll("svg")).toHaveLength(0);
  });

  it("uses a short results heading and celebrates the actual winning team", () => {
    renderResults();
    expect(container.querySelector("h1")?.textContent).toBe("Итоги");
    expect(container.querySelector("h2")?.textContent).toBe("Команда 2");
    expect(container.textContent).not.toMatch(/Игра окончена|Финальный счёт|Победители:/);
    const medal = container.querySelector<HTMLButtonElement>('[aria-label="Поздравить команду «Команда 2»"]');
    const burst = container.querySelector('div[aria-hidden="true"]')!;
    expect(burst.querySelectorAll("i")).toHaveLength(96);
    act(() => {
      burst.dispatchEvent(new Event("animationend", { bubbles: true }));
      burst.dispatchEvent(new Event("webkitAnimationEnd", { bubbles: true }));
    });
    expect(burst.isConnected).toBe(false);
    act(() => medal?.click());
    expect(container.querySelectorAll('div[aria-hidden="true"]')).toHaveLength(1);
    expect(container.querySelectorAll("i")).toHaveLength(96);
  });

  it("adds at most three bursts without resetting particles already in flight", () => {
    renderResults();
    const medal = container.querySelector<HTMLButtonElement>('[aria-label="Поздравить команду «Команда 2»"]')!;
    const first = container.querySelector('div[aria-hidden="true"]')!;
    const firstParticle = first.querySelector("i");
    act(() => { medal.click(); medal.click(); });
    const bursts = Array.from(container.querySelectorAll('div[aria-hidden="true"]'));
    expect(bursts).toHaveLength(3);
    expect(bursts[0]).toBe(first);
    expect(first.querySelector("i")).toBe(firstParticle);
    expect(container.querySelectorAll("i")).toHaveLength(288);
    act(() => { medal.click(); medal.click(); });
    expect(Array.from(container.querySelectorAll('div[aria-hidden="true"]'))).toEqual(bursts);

    finishBurst(bursts[1]!);
    expect(bursts[1]?.isConnected).toBe(false);
    expect(first.isConnected).toBe(true);
    expect(bursts[2]?.isConnected).toBe(true);
    act(() => medal.click());
    const next = Array.from(container.querySelectorAll('div[aria-hidden="true"]'));
    expect(next).toHaveLength(3);
    expect(next[0]).toBe(first);
    expect(next[1]).toBe(bursts[2]);
    expect(next[2]).not.toBe(bursts[1]);
  });

  it("ignores particle animation events and cleans up each completed burst independently", () => {
    renderResults();
    const medal = container.querySelector<HTMLButtonElement>('[aria-label="Поздравить команду «Команда 2»"]')!;
    act(() => { medal.click(); medal.click(); });
    const bursts = Array.from(container.querySelectorAll('div[aria-hidden="true"]'));
    finishBurst(bursts[0]!.querySelector("i")!);
    expect(container.querySelectorAll('div[aria-hidden="true"]')).toHaveLength(3);
    for (const burst of bursts) finishBurst(burst);
    expect(container.querySelectorAll("i")).toHaveLength(0);
    act(() => medal.click());
    expect(container.querySelectorAll('div[aria-hidden="true"]')).toHaveLength(1);
    expect(container.querySelectorAll("i")).toHaveLength(96);
  });

  it("celebrates a tie without arbitrarily naming a single winner", () => {
    renderResults([20, 20, 10]);
    expect(container.querySelector("h1")?.textContent).toBe("Итоги");
    expect(container.querySelector("h2")?.textContent).toBe("Ничья");
    const hero = container.querySelector('section[aria-label="Ничья"]');
    expect(hero?.textContent).toContain("Команда 1 · Команда 2");
    expect(hero?.textContent).not.toContain("Команда 3");
    expect(container.querySelectorAll('li[data-leading="true"]')).toHaveLength(2);
  });
});

function finishBurst(element: Element) {
  act(() => {
    element.dispatchEvent(new Event("animationend", { bubbles: true }));
    element.dispatchEvent(new Event("webkitAnimationEnd", { bubbles: true }));
  });
}
