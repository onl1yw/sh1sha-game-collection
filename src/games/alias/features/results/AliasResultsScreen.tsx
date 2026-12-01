import { AppShell } from "../../../../shared/ui/AppShell";
import { Button } from "../../../../shared/ui/Button";
import { Card } from "../../../../shared/ui/Card";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import { WinnerCelebration } from "../../../../shared/ui/WinnerCelebration";
import { leadingTeamIds } from "../../domain/scoring";
import type { AliasSession } from "../../domain/types";
import { AliasLeaderboard } from "../AliasLeaderboard";
import { formatPoints } from "../formatPoints";
import styles from "./AliasResultsScreen.module.css";

export interface AliasResultsScreenProps {
  session: AliasSession;
  onPlayAgain: () => void;
  onExit: () => void;
  onOpenSettings: () => void;
}

export function AliasResultsScreen(props: AliasResultsScreenProps) {
  const leaders = leadingTeamIds(props.session);
  const solo = props.session.setup.teams.length === 1;
  const names = props.session.setup.teams.filter((team) => leaders.includes(team.id))
    .map((team) => team.name);
  return (
    <AppShell
      ariaLabel="Результаты Alias"
      actions={(
        <>
          <Button fullWidth onClick={props.onPlayAgain}>Ещё партию</Button>
          <Button fullWidth variant="secondary" onClick={props.onExit}>Все игры</Button>
        </>
      )}
    >
      <ScreenHeader
        title="Итоги"
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      {solo ? (
        <Card className={styles.soloScore} tone="accent">
          <strong>{formatPoints(props.session.scores[props.session.setup.teams[0]?.id ?? ""] ?? 0)}</strong>
        </Card>
      ) : (
        <>
          <WinnerCelebration names={names} />
          <AliasLeaderboard session={props.session} final />
        </>
      )}
    </AppShell>
  );
}
