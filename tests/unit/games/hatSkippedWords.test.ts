import { describe, expect, it } from "vitest";

import { hatGameReducer as reduce } from "../../../src/games/hat/app/state/gameReducer";
import { beginHatTurn, createHatSession, unresolvedReviewWordIds } from "../../../src/games/hat/app/state/sessionTransitions";
import { finalHatScoreIsComplete } from "../../../src/games/hat/domain/scoring";
import { createInitialHatSetup } from "../../../src/games/hat/domain/setup";
import { HAT_STAGES, type HatGameState, type HatSession } from "../../../src/games/hat/domain/types";

const words = Array.from({ length: 5 }, (_, index) => ({
  id: `word-${index}`, text: `Слово ${index}`, themeId: "test",
}));
const ids = words.map((word) => word.id);

function session(): HatSession {
  return createHatSession({
    ...createInitialHatSetup(), selectedThemeIds: ["test"], wordCount: 5, durationSeconds: 10,
  }, words);
}

function turn(value = session()): HatGameState {
  const started = beginHatTurn(value);
  if (!started) throw new Error("Missing initial turn");
  return { phase: "turn", ...started };
}

function review(state: HatGameState) {
  expect(state.phase).toBe("review");
  if (state.phase !== "review") throw new Error("Expected review");
  return state;
}

function confirm(state: HatGameState): HatGameState {
  const current = review(state);
  return reduce(current, {
    type: "confirm-review", remainingWordIds: unresolvedReviewWordIds(current.draft),
    nextStageWordIds: ids,
  });
}

function finishRemaining(state: HatGameState): HatGameState {
  let next = state;
  for (let index = 0; index < 5 && next.phase === "turn"; index++) {
    next = reduce(next, { type: "mark-correct", remainingMs: 5_000 });
  }
  return review(next);
}

