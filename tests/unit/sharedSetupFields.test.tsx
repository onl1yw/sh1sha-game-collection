/** @vitest-environment jsdom */

import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DurationField } from "../../src/shared/ui/DurationField";
import { TeamSetupFields } from "../../src/shared/ui/TeamSetupFields";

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

describe("shared setup fields", () => {
  it("resizes teams with the supplied factory, preserving edited names and extra data", () => {
    const initial = [{ id: "one", name: "Первая", color: "red" }];
    const createTeam = vi.fn((index: number) => ({ id: `team-${index}`, name: `Новая ${index}`, color: "blue" }));
    const changes = vi.fn();
    function Teams() {
      const [teams, setTeams] = useState(initial);
      return <TeamSetupFields
        teams={teams} min={1} max={2} createTeam={createTeam}
        onTeamsChange={(value) => { changes(value); setTeams(value); }}
        onRename={(id, name) => setTeams(teams.map((team) => team.id === id ? { ...team, name } : team))}
      />;
    }
    act(() => root.render(<Teams />));
    expect(button("Уменьшить: Команд").disabled).toBe(true);
    act(() => button("Увеличить: Команд").click());
    expect(createTeam).toHaveBeenCalledExactlyOnceWith(1);
    expect(changes.mock.calls[0]?.[0]).toEqual([initial[0], { id: "team-1", name: "Новая 1", color: "blue" }]);
    expect(initial).toHaveLength(1);
    expect(button("Увеличить: Команд").disabled).toBe(true);
    const input = container.querySelector<HTMLInputElement>('input[type="text"]');
    if (!input) throw new Error("Missing team name");
    act(() => {
      setValue(input, "Переименованная");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => button("Уменьшить: Команд").click());
    expect(changes).toHaveBeenLastCalledWith([{ id: "one", name: "Переименованная", color: "red" }]);
    expect(container.querySelectorAll('input[type="text"]')).toHaveLength(1);
  });

  it.each(["Время раунда", "Время хода"])("supports presets and a custom duration for %s", (label) => {
    const change = vi.fn();
    function Duration() {
      const [seconds, setSeconds] = useState(30);
      return <DurationField label={label} customLabel="Своё время" value={seconds} min={10} max={180}
        onChange={(value) => { change(value); setSeconds(value); }} />;
    }
    act(() => root.render(<Duration />));
    expect(container.querySelector("strong")?.textContent).toBe(label);
    expect(container.querySelector("legend")?.textContent).toBe(label);
    expect(button("30 сек").getAttribute("aria-pressed")).toBe("true");
    act(() => button("60 сек").click());
    expect(change).toHaveBeenLastCalledWith(60);
    const input = container.querySelector<HTMLInputElement>('input[type="number"]');
    if (!input) throw new Error("Missing custom duration");
    expect(input.labels?.[0]?.textContent).toContain("Своё время");
    act(() => { input.focus(); setValue(input, "47"); input.blur(); });
    expect(change).toHaveBeenLastCalledWith(47);
    expect(input.value).toBe("47");
    expect(button("60 сек").getAttribute("aria-pressed")).toBe("false");
  });
});

function button(label: string): HTMLButtonElement {
  const result = Array.from(container.querySelectorAll("button"))
    .find((candidate) => candidate.getAttribute("aria-label") === label || candidate.textContent === label);
  if (!result) throw new Error(`Missing button: ${label}`);
  return result;
}

function setValue(input: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
}
