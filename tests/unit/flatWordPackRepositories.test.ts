import { describe, expect, it, vi } from "vitest";

import { HttpAliasThemeRepository } from "../../src/games/alias/infrastructure/themes/HttpAliasThemeRepository";
import { HttpHatThemeRepository } from "../../src/games/hat/infrastructure/themes/HttpHatThemeRepository";

const words = Array.from({ length: 10 }, (_, index) => `Слово ${index}`);
const theme = (id: string) => ({ schemaVersion: 1, id, name: id, description: "Words", words });
const entry = (id: string, enabled = true) => ({ id, file: `${id}.json`, enabled });
const json = (data: unknown) => new Response(JSON.stringify(data));

describe.each([
  { id: "alias", Repository: HttpAliasThemeRepository, label: "Alias" },
  { id: "hat", Repository: HttpHatThemeRepository, label: "Шляпы" },
])("$id flat catalog adapter", ({ id, Repository, label }) => {
  it("loads only enabled packs from its own directory and keeps manifest order", async () => {
    const manifest = { schemaVersion: 1, themes: [entry("first"), entry("disabled", false), entry("last")] };
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("manifest.json")) return json(manifest);
      return json(theme(url.endsWith("first.json") ? "first" : "last"));
    });
    const controller = new AbortController();
    const result = await new Repository(undefined, fetcher).loadThemes(controller.signal);
    expect(result.errors).toEqual([]);
    expect(result.themes.map((pack) => pack.id)).toEqual(["first", "last"]);
    expect(result.themes.every((pack) => pack.sensitive === false)).toBe(true);
    expect(fetcher.mock.calls.map(([url]) => url)).toEqual([
      `./games/${id}/themes/manifest.json`, `./games/${id}/themes/first.json`, `./games/${id}/themes/last.json`,
    ]);
    expect(fetcher.mock.calls.every(([, options]) => options?.signal === controller.signal)).toBe(true);
  });

  it("isolates broken, mismatched, and unavailable packs while keeping good packs", async () => {
    const manifest = { schemaVersion: 1, themes: [
      entry("good"), entry("wrong-id"), entry("bad-words"), entry("bad-json"), entry("http-error"),
    ] };
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      const file = String(input).split("/").at(-1);
      if (file === "manifest.json") return json(manifest);
      if (file === "good.json") return json(theme("good"));
      if (file === "wrong-id.json") return json(theme("different"));
      if (file === "bad-words.json") return json({ ...theme("bad-words"), words: ["too few"] });
      if (file === "bad-json.json") return new Response("{");
      return new Response(null, { status: 404 });
    });
    const result = await new Repository("/packs", fetcher).loadThemes();
    expect(result.themes.map((pack) => pack.id)).toEqual(["good"]);
    expect(result.errors).toEqual(["wrong-id", "bad-words", "bad-json", "http-error"]
      .map((packId) => `Тема «${packId}» пропущена: некорректный файл`));
  });

  it.each([
    { schemaVersion: 2, themes: [entry("one")] },
    { schemaVersion: 1, themes: [entry("one"), entry("one")] },
    { schemaVersion: 1, themes: [{ ...entry("one"), file: "../one.json" }] },
  ])("keeps invalid manifests from scheduling any pack requests", async (manifest) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(json(manifest));
    expect(await new Repository("/packs", fetcher).loadThemes()).toEqual({
      themes: [], errors: [`Не удалось прочитать каталог ${label}`],
    });
    expect(fetcher).toHaveBeenCalledOnce();
  });
});
