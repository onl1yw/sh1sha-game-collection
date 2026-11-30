import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { difficultyLevel, type ThemeDifficulty } from "../../src/shared/lib/themeDifficulty";

describe("approved slang pack", () => {
  it.each(["alias", "hat", "spy"])("publishes the approved verbs and easy label in %s", (game) => {
    const directory = resolve(process.cwd(), "public/games", game, "themes");
    const pack = JSON.parse(readFileSync(resolve(directory, "slang.json"), "utf8")) as {
      words?: string[]; groups?: { items: string[] }[];
    };
    const words = pack.words ?? pack.groups?.flatMap((group) => group.items) ?? [];
    expect(words).toHaveLength(87);
    expect(words).toEqual(expect.arrayContaining(["Чилить", "Спойлерить", "Шипперить", "Ливнуть"]));
    const manifest = JSON.parse(readFileSync(resolve(directory, "manifest.json"), "utf8")) as {
      themes: { id: string; enabled: boolean; difficulty: ThemeDifficulty }[];
    };
    const entry = manifest.themes.find((theme) => theme.id === "slang");
    expect(entry?.enabled).toBe(true);
    expect(entry?.difficulty).toMatchObject({ score: 55.2, editorialLevel: 1, ratedWords: 0, estimatedWords: 87 });
    const difficulty = entry!.difficulty;
    expect(difficultyLevel(difficulty.score, difficulty.editorialLevel).label).toBe("Лёгкая");
  });
});
