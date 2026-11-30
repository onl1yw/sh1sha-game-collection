import { useMemo, useReducer } from "react";

import type { GameHostProps } from "../../app/gameModule";
import { useThemeCatalog } from "../../shared/hooks/useThemeCatalog";
import { AliasScreenRouter } from "./app/AliasScreenRouter";
import { aliasGameReducer } from "./app/state/gameReducer";
import { createInitialSetup } from "./domain/setup";
import { HttpAliasThemeRepository } from "./infrastructure/themes/HttpAliasThemeRepository";

export default function AliasGame({
  paused,
  preferences,
  onExit,
  onOpenSettings,
}: GameHostProps) {
  const repository = useMemo(() => new HttpAliasThemeRepository(), []);
  const catalog = useThemeCatalog(repository);
  const [state, dispatch] = useReducer(
    aliasGameReducer,
    { phase: "setup", setup: createInitialSetup() },
  );

  const visibleThemes = catalog.themes.filter(
    (theme) => preferences.showSensitiveContent || !theme.sensitive,
  );
  return (
    <AliasScreenRouter
      state={state}
      dispatch={dispatch}
      themes={visibleThemes}
      catalogStatus={catalog.status}
      catalogWarnings={catalog.errors}
      paused={paused}
      onExit={onExit}
      onOpenSettings={onOpenSettings}
    />
  );
}
