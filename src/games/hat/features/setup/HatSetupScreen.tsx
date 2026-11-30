import { AppShell } from "../../../../shared/ui/AppShell";
import { Card } from "../../../../shared/ui/Card";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import { SetupStartButton } from "../../../../shared/ui/SetupStartButton";
import { TeamSetupFields } from "../../../../shared/ui/TeamSetupFields";
import { WordPackSelector } from "../../../../shared/ui/WordPackSelector";
import { createHatTeam, HAT_LIMITS } from "../../domain/setup";
import type { HatTheme } from "../../domain/theme";
import type { HatSetup, HatTeam } from "../../domain/types";
import { HatRules } from "./HatRules";
import styles from "./HatSetupScreen.module.css";

export interface HatSetupScreenProps {
  setup: HatSetup;
  themes: readonly HatTheme[];
  availableWordCount: number;
  catalogWarnings: readonly string[];
  disabledReason: string | null;
  onBack: () => void;
  onOpenSettings: () => void;
  onTeamsChange: (teams: HatTeam[]) => void;
  onTeamRename: (teamId: string, name: string) => void;
  onThemeToggle: (themeId: string) => void;
  onWordCountChange: (count: number) => void;
  onDurationChange: (seconds: number) => void;
  onStart: () => void;
}

export function HatSetupScreen(props: HatSetupScreenProps) {
  return (
    <AppShell
      ariaLabel="Настройка Шляпы"
      actions={(
        <SetupStartButton disabledReason={props.disabledReason} onStart={props.onStart} />
      )}
    >
      <ScreenHeader
        title="Шляпа"
        description="Одни и те же слова: объясните, покажите и подскажите одним словом"
        onBack={props.onBack}
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      <TeamSetupFields
        teams={props.setup.teams}
        min={HAT_LIMITS.minTeams}
        max={HAT_LIMITS.maxTeams}
        createTeam={createHatTeam}
        onTeamsChange={props.onTeamsChange}
        onRename={props.onTeamRename}
      />
      <Card>
        <WordPackSelector
          themes={props.themes}
          selectedIds={props.setup.selectedThemeIds}
          hint="Можно смешать несколько наборов в одной шляпе."
          onToggle={props.onThemeToggle}
        />
      </Card>
      <Card>
        <HatRules
          wordCount={props.setup.wordCount}
          durationSeconds={props.setup.durationSeconds}
          availableWordCount={props.availableWordCount}
          onWordCountChange={props.onWordCountChange}
          onDurationChange={props.onDurationChange}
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
