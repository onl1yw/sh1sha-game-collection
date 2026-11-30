import { useState } from "react";

import {
  sortByDifficulty, type ThemeDifficulty, type ThemeSortOrder,
} from "../lib/themeDifficulty";
import { Switch } from "./Switch";
import { ThemeDifficultyBadge } from "./ThemeDifficultyBadge";
import { ThemeSortControl } from "./ThemeSortControl";
import { getWordPackIcon } from "./wordPackIcons";
import styles from "./WordPackSelector.module.css";

export interface WordPackOption {
  id: string;
  name: string;
  description: string;
  difficulty?: ThemeDifficulty;
}

export interface WordPackSelectorProps {
  themes: readonly WordPackOption[];
  selectedIds: readonly string[];
  hint: string;
  onToggle: (themeId: string) => void;
}

export function WordPackSelector({ themes, selectedIds, hint, onToggle }: WordPackSelectorProps) {
  const [sortOrder, setSortOrder] = useState<ThemeSortOrder>("easy-first");
  return (
    <fieldset className={styles.root} aria-label="Темы">
      <legend className={styles.legend}>
        <span>Темы</span>
        <ThemeSortControl value={sortOrder} onChange={setSortOrder} />
      </legend>
      <p className={styles.hint}>{hint}</p>
      <div className={styles.list}>
        {sortByDifficulty(themes, sortOrder).map((theme) => {
          const Icon = getWordPackIcon(theme.id);
          const checked = selectedIds.includes(theme.id);
          return (
            <div className={styles.row} key={theme.id}>
              <Icon aria-hidden="true" size={24} strokeWidth={1.8} />
              <span className={styles.copy}>
                <strong>{theme.name}</strong>
                <ThemeDifficultyBadge difficulty={theme.difficulty} />
                <span className={styles.description}>{theme.description}</span>
              </span>
              <Switch
                checked={checked}
                label={`${checked ? "Убрать" : "Добавить"} тему «${theme.name}»`}
                onCheckedChange={() => onToggle(theme.id)}
              />
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
