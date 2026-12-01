import { formatDuration } from "../../../../shared/lib/formatDuration";
import { AppShell } from "../../../../shared/ui/AppShell";
import { Button } from "../../../../shared/ui/Button";
import { GameExitAction } from "../../../../shared/ui/GameExitAction";
import { ScreenHeader } from "../../../../shared/ui/ScreenHeader";
import { SettingsButton } from "../../../../shared/ui/SettingsButton";
import type { HatSession } from "../../domain/types";
import { HatStageInstruction } from "../HatStageInstruction";

export interface StageCompleteScreenProps {
  session: HatSession;
  remainingMs: number;
  onContinueNow: () => void;
  onCarryTime: () => void;
  onExit: () => void;
  onOpenSettings: () => void;
}

export function StageCompleteScreen(props: StageCompleteScreenProps) {
  const remaining = formatDuration(props.remainingMs);
  return (
    <AppShell
      ariaLabel="Переход между этапами Шляпы"
      actions={(
        <>
          <Button fullWidth onClick={props.onContinueNow}>
            Играть дальше — осталось {remaining}
          </Button>
          <Button fullWidth variant="secondary" onClick={props.onCarryTime}>
            Сохранить {remaining} для следующего хода
          </Button>
        </>
      )}
    >
      <ScreenHeader
        title="Стопка закончилась"
        leadingAction={<GameExitAction onConfirm={props.onExit} />}
        trailingAction={<SettingsButton onClick={props.onOpenSettings} />}
      />
      <HatStageInstruction stageIndex={props.session.stageIndex + 1} />
    </AppShell>
  );
}
