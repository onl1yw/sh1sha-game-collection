import { HatGlasses } from "lucide-react";

import type { WordPackCategory } from "../lib/wordPackCatalog";
import { DifficultyLevelBadge, ThemeDifficultyBadge } from "./ThemeDifficultyBadge";
import styles from "./ThemeDifficultyBadge.module.css";

/** Identical category presentation in catalog filters and pack tiles. */
export function WordPackCategoryBadge({ category }: { category: WordPackCategory | null }) {
  if (category === null) return <ThemeDifficultyBadge difficulty={undefined} />;
  if (category === "spy") return (
    <span className={styles.badge} aria-label="Категория: Шпион">
      <HatGlasses className={styles.spyIcon} aria-hidden="true" size={14} />Шпион
    </span>
  );
  return <DifficultyLevelBadge level={category} label={category === 4 ? "Insane" : undefined} />;
}
