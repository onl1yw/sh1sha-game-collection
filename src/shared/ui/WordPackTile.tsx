import type { LucideIcon } from "lucide-react";

import { wordPackCategory, type WordPackOption } from "../lib/wordPackCatalog";
import { Button } from "./Button";
import { WordPackCategoryBadge } from "./WordPackCategoryBadge";
import styles from "./WordPackTile.module.css";

export interface WordPackTileProps {
  theme: WordPackOption;
  Icon: LucideIcon;
  checked: boolean;
  onToggle: (themeId: string) => void;
}

/** A wide toggle tile; pack selection belongs to the caller. */
export function WordPackTile({ theme, Icon, checked, onToggle }: WordPackTileProps) {
  const category = wordPackCategory(theme);
  return (
    <Button className={styles.tile} variant="secondary" data-selected={checked}
      data-word-pack={theme.id} aria-pressed={checked}
      aria-label={`Тема «${theme.name}»`} onClick={() => onToggle(theme.id)}>
      <Icon className={styles.icon} aria-hidden="true" size={26} strokeWidth={1.8} />
      <span className={styles.meta}>
        <WordPackCategoryBadge category={category} />
      </span>
      <strong className={styles.title}>{theme.name}</strong>
    </Button>
  );
}
