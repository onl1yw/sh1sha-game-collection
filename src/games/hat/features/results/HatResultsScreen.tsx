import { Clock3 } from "lucide-react";

import { formatDuration } from "../../../../shared/lib/formatDuration";
import { AppShell } from "../../../../shared/ui/AppShell";
import { Button } from "../../../../shared/ui/Button";
import { Card } from "../../../../shared/ui/Card";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import type { HatSession } from "../../domain/types";
import { HatLeaderboard } from "../HatLeaderboard";
import { formatHatTurns, formatHatWords } from "../stagePresentation";
import { HatWinner } from "./HatWinner";
import styles from "./HatResultsScreen.module.css";

export interface HatResultsScreenProps {
  session: HatSession;
  onPlayAgain: () => void;
  onExit: () => void;
  onOpenSettings: () => void;
}

export function HatResultsScreen(props: HatResultsScreenProps) {
  const isSolo = props.session.setup.teams.length === 1;
  return (
    <AppShell
      ariaLabel="Результаты Шляпы"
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
      {isSolo ? (
        <SoloResult session={props.session} />
      ) : (
        <>
          <HatWinner session={props.session} />
          <HatLeaderboard session={props.session} />
          <GameMetrics session={props.session} />
        </>
      )}
    </AppShell>
  );
}

function SoloResult({ session }: { session: HatSession }) {
  const turns = totalTurns(session);
  return (
    <Card className={styles.solo} tone="accent">
      <div>
        <span>Ходов</span>
        <strong>{turns}</strong>
      </div>
      <div>
        <span>Игровое время</span>
        <strong>{formatDuration(totalPlayMs(session))}</strong>
      </div>
    </Card>
  );
}

function GameMetrics({ session }: { session: HatSession }) {
  return (
    <Card className={styles.metrics}>
      <Clock3 aria-hidden="true" size={24} />
      <span>{formatHatWords(session.masterWords.length)} · {formatHatTurns(totalTurns(session))}</span>
      <strong>{formatDuration(totalPlayMs(session))}</strong>
    </Card>
  );
}

function totalTurns(session: HatSession): number {
  return Object.values(session.turnsStarted).reduce((total, turns) => total + turns, 0);
}

function totalPlayMs(session: HatSession): number {
  return Object.values(session.activePlayMs).reduce((total, time) => total + time, 0);
}
