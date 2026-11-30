/** @vitest-environment jsdom */

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HumanHostGuide } from "../../../src/games/mafia/app/HumanHostGuide";
import { MafiaScreenRouter } from "../../../src/games/mafia/app/MafiaScreenRouter";
import { MafiaGameProvider } from "../../../src/games/mafia/app/state/MafiaGameProvider";
import { createInitialGameState, createPlayers } from "../../../src/games/mafia/app/state/gameState";
import { dealRoles } from "../../../src/games/mafia/domain/dealRoles";
import { getDefaultRoleSetup } from "../../../src/games/mafia/domain/roleSetup";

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
  vi.useRealTimers();
});

describe("Mafia human-host UI", () => {
  it("goes from the default private deal to a silent guide and can return to setup", () => {
    const narrator = renderGame();
    expect(switchButton("ИИ-ведущий").getAttribute("aria-checked")).toBe("false");
    finishPrivateDeal();
    expect(container.querySelector('main[aria-label="Памятка ведущего"]')).not.toBeNull();
    expect(roleNames()).toEqual(["Мафия", "Комиссар", "Доктор"]);
    expect(container.textContent).not.toContain("Игрок 1");
    expect(narrator.speak).not.toHaveBeenCalled();
    click("Завершить игру");
    click("Да, завершить");
    expect(container.querySelector("h1")?.textContent).toBe("Мафия");
    expect(switchButton("ИИ-ведущий").getAttribute("aria-checked")).toBe("false");
  });

  it("locks the lottery in AI mode and keeps the existing night start and narration", () => {
    const narrator = renderGame();
    act(() => switchButton("Выбирать ведущего по жеребьёвке").click());
    expect(switchButton("Выбирать ведущего по жеребьёвке").getAttribute("aria-checked")).toBe("true");
    act(() => switchButton("ИИ-ведущий").click());
    const lottery = switchButton("Выбирать ведущего по жеребьёвке");
    expect(lottery.disabled).toBe(true);
    expect(lottery.getAttribute("aria-checked")).toBe("false");
    const hint = document.getElementById(lottery.getAttribute("aria-describedby") ?? "");
    expect(hint?.textContent).toBe("Доступно без ИИ-ведущего.");
    finishPrivateDeal();
    expect(container.querySelector("h1")?.textContent).toBe("Город засыпает");
    click("Начать ночь");
    expect(narrator.speak).toHaveBeenCalledWith(expect.objectContaining({ clipId: "night-begins" }));
  });

  it("shows only the configured role list without secret names or introductory blocks", () => {
    const players = createPlayers(10).map((player, index) => ({ ...player, name: `Секретное имя ${index}` }));
    const roleSetup = {
      ...getDefaultRoleSetup(10), hostByLot: true, lover: 1 as const, maniac: 1 as const, deathReveal: "never" as const,
    };
    const assignments = dealRoles(players, roleSetup, { next: () => 0.4 });
    const hostId = assignments.find((assignment) => assignment.role === "host")?.playerId;
    const state = { ...createInitialGameState(), players, roleSetup, assignments,
      alivePlayerIds: players.filter((player) => player.id !== hostId).map((player) => player.id) };
    act(() => root.render(<HumanHostGuide state={state} onFinish={vi.fn()} onOpenSettings={vi.fn()} />));
    expect(roleNames()).toEqual(["Любовница", "Мафия", "Дон", "Комиссар", "Доктор", "Маньяк"]);
    expect(container.querySelector("h1")?.textContent).toBe("Мафия");
    expect(container.textContent).toContain("Памятка для ведущего");
    expect(container.textContent).not.toMatch(/Город засыпает|Город просыпается|Живой ведущий|Порядок ночи/);
    for (const player of players) {
      expect(container.textContent).not.toContain(player.name);
    }
  });
});

function renderGame() {
  const narrator = { available: true, speak: vi.fn(), cancel: vi.fn() };
  act(() => root.render(
    <MafiaGameProvider narrator={narrator} soundEnabled soundVolume={0.7}>
      <MafiaScreenRouter onExit={vi.fn()} onOpenSettings={vi.fn()} />
    </MafiaGameProvider>,
  ));
  return narrator;
}

function finishPrivateDeal() {
  click("Раздать роли");
  for (let index = 0; index < 7; index += 1) {
    click("Нажмите на карточкуПосмотрите свою роль");
    act(() => vi.advanceTimersByTime(500));
    click(index === 6 ? "Начать игру" : "Следующий игрок");
    act(() => vi.advanceTimersByTime(500));
  }
}

function roleNames() {
  return Array.from(container.querySelectorAll('ol[aria-label="Порядок вызова ролей"] h2'))
    .map((heading) => heading.textContent);
}

function click(label: string) {
  const button = Array.from(document.querySelectorAll("button")).find((candidate) => candidate.textContent === label);
  if (!button) throw new Error(`Missing button: ${label}`);
  act(() => button.click());
}

function switchButton(label: string): HTMLButtonElement {
  const button = container.querySelector<HTMLButtonElement>(`button[role="switch"][aria-label="${label}"]`);
  if (!button) throw new Error(`Missing switch: ${label}`);
  return button;
}
