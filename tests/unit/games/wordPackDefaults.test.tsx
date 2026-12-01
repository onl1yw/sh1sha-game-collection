/** @vitest-environment jsdom */

import { act, type ComponentType } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GameHostProps } from "../../../src/app/gameModule";
import { gameModule as alias } from "../../../src/games/alias/gameModule";
import { gameModule as hat } from "../../../src/games/hat/gameModule";

let container: HTMLDivElement;
let root: Root;
const packs = [
  { id: "cinema", name: "Кино", sensitive: false },
  { id: "animals-nature", name: "Природа", sensitive: false },
  { id: "politicians", name: "Политики", sensitive: true },
];

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
    const file = String(input).split("/").at(-1);
    const pack = packs.find((candidate) => `${candidate.id}.json` === file);
    return new Response(JSON.stringify(file === "manifest.json" ? {
      schemaVersion: 1,
      themes: packs.map(({ id, sensitive }) => ({ id, sensitive, file: `${id}.json`, enabled: true,
        difficulty: { method: "sombrero-rubert-v1", score: 49, ratedWords: 40, estimatedWords: 0,
          provisional: false, contentHash: "a".repeat(64) },
      })),
    } : {
      schemaVersion: 1, id: pack?.id, name: pack?.name, description: "Слова для игры",
      words: Array.from({ length: 40 }, (_, index) => `${pack?.name} ${index}`),
    }), { status: 200, headers: { "Content-Type": "application/json" } });
  }));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe.each([alias, hat])("$title word-pack defaults", (module) => {
  it("opens the medium category without automatically selecting its packs", async () => {
    const { default: Game } = await module.load();
    await renderGame(Game, false, false);
    expect(container.querySelector('[data-category-filter="2"]')?.getAttribute("aria-pressed")).toBe("true");
    expect(packTiles().map((tile) => tile.getAttribute("aria-label"))).toEqual(["Тема «Кино»", "Тема «Природа»"]);
    expect(selectedPacks()).toEqual([]);
    expect(startButton().disabled).toBe(true);
  });

  it("shows missing and duplicate team names on the action until corrected", async () => {
    const { default: Game } = await module.load();
    await renderGame(Game);
    togglePack("Кино");
    renameTeam(0, " ");
    expect(startButton().textContent).toBe("Назовите все команды");
    expect(startButton().disabled).toBe(true);
    renameTeam(0, " команда 2 ");
    expect(startButton().textContent).toBe("Названия команд не должны повторяться");
    expect(startButton().disabled).toBe(true);
    renameTeam(0, "Первая");
    expect(startButton().textContent).toBe("Начать игру");
    expect(startButton().disabled).toBe(false);
  });

  it("requires an available theme when the only selected pack becomes hidden", async () => {
    const { default: Game } = await module.load();
    await renderGame(Game, true);
    togglePack("Политики");
    expect(startButton().disabled).toBe(false);
    await renderGame(Game, false);
    expect(startButton().textContent).toBe("Выберите тему");
    expect(startButton().disabled).toBe(true);
    togglePack("Кино");
    expect(startButton().textContent).toBe("Начать игру");
    expect(startButton().disabled).toBe(false);
  });

  it("starts empty and requires explicit choices, including after reopening", async () => {
    const { default: Game } = await module.load();
    await renderGame(Game);
    expect(container.textContent).not.toMatch(/Объясняйте слова, не называя|Одни и те же слова:/);
    expect(packTiles()).toHaveLength(2);
    expect(selectedPacks()).toEqual([]);
    expect(startButton().disabled).toBe(true);
    expect(startButton().textContent).toBe("Выберите тему");

    act(() => startButton().click());
    expect(packTiles()).toHaveLength(2);
    togglePack("Кино");
    expect(selectedPacks()).toEqual(["Тема «Кино»"]);
    expect(startButton().disabled).toBe(false);
    expect(startButton().textContent).toBe("Начать игру");
    togglePack("Природа");
    expect(selectedPacks()).toHaveLength(2);

    await renderGame(Game, true);
    expect(packTiles()).toHaveLength(3);
    expect(selectedPacks()).toEqual(["Тема «Кино»", "Тема «Природа»"]);
    expect(packTiles().find((button) => button.getAttribute("aria-label")?.includes("Политики"))
      ?.getAttribute("aria-pressed")).toBe("false");

    togglePack("Кино");
    togglePack("Природа");
    expect(selectedPacks()).toEqual([]);
    expect(startButton().disabled).toBe(true);
    expect(startButton().textContent).toBe("Выберите тему");
    togglePack("Природа");
    act(() => startButton().click());
    expect(packTiles()).toHaveLength(0);

    act(() => root.render(null));
    await renderGame(Game, true);
    expect(packTiles()).toHaveLength(3);
    expect(selectedPacks()).toEqual([]);
    expect(startButton().disabled).toBe(true);
    expect(startButton().textContent).toBe("Выберите тему");
  });
});

it("explains Hat's word shortage and enables start after adding enough words", async () => {
  const { default: Game } = await hat.load();
  await renderGame(Game);
  togglePack("Кино");
  togglePack("Природа");
  const fifty = Array.from(container.querySelectorAll("button"))
    .find((button) => button.textContent === "50 слов");
  if (!fifty) throw new Error("Missing word-count preset");
  act(() => fifty.click());
  togglePack("Природа");
  expect(startButton().textContent).toBe("Недостаточно слов: 40 из 50");
  expect(startButton().disabled).toBe(true);
  togglePack("Природа");
  expect(startButton().textContent).toBe("Начать игру");
  expect(startButton().disabled).toBe(false);
});

async function renderGame(Game: ComponentType<GameHostProps>, showSensitiveContent = false, showAll = true): Promise<void> {
  await act(async () => root.render(<Game
    storage={null} paused={false} onExit={vi.fn()} onOpenSettings={vi.fn()}
    preferences={{ showSensitiveContent, soundEnabled: true, soundVolume: 70 }}
  />));
  // Full-catalog scenarios explicitly clear the initial medium filter.
  if (showAll) {
    const active = container.querySelector<HTMLButtonElement>('[data-category-filter][aria-pressed="true"]');
    if (active) act(() => active.click());
  }
}

function packTiles(): HTMLButtonElement[] {
  return Array.from(container.querySelectorAll<HTMLButtonElement>('fieldset[aria-label="Темы"] button[data-word-pack]'));
}

function selectedPacks(): Array<string | null> {
  return packTiles().filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.getAttribute("aria-label"));
}

function togglePack(name: string): void {
  const button = packTiles().find((candidate) => candidate.getAttribute("aria-label")?.includes(`«${name}»`));
  if (!button) throw new Error(`Missing pack: ${name}`);
  act(() => button.click());
}

function startButton(): HTMLButtonElement {
  const button = container.querySelector<HTMLButtonElement>('[data-ui="action-bar"] button');
  if (!button) throw new Error("Missing start button");
  return button;
}

function renameTeam(index: number, value: string): void {
  const input = container.querySelectorAll<HTMLInputElement>('input[type="text"]')[index];
  if (!input) throw new Error("Missing team name");
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
