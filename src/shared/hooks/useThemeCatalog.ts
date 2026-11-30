import { useEffect, useState } from "react";

export interface ThemeCatalogLoader<T> {
  loadThemes: (signal?: AbortSignal) => Promise<{ themes: T[]; errors: string[] }>;
}

export interface ThemeCatalogState<T> {
  status: "loading" | "ready";
  themes: T[];
  errors: string[];
}

/** Loads a stable injected repository without changing the player's selection. */
export function useThemeCatalog<T>(repository: ThemeCatalogLoader<T>): ThemeCatalogState<T> {
  const [state, setState] = useState<{
    repository: ThemeCatalogLoader<T>;
    catalog: ThemeCatalogState<T>;
  }>({ repository, catalog: { status: "loading", themes: [], errors: [] } });
  if (state.repository !== repository) {
    setState({ repository, catalog: { status: "loading", themes: [], errors: [] } });
  }
  useEffect(() => {
    const controller = new AbortController();
    void repository.loadThemes(controller.signal).then((result) => {
      if (!controller.signal.aborted) setState({ repository, catalog: { status: "ready", ...result } });
    }).catch(() => {
      if (!controller.signal.aborted) {
        setState({ repository, catalog: {
          status: "ready", themes: [], errors: ["Не удалось загрузить темы"],
        } });
      }
    });
    return () => controller.abort();
  }, [repository]);
  return state.catalog;
}
