import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wordPackCategory } from "../../src/shared/lib/wordPackCatalog";

describe("word-pack presentation data", () => {
  it.each(["alias", "hat"])("categorizes every bundled %s pack without editing its audit", (game) => {
    const base = `public/games/${game}/themes/`;
    const manifest = JSON.parse(readFileSync(`${base}manifest.json`, "utf8"));
    for (const entry of manifest.themes) {
      const pack = JSON.parse(readFileSync(`${base}${entry.file}`, "utf8"));
      expect(wordPackCategory({ ...pack, difficulty: entry.difficulty })).not.toBeNull();
    }
  });

  it("keeps unknown packs unrated and groups Spy packs independently of an audit", () => {
    expect(wordPackCategory({ id: "unknown" })).toBeNull();
    expect(wordPackCategory({ id: "places" })).toBe("spy");
    expect(wordPackCategory({ id: "minecraft" })).toBe("spy");
  });

  it.each(["alias", "hat"])("puts the reclassified %s packs into their displayed difficulty", (game) => {
    const manifest = JSON.parse(readFileSync(`public/games/${game}/themes/manifest.json`, "utf8"));
    const expected = [
      ["famous-characters", 3], ["drinks", 2], ["countries", 3], ["think-a-little", 2],
      ["cinema", 2], ["physics", 3], ["mathematics", 3],
    ] as const;
    for (const [id, level] of expected) {
      const pack = manifest.themes.find((entry: { id: string }) => entry.id === id);
      expect(pack).toBeDefined();
      expect(wordPackCategory(pack)).toBe(level);
    }
  });
});
