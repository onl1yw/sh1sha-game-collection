/** @vitest-environment jsdom */

import { act, useReducer } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { AliasScreenRouter } from "../../../src/games/alias/app/AliasScreenRouter";
import { aliasGameReducer } from "../../../src/games/alias/app/state/gameReducer";
import { createInitialSetup } from "../../../src/games/alias/domain/setup";
import type { AliasTheme } from "../../../src/games/alias/domain/theme";
import type { AliasGameState } from "../../../src/games/alias/domain/types";

let container: HTMLDivElement;
let root: Root;
const theme: AliasTheme = {
  schemaVersion: 1, id: "test", name: "Тест", description: "", sensitive: false,
  words: ["Первое", "Второе", "Третье"],
};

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

function RoundFixture() {
  const initial: AliasGameState = {
    phase: "ready",
    session: {
      setup: { ...createInitialSetup(), penalizeSkips: true, durationSeconds: 10 },
      scores: { "team-1": 0, "team-2": 0 },
      roundsPlayed: { "team-1": 0, "team-2": 0 },
      activeTeamIndex: 0, roundNumber: 1, cursor: 0,
      deck: theme.words.map((text, index) => ({ id: String(index), text, themeId: theme.id })),
    },
  };
  const [state, dispatch] = useReducer(aliasGameReducer, initial);
  return <AliasScreenRouter state={state} dispatch={dispatch} themes={[theme]}
    catalogStatus="ready" catalogWarnings={[]} paused={false}
    onExit={vi.fn()} onOpenSettings={vi.fn()} />;
}

it("counts confirmed guesses after animation, ignores penalties, and resets for the next team", () => {
  act(() => root.render(<RoundFixture />));
  click("Готово");
  expectCount(0);
  click("Угадано");
  expectCount(0);
  finishCard();
  expectCount(1);
  click("Пропустить");
  finishCard();
  expectCount(1);
  expect(container.textContent).not.toMatch(/Осталось времени|Команда 1/);

  act(() => vi.advanceTimersByTime(10_100));
  expect(container.querySelector("h1")?.textContent).toBe("Проверьте слова");
  expect(container.querySelector("strong")?.textContent).toBe("0");
  expect(container.textContent).toContain("За каждое выключенное слово снимается одно очко.");
  const switches = container.querySelectorAll<HTMLButtonElement>('[role="switch"]');
  expect(switches).toHaveLength(2);
  act(() => switches[1]?.click());
  expect(container.querySelector("strong")?.textContent).toBe("+2");
  click("Далее");
  expect(container.querySelector("h1")?.textContent).toBe("Команда 2");
  const leader = container.querySelector('li[data-leading="true"]');
  expect(leader?.textContent).toContain("Команда 1");
  expect(leader?.textContent).toContain("2");
  click("Готово");
  expectCount(0);
});

function click(label: string) {
  const button = Array.from(container.querySelectorAll("button")).find((el) => el.textContent === label);
  if (!button) throw new Error(`Missing button: ${label}`);
  act(() => button.click());
}

function expectCount(count: number) {
  expect(container.querySelector(`[aria-label="Угадано за ход: ${count}"] strong`)?.textContent)
    .toBe(String(count));
}

function finishCard() {
  const card = container.querySelector('[role="group"]')!;
  act(() => {
    card.dispatchEvent(new Event("animationend", { bubbles: true }));
    card.dispatchEvent(new Event("webkitAnimationEnd", { bubbles: true }));
  });
}
