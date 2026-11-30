import { HttpWordPackRepository } from "../../../../shared/infrastructure/HttpWordPackRepository";
import type { HatThemeRepository } from "../../app/ports/themeRepository";
import {
  parseHatManifest,
  parseHatTheme,
  type HatTheme,
} from "../../domain/theme";

export class HttpHatThemeRepository
  extends HttpWordPackRepository<Omit<HatTheme, "sensitive">>
  implements HatThemeRepository {
  public constructor(
    baseUrl = "./games/hat/themes",
    fetcher: typeof fetch = globalThis.fetch.bind(globalThis),
  ) {
    super({
      baseUrl,
      fetcher,
      parseManifest: parseHatManifest,
      parseTheme: parseHatTheme,
      invalidCatalogMessage: "Не удалось прочитать каталог Шляпы",
    });
  }
}
