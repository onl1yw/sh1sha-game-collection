import { MessageCircleMore } from "lucide-react";

import { AppShell } from "../../../../shared/ui/AppShell";
import { Button } from "../../../../shared/ui/Button";
import { GameExitAction } from "../../../../shared/ui/GameExitAction";
import { GameInstruction } from "../../../../shared/ui/GameInstruction";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import type { AliasSession } from "../../domain/types";
import { AliasLeaderboard } from "../AliasLeaderboard";

export interface RoundReadyScreenProps {
  session: AliasSession;
  onExit: () => void;
  onOpenSettings: () => void;
  onReady: () => void;
}

export function RoundReadyScreen(props: RoundReadyScreenProps) {
  const team = props.session.setup.teams[props.session.activeTeamIndex];
  const condition = props.session.setup.winCondition;
  const progress = condition.type === "rounds"
    ? `Раунд ${(props.session.roundsPlayed[team?.id ?? ""] ?? 0) + 1} из ${condition.roundsPerTeam}`
    : null;
  return (
    <AppShell
      ariaLabel="Подготовка к раунду Alias"
      actions={<Button fullWidth onClick={props.onReady}>Готово</Button>}
    >
      <ScreenHeader
        {...(progress ? { eyebrow: progress } : {})}
        title={team?.name ?? "Команда"}
        leadingAction={<GameExitAction onConfirm={props.onExit} />}
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      <GameInstruction icon={MessageCircleMore} title="Объясняйте словами"
        description="Не называйте само слово, однокоренные слова или перевод на другой язык." />
      <AliasLeaderboard session={props.session} activeTeamId={team?.id} />
    </AppShell>
  );
}
