import type { AliasSetup, AliasTeam } from "./types";

export const ALIAS_LIMITS = {
  minTeams: 1,
  maxTeams: 8,
  minDurationSeconds: 10,
  maxDurationSeconds: 180,
  minTargetPoints: 5,
  maxTargetPoints: 100,
  minRounds: 1,
  maxRounds: 20,
} as const;

export function createTeam(index: number): AliasTeam {
  return { id: `team-${index + 1}`, name: `Команда ${index + 1}` };
}

export function createInitialSetup(): AliasSetup {
  return {
    teams: [createTeam(0), createTeam(1)],
    selectedThemeIds: [],
    durationSeconds: 60,
    penalizeSkips: false,
    winCondition: { type: "points", target: 30 },
  };
}

export function setupIsValid(setup: AliasSetup): boolean {
  return aliasSetupError(setup) === null;
}

export function aliasSetupError(setup: AliasSetup): string | null {
  if (setup.selectedThemeIds.length === 0) return "Выберите тему";
  if (setup.teams.length < ALIAS_LIMITS.minTeams || setup.teams.length > ALIAS_LIMITS.maxTeams) {
    return `Команд должно быть от ${ALIAS_LIMITS.minTeams} до ${ALIAS_LIMITS.maxTeams}`;
  }
  const names = setup.teams.map((team) => team.name.trim().toLocaleLowerCase("ru"));
  if (!names.every(Boolean)) return "Назовите все команды";
  if (new Set(names).size !== names.length) return "Названия команд не должны повторяться";
  if (!(setup.durationSeconds >= ALIAS_LIMITS.minDurationSeconds
    && setup.durationSeconds <= ALIAS_LIMITS.maxDurationSeconds)) {
    return `Время раунда: от ${ALIAS_LIMITS.minDurationSeconds} до ${ALIAS_LIMITS.maxDurationSeconds} сек`;
  }
  return null;
}
