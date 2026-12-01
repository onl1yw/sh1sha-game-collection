/** @vitest-environment jsdom */

import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HatScreenRouter } from "../../../src/games/hat/app/HatScreenRouter";
import type { HatTheme } from "../../../src/games/hat/domain/theme";
import type { HatSession, HatSetup, HatTeam, TurnDraft } from "../../../src/games/hat/domain/types";
import { HatResultsScreen } from "../../../src/games/hat/features/results/HatResultsScreen";
import { TurnReviewScreen } from "../../../src/games/hat/features/review/TurnReviewScreen";
import { HatSetupScreen } from "../../../src/games/hat/features/setup/HatSetupScreen";
import { StageCompleteScreen } from "../../../src/games/hat/features/stage/StageCompleteScreen";
import { TurnReadyScreen } from "../../../src/games/hat/features/turn/TurnReadyScreen";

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

describe("Hat feature screens", () => {
  it.each(["loading", "ready"] as const)(
    "keeps exit and settings available while the catalog is %s",
    (catalogStatus) => {
      const onExit = vi.fn();
      const onOpenSettings = vi.fn();
      act(() => root.render(
        <HatScreenRouter
          state={{ phase: "setup", setup }}
          dispatch={vi.fn()}
          themes={[]}
          catalogStatus={catalogStatus}
          catalogWarnings={[]}
          paused={false}
          onExit={onExit}
          onOpenSettings={onOpenSettings}
        />,
      ));

      act(() => findButton("Назад").click());
      const settings = container.querySelector<HTMLButtonElement>(
        'button[aria-label="Настройки"]',
      );
      act(() => settings?.click());
      expect(onExit).toHaveBeenCalledOnce();
      expect(onOpenSettings).toHaveBeenCalledOnce();
    },
  );

  it("uses shared team and preset controls on setup", () => {
    const onWordCountChange = vi.fn();
    const onStart = vi.fn();
    act(() => root.render(
      <HatSetupScreen
        setup={setup}
        themes={themes}
        availableWordCount={80}
        catalogWarnings={[]}
        disabledReason={null}
        onBack={vi.fn()}
        onOpenSettings={vi.fn()}
        onTeamsChange={vi.fn()}
        onTeamRename={vi.fn()}
        onThemeToggle={vi.fn()}
        onWordCountChange={onWordCountChange}
        onDurationChange={vi.fn()}
        onStart={onStart}
      />,
    ));

    expect(container.querySelector("h1")?.textContent).toBe("Шляпа");
    expect(container.textContent).toContain("Названия команд");
    act(() => findButton("50 слов").click());
    expect(onWordCountChange).toHaveBeenCalledWith(50);
    act(() => findButton("Начать игру").click());
    expect(onStart).toHaveBeenCalledOnce();
  });

  it("shows the stage rule without stage counters or handoff copy", () => {
    act(() => root.render(
      <TurnReadyScreen
        session={session}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
        onReady={vi.fn()}
      />,
    ));

    expect(container.textContent).not.toMatch(/Этап 1 из 3|Передайте телефон|В шляпе/);
    expect(container.querySelector("h1")?.textContent).toBe("Команда 1");
    expect(container.textContent).toContain("Объясняйте словами");
    expect(container.textContent).toContain("однокоренные слова или перевод");
  });

  it("reviews correct and skipped words with their initial switch states", () => {
    const onToggle = vi.fn();
    act(() => root.render(
      <TurnReviewScreen
        session={session}
        draft={draft}
        onToggle={onToggle}
        onConfirm={vi.fn()}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
      />,
    ));

    expect(container.textContent).toContain("Комедия");
    expect(container.textContent).toContain("Трейлер");
    expect(container.querySelector("h1")?.textContent).toBe("Проверьте слова");
    const switches = container.querySelectorAll<HTMLButtonElement>('[role="switch"]');
    expect(Array.from(switches, (item) => item.getAttribute("aria-checked"))).toEqual(["true", "false"]);
    expect(container.textContent).not.toMatch(/Этап|Выключите слова/);
    act(() => container.querySelector<HTMLButtonElement>('[role="switch"]')?.click());
    expect(onToggle).toHaveBeenCalledWith("word-1");
    act(() => switches[1]?.click());
    expect(onToggle).toHaveBeenCalledWith("word-2");
  });

  it("offers both leftover-time choices after a stage", () => {
    const onContinueNow = vi.fn();
    const onCarryTime = vi.fn();
    act(() => root.render(
      <StageCompleteScreen
        session={session}
        remainingMs={5_200}
        onContinueNow={onContinueNow}
        onCarryTime={onCarryTime}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
      />,
    ));

    expect(container.querySelector("h1")?.textContent).toBe("Стопка закончилась");
    expect(container.textContent).toContain("Покажите слово без речи, звуков и букв");
    expect(container.textContent).not.toMatch(/Следующий этап|Снова используем|Играть сейчас/);
    act(() => findButton("Играть дальше").click());
    act(() => findButton("Сохранить 0:06").click());
    expect(onContinueNow).toHaveBeenCalledOnce();
    expect(onCarryTime).toHaveBeenCalledOnce();
  });

  it("keeps solo time choices without explanatory option cards", () => {
    act(() => root.render(
      <StageCompleteScreen
        session={sessionFor([{ id: "solo", name: "Одна команда" }])}
        remainingMs={5_200}
        onContinueNow={vi.fn()}
        onCarryTime={vi.fn()}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
      />,
    ));

    expect(findButton("Сохранить 0:06 для следующего хода")).toBeTruthy();
    expect(container.textContent).not.toMatch(/Остаток добавится|другая команда/);
  });

  it("emphasizes turns and active time for one team", () => {
    const solo = sessionFor([{ id: "solo", name: "Одна команда" }]);
    solo.turnsStarted.solo = 4;
    solo.activePlayMs = { describe: 31_000, gestures: 22_000, "one-word": 17_000 };
    act(() => root.render(
      <HatResultsScreen
        session={solo}
        onPlayAgain={vi.fn()}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
      />,
    ));

    expect(container.querySelector("h1")?.textContent).toBe("Итоги");
    expect(container.textContent).toContain("Ходов4");
    expect(container.textContent).toContain("Игровое время1:10");
  });

  it("gives tied non-leading teams the same result place", () => {
    const ranked = sessionFor([
      { id: "first", name: "Первая" },
      { id: "second", name: "Вторая" },
      { id: "third", name: "Третья" },
    ]);
    ranked.scores = { first: 5, second: 2, third: 2 };
    act(() => root.render(
      <HatResultsScreen
        session={ranked}
        onPlayAgain={vi.fn()}
        onExit={vi.fn()}
        onOpenSettings={vi.fn()}
      />,
    ));

    const rows = Array.from(container.querySelectorAll<HTMLElement>("[data-leading]"));
    const second = rows.find((row) => row.textContent?.includes("Вторая"));
    const third = rows.find((row) => row.textContent?.includes("Третья"));
    expect(second?.querySelector("span")?.textContent).toBe("2");
    expect(third?.querySelector("span")?.textContent).toBe("2");
  });
});

