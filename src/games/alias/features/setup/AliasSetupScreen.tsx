import { AppShell } from "../../../../shared/ui/AppShell";
import { Card } from "../../../../shared/ui/Card";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import { SetupStartButton } from "../../../../shared/ui/SetupStartButton";
import { TeamSetupFields } from "../../../../shared/ui/TeamSetupFields";
import { WordPackSelector } from "../../../../shared/ui/WordPackSelector";
import { ALIAS_LIMITS, createTeam } from "../../domain/setup";
import type { AliasTheme } from "../../domain/theme";
import type { AliasSetup, AliasTeam, WinCondition } from "../../domain/types";
import { RoundSettings } from "./RoundSettings";
import styles from "./AliasSetupScreen.module.css";

export interface AliasSetupScreenProps {
  setup: AliasSetup;
  themes: readonly AliasTheme[];
  catalogWarnings: readonly string[];
  disabledReason: string | null;
  onBack: () => void;
  onOpenSettings: () => void;
  onTeamsChange: (teams: AliasTeam[]) => void;
  onTeamRename: (teamId: string, name: string) => void;
  onThemeToggle: (themeId: string) => void;
  onDurationChange: (seconds: number) => void;
  onPenaltyChange: (enabled: boolean) => void;
  onWinConditionChange: (condition: WinCondition) => void;
  onStart: () => void;
}

export function AliasSetupScreen(props: AliasSetupScreenProps) {
  return (
    <AppShell
      ariaLabel="Настройка Alias"
      actions={(
        <SetupStartButton disabledReason={props.disabledReason} onStart={props.onStart} />
      )}
    >
      <ScreenHeader
        title="Alias"
        description="Объясняйте слова, не называя их напрямую"
        onBack={props.onBack}
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      <TeamSetupFields
        teams={props.setup.teams}
        min={ALIAS_LIMITS.minTeams}
        max={ALIAS_LIMITS.maxTeams}
        createTeam={createTeam}
        onTeamsChange={props.onTeamsChange}
        onRename={props.onTeamRename}
      />
      <Card>
        <WordPackSelector
          themes={props.themes}
          selectedIds={props.setup.selectedThemeIds}
          hint="Можно смешать несколько наборов в одной партии."
          onToggle={props.onThemeToggle}
        />
      </Card>
      <Card>
        <RoundSettings
          durationSeconds={props.setup.durationSeconds}
          penalizeSkips={props.setup.penalizeSkips}
          winCondition={props.setup.winCondition}
          onDurationChange={props.onDurationChange}
          onPenaltyChange={props.onPenaltyChange}
          onWinConditionChange={props.onWinConditionChange}
        />
      </Card>
      {props.catalogWarnings.length > 0 ? (
        <p className={styles.warning} role="status">
          Некоторые темы пропущены, но остальные доступны.
        </p>
      ) : null}
    </AppShell>
  );
}
