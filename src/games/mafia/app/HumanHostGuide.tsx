import { createNightPlan } from "../domain/nightPlan";
import { HostGuideScreen } from "../features/host-guide/HostGuideScreen";
import { instructionForNightStep, NIGHT_STEP_COPY } from "./nightCopy";
import type { MafiaGameState } from "./state/gameState";

interface HumanHostGuideProps {
  state: MafiaGameState;
  onFinish: () => void;
  onOpenSettings: () => void;
}

export function HumanHostGuide({ state, onFinish, onOpenSettings }: HumanHostGuideProps) {
  const steps = createNightPlan({
    assignments: state.assignments,
    alivePlayerIds: state.alivePlayerIds,
    deathReveal: state.roleSetup.deathReveal,
  }).map((step) => ({
    kind: step.kind,
    name: NIGHT_STEP_COPY[step.kind].roleName,
    instruction: instructionForNightStep(step.kind, state.roleSetup.loverMode),
  }));
  return <HostGuideScreen
    steps={steps}
    onFinish={onFinish}
    onOpenSettings={onOpenSettings}
  />;
}
