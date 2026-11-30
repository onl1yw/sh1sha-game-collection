import { useState } from "react";

import { useTimedWordCard } from "../../../../shared/hooks/useTimedWordCard";
import { formatDuration } from "../../../../shared/lib/formatDuration";
import { AppShell } from "../../../../shared/ui/AppShell";
import { GameExitAction } from "../../../../shared/ui/GameExitAction";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import { SwipeWordCard } from "../../../../shared/ui/SwipeWordCard";
import { WordOutcomeControls } from "../../../../shared/ui/WordOutcomeControls";
import { wordAt } from "../../domain/deck";
import type { AliasSession, WordOutcome } from "../../domain/types";

export interface ActiveRoundScreenProps {
  session: AliasSession;
  paused: boolean;
  onExit: () => void;
  onOpenSettings: () => void;
  onMark: (outcome: WordOutcome) => void;
  onExpire: () => void;
}

export function ActiveRoundScreen(props: ActiveRoundScreenProps) {
  const [exitConfirming, setExitConfirming] = useState(false);
  const { remainingMs, cardProps, controlsProps } = useTimedWordCard({
    durationMs: props.session.setup.durationSeconds * 1000,
    paused: props.paused || exitConfirming,
    onOutcome: (outcome) => props.onMark(outcome),
    onExpire: props.onExpire,
    countdownOptions: { tickMs: 200, resolutionMs: 1000 },
  });
  const team = props.session.setup.teams[props.session.activeTeamIndex];
  const word = wordAt(props.session.deck, props.session.cursor);
  return (
    <AppShell
      ariaLabel="Раунд Alias"
      actions={<WordOutcomeControls {...controlsProps} />}
    >
      <ScreenHeader
        eyebrow={team?.name ?? "Команда"}
        title={formatDuration(remainingMs)}
        description="Осталось времени"
        leadingAction={(
          <GameExitAction
            onConfirm={props.onExit}
            onOpenChange={setExitConfirming}
          />
        )}
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      <SwipeWordCard
        {...cardProps}
        word={word}
        prompt="Объясните слово"
      />
    </AppShell>
  );
}