describe("Hat turn-local skips", () => {
  it("removes a skip for the whole turn and records every handled word only once", () => {
    const initial = turn();
    let state = reduce(initial, { type: "skip-word", remainingMs: 9_000 });
    if (state.phase !== "turn" || initial.phase !== "turn") throw new Error("Expected turn");
    expect(initial.draft.queueWordIds).toEqual(ids);
    expect(state.draft.queueWordIds).toEqual(ids.slice(1));
    expect(state.draft.claims).toEqual([{ wordId: ids[0], outcome: "skipped", included: false }]);
    state = finishRemaining(state);
    expect(review(state).draft.claims.map((claim) => claim.wordId)).toEqual(ids);
    state = confirm(state);
    if (state.phase !== "ready") throw new Error("Expected next team");
    expect(state.session.scores["team-1"]).toBe(4);
    expect(state.session.activeTeamIndex).toBe(1);
    expect(state.session.remainingWordIds).toEqual([ids[0]]);
    const next = reduce(state, { type: "start-turn" });
    if (next.phase !== "turn") throw new Error("Expected next turn");
    expect(next.draft.queueWordIds).toEqual([ids[0]]);
    expect(next.draft.claims).toEqual([]);
  });

  it.each([0, 1, 2] as const)("ends the turn, not stage %s, after skipping its only word", (stageIndex) => {
    const current = session();
    current.stageIndex = stageIndex;
    current.remainingWordIds = [ids[0]!];
    const state = review(reduce(turn(current), { type: "skip-word", remainingMs: 8_000 }));
    expect(state.end).toEqual({ reason: "queue-empty", remainingMs: 8_000 });
    expect(state.draft.queueWordIds).toEqual([]);
    const next = confirm(state);
    if (next.phase !== "ready") throw new Error("Expected ready, not stage choice or results");
    expect(next.session.stageIndex).toBe(stageIndex);
    expect(next.session.remainingWordIds).toEqual([ids[0]]);
    expect(next.session.activePlayMs[HAT_STAGES[stageIndex]]).toBe(2_000);
    expect(next.session.timeCreditsMs["team-1"]).toBe(0);
    expect(next.session.scores["team-1"]).toBe(0);
  });

  it("reviews all skips and rejects an attempt to silently discard them", () => {
    let state = turn();
    for (let index = 0; index < ids.length; index++) {
      state = reduce(state, { type: "skip-word", remainingMs: 9_000 - index * 1_000 });
    }
    const ended = review(state);
    expect(ended.draft.claims.every((claim) => !claim.included)).toBe(true);
    expect(reduce(ended, { type: "confirm-review", remainingWordIds: [] })).toBe(ended);
    const next = confirm(ended);
    if (next.phase !== "ready") throw new Error("Expected next team");
    expect(next.session.remainingWordIds).toEqual(ids);
    expect(next.session.scores["team-1"]).toBe(0);
    expect(next.session.activePlayMs.describe).toBe(5_000);
  });

  it("can credit a skip and preserve the next-stage remaining-time choice", () => {
    let state = finishRemaining(reduce(turn(), { type: "skip-word", remainingMs: 9_000 }));
    state = reduce(state, { type: "toggle-claim", wordId: ids[0]! });
    const next = confirm(state);
    if (next.phase !== "stage-choice") throw new Error("Expected stage choice");
    expect(next.session.scores["team-1"]).toBe(5);
    expect(next.remainingMs).toBe(5_000);
  });

  it("does not resume disabled skips when another answer is rejected", () => {
    let state = finishRemaining(reduce(turn(), { type: "skip-word", remainingMs: 9_000 }));
    state = reduce(state, { type: "toggle-claim", wordId: ids[1]! });
    const next = confirm(state);
    if (next.phase !== "ready") throw new Error("Expected next team");
    expect(next.session.remainingWordIds).toEqual([ids[0], ids[1]]);
    expect(next.session.scores["team-1"]).toBe(3);
  });

  it("can resume rejected correct answers after every skip has been credited", () => {
    let state = finishRemaining(reduce(turn(), { type: "skip-word", remainingMs: 9_000 }));
    state = reduce(state, { type: "toggle-claim", wordId: ids[0]! });
    state = reduce(state, { type: "toggle-claim", wordId: ids[1]! });
    const next = confirm(state);
    if (next.phase !== "turn") throw new Error("Expected resumed turn");
    expect(next.draft.queueWordIds).toEqual([ids[1]]);
    expect(next.draft.segmentBudgetMs).toBe(5_000);
    expect(next.session.scores["team-1"]).toBe(4);
  });

  it("credits a skip after timeout while preserving all unseen words", () => {
    let state = reduce(turn(), { type: "skip-word", remainingMs: 9_000 });
    state = reduce(state, { type: "expire-turn" });
    state = reduce(state, { type: "toggle-claim", wordId: ids[0]! });
    const next = confirm(state);
    if (next.phase !== "ready") throw new Error("Expected next team");
    expect(next.session.scores["team-1"]).toBe(1);
    expect(next.session.remainingWordIds).toEqual(ids.slice(1));
  });

  it("finishes the final stage only when its last skipped word is credited", () => {
    const current = session();
    current.stageIndex = 2;
    current.remainingWordIds = [ids[0]!];
    current.scores["team-1"] = 14;
    let state = reduce(turn(current), { type: "skip-word", remainingMs: 8_000 });
    state = reduce(state, { type: "toggle-claim", wordId: ids[0]! });
    const next = confirm(state);
    if (next.phase !== "results") throw new Error("Expected results");
    expect(finalHatScoreIsComplete(next.session)).toBe(true);
  });

  it("makes skipped words available again only in the next solo turn", () => {
    const current = session();
    current.setup.teams = current.setup.teams.slice(0, 1);
    current.remainingWordIds = [ids[0]!];
    const next = confirm(reduce(turn(current), { type: "skip-word", remainingMs: 8_000 }));
    if (next.phase !== "ready") throw new Error("Expected a separate ready screen");
    const started = reduce(next, { type: "start-turn" });
    if (started.phase !== "turn") throw new Error("Expected next turn");
    expect(started.session.turnsStarted["team-1"]).toBe(2);
    expect(started.draft.queueWordIds).toEqual([ids[0]]);
  });

  it.each([-1, 10_001, 1.5, NaN, Infinity])("rejects an invalid skip time %s", (remainingMs) => {
    const state = turn();
    expect(reduce(state, { type: "skip-word", remainingMs })).toBe(state);
  });
});
