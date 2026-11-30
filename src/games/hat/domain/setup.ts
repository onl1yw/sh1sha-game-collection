import type { HatSetup, HatTeam } from "./types";

export const HAT_LIMITS = {
  minTeams: 1,
  maxTeams: 8,
  minWords: 5,
  maxWords: 100,
  minDurationSeconds: 10,
  maxDurationSeconds: 180,
} as const;

export function createHatTeam(index: number): HatTeam {
  return { id: `team-${index + 1}`, name: `Команда ${index + 1}` };
}

export function createInitialHatSetup(): HatSetup {
  return {
    teams: [createHatTeam(0), createHatTeam(1)],
    selectedThemeIds: [],
    wordCount: 30,
    durationSeconds: 60,
  };
}

export function hatSetupIsValid(
  setup: HatSetup,
  availableWordCount: number,
): boolean {
  return hatSetupError(setup, availableWordCount) === null;
}

export function hatSetupError(setup: HatSetup, availableWordCount: number): string | null {
  if (setup.selectedThemeIds.length === 0) return "Выберите тему";
  if (setup.teams.length < HAT_LIMITS.minTeams || setup.teams.length > HAT_LIMITS.maxTeams) {
    return `Команд должно быть от ${HAT_LIMITS.minTeams} до ${HAT_LIMITS.maxTeams}`;
  }
  const names = setup.teams.map((team) => normalizeTeamName(team.name));
  if (!names.every(Boolean)) return "Назовите все команды";
  if (new Set(names).size !== names.length) return "Названия команд не должны повторяться";
  const teamIds = setup.teams.map((team) => team.id.trim());
  if (!teamIds.every(Boolean) || new Set(teamIds).size !== teamIds.length) {
    return "Создайте команды заново";
  }
  if (!Number.isInteger(setup.wordCount)
    || setup.wordCount < HAT_LIMITS.minWords || setup.wordCount > HAT_LIMITS.maxWords) {
    return `Слов должно быть от ${HAT_LIMITS.minWords} до ${HAT_LIMITS.maxWords}`;
  }
  if (!(setup.wordCount <= availableWordCount)) {
    return `Недостаточно слов: ${availableWordCount} из ${setup.wordCount}`;
  }
  if (!Number.isInteger(setup.durationSeconds)
    || setup.durationSeconds < HAT_LIMITS.minDurationSeconds
    || setup.durationSeconds > HAT_LIMITS.maxDurationSeconds) {
    return `Время хода: от ${HAT_LIMITS.minDurationSeconds} до ${HAT_LIMITS.maxDurationSeconds} сек`;
  }
  return null;
}

function normalizeTeamName(name: string): string {
  return name.trim().toLocaleLowerCase("ru");
}
