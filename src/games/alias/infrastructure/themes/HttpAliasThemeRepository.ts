import { HttpWordPackRepository } from "../../../../shared/infrastructure/HttpWordPackRepository";
import type { AliasThemeRepository } from "../../app/ports/themeRepository";
import {
  parseAliasManifest,
  parseAliasTheme,
  type AliasTheme,
} from "../../domain/theme";

export class HttpAliasThemeRepository
  extends HttpWordPackRepository<Omit<AliasTheme, "sensitive">>
  implements AliasThemeRepository {
  public constructor(
    baseUrl = "./games/alias/themes",
    fetcher: typeof fetch = globalThis.fetch.bind(globalThis),
  ) {
    super({
      baseUrl,
      fetcher,
      parseManifest: parseAliasManifest,
      parseTheme: parseAliasTheme,
      invalidCatalogMessage: "Не удалось прочитать каталог Alias",
    });
  }
}
