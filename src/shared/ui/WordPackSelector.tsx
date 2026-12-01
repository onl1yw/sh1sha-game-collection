import { X } from "lucide-react";
import { useId, useRef, useState } from "react";

import {
  WORD_PACK_CATEGORIES, wordPackCategory, type WordPackCategory, type WordPackOption,
} from "../lib/wordPackCatalog";
import { Button } from "./Button";
import { Card } from "./Card";
import { WordPackTile } from "./WordPackTile";
import { WordPackCategoryBadge } from "./WordPackCategoryBadge";
import { getWordPackIcon } from "./wordPackIcons";
import styles from "./WordPackSelector.module.css";

export type { WordPackOption } from "../lib/wordPackCatalog";

export interface WordPackSelectorProps {
  themes: readonly WordPackOption[];
  selectedIds: readonly string[];
  onToggle: (themeId: string) => void;
}

/** Controlled pack selection with removable chips and an independent catalog filter. */
export function WordPackSelector({ themes, selectedIds, onToggle }: WordPackSelectorProps) {
  const [category, setCategory] = useState<WordPackCategory | null>(2);
  const catalogId = useId();
  const selectedHeadingId = useId();
  const bankHeadingId = useId();
  const rootRef = useRef<HTMLFieldSetElement>(null);
  const selected = selectedIds.flatMap((id) => themes.find((theme) => theme.id === id) ?? []);
  const visible = themes.filter((theme) => category === null || wordPackCategory(theme) === category);
  const remove = (id: string, index: number) => {
    // Keep keyboard focus usable when the focused removable chip disappears.
    const chips = rootRef.current?.querySelectorAll<HTMLButtonElement>('[data-selected-chip]');
    const next = chips?.[index + 1] ?? chips?.[index - 1];
    (next ?? rootRef.current?.querySelector<HTMLButtonElement>('[data-category-filter]'))?.focus();
    onToggle(id);
  };
  return (
    <fieldset ref={rootRef} className={styles.root} aria-label="Темы">
      <Card className={styles.section} role="group" aria-labelledby={selectedHeadingId}>
        <h2 className={styles.heading} id={selectedHeadingId}>Выбранные темы</h2>
        <div className={styles.selected} role="group" aria-label={`Выбранные темы: ${selected.length}`}>
          {selected.length === 0 ? <span className={styles.emptySelection}>Выберите темы</span> : selected.map((theme, index) => {
            const Icon = getWordPackIcon(theme.id);
            return (
              <Button key={theme.id} variant="secondary" className={styles.selectedChip}
                data-selected-chip aria-label={`Убрать тему «${theme.name}»`}
                onClick={() => remove(theme.id, index)}>
                <Icon className={styles.packIcon} aria-hidden="true" size={16} />
                <span>{theme.name}</span><X className={styles.removeIcon} aria-hidden="true" size={14} />
              </Button>
            );
          })}
        </div>
      </Card>
      <Card className={styles.section} role="group" aria-labelledby={bankHeadingId}>
        <h2 className={styles.heading} id={bankHeadingId}>Банк тем</h2>
        <div className={styles.filters} role="group" aria-label="Фильтр тем">
          {WORD_PACK_CATEGORIES.map((item) => (
            <Button key={item.id} variant="secondary" className={styles.filter}
              data-category-filter={item.id} aria-pressed={category === item.id}
              aria-label={item.label}
              aria-controls={catalogId} onClick={() => setCategory(category === item.id ? null : item.id)}>
              <WordPackCategoryBadge category={item.id} />
            </Button>
          ))}
        </div>
        <div className={styles.grid} id={catalogId} role="group" aria-label="Каталог тем">
          {visible.map((theme) => <WordPackTile key={theme.id} theme={theme}
            Icon={getWordPackIcon(theme.id)} checked={selectedIds.includes(theme.id)} onToggle={onToggle} />)}
        </div>
        {visible.length === 0 ? <p className={styles.emptyCatalog} role="status">В этой категории пока нет тем</p> : null}
      </Card>
    </fieldset>
  );
}
