/** @vitest-environment jsdom */

import { act, useReducer } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AliasScreenRouter } from "../../../src/games/alias/app/AliasScreenRouter";
import { aliasGameReducer } from "../../../src/games/alias/app/state/gameReducer";
import { createInitialSetup } from "../../../src/games/alias/domain/setup";
import { HatScreenRouter } from "../../../src/games/hat/app/HatScreenRouter";
import { hatGameReducer } from "../../../src/games/hat/app/state/gameReducer";
import { createInitialHatSetup } from "../../../src/games/hat/domain/setup";

const words = ["Кошка", "Собака", "Птица", "Рыба", "Лиса"];
const deck = words.map((text, index) => ({ id: `animals:${index}`, text, themeId: "animals" }));
const routerProps = {
  themes: [{ schemaVersion: 1 as const, id: "animals", name: "Звери", description: "Звери", words, sensitive: false }],
  catalogStatus: "ready" as const,
  catalogWarnings: [],
  paused: false,
  onExit: () => {},
  onOpenSettings: () => {},
};
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, "random").mockReturnValue(0.99);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Word handoffs through the game UI", () => {
  it("gives the next Alias team another card without a skip penalty", () => {
    const ready = aliasGameReducer({ phase: "setup", setup: {
      ...createInitialSetup(), selectedThemeIds: ["animals"], durationSeconds: 10, penalizeSkips: true,
    } }, { type: "start-game", deck });
    const initial = aliasGameReducer(ready, { type: "start-round" });
    let observed = initial;
    function Game() {
      const [state, dispatch] = useReducer(aliasGameReducer, initial);
      observed = state;
      return <AliasScreenRouter {...routerProps} state={state} dispatch={dispatch} />;
    }
    act(() => root.render(<Game />));
    expect(wordCardLabel()).toContain("Кошка");
    act(() => vi.advanceTimersByTime(10_100));
    expect(observed.phase).toBe("review");
    click("Далее");
    if (observed.phase !== "ready") throw new Error("Expected the next team's ready screen");
    expect(observed.session.activeTeamIndex).toBe(1);
    expect(observed.session.scores["team-1"]).toBe(0);
    expect(observed.session.deck.map((word) => word.id).sort()).toEqual(deck.map((word) => word.id));
    click("Готово");
    expect(wordCardLabel()).not.toContain("Кошка");
  });

  it("reshuffles Hat without repeating the unfinished first card even when RNG preserves order", () => {
    const ready = hatGameReducer({ phase: "setup", setup: {
      ...createInitialHatSetup(), selectedThemeIds: ["animals"], wordCount: 5, durationSeconds: 10,
    } }, { type: "start-game", masterWords: deck });
    const initial = hatGameReducer(ready, { type: "start-turn" });
    let observed = initial;
    function Game() {
      const [state, dispatch] = useReducer(hatGameReducer, initial);
      observed = state;
      return <HatScreenRouter {...routerProps} state={state} dispatch={dispatch} />;
    }
    act(() => root.render(<Game />));
    expect(wordCardLabel()).toContain("Кошка");
    act(() => vi.advanceTimersByTime(10_100));
    expect(observed.phase).toBe("review");
    click("Далее");
    if (observed.phase !== "ready") throw new Error("Expected the next team's ready screen");
    expect(observed.session.activeTeamIndex).toBe(1);
    expect(observed.session.scores["team-1"]).toBe(0);
    expect([...observed.session.remainingWordIds].sort()).toEqual(deck.map((word) => word.id));
    click("Готово");
    expect(wordCardLabel()).not.toContain("Кошка");
  });
});

function click(label: string) {
  const button = Array.from(container.querySelectorAll("button")).find((item) => item.textContent === label);
  if (!button) throw new Error(`Missing button: ${label}`);
  act(() => button.click());
}

function wordCardLabel(): string {
  const card = container.querySelector('[role="group"][aria-label*="Смахните"]');
  if (!card) throw new Error("Missing word card");
  return card.getAttribute("aria-label") ?? "";
}
