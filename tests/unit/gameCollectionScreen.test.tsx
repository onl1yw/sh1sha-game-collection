/** @vitest-environment jsdom */

import { act } from "react";
import { HatGlasses } from "lucide-react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GameCollectionScreen } from "../../src/features/game-collection/GameCollectionScreen";

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.useFakeTimers();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("GameCollectionScreen", () => {
  it.each([false, true])("scrolls to the games and transfers focus (reduced motion: %s)", (reducedMotion) => {
    vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: reducedMotion })));
    vi.stubGlobal("scrollTo", vi.fn());
    act(() => root.render(<GameCollectionScreen games={[]} onOpenSettings={vi.fn()} onOpenGame={vi.fn()} />));
    const games = container.querySelector<HTMLElement>('section[aria-label="Игры"]')!;
    games.style.scrollMarginTop = "200px";
    games.getBoundingClientRect = () => ({ top: 840, width: 300 }) as DOMRect;
    const cue = container.querySelector<HTMLButtonElement>('[aria-label="Перейти к играм"]')!;
    expect(cue.getAttribute("aria-controls")).toBe(games.id);
    act(() => cue.click());
    act(() => vi.advanceTimersByTime(600));
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 640, behavior: "instant" });
    expect(document.activeElement).toBe(games);
  });

  it("emphasizes the owner and uses the spy icon without a redundant heading", () => {
    act(() => root.render(
      <GameCollectionScreen
        games={[{
          id: "spy",
          title: "Шпион",
          description: "Найдите шпиона в компании",
          Icon: HatGlasses,
          iconTone: "danger",
          hasSavedSession: false,
        }]}
        onOpenSettings={vi.fn()}
        onOpenGame={vi.fn()}
      />,
    ));

    const heading = container.querySelector("h1");
    expect(heading?.querySelector("span")?.textContent).toBe("sh1sha's");
    expect(container.querySelector("h2")).toBeNull();
    const spyIcon = container.querySelector(".lucide-hat-glasses");
    expect(spyIcon).not.toBeNull();
    expect(spyIcon?.parentElement?.dataset.iconTone).toBe("danger");
    expect(spyIcon?.closest("button")?.dataset.layout).toBe("tile");
    expect(spyIcon?.getAttribute("width")).toBe("64");

    const repositoryLink = container.querySelector<HTMLAnchorElement>(
      'a[aria-label="Открыть GitHub проекта"]',
    );
    expect(repositoryLink?.href).toBe(
      "https://github.com/onl1yw/sh1sha-game-collection",
    );
    expect(repositoryLink?.target).toBe("_blank");
    expect(repositoryLink?.rel).toContain("noopener");
    expect(repositoryLink?.textContent).toBe("GitHub");
    expect(repositoryLink?.querySelector(".lucide-folder-git-2")).not.toBeNull();
  });
});
