import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const evidence = new Map<string, number>();
for (const file of readdirSync("scripts/word-difficulty/data")) {
  if (!file.startsWith("words-")) continue;
  const rows = JSON.parse(readFileSync(`scripts/word-difficulty/data/${file}`, "utf8")) as
    Array<{ key: string; score: number }>;
  for (const row of rows) evidence.set(row.key, row.score);
}

describe("the extreme difficulty pack", () => {
  it.each(["alias", "hat", "spy"])("keeps %s's challenge above the regular packs", (game) => {
    const directory = `public/games/${game}/themes`;
    const theme = JSON.parse(readFileSync(`${directory}/insane.json`, "utf8")) as {
      words?: string[]; groups?: Array<{ items: string[] }>;
    };
    const words = theme.words ?? theme.groups?.flatMap((group) => group.items) ?? [];
    expect(words).toHaveLength(100);
    for (const word of words) {
      const key = word.toLocaleLowerCase("ru").replaceAll("ё", "е");
      expect(evidence.get(key), word).toBeGreaterThanOrEqual(58);
    }
    const { themes } = JSON.parse(readFileSync(`${directory}/manifest.json`, "utf8")) as {
      themes: Array<{ id: string; difficulty: { score: number } }>;
    };
    const score = themes.find((pack) => pack.id === "insane")?.difficulty.score ?? 0;
    expect(score).toBeGreaterThanOrEqual(60);
    expect(themes.filter((pack) => pack.id !== "insane")
      .every((pack) => pack.difficulty.score < score)).toBe(true);
  });
});
