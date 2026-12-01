import { Hand, MessageCircleMore, WholeWord } from "lucide-react";

import { GameInstruction } from "../../../shared/ui/GameInstruction";
import { hatStageAt, hatStagePresentation } from "./stagePresentation";

/** The current or upcoming stage's rule, shared by ready and transition screens. */
export function HatStageInstruction({ stageIndex }: { stageIndex: number }) {
  const stage = hatStageAt(stageIndex);
  const presentation = hatStagePresentation(stageIndex);
  const Icon = stage === "gestures" ? Hand : stage === "one-word" ? WholeWord : MessageCircleMore;
  return (
    <GameInstruction icon={Icon} title={presentation.title} description={presentation.instruction} />
  );
}
