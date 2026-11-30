import { describe, expect, it } from "vitest";

import {
  createWordDeck,
  deckForNextRound,
  reshuffleWordDeck,
  wordAt,
} from "../../../src/games/alias/domain/deck";
import { gameIsFinished, leadingTeamIds, roundScore } from "../../../src/games/alias/domain/scoring";
import { createInitialSetup, setupIsValid } from "../../../src/games/alias/domain/setup";
import type { AliasSession, RoundWord } from "../../../src/games/alias/domain/types";

describe("Alias domain", () => {
  it("requires a player to choose a theme before starting", () => {
    const setup = createInitialSetup();
    expect(setup.selectedThemeIds).toEqual([]);
    expect(setupIsValid(setup)).toBe(false);
    expect(setupIsValid({ ...setup, selectedThemeIds: ["cinema"] })).toBe(true);
  });

  it("builds a deterministic deck from every selected theme", () => {
    const deck = createWordDeck([
      { id: "one", words: ["A", "B"] },
      { id: "two", words: ["C"] },
    ], ["one", "two"], () => 0);

    expect(deck).toHaveLength(3);
    expect(new Set(deck.map((word) => word.text))).toEqual(new Set(["A", "B", "C"]));
    expect(() => wordAt(deck, 3)).toThrow("available word");
  });

  it("reshuffles an exhausted deck without repeating its boundary word", () => {
    const original = [
      { id: "a", text: "A", themeId: "one" },
      { id: "b", text: "B", themeId: "one" },
      { id: "c", text: "C", themeId: "one" },
    ];
    const next = reshuffleWordDeck(original, () => 0);

    expect(new Set(next.map((word) => word.id))).toEqual(new Set(["a", "b", "c"]));
    expect(next[0]?.id).not.toBe(original.at(-1)?.id);
  });

  it("validates teams and scores skipped words according to the setting", () => {
    const setup = { ...createInitialSetup(), selectedThemeIds: ["cinema"] };
    expect(setupIsValid(setup)).toBe(true);
    expect(setupIsValid({
      ...setup,
      teams: [{ id: "a", name: "Одинаково" }, { id: "b", name: "одинаково" }],
    })).toBe(false);

    const entries = [entry("correct", 1), entry("skipped", 2)];
    expect(roundScore(entries, false)).toBe(1);
    expect(roundScore(entries, true)).toBe(0);
  });

  it("mixes only the remaining words and postpones the unfinished card", () => {
    const deck = ["a", "b", "c", "d"].map((id) => ({ id, text: id, themeId: "one" }));
    const next = deckForNextRound(deck, 1, () => 0.99);
    expect(next.cursor).toBe(1);
    expect(next.deck[0]).toBe(deck[0]);
    expect(next.deck[next.cursor]?.id).not.toBe("b");
    expect(next.deck.slice(1).map((word) => word.id).sort()).toEqual(["b", "c", "d"]);
    expect(deck.map((word) => word.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("starts a fresh cycle if the unfinished word was last without losing it", () => {
    const deck = ["a", "b", "c"].map((id) => ({ id, text: id, themeId: "one" }));
    const next = deckForNextRound(deck, 2, () => 0.5);
    expect(next.cursor).toBe(0);
    expect(next.deck[0]?.id).not.toBe("c");
    expect(next.deck.map((word) => word.id).sort()).toEqual(["a", "b", "c"]);
    expect(deckForNextRound(deck.slice(0, 1), 0, () => 0)).toEqual({ deck: deck.slice(0, 1), cursor: 0 });
  });

  it("treats identical words from different selected packs as the same boundary word", () => {
    const deck = [
      { id: "fruit:0", text: "Банан", themeId: "fruit" },
      { id: "drink:0", text: "Чай", themeId: "drink" },
      { id: "flavor:0", text: " банан ", themeId: "flavor" },
    ];
    const next = deckForNextRound(deck, 0, () => 0.99);
    expect(next.deck[next.cursor]?.text).toBe("Чай");
    expect(next.deck.map((word) => word.id).sort()).toEqual(deck.map((word) => word.id).sort());
    const boundary = deckForNextRound([deck[1]!, deck[0]!, deck[2]!], 1, () => 0.99);
    expect(boundary.cursor).toBe(0);
    expect(boundary.deck[0]?.text).toBe("Чай");
  });

  it("supports both score and rounds victory conditions", () => {
    const points = session({ type: "points", target: 5 }, { "team-1": 5, "team-2": 3 });
    expect(gameIsFinished(points)).toBe(true);
    expect(leadingTeamIds(points)).toEqual(["team-1"]);

    const rounds = session({ type: "rounds", roundsPerTeam: 2 }, { "team-1": 3, "team-2": 3 });
    rounds.roundsPlayed = { "team-1": 2, "team-2": 1 };
    expect(gameIsFinished(rounds)).toBe(false);
    rounds.roundsPlayed["team-2"] = 2;
    expect(gameIsFinished(rounds)).toBe(true);
    expect(leadingTeamIds(rounds)).toEqual(["team-1", "team-2"]);
  });
});

function entry(outcome: RoundWord["outcome"], index: number): RoundWord {
  return {
    id: String(index),
    outcome,
    word: { id: String(index), text: `Слово ${index}`, themeId: "test" },
  };
}

function session(
  winCondition: AliasSession["setup"]["winCondition"],
  scores: Record<string, number>,
): AliasSession {
  const setup = { ...createInitialSetup(), selectedThemeIds: ["cinema"] };
  return {
    setup: { ...setup, winCondition },
    scores,
    roundsPlayed: { "team-1": 0, "team-2": 0 },
    activeTeamIndex: 0,
    roundNumber: 1,
    deck: [{ id: "1", text: "Слово", themeId: "cinema" }],
    cursor: 0,
  };
}
