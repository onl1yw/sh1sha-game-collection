import { difficultyLevel, type ThemeDifficulty } from "../lib/themeDifficulty";
import styles from "./ThemeDifficultyBadge.module.css";

export function ThemeDifficultyBadge({ difficulty }: { difficulty: ThemeDifficulty | undefined }) {
  if (!difficulty) return <span className={styles.badge}>Пока без оценки</span>;
  const { label, bars } = difficultyLevel(difficulty.score);
  const accessibleLabel = `Сложность слов: ${label.toLocaleLowerCase("ru")}`;
  return (
    <span className={styles.badge} data-level={bars} aria-label={accessibleLabel}>
      <span className={styles.scale} aria-hidden="true">
        {[1, 2, 3].map((level) => (
          <span key={level} data-filled={level <= bars} />
        ))}
      </span>
      <span>{label}</span>
    </span>
  );
}
