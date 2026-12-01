/** @vitest-environment jsdom */

import { act, useReducer } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HatScreenRouter } from "../../../src/games/hat/app/HatScreenRouter";
import { hatGameReducer } from "../../../src/games/hat/app/state/gameReducer";
import { createHatSession } from "../../../src/games/hat/app/state/sessionTransitions";
import { createInitialHatSetup } from "../../../src/games/hat/domain/setup";
import type { HatGameState } from "../../../src/games/hat/domain/types";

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

function Flow({ left }: { left: number }) {
  const texts = ["Яблоко", "Груша", "Лимон", "Апельсин", "Вишня"];
  const session = createHatSession({
    ...createInitialHatSetup(), selectedThemeIds: ["test"], wordCount: 5, durationSeconds: 10,
  }, texts.map((text, index) => ({ id: String(index), text, themeId: "test" })));
  session.stageIndex = 2;
  session.remainingWordIds = session.remainingWordIds.slice(0, left);
  session.scores["team-1"] = 15 - left;
  const initial: HatGameState = { phase: "ready", session };
  const [state, dispatch] = useReducer(hatGameReducer, initial);
  return <HatScreenRouter state={state} dispatch={dispatch} paused={false}
    themes={[{ schemaVersion: 1, id: "test", name: "Фрукты", description: "", words: texts, sensitive: false }]}
    catalogStatus="ready" catalogWarnings={[]} onExit={vi.fn()} onOpenSettings={vi.fn()} />;
}

function button(name: string) {
  const found = Array.from(container.querySelectorAll("button")).find(
    (item) => item.getAttribute("aria-label") === name || item.textContent === name,
  );
  if (!found) throw new Error(`Missing button: ${name}`);
  return found;
}

function click(name: string) {
  act(() => button(name).click());
}

function finishCard() {
  const card = container.querySelector('[role="group"]');
  if (!card) throw new Error("Missing active card");
  act(() => {
    card.dispatchEvent(new Event("animationend", { bubbles: true }));
    card.dispatchEvent(new Event("webkitAnimationEnd", { bubbles: true }));
  });
}

describe("Hat skip and review interaction", () => {
  it("keeps skips in the hat count, excludes them during play, and can credit them in review", () => {
    act(() => root.render(<Flow left={2} />));
    click("Готово");
    click("Пропустить слово");
    finishCard();
    expect(container.querySelector('[role="group"] strong')?.textContent).toBe("Груша");
    expect(container.querySelector('[aria-label="В шляпе осталось 2 слова"]')).not.toBeNull();
    click("Слово угадано");
    finishCard();
    expect(container.querySelector("h1")?.textContent).toBe("Проверьте слова");
    expect(button("Засчитать слово «Яблоко»").getAttribute("aria-checked")).toBe("false");
    expect(button("Засчитать слово «Груша»").getAttribute("aria-checked")).toBe("true");
    click("Засчитать слово «Яблоко»");
    expect(button("Засчитать слово «Яблоко»").getAttribute("aria-checked")).toBe("true");
    click("Далее");
    expect(container.querySelector("h1")?.textContent).toBe("Итоги");
    expect(container.querySelector('li[data-leading="true"]')?.textContent).toContain("15");
  });

  it("ends a last-word skip immediately and offers that word to the next team", () => {
    act(() => root.render(<Flow left={1} />));
    click("Готово");
    act(() => vi.advanceTimersByTime(1_000));
    click("Пропустить слово");
    finishCard();
    expect(container.querySelector("h1")?.textContent).toBe("Проверьте слова");
    expect(container.querySelector('[role="group"]')).toBeNull();
    expect(button("Засчитать слово «Яблоко»").getAttribute("aria-checked")).toBe("false");
    click("Далее");
    expect(container.querySelector("h1")?.textContent).toBe("Команда 2");
    click("Готово");
    expect(container.querySelector('[role="group"] strong')?.textContent).toBe("Яблоко");
    expect(container.querySelector("h1")?.textContent).toBe("0:10");
  });

  it("retains a skip when the clock expires during its exit animation", () => {
    act(() => root.render(<Flow left={2} />));
    click("Готово");
    click("Пропустить слово");
    act(() => vi.advanceTimersByTime(10_200));
    finishCard();
    expect(container.querySelector("h1")?.textContent).toBe("Проверьте слова");
    expect(button("Засчитать слово «Яблоко»").getAttribute("aria-checked")).toBe("false");
    expect(container.querySelectorAll('[role="switch"]')).toHaveLength(1);
    click("Далее");
    click("Готово");
    expect(container.querySelector('[aria-label="В шляпе осталось 2 слова"]')).not.toBeNull();
  });
});
