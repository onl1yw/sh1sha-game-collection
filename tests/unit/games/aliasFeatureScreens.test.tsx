/** @vitest-environment jsdom */

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createInitialSetup, createTeam } from "../../../src/games/alias/domain/setup";
import type { AliasSession } from "../../../src/games/alias/domain/types";
import { RoundReadyScreen } from "../../../src/games/alias/features/round/RoundReadyScreen";
import { AliasResultsScreen } from "../../../src/games/alias/features/results/AliasResultsScreen";

let container: HTMLDivElement;
let root: Root;
const callbacks = { onExit: vi.fn(), onOpenSettings: vi.fn() };

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.clearAllMocks();
});

function makeSession(scores: number[]): AliasSession {
  const teams = scores.map((_, index) => createTeam(index));
  return {
    setup: { ...createInitialSetup(), teams },
    scores: Object.fromEntries(teams.map((team, index) => [team.id, scores[index] ?? 0])),
    roundsPlayed: Object.fromEntries(teams.map((team) => [team.id, 0])),
    activeTeamIndex: 0, roundNumber: 1, deck: [], cursor: 0,
  };
}

function renderResults(scores: number[]) {
  act(() => root.render(<AliasResultsScreen session={makeSession(scores)}
    {...callbacks} onPlayAgain={vi.fn()} />));
}

describe("Alias presentation", () => {
  it("keeps per-team round progress only when the game has a round limit", () => {
    const session = makeSession([0, 0]);
    session.roundsPlayed["team-2"] = 1;
    session.activeTeamIndex = 1;
    session.roundNumber = 4;
    session.setup.winCondition = { type: "rounds", roundsPerTeam: 3 };
    act(() => root.render(<RoundReadyScreen session={session} {...callbacks} onReady={vi.fn()} />));
    expect(container.querySelector("h1")?.textContent).toBe("Команда 2");
    expect(container.textContent).toContain("Раунд 2 из 3");
    expect(container.querySelector('section[aria-label="Объясняйте словами"]')?.textContent)
      .toContain("Не называйте само слово, однокоренные слова или перевод на другой язык.");
    expect(container.querySelector('[aria-current="true"]')?.textContent).toContain("Команда 2");

    session.setup.winCondition = { type: "points", target: 30 };
    act(() => root.render(<RoundReadyScreen session={session} {...callbacks} onReady={vi.fn()} />));
    expect(container.textContent).not.toContain("Раунд");
    expect(container.textContent).not.toContain("Передайте телефон");
  });

  it("does not award medals in a fresh ready screen", () => {
    act(() => root.render(<RoundReadyScreen session={makeSession([0, 0])}
      {...callbacks} onReady={vi.fn()} />));
    expect(container.querySelectorAll('li[data-leading="true"]')).toHaveLength(0);
  });

  it("ranks negative scores correctly and celebrates the actual winner", () => {
    renderResults([-5, -1, -3]);
    expect(container.querySelector("h1")?.textContent).toBe("Итоги");
    expect(container.querySelector("h2")?.textContent).toBe("Команда 2");
    expect(container.textContent).not.toMatch(/Игра окончена|Финальный счёт|Победила/);
    expect(Array.from(container.querySelectorAll("li strong")).map((el) => el.textContent))
      .toEqual(["Команда 2", "Команда 3", "Команда 1"]);
    expect(container.querySelector('li[data-leading="true"]')?.textContent).toContain("-1");
    const medal = container.querySelector<HTMLButtonElement>('[aria-label="Поздравить команду «Команда 2»"]');
    expect(container.querySelectorAll("i")).toHaveLength(96);
    act(() => medal?.click());
    expect(container.querySelectorAll("i")).toHaveLength(192);
  });

  it("honors a zero-score tie with joint first places and no arbitrary winner", () => {
    renderResults([0, 0, -1]);
    expect(container.querySelector("h2")?.textContent).toBe("Ничья");
    expect(container.querySelector('section[aria-label="Ничья"]')?.textContent)
      .toContain("Команда 1 · Команда 2");
    expect(container.querySelectorAll('[aria-label="1 место"]')).toHaveLength(2);
    expect(container.querySelectorAll('li[data-leading="true"]')).toHaveLength(2);
    expect(container.querySelector('[aria-label="3 место"]')).not.toBeNull();
  });

  it("shows a cooperative score without declaring a competitive winner", () => {
    renderResults([21]);
    expect(container.querySelector("h1")?.textContent).toBe("Итоги");
    expect(container.textContent).toContain("21 очко");
    expect(container.querySelector('[aria-label="Победившая команда"]')).toBeNull();
    expect(container.querySelector('ol[aria-label="Счёт команд"]')).toBeNull();
    expect(container.querySelectorAll("i")).toHaveLength(0);
  });
});
