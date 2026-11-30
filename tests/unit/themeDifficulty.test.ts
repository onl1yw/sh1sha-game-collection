import { describe, expect, it } from "vitest";
import {
  difficultyLevel, isThemeDifficulty, sortByDifficulty, type ThemeDifficulty,
} from "../../src/shared/lib/themeDifficulty";
import { parseAliasManifest } from "../../src/games/alias/domain/theme";
import { parseHatManifest } from "../../src/games/hat/domain/theme";

const difficulty: ThemeDifficulty = {
  method: "sombrero-rubert-v1", score: 51.2, ratedWords: 8, estimatedWords: 2,
  provisional: false, contentHash: "a".repeat(64),
};

describe("catalog difficulty metadata", () => {
  it.each([parseAliasManifest, parseHatManifest])("accepts optional ratings and rejects corrupt metadata", (parse) => {
    const entry = { id: "test", file: "test.json", enabled: true };
    const manifest = (value: unknown) => ({ schemaVersion: 1, themes: [value] });
    expect(parse(manifest(entry))).not.toBeNull();
    expect(parse(manifest({ ...entry, difficulty }))?.[0]?.difficulty).toEqual(difficulty);
    expect(parse(manifest({ ...entry, difficulty: { ...difficulty, score: "52" } }))).toBeNull();
    expect(parse(manifest({ ...entry, difficulty: null }))).toBeNull();
  });

  it.each([
    { score: NaN }, { score: Infinity }, { score: -1 }, { score: 101 },
    { ratedWords: 0, estimatedWords: 0 }, { ratedWords: 301 }, { ratedWords: 1.2 },
    { estimatedWords: -1 }, { contentHash: "old" }, { provisional: "yes" },
    { method: "unknown" }, { unexpected: true },
    { editorialLevel: 0 }, { editorialLevel: 5 }, { editorialLevel: 1.5 },
    { editorialLevel: "1" }, { editorialLevel: null },
  ])("rejects unusable evidence metadata: %j", (patch) => {
    expect(isThemeDifficulty({ ...difficulty, ...patch })).toBe(false);
  });

  it("does not accept incomplete metadata", () => {
    expect(isThemeDifficulty({ score: 45 })).toBe(false);
    expect(isThemeDifficulty(difficulty)).toBe(true);
  });

  it("allows a separate editorial label without changing the audit score", () => {
    const slang = { ...difficulty, score: 55.2, editorialLevel: 1 as const };
    expect(isThemeDifficulty(slang)).toBe(true);
    expect(difficultyLevel(slang.score, slang.editorialLevel)).toEqual({ label: "Лёгкая", level: 1 });
    expect(difficultyLevel(slang.score)).toEqual({ label: "Сложная", level: 3 });
    expect(slang.score).toBe(55.2);
  });

  it.each([
    [47.6, "Лёгкая"], [47.9, "Лёгкая"],
    [48, "Средняя"], [49.9, "Средняя"], [50, "Средняя"],
    [50.1, "Сложная"], [50.8, "Сложная"], [59.9, "Сложная"],
    [60, "Безумие"], [60.3, "Безумие"],
  ])("labels score %s as %s with an inclusive medium ceiling", (score, label) => {
    expect(difficultyLevel(score as number).label).toBe(label);
  });
});

describe("theme difficulty ordering", () => {
  const themes = [
    { id: "unknown" },
    { id: "hard", difficulty: { ...difficulty, score: 59 } },
    { id: "easy", difficulty: { ...difficulty, score: 43 } },
    { id: "tied", difficulty: { ...difficulty, score: 43, provisional: true } },
  ];
  it("sorts both directions, keeps ties stable and unknown scores last", () => {
    expect(sortByDifficulty(themes, "easy-first").map((theme) => theme.id))
      .toEqual(["easy", "tied", "hard", "unknown"]);
    expect(sortByDifficulty(themes, "hard-first").map((theme) => theme.id))
      .toEqual(["hard", "easy", "tied", "unknown"]);
  });
  it("returns a sorted copy without mutating the input", () => {
    const sorted = sortByDifficulty(themes, "hard-first");
    expect(themes.map((theme) => theme.id)).toEqual(["unknown", "hard", "easy", "tied"]);
    expect(sorted).not.toBe(themes);
  });

  it("sorts by the visible level before the unchanged audit score", () => {
    const withEditorial = [...themes,
      { id: "medium", difficulty: { ...difficulty, score: 49 } },
      { id: "slang", difficulty: { ...difficulty, score: 55.2, editorialLevel: 1 as const } },
    ];
    expect(sortByDifficulty(withEditorial, "easy-first").map((theme) => theme.id))
      .toEqual(["easy", "tied", "slang", "medium", "hard", "unknown"]);
    expect(sortByDifficulty(withEditorial, "hard-first").map((theme) => theme.id))
      .toEqual(["hard", "medium", "slang", "easy", "tied", "unknown"]);
  });
});
