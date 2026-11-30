import { Button } from "./Button";
import styles from "./SetupStartButton.module.css";

export interface SetupStartButtonProps {
  disabledReason: string | null;
  label?: string;
  onStart: () => void;
}

/** Shows the game's blocking reason in a neutral, disabled setup action. */
export function SetupStartButton({
  disabledReason, label = "Начать игру", onStart,
}: SetupStartButtonProps) {
  return (
    <div className={styles.root} aria-live="polite" aria-atomic="true">
      <Button fullWidth disabled={disabledReason !== null} onClick={onStart}>
        {disabledReason ?? label}
      </Button>
    </div>
  );
}
