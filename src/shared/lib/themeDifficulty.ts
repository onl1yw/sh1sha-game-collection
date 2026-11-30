export interface ThemeDifficulty {
  method: "sombrero-rubert-v1";
  score: number;
  ratedWords: number;
  estimatedWords: number;
  provisional: boolean;
  contentHash: string;
  editorialLevel?: 1 | 2 | 3 | 4;
}

export type ThemeSortOrder = "easy-first" | "hard-first";

const KEYS = [
  "method", "score", "ratedWords", "estimatedWords", "provisional", "contentHash", "editorialLevel",
];

export function isThemeDifficulty(value: unknown): value is ThemeDifficulty {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const data = value as Record<string, unknown>;
  return Object.keys(data).every((key) => KEYS.includes(key))
    && data.method === "sombrero-rubert-v1"
    && typeof data.score === "number" && Number.isFinite(data.score)
    && data.score >= 0 && data.score <= 100
    && isCount(data.ratedWords) && isCount(data.estimatedWords)
    && data.ratedWords + data.estimatedWords > 0
    && data.ratedWords + data.estimatedWords <= 300
    && typeof data.provisional === "boolean"
    && (data.editorialLevel === undefined || [1, 2, 3, 4].includes(data.editorialLevel as number))
    && typeof data.contentHash === "string" && /^[a-f0-9]{64}$/.test(data.contentHash);
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function difficultyLevel(
  score: number,
  editorialLevel?: ThemeDifficulty["editorialLevel"],
): { label: string; level: 1 | 2 | 3 | 4 } {
  if (editorialLevel !== undefined) {
    const labels = { 1: "Лёгкая", 2: "Средняя", 3: "Сложная", 4: "Безумие" };
    return { label: labels[editorialLevel], level: editorialLevel };
  }
  if (score < 48) return { label: "Лёгкая", level: 1 };
  if (score <= 50) return { label: "Средняя", level: 2 };
  if (score < 60) return { label: "Сложная", level: 3 };
  return { label: "Безумие", level: 4 };
}

export function sortByDifficulty<T extends { difficulty?: ThemeDifficulty }>(
  themes: readonly T[],
  order: ThemeSortOrder,
): T[] {
  return [...themes].sort((a, b) => {
    if (!a.difficulty) return b.difficulty ? 1 : 0;
    if (!b.difficulty) return -1;
    const aLevel = difficultyLevel(a.difficulty.score, a.difficulty.editorialLevel).level;
    const bLevel = difficultyLevel(b.difficulty.score, b.difficulty.editorialLevel).level;
    const delta = aLevel - bLevel || a.difficulty.score - b.difficulty.score;
    return order === "easy-first" ? delta : -delta;
  });
}
