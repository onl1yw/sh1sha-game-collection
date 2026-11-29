export interface ThemeDifficulty {
  method: "sombrero-rubert-v1";
  score: number;
  ratedWords: number;
  estimatedWords: number;
  provisional: boolean;
  contentHash: string;
}

export type ThemeSortOrder = "easy-first" | "hard-first";

const KEYS = [
  "method", "score", "ratedWords", "estimatedWords", "provisional", "contentHash",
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
    && typeof data.contentHash === "string" && /^[a-f0-9]{64}$/.test(data.contentHash);
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function difficultyLevel(score: number): { label: string; bars: number } {
  if (score < 50) return { label: "Лёгкая", bars: 1 };
  if (score < 55) return { label: "Средняя", bars: 2 };
  return { label: "Сложная", bars: 3 };
}

export function sortByDifficulty<T extends { difficulty?: ThemeDifficulty }>(
  themes: readonly T[],
  order: ThemeSortOrder,
): T[] {
  return [...themes].sort((a, b) => {
    if (!a.difficulty) return b.difficulty ? 1 : 0;
    if (!b.difficulty) return -1;
    const delta = a.difficulty.score - b.difficulty.score;
    return order === "easy-first" ? delta : -delta;
  });
}
