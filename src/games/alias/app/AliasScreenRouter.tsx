import type { Dispatch } from "react";

import { AppShell } from "../../../shared/ui/AppShell";
import { Card } from "../../../shared/ui/Card";
import { ScreenHeader } from "../../../shared/ui/ScreenHeader";
import { createWordDeck, deckForNextRound, reshuffleWordDeck } from "../domain/deck";
import { aliasSetupError } from "../domain/setup";
import type { AliasTheme } from "../domain/theme";
import type { AliasGameState, WordOutcome } from "../domain/types";
import { ActiveRoundScreen } from "../features/round/ActiveRoundScreen";
import { RoundReadyScreen } from "../features/round/RoundReadyScreen";
import { RoundReviewScreen } from "../features/review/RoundReviewScreen";
import { AliasResultsScreen } from "../features/results/AliasResultsScreen";
import { AliasSetupScreen } from "../features/setup/AliasSetupScreen";
import type { AliasGameAction } from "./state/gameActions";

export interface AliasScreenRouterProps {
  state: AliasGameState;
  dispatch: Dispatch<AliasGameAction>;
  themes: readonly AliasTheme[];
  catalogStatus: "loading" | "ready";
  catalogWarnings: readonly string[];
  paused: boolean;
  onExit: () => void;
  onOpenSettings: () => void;
}

export function AliasScreenRouter(props: AliasScreenRouterProps) {
  if (props.catalogStatus === "loading") {
    return (
      <AppShell ariaLabel="Загрузка Alias">
        <ScreenHeader title="Alias" />
        <Card><p>Загружаем темы…</p></Card>
      </AppShell>
    );
  }
  if (props.themes.length === 0) {
    return (
      <AppShell ariaLabel="Ошибка Alias">
        <ScreenHeader title="Alias" onBack={props.onExit} />
        <Card><p role="alert">Не удалось загрузить ни одной темы.</p></Card>
      </AppShell>
    );
  }
  if (props.state.phase === "setup") {
    const { setup } = props.state;
    return (
      <AliasSetupScreen
        setup={setup}
        themes={props.themes}
        catalogWarnings={props.catalogWarnings}
        disabledReason={props.themes.some((theme) => setup.selectedThemeIds.includes(theme.id))
          ? aliasSetupError(setup) : "Выберите тему"}
        onBack={props.onExit}
        onOpenSettings={props.onOpenSettings}
        onTeamsChange={(teams) => props.dispatch({ type: "replace-teams", teams })}
        onTeamRename={(teamId, name) => props.dispatch({ type: "rename-team", teamId, name })}
        onThemeToggle={(themeId) => props.dispatch({ type: "toggle-theme", themeId })}
        onDurationChange={(seconds) => props.dispatch({ type: "set-duration", seconds })}
        onPenaltyChange={(enabled) => props.dispatch({ type: "set-skip-penalty", enabled })}
        onWinConditionChange={(winCondition) => props.dispatch({
          type: "set-win-condition",
          winCondition,
        })}
        onStart={() => props.dispatch({
          type: "start-game",
          deck: createWordDeck(props.themes, setup.selectedThemeIds),
        })}
      />
    );
  }
  if (props.state.phase === "ready") {
    return (
      <RoundReadyScreen
        session={props.state.session}
        onExit={props.onExit}
        onOpenSettings={props.onOpenSettings}
        onReady={() => props.dispatch({ type: "start-round" })}
      />
    );
  }
  if (props.state.phase === "round") {
    const { session } = props.state;
    const markWord = (outcome: WordOutcome) => {
      const exhausted = session.cursor + 1 >= session.deck.length;
      props.dispatch({
        type: "record-word",
        outcome,
        ...(exhausted ? { nextDeck: reshuffleWordDeck(session.deck) } : {}),
      });
    };
    return (
      <ActiveRoundScreen
        session={props.state.session}
        correctCount={props.state.entries.filter((entry) => entry.outcome === "correct").length}
        paused={props.paused}
        onExit={props.onExit}
        onOpenSettings={props.onOpenSettings}
        onMark={markWord}
        onExpire={() => props.dispatch({ type: "finish-round" })}
      />
    );
  }
  if (props.state.phase === "review") {
    const { session } = props.state;
    return (
      <RoundReviewScreen
        session={props.state.session}
        entries={props.state.entries}
        onToggle={(entryId) => props.dispatch({ type: "toggle-result", entryId })}
        onConfirm={() => props.dispatch({
          type: "confirm-review",
          nextWords: deckForNextRound(session.deck, session.cursor),
        })}
        onExit={props.onExit}
        onOpenSettings={props.onOpenSettings}
      />
    );
  }
  return (
    <AliasResultsScreen
      session={props.state.session}
      onPlayAgain={() => props.dispatch({ type: "play-again" })}
      onExit={props.onExit}
      onOpenSettings={props.onOpenSettings}
    />
  );
}
