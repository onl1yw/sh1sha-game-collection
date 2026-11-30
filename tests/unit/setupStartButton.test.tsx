/** @vitest-environment jsdom */

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SetupStartButton } from "../../src/shared/ui/SetupStartButton";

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

describe("SetupStartButton", () => {
  it.each([undefined, "Раздать роли"])("replaces the action with the current reason (%s)", (label) => {
    const onStart = vi.fn();
    const render = (reason: string | null) => act(() => root.render(
      <SetupStartButton disabledReason={reason} onStart={onStart} {...(label ? { label } : {})} />,
    ));
    render("Выберите тему");
    expect(button().textContent).toBe("Выберите тему");
    expect(button().disabled).toBe(true);
    expect(button().closest('[aria-live="polite"]')?.getAttribute("aria-atomic")).toBe("true");
    act(() => button().click());
    expect(onStart).not.toHaveBeenCalled();

    render("Назовите все команды");
    expect(button().textContent).toBe("Назовите все команды");
    expect(button().disabled).toBe(true);
    render(null);
    expect(button().textContent).toBe(label ?? "Начать игру");
    expect(button().disabled).toBe(false);
    act(() => button().click());
    expect(onStart).toHaveBeenCalledOnce();
  });
});

function button(): HTMLButtonElement {
  const result = container.querySelector("button");
  if (!result) throw new Error("Missing setup action");
  return result;
}
