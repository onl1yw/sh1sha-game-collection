import { describe, expect, it } from "vitest";
import { HttpAliasThemeRepository } from "../../src/games/alias/infrastructure/themes/HttpAliasThemeRepository";
import { HttpHatThemeRepository } from "../../src/games/hat/infrastructure/themes/HttpHatThemeRepository";
import { HttpThemeRepository } from "../../src/games/spy/infrastructure/themes/HttpThemeRepository";
import type { ThemeDifficulty } from "../../src/shared/lib/themeDifficulty";

const difficulty: ThemeDifficulty = {
  method: "sombrero-rubert-v1", score: 49.3, ratedWords: 8, estimatedWords: 2,
  provisional: false, contentHash: "a".repeat(64), editorialLevel: 1,
};
const words = Array.from({ length: 10 }, (_, index) => `Слово ${index}`);

describe("difficulty metadata in loaded catalogs", () => {
  it.each([
    ["alias", HttpAliasThemeRepository],
    ["hat", HttpHatThemeRepository],
    ["spy", HttpThemeRepository],
  ] as const)("passes measured metadata to the %s selector without touching words", async (game, Repository) => {
    const theme = {
      schemaVersion: 1, id: "test", name: "Test", description: "Test words",
      ...(game === "spy" ? { groups: [{ id: "items", name: "Items", items: words }] } : { words }),
    };
    const manifest = {
      schemaVersion: 1,
      themes: [{ id: "test", file: "test.json", enabled: true, sensitive: true, difficulty }],
    };
    const fetcher = (async (url: RequestInfo | URL) => new Response(JSON.stringify(
      String(url).endsWith("manifest.json") ? manifest : theme,
    ))) as typeof fetch;
    const result = await new Repository("/themes", fetcher).loadThemes();
    expect(result.errors).toEqual([]);
    expect(result.themes[0]).toMatchObject({ ...theme, sensitive: true, difficulty });
  });
});
