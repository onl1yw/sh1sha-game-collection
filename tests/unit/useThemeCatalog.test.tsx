/** @vitest-environment jsdom */

import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useThemeCatalog, type ThemeCatalogLoader } from "../../src/shared/hooks/useThemeCatalog";

type Pack = { id: string };
type Result = { themes: Pack[]; errors: string[] };
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("shared catalog lifecycle", () => {
  it("exposes loading and a partial result without reloading on ordinary renders", async () => {
    const pending = deferred();
    const repository = { loadThemes: vi.fn(() => pending.promise) };
    await render(repository);
    expect(container.textContent).toBe("loading");
    await act(async () => pending.resolve({ themes: [{ id: "good" }], errors: ["Skipped one pack"] }));
    expect(container.textContent).toBe("readygoodSkipped one pack");
    await render(repository);
    expect(repository.loadThemes).toHaveBeenCalledOnce();
  });

  it("aborts the previous loader and ignores its late result after replacement", async () => {
    const previous = deferred();
    const current = deferred();
    let previousSignal: AbortSignal | undefined;
    const first = { loadThemes: (signal?: AbortSignal) => { previousSignal = signal; return previous.promise; } };
    const second = { loadThemes: () => current.promise };
    await render(first);
    await render(second);
    expect(previousSignal?.aborted).toBe(true);
    await act(async () => current.resolve({ themes: [{ id: "current" }], errors: [] }));
    await act(async () => previous.resolve({ themes: [{ id: "stale" }], errors: [] }));
    expect(container.textContent).toBe("readycurrent");
  });

  it("aborts on unmount even when the underlying loader later resolves", async () => {
    const pending = deferred();
    let signal: AbortSignal | undefined;
    await render({ loadThemes: (value) => { signal = value; return pending.promise; } });
    act(() => root.render(null));
    expect(signal?.aborted).toBe(true);
    await act(async () => pending.resolve({ themes: [{ id: "late" }], errors: [] }));
    expect(container.textContent).toBe("");
  });

  it("shows loading when replacing a completed catalog, including a switch back", async () => {
    const first = deferred();
    const next = deferred();
    const reloaded = deferred();
    const original = { loadThemes: vi.fn().mockReturnValueOnce(first.promise).mockReturnValue(reloaded.promise) };
    const replacement = { loadThemes: () => next.promise };
    await render(original);
    await act(async () => first.resolve({ themes: [{ id: "old" }], errors: [] }));
    expect(container.textContent).toBe("readyold");
    await render(replacement);
    expect(container.textContent).toBe("loading");
    await render(original);
    expect(container.textContent).toBe("loading");
    await act(async () => next.resolve({ themes: [{ id: "stale" }], errors: [] }));
    expect(container.textContent).toBe("loading");
    await act(async () => reloaded.resolve({ themes: [{ id: "fresh" }], errors: [] }));
    expect(container.textContent).toBe("readyfresh");
  });

  it("ignores an aborted Strict Mode result", async () => {
    const first = deferred();
    const current = deferred();
    const signals: Array<AbortSignal | undefined> = [];
    const repository = { loadThemes: (signal?: AbortSignal) => {
      signals.push(signal);
      return signals.length === 1 ? first.promise : current.promise;
    } };
    await act(async () => root.render(<StrictMode><Catalog repository={repository} /></StrictMode>));
    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);
    await act(async () => first.resolve({ themes: [], errors: ["Aborted load"] }));
    expect(container.textContent).toBe("loading");
    await act(async () => current.resolve({ themes: [{ id: "current" }], errors: [] }));
    expect(container.textContent).toBe("readycurrent");
  });

  it("turns an unexpected rejection into a recoverable catalog result", async () => {
    const repository = { loadThemes: vi.fn().mockRejectedValue(new Error("Unavailable")) };
    await render(repository);
    expect(container.textContent).toBe("readyНе удалось загрузить темы");
  });
});

function Catalog({ repository }: { repository: ThemeCatalogLoader<Pack> }) {
  const catalog = useThemeCatalog(repository);
  return <output>{catalog.status}{catalog.themes.map((pack) => pack.id).join(",")}{catalog.errors.join(",")}</output>;
}

async function render(repository: ThemeCatalogLoader<Pack>): Promise<void> {
  await act(async () => root.render(<Catalog repository={repository} />));
}

function deferred() {
  let resolve!: (value: Result) => void;
  const promise = new Promise<Result>((complete) => { resolve = complete; });
  return { promise, resolve };
}
