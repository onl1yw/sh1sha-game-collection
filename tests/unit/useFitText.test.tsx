/** @vitest-environment jsdom */

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SwipeWordCard } from "../../src/shared/ui/SwipeWordCard";

let container: HTMLDivElement;
let root: Root;
let width: number;
let naturalWidth: number;
let resize: () => void;
const disconnect = vi.fn();

beforeEach(() => {
  width = 300;
  naturalWidth = 600;
  disconnect.mockClear();
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    disconnect = disconnect;
  });
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => width);
  vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
    return Math.ceil(naturalWidth * (Number.parseFloat(this.style.fontSize) || 60) / 60);
  });
  vi.spyOn(window, "getComputedStyle").mockReturnValue({ fontSize: "60px" } as CSSStyleDeclaration);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderWord(text: string) {
  act(() => root.render(<SwipeWordCard word={{ id: text, text }}
    prompt="Объясните слово" onOutcome={vi.fn()} />));
  return container.querySelector("strong")!;
}

describe("word card text fitting", () => {
  it("fits a long unbroken word and restores the normal size for a short word", () => {
    const word = renderWord("Достопримечательность");
    expect(Number.parseFloat(word.style.fontSize)).toBeLessThan(60);
    expect(word.scrollWidth).toBeLessThanOrEqual(word.clientWidth);
    naturalWidth = 100;
    renderWord("Кот");
    expect(word.style.fontSize).toBe("");
    expect(word.textContent).toBe("Кот");
  });

  it("recalculates in both directions when its available width changes", () => {
    const word = renderWord("Достопримечательность");
    width = 140;
    act(() => resize());
    expect(word.scrollWidth).toBeLessThanOrEqual(width);
    width = 700;
    act(() => window.dispatchEvent(new Event("resize")));
    expect(word.style.fontSize).toBe("");
    expect(word.scrollWidth).toBeLessThanOrEqual(width);
  });

  it("corrects residual overflow caused by font hinting after the first resize", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockImplementation(function (this: HTMLElement) {
      const size = Number.parseFloat(this.style.fontSize) || 60;
      return Math.ceil(naturalWidth * size / 60) + (size < 60 ? 3 : 0);
    });
    const word = renderWord("Хемилюминесценция");
    expect(word.scrollWidth).toBeLessThanOrEqual(word.clientWidth);
  });

  it("preserves phrase spaces and treats each complete token as unbreakable", () => {
    const word = renderWord("Большой  адронный коллайдер");
    expect(word.textContent).toBe("Большой  адронный коллайдер");
    expect(Array.from(word.children, (token) => token.textContent))
      .toEqual(["Большой", "адронный", "коллайдер"]);
  });

  it("handles hidden elements and disconnects measurement after unmount", () => {
    width = 0;
    const word = renderWord("Достопримечательность");
    expect(word.style.fontSize).toBe("");
    width = 300;
    act(() => resize());
    expect(word.scrollWidth).toBeLessThanOrEqual(width);
    act(() => root.render(null));
    expect(disconnect).toHaveBeenCalledOnce();
    width = 700;
    const lastSize = word.style.fontSize;
    act(() => resize());
    expect(word.style.fontSize).toBe(lastSize);
  });
});
