/** @vitest-environment jsdom */
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { ThemeDifficulty } from "../../src/shared/lib/themeDifficulty";
import type { WordPackOption } from "../../src/shared/lib/wordPackCatalog";
import { WordPackSelector } from "../../src/shared/ui/WordPackSelector";

const evidence: ThemeDifficulty = {
  method: "sombrero-rubert-v1", score: 45, ratedWords: 2, estimatedWords: 0,
  provisional: false, contentHash: "a".repeat(64),
};
const packs: Array<WordPackOption & { words: string[] }> = [
  { id: "slang", name: "На сленге", words: ["Чилить", "Спойлерить"], difficulty: { ...evidence, score: 55, editorialLevel: 1 } },
  { id: "medium", name: "Средний набор", words: ["Лампа", "Бинокль"], difficulty: { ...evidence, score: 49 } },
  { id: "hard", name: "Сложный набор", words: ["Апломб", "Сомнение"], difficulty: { ...evidence, score: 55 } },
  { id: "insane", name: "Зубодробительный", words: ["Энтелехия", "Апория"], difficulty: { ...evidence, score: 61 } },
  { id: "places", name: "Места", words: ["Аэропорт", "Пляж"], difficulty: evidence },
  { id: "new", name: "Новый набор", words: ["Слово"] },
];
let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  container = document.createElement("div"); document.body.append(container);
  root = createRoot(container);
});
afterEach(() => { act(() => root.unmount()); container.remove(); });

function Picker({ themes = packs }: { themes?: WordPackOption[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  return <WordPackSelector themes={themes} selectedIds={selected}
    onToggle={(id) => setSelected((value) => value.includes(id)
      ? value.filter((other) => other !== id) : [...value, id])} />;
}
function render(themes = packs, showAll = true) {
  act(() => root.render(<Picker themes={themes} />));
  if (showAll) {
    const active = container.querySelector<HTMLButtonElement>('[data-category-filter][aria-pressed="true"]');
    if (active) act(() => active.click());
  }
}
function tile(name: string) {
  const input = container.querySelector<HTMLButtonElement>(`button[data-word-pack][aria-label='Тема «${name}»']`);
  if (!input) throw new Error(`Missing tile: ${name}`);
  return input;
}
function filter(id: string) {
  const button = container.querySelector<HTMLButtonElement>(`[data-category-filter='${id}']`)!;
  act(() => button.click());
}
function names() {
  return Array.from(container.querySelectorAll('button[data-word-pack]')).map((input) => input.getAttribute("aria-label"));
}

describe("word-pack catalog", () => {
  it("starts with medium difficulty and can reveal the full catalog", () => {
    render(packs, false);
    expect(names()).toEqual(["Тема «Средний набор»"]);
    expect(container.querySelector('[data-category-filter="2"]')?.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelectorAll('[data-selected-chip]')).toHaveLength(0);
    filter("2");
    expect(names()).toHaveLength(6);
  });

  it("toggles whole cards and mirrors selection in removable chips without hiding cards", () => {
    render();
    expect(container.querySelector('[role="switch"]')).toBeNull();
    const selectedTile = tile("На сленге");
    expect(selectedTile.getAttribute("aria-pressed")).toBe("false");
    act(() => selectedTile.click());
    expect(selectedTile.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelectorAll('[data-selected-chip]')).toHaveLength(1);
    expect(names()).toHaveLength(6);
    act(() => tile("Места").click());
    const chips = container.querySelectorAll<HTMLButtonElement>('[data-selected-chip]');
    expect(chips).toHaveLength(2);
    act(() => { chips[0]?.focus(); chips[0]?.click(); });
    expect(selectedTile.getAttribute("aria-pressed")).toBe("false");
    expect(document.activeElement).toBe(chips[1]);
    act(() => chips[1]?.click());
    expect(container.querySelectorAll('[data-selected-chip]')).toHaveLength(0);
    expect(document.activeElement).toBe(container.querySelector('[data-category-filter]'));
  });

  it("keeps selections across all five filters and resets a filter on the second click", () => {
    render();
    act(() => tile("На сленге").click());
    const expected = ["На сленге", "Средний набор", "Сложный набор", "Зубодробительный", "Места"];
    for (const [index, id] of ["1", "2", "3", "4", "spy"].entries()) {
      filter(id);
      expect(names()).toEqual([`Тема «${expected[index]}»`]);
      expect(container.querySelectorAll('[data-category-filter][aria-pressed="true"]')).toHaveLength(1);
      expect(container.querySelector('[data-selected-chip]')?.textContent).toBe("На сленге");
    }
    filter("spy");
    expect(names()).toHaveLength(6);
    expect(tile("На сленге").getAttribute("aria-pressed")).toBe("true");
  });

  it("keeps category badges while removing examples and checkbox indicators", () => {
    render();
    const place = tile("Места");
    expect(place.querySelector('[aria-label="Категория: Шпион"]')).not.toBeNull();
    expect(place.textContent).not.toContain("Аэропорт");
    expect(container.querySelector('input[type="checkbox"]')).toBeNull();
    expect(container.textContent).not.toContain("Спойлерить");
    expect(place.textContent).not.toContain("Лёгкая");
    expect(tile("Зубодробительный").textContent).toContain("Insane");
    expect(tile("На сленге").textContent).toContain("Лёгкая");
    expect(tile("Новый набор").textContent).toContain("Новый набор");
  });

  it("does not reveal removed sensitive packs through selected chips", () => {
    render();
    act(() => tile("Места").click());
    render(packs.filter((pack) => pack.id !== "places"));
    expect(container.textContent).not.toContain("Места");
    expect(container.querySelectorAll('[data-selected-chip]')).toHaveLength(0);
    filter("spy");
    expect(container.querySelector('[role="status"]')?.textContent).toBe("В этой категории пока нет тем");
    filter("spy");
    expect(names()).toHaveLength(5);
  });
});
