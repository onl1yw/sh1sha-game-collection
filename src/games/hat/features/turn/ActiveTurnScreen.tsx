import { useState } from "react";

import { useTimedWordCard } from "../../../../shared/hooks/useTimedWordCard";
import { formatDuration } from "../../../../shared/lib/formatDuration";
import { AppShell } from "../../../../shared/ui/AppShell";
import { GameExitAction } from "../../../../shared/ui/GameExitAction";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import { SwipeWordCard } from "../../../../shared/ui/SwipeWordCard";
import { WordOutcomeControls } from "../../../../shared/ui/WordOutcomeControls";
import type { HatSession, TurnDraft } from "../../domain/types";
import {
  formatHatWords,
  hatStageEyebrow,
  hatStagePresentation,
} from "../stagePresentation";

export interface ActiveTurnScreenProps {
  session: HatSession;
  draft: TurnDraft;
  paused: boolean;
  onExit: () => void;
  onOpenSettings: () => void;
  onCorrect: (remainingMs: number) => void;
  onSkip: () => void;
  onExpire: () => void;
}

export function ActiveTurnScreen(props: ActiveTurnScreenProps) {
  const [exitConfirmationOpen, setExitConfirmationOpen] = useState(false);
  const { remainingMs, cardProps, controlsProps } = useTimedWordCard({
    durationMs: props.draft.segmentBudgetMs,
    paused: props.paused || exitConfirmationOpen,
    onOutcome: (outcome, remaining) => {
      if (outcome === "correct") props.onCorrect(remaining);
      else props.onSkip();
    },
    onExpire: props.onExpire,
  });
  const team = props.session.setup.teams.find(
    (candidate) => candidate.id === props.draft.teamId,
  );
  const currentId = props.draft.queueWordIds[0];
  const word = props.session.masterWords.find((candidate) => candidate.id === currentId);
  if (!word) throw new Error("Hat active turn needs a current word");

  return (
    <AppShell
      ariaLabel="Ход в Шляпе"
      actions={<WordOutcomeControls {...controlsProps} />}
    >
      <ScreenHeader
        eyebrow={`${team?.name ?? "Команда"} · ${hatStageEyebrow(props.session.stageIndex)}`}
        title={formatDuration(remainingMs)}
        description={`${hatStagePresentation(props.session.stageIndex).title} · В шляпе ${formatHatWords(props.draft.queueWordIds.length)}`}
        leadingAction={(
          <GameExitAction
            onConfirm={props.onExit}
            onOpenChange={setExitConfirmationOpen}
          />
        )}
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      <SwipeWordCard
        {...cardProps}
        word={word}
        prompt={hatStagePresentation(props.session.stageIndex).prompt}
      />
    </AppShell>
  );
}
