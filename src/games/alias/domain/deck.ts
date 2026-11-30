import { shuffleItems } from "../../../shared/lib/shuffleItems";
import type { AliasWord } from "./types";

export interface AliasThemeWords {
  id: string;
  words: readonly string[];
}

export function createWordDeck(
  themes: readonly AliasThemeWords[],
  selectedThemeIds: readonly string[],
  random: () => number = Math.random,
): AliasWord[] {
  const selected = new Set(selectedThemeIds);
  const words = themes.flatMap((theme) => selected.has(theme.id)
    ? theme.words.map((text, index) => ({
        id: `${theme.id}:${index}`,
        text,
        themeId: theme.id,
      }))
    : []);

  return shuffleItems(words, random);
}

export function reshuffleWordDeck(
  deck: readonly AliasWord[],
  random: () => number = Math.random,
): AliasWord[] {
  return shuffleItems(deck, random, deck.at(-1), wordKey);
}

export function deckForNextRound(
  deck: readonly AliasWord[],
  cursor: number,
  random: () => number = Math.random,
): { deck: AliasWord[]; cursor: number } {
  const current = wordAt(deck, cursor);
  const nextCursor = deck.slice(cursor).some((word) => wordKey(word) !== wordKey(current)) ? cursor : 0;
  return {
    deck: [...deck.slice(0, nextCursor), ...shuffleItems(deck.slice(nextCursor), random, current, wordKey)],
    cursor: nextCursor,
  };
}

export function wordAt(deck: readonly AliasWord[], cursor: number): AliasWord {
  const word = deck[cursor];
  if (!word) throw new Error("Alias needs an available word");
  return word;
}

function wordKey(word: AliasWord): string {
  return word.text.trim().toLocaleLowerCase("ru").replace(/ё/g, "е");
}
