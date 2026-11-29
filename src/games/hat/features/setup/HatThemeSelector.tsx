import {
  Atom,
  Calculator,
  Castle,
  Cherry,
  Clapperboard,
  CupSoda,
  Globe2,
  Landmark,
  MapPin,
  Pill,
  Pickaxe,
  Popcorn,
  Shapes,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

import { Switch } from "../../../../shared/ui/Switch";
import { ThemeDifficultyBadge } from "../../../../shared/ui/ThemeDifficultyBadge";
import { ThemeSortControl } from "../../../../shared/ui/ThemeSortControl";
import { sortByDifficulty, type ThemeSortOrder } from "../../../../shared/lib/themeDifficulty";
import { WORD_PACK_ICONS } from "../../../../shared/ui/wordPackIcons";
import type { HatTheme } from "../../domain/theme";
import styles from "./HatThemeSelector.module.css";

export interface HatThemeSelectorProps {
  themes: readonly HatTheme[];
  selectedIds: readonly string[];
  onToggle: (themeId: string) => void;
}

export function HatThemeSelector({ themes, selectedIds, onToggle }: HatThemeSelectorProps) {
  const [sortOrder, setSortOrder] = useState<ThemeSortOrder>("easy-first");
  return (
    <fieldset className={styles.root} aria-label="Темы">
      <legend className={styles.legend}>
        <span>Темы</span>
        <ThemeSortControl value={sortOrder} onChange={setSortOrder} />
      </legend>
      <p className={styles.hint}>Можно смешать несколько наборов в одной шляпе.</p>
      <div className={styles.list}>
        {sortByDifficulty(themes, sortOrder).map((theme) => {
          const Icon = iconForTheme(theme.id);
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

const ICONS: Readonly<Record<string, LucideIcon>> = {
  cinema: Clapperboard,
  physics: Atom,
  mathematics: Calculator,
  places: MapPin,
  minecraft: Pickaxe,
  disney: Castle,
  "phone-apps": Smartphone,
  "chip-flavors": Popcorn,
  drinks: CupSoda,
  politicians: Landmark,
  countries: Globe2,
  berries: Cherry,
  drugs: Pill,
};

function iconForTheme(themeId: string): LucideIcon {
  return WORD_PACK_ICONS[themeId] ?? ICONS[themeId] ?? Shapes;
}
