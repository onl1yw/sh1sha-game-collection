import { Skull } from "lucide-react";
import { difficultyLevel, type ThemeDifficulty } from "../lib/themeDifficulty";
import styles from "./ThemeDifficultyBadge.module.css";

export function ThemeDifficultyBadge({ difficulty, label: customLabel }: {
  difficulty: ThemeDifficulty | undefined;
  label?: string | undefined;
}) {
  if (!difficulty) return <span className={styles.badge}>Пока без оценки</span>;
  const resolved = difficultyLevel(difficulty.score, difficulty.editorialLevel);
  return <DifficultyLevelBadge level={resolved.level} label={customLabel ?? resolved.label} />;
}

/** Render an already resolved level without requiring fabricated audit metadata. */
export function DifficultyLevelBadge({ level, label = difficultyLevel(0, level).label }: {
  level: 1 | 2 | 3 | 4;
  label?: string | undefined;
}) {
  const accessibleLabel = `Сложность слов: ${label.toLocaleLowerCase("ru")}`;
  return (
    <span className={styles.badge} data-level={level} aria-label={accessibleLabel}>
      {level === 4 ? (
        <Skull className={styles.skull} aria-hidden="true" focusable="false" size={14} strokeWidth={2} />
      ) : (
        <span className={styles.scale} aria-hidden="true">
          {[1, 2, 3].map((bar) => (
            <span key={bar} data-filled={bar <= level} />
          ))}
        </span>
      )}
      <span>{label}</span>
    </span>
  );
}
