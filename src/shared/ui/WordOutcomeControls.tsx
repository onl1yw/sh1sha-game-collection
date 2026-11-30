import { Check, X } from "lucide-react";

import { Button } from "./Button";
import styles from "./WordOutcomeControls.module.css";

export interface WordOutcomeControlsProps {
  disabled: boolean;
  onSkip: () => void;
  onCorrect: () => void;
}

export function WordOutcomeControls({ disabled, onSkip, onCorrect }: WordOutcomeControlsProps) {
  return (
    <div className={styles.actions}>
      <Button
        className={styles.action}
        variant="secondary"
        aria-label="Пропустить слово"
        disabled={disabled}
        onClick={onSkip}
      >
        <X aria-hidden="true" size={28} />
        <span>Пропустить</span>
      </Button>
      <Button
        className={styles.action}
        aria-label="Слово угадано"
        disabled={disabled}
        onClick={onCorrect}
      >
        <Check aria-hidden="true" size={30} />
        <span>Угадано</span>
      </Button>
    </div>
  );
}