const teams: HatTeam[] = [
  { id: "team-1", name: "Команда 1" },
  { id: "team-2", name: "Команда 2" },
];

const setup: HatSetup = {
  teams,
  selectedThemeIds: ["cinema"],
  wordCount: 30,
  durationSeconds: 60,
};

const themes: HatTheme[] = [{
  schemaVersion: 1,
  id: "cinema",
  name: "Кино",
  description: "Всё вокруг экрана",
  words: Array.from({ length: 80 }, (_, index) => `Слово ${index + 1}`),
  sensitive: false,
}];

const session = sessionFor(teams);

const draft: TurnDraft = {
  teamId: "team-1",
  segmentBudgetMs: 60_000,
  queueWordIds: [],
  claims: [
    { wordId: "word-1", outcome: "correct", included: true },
    { wordId: "word-2", outcome: "skipped", included: false },
  ],
};

function sessionFor(gameTeams: HatTeam[]): HatSession {
  const values = () => Object.fromEntries(gameTeams.map((team) => [team.id, 0]));
  return {
    setup: { ...setup, teams: gameTeams },
    masterWords: [
      { id: "word-1", text: "Комедия", themeId: "cinema" },
      { id: "word-2", text: "Трейлер", themeId: "cinema" },
    ],
    stageIndex: 0,
    remainingWordIds: ["word-1", "word-2"],
    activeTeamIndex: 0,
    scores: values(),
    stageScores: {
      describe: values(),
      gestures: values(),
      "one-word": values(),
    },
    timeCreditsMs: values(),
    turnsStarted: values(),
    activePlayMs: { describe: 0, gestures: 0, "one-word": 0 },
  };
}

function findButton(label: string): HTMLButtonElement {
  const button = Array.from(container.querySelectorAll("button"))
    .find((candidate) => candidate.textContent?.includes(label));
  if (!button) throw new Error(`Missing button: ${label}`);
  return button;
}
