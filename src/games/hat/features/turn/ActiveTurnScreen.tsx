import { useState } from "react";

import { useTimedWordCard } from "../../../../shared/hooks/useTimedWordCard";
import { formatDuration } from "../../../../shared/lib/formatDuration";
import { AppShell } from "../../../../shared/ui/AppShell";
import { GameExitAction } from "../../../../shared/ui/GameExitAction";
import { GameHeaderStat } from "../../../../shared/ui/GameHeaderStat";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import { SwipeWordCard } from "../../../../shared/ui/SwipeWordCard";
import { WordOutcomeControls } from "../../../../shared/ui/WordOutcomeControls";
import { includedClaimCount } from "../../domain/scoring";
import type { HatSession, TurnDraft } from "../../domain/types";
import {
  formatHatWords,
  hatStagePresentation,
} from "../stagePresentation";

export interface ActiveTurnScreenProps {
  session: HatSession;
  draft: TurnDraft;
  paused: boolean;
  onExit: () => void;
  onOpenSettings: () => void;
  onCorrect: (remainingMs: number) => void;
  onSkip: (remainingMs: number) => void;
  onExpire: () => void;
}

export function ActiveTurnScreen(props: ActiveTurnScreenProps) {
  const [exitConfirmationOpen, setExitConfirmationOpen] = useState(false);
  const { remainingMs, cardProps, controlsProps } = useTimedWordCard({
    durationMs: props.draft.segmentBudgetMs,
    paused: props.paused || exitConfirmationOpen,
    onOutcome: (outcome, remaining) => {
      if (outcome === "correct") props.onCorrect(remaining);
      else props.onSkip(remaining);
    },
    onExpire: props.onExpire,
  });
  const currentId = props.draft.queueWordIds[0];
  const remainingWords = props.session.remainingWordIds.length - includedClaimCount(props.draft.claims);
  const word = props.session.masterWords.find((candidate) => candidate.id === currentId);
  if (!word) throw new Error("Hat active turn needs a current word");

  return (
    <AppShell
      ariaLabel="Ход в Шляпе"
      actions={<WordOutcomeControls {...controlsProps} />}
    >
      <ScreenHeader
        title={formatDuration(remainingMs)}
        titleAside={(
          <GameHeaderStat value={remainingWords} label="в шляпе"
            ariaLabel={`В шляпе осталось ${formatHatWords(remainingWords)}`} />
        )}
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
