import { useMemo, useReducer } from "react";

import type { GameHostProps } from "../../app/gameModule";
import { useThemeCatalog } from "../../shared/hooks/useThemeCatalog";
import { HatScreenRouter } from "./app/HatScreenRouter";
import { hatGameReducer } from "./app/state/gameReducer";
import { createInitialHatSetup } from "./domain/setup";
import { HttpHatThemeRepository } from "./infrastructure/themes/HttpHatThemeRepository";

export default function HatGame({
  paused,
  preferences,
  onExit,
  onOpenSettings,
}: GameHostProps) {
  const repository = useMemo(() => new HttpHatThemeRepository(), []);
  const catalog = useThemeCatalog(repository);
  const [state, dispatch] = useReducer(
    hatGameReducer,
    { phase: "setup", setup: createInitialHatSetup() },
  );

  const visibleThemes = catalog.themes.filter(
    (theme) => preferences.showSensitiveContent || !theme.sensitive,
  );
  return (
    <HatScreenRouter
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
