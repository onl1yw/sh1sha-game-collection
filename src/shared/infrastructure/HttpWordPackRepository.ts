import type { ThemeDifficulty } from "../lib/themeDifficulty";
import { HttpJsonClient } from "./HttpJsonClient";

export interface WordPackManifestEntry {
  id: string;
  file: string;
  enabled: boolean;
  sensitive?: boolean;
  difficulty?: ThemeDifficulty;
}

export type CatalogWordPack<T> = T & {
  sensitive: boolean;
  difficulty?: ThemeDifficulty;
};

export interface WordPackRepositoryOptions<T> {
  baseUrl: string;
  fetcher?: typeof fetch;
  parseManifest: (input: unknown) => readonly WordPackManifestEntry[] | null;
  parseTheme: (input: unknown) => T | null;
  invalidCatalogMessage: string;
}

/** Loads flat word catalogs with game-owned parsers and catalog-specific copy. */
export class HttpWordPackRepository<T extends { id: string }> {
  private readonly json: HttpJsonClient;

  public constructor(private readonly options: WordPackRepositoryOptions<T>) {
    this.json = new HttpJsonClient(options.baseUrl, options.fetcher);
  }

  public async loadThemes(signal?: AbortSignal): Promise<{
    themes: CatalogWordPack<T>[];
    errors: string[];
  }> {
    const entries = this.options.parseManifest((await this.json.read("manifest.json", signal)).data);
    if (!entries) return { themes: [], errors: [this.options.invalidCatalogMessage] };
    const results = await Promise.all(entries.filter((entry) => entry.enabled)
      .map((entry) => this.loadTheme(entry, signal)));
    return {
      themes: results.flatMap((result) => result.theme ? [result.theme] : []),
      errors: results.flatMap((result) => result.error ? [result.error] : []),
    };
  }

  private async loadTheme(
    entry: WordPackManifestEntry,
    signal?: AbortSignal,
  ): Promise<{ theme?: CatalogWordPack<T>; error?: string }> {
    const parsed = this.options.parseTheme((await this.json.read(entry.file, signal)).data);
    if (!parsed || parsed.id !== entry.id) {
      return { error: `Тема «${entry.id}» пропущена: некорректный файл` };
    }
    return { theme: {
      ...parsed,
      sensitive: entry.sensitive ?? false,
      ...(entry.difficulty ? { difficulty: entry.difficulty } : {}),
    } };
  }
}
