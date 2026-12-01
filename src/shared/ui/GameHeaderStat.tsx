import styles from "./GameHeaderStat.module.css";

export interface GameHeaderStatProps {
  value: number;
  label: string;
  ariaLabel: string;
}

/** A compact, large-number companion to a ScreenHeader title. */
export function GameHeaderStat({ value, label, ariaLabel }: GameHeaderStatProps) {
  return (
    <div className={styles.remaining} aria-label={ariaLabel}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
