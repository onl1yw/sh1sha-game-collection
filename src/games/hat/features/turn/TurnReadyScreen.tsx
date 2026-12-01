import { AppShell } from "../../../../shared/ui/AppShell";
import { Button } from "../../../../shared/ui/Button";
import { GameExitAction } from "../../../../shared/ui/GameExitAction";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import type { HatSession } from "../../domain/types";
import { HatLeaderboard } from "../HatLeaderboard";
import { HatStageInstruction } from "../HatStageInstruction";

export interface TurnReadyScreenProps {
  session: HatSession;
  onExit: () => void;
  onOpenSettings: () => void;
  onReady: () => void;
}

export function TurnReadyScreen(props: TurnReadyScreenProps) {
  const team = props.session.setup.teams[props.session.activeTeamIndex];
  return (
    <AppShell
      ariaLabel="Подготовка к ходу в Шляпе"
      actions={<Button fullWidth onClick={props.onReady}>Готово</Button>}
    >
      <ScreenHeader
        title={team?.name ?? "Команда"}
        leadingAction={<GameExitAction onConfirm={props.onExit} />}
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      <HatStageInstruction stageIndex={props.session.stageIndex} />
      <HatLeaderboard session={props.session} activeTeamId={team?.id} />
    </AppShell>
  );
}
