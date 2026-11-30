/** @vitest-environment jsdom */

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WordPackSelector } from "../../src/shared/ui/WordPackSelector";
import { ThemeSelectionScreen } from "../../src/games/spy/features/theme-selection/ThemeSelectionScreen";
import type { AliasTheme } from "../../src/games/alias/domain/theme";
import type { ThemeDifficulty } from "../../src/shared/lib/themeDifficulty";
import { ThemeDifficultyBadge } from "../../src/shared/ui/ThemeDifficultyBadge";
import { ThemeSortControl } from "../../src/shared/ui/ThemeSortControl";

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

const evidence: ThemeDifficulty = {
  method: "sombrero-rubert-v1", score: 58, ratedWords: 4, estimatedWords: 6,
  provisional: true, contentHash: "a".repeat(64),
};
const themes: AliasTheme[] = [
  { schemaVersion: 1, id: "hard", name: "Трудная тема", description: "Термины", words: ["термин"], sensitive: false, difficulty: evidence },
  { schemaVersion: 1, id: "easy", name: "Простая тема", description: "Быт", words: ["дом"], sensitive: false, difficulty: { ...evidence, score: 42, provisional: false } },
  { schemaVersion: 1, id: "unrated", name: "Новая тема", description: "Новые слова", words: ["новое"], sensitive: false },
];

describe("word pack difficulty controls", () => {
  it("shows the editorial easy badge with one green-level bar and no audit annotation", () => {
    act(() => root.render(<ThemeDifficultyBadge
      difficulty={{ ...evidence, score: 55.2, editorialLevel: 1 }}
    />));
    const badge = container.querySelector('[data-level="1"]');
    expect(badge?.getAttribute("aria-label")).toBe("Сложность слов: лёгкая");
    expect(badge?.textContent).toBe("Лёгкая");
    expect(badge?.querySelectorAll('[data-filled="true"]')).toHaveLength(1);
    expect(container.textContent).not.toMatch(/55|предварительн|редактор/);
  });

  it("sorts without changing selected packs", () => {
    const toggle = vi.fn();
    act(() => root.render(<WordPackSelector
      themes={themes} selectedIds={["hard"]} hint="Можно смешать наборы." onToggle={toggle}
    />));
    expect(container.textContent).toContain("Можно смешать наборы.");
    expect(titles()).toEqual(["Простая тема", "Трудная тема", "Новая тема"]);
    const selected = container.querySelector('[role="switch"][aria-checked="true"]');
    expect(selected?.getAttribute("aria-label")).toContain("Трудная тема");
    changeSort("hard-first");
    expect(titles()).toEqual(["Трудная тема", "Простая тема", "Новая тема"]);
    expect(container.querySelector('[role="switch"][aria-checked="true"]')).toBe(selected);
    expect(toggle).not.toHaveBeenCalled();
    act(() => (selected as HTMLButtonElement).click());
    expect(toggle).toHaveBeenCalledWith("hard");
    changeSort("easy-first");
    expect(titles()).toEqual(["Простая тема", "Трудная тема", "Новая тема"]);
  });

  it("keeps Spy choices functional with two compact sorting options", () => {
    const choose = vi.fn();
    act(() => root.render(<ThemeSelectionScreen
      themes={themes} onBack={vi.fn()} onOpenSettings={vi.fn()} onChooseTheme={choose}
    />));
    const cards = () => Array.from(container.querySelectorAll<HTMLButtonElement>('button[data-layout="row"]'));
    expect(cards()[0]?.textContent).toContain("Простая тема");
    changeSort("hard-first");
    expect(cards()[0]?.textContent).toContain("Трудная тема");
    expect(cards()[0]?.querySelector('[aria-label="Сложность слов: сложная"]')).not.toBeNull();
    expect(cards()[2]?.textContent).toContain("Пока без оценки");
    act(() => cards()[0]?.click());
    expect(choose).toHaveBeenCalledWith("hard");
    act(() => sortButton().click());
    expect(Array.from(container.querySelectorAll('[role="menuitemradio"]')).map((option) => option.textContent))
      .toEqual(["Сначала сложнее", "Сначала легче"]);
    expect(container.textContent).not.toMatch(/≈|предварительн/);
  });

  it("shows distinct levels without exposing audit qualifications to players", () => {
    act(() => root.render(<>
      {[47.6, 49, 50.8, 60.3].map((score) => <ThemeDifficultyBadge
        key={score} difficulty={{ ...evidence, score }}
      />)}
    </>));
    const badges = Array.from(container.querySelectorAll("[data-level]"));
    expect(badges.map((badge) => badge.getAttribute("data-level"))).toEqual(["1", "2", "3", "4"]);
    expect(badges.map((badge) => badge.textContent)).toEqual(["Лёгкая", "Средняя", "Сложная", "Безумие"]);
    expect(badges.map((badge) => badge.querySelectorAll('[data-filled="true"]').length))
      .toEqual([1, 2, 3, 0]);
    expect(badges[3]?.getAttribute("aria-label")).toBe("Сложность слов: безумие");
    expect(badges[3]?.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(container.innerHTML).not.toMatch(/≈|предварительн/);
  });

  it("supports keyboard navigation, Escape and outside dismissal", () => {
    const change = vi.fn();
    act(() => root.render(<ThemeSortControl value="easy-first" onChange={change} />));
    act(() => sortButton().click());
    expect(document.activeElement?.textContent).toBe("Сначала легче");
    press("ArrowUp");
    expect(document.activeElement?.textContent).toBe("Сначала сложнее");
    press("End");
    expect(document.activeElement?.textContent).toBe("Сначала легче");
    press("Home");
    expect(document.activeElement?.textContent).toBe("Сначала сложнее");
    press("Escape");
    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(document.activeElement).toBe(sortButton());
    press("ArrowDown");
    expect(document.activeElement?.textContent).toBe("Сначала сложнее");
    act(() => document.body.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    expect(container.querySelector('[role="menu"]')).toBeNull();
    expect(change).not.toHaveBeenCalled();
  });

  it("closes on Tab without cancelling normal focus traversal", () => {
    act(() => root.render(<ThemeSortControl value="easy-first" onChange={vi.fn()} />));
    act(() => sortButton().click());
    const event = press("Tab");
    expect(event.defaultPrevented).toBe(false);
    expect(container.querySelector('[role="menu"]')).toBeNull();
  });
});

function titles(): Array<string | null> {
  return Array.from(container.querySelectorAll("strong")).map((element) => element.textContent);
}

function changeSort(value: string): void {
  act(() => sortButton().click());
  const options = container.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]');
  act(() => options[value === "hard-first" ? 0 : 1]?.click());
  expect(container.querySelector('[role="menu"]')).toBeNull();
  expect(document.activeElement).toBe(sortButton());
}

function sortButton(): HTMLButtonElement {
  const button = container.querySelector<HTMLButtonElement>('[aria-label="Сортировка тем"]');
  if (!button) throw new Error("Missing sort control");
  return button;
}

function press(key: string): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  act(() => document.activeElement?.dispatchEvent(event));
  return event;
}
