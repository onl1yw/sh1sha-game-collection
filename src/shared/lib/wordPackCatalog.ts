import { difficultyLevel, type ThemeDifficulty } from "./themeDifficulty";

export type WordPackCategory = 1 | 2 | 3 | 4 | "spy";

export interface WordPackOption {
  id: string;
  name: string;
  difficulty?: ThemeDifficulty;
}

export const WORD_PACK_CATEGORIES: readonly { id: WordPackCategory; label: string }[] = [
  { id: 1, label: "Лёгкая" },
  { id: 2, label: "Средняя" },
  { id: 3, label: "Сложная" },
  { id: 4, label: "Insane" },
  { id: "spy", label: "Шпион" },
];

// Presentation grouping only: the stored difficulty audit remains unchanged.
const SPY_PACKS = new Set([
  "places", "minecraft", "disney",
  "phone-apps", "chip-flavors", "berries", "politicians", "drugs",
]);

/** Resolve the display category without changing scores or editorial levels. */
export function wordPackCategory(theme: Pick<WordPackOption, "id" | "difficulty">): WordPackCategory | null {
  if (SPY_PACKS.has(theme.id)) return "spy";
  return theme.difficulty
    ? difficultyLevel(theme.difficulty.score, theme.difficulty.editorialLevel).level
    : null;
}

