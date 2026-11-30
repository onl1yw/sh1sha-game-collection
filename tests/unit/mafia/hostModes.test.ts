import { describe, expect, it } from "vitest";

import { narrationForState } from "../../../src/games/mafia/app/narration";
import { mafiaGameReducer as reduce } from "../../../src/games/mafia/app/state/gameReducer";
import { createInitialGameState, type MafiaGameState } from "../../../src/games/mafia/app/state/gameState";
import { dealRoles } from "../../../src/games/mafia/domain/dealRoles";
import { validateSetup } from "../../../src/games/mafia/domain/validateSetup";

describe("Mafia host modes", () => {
  it("defaults to a silent human guide after the complete private deal", () => {
    const initial = createInitialGameState();
    expect(initial.roleSetup.aiHost).toBe(false);
    const guide = finishDeal(initial);
    expect(guide.phase).toEqual({ kind: "host-guide" });
    expect(narrationForState(guide)).toBeNull();
    expect(reduce(guide, { type: "start-night" })).toBe(guide);
    const setup = reduce(guide, { type: "return-to-setup" });
    expect(setup.phase.kind).toBe("setup");
    expect(setup.assignments).toEqual([]);
    expect(setup.roleSetup.aiHost).toBe(false);
  });

  it("keeps the narrated night flow when AI hosting is enabled", () => {
    const initial = reduce(createInitialGameState(), { type: "set-ai-host", enabled: true });
    const cover = finishDeal(initial);
    expect(cover.phase).toEqual({ kind: "night-cover", nightNumber: 1 });
    const night = reduce(cover, { type: "start-night" });
    expect(night.phase.kind).toBe("night-transition");
    expect(narrationForState(night)?.clipId).toBe("night-begins");
    expect(narrationForState({ ...night, roleSetup: { ...night.roleSetup, aiHost: false } })).toBeNull();
  });

  it("clears and locks the human lottery in AI mode, including a thirteen-person roster", () => {
    let state = reduce(createInitialGameState(), { type: "set-host-by-lot", enabled: true });
    state = reduce(state, { type: "set-player-count", count: 13 });
    expect(state.players).toHaveLength(13);
    state = reduce(state, { type: "set-ai-host", enabled: true });
    expect(state.players).toHaveLength(12);
    expect(state.roleSetup).toMatchObject({ aiHost: true, hostByLot: false, playerCount: 12 });
    expect(validateSetup(state.roleSetup, state.players).valid).toBe(true);
    expect(reduce(state, { type: "set-host-by-lot", enabled: true })).toBe(state);
    state = reduce(state, { type: "set-ai-host", enabled: false });
    state = reduce(state, { type: "set-host-by-lot", enabled: true });
    expect(state.roleSetup.hostByLot).toBe(true);
    expect(finishDeal(state).phase.kind).toBe("host-guide");
  });

  it("does not change host mode after roles have been dealt", () => {
    const state = finishDeal(createInitialGameState());
    expect(reduce(state, { type: "set-ai-host", enabled: true })).toBe(state);
    expect(reduce(state, { type: "set-host-by-lot", enabled: true })).toBe(state);
  });

  it("preserves selected roles when no lottery host needs to be removed", () => {
    let state = createInitialGameState();
    state = reduce(state, { type: "set-unique-role", role: "lover", count: 1 });
    state = reduce(state, { type: "set-unique-role", role: "don", count: 1 });
    expect(validateSetup(state.roleSetup).valid).toBe(false);
    const next = reduce(state, { type: "set-ai-host", enabled: true });
    expect(next.roleSetup).toEqual({ ...state.roleSetup, aiHost: true });
    expect(next.players).toBe(state.players);
  });

  it("rejects contradictory or invalid host settings at the domain boundary", () => {
    const { roleSetup } = createInitialGameState();
    expect(validateSetup({ ...roleSetup, aiHost: true, hostByLot: true }).errors)
      .toContain("Выберите ИИ-ведущего или ведущего по жеребьёвке");
    expect(validateSetup({ ...roleSetup, aiHost: undefined } as unknown as typeof roleSetup).valid).toBe(false);
  });
});

function finishDeal(initial: MafiaGameState): MafiaGameState {
  let state = reduce(initial, {
    type: "roles-dealt",
    assignments: dealRoles(initial.players, initial.roleSetup, { next: () => 0.5 }),
    playerNames: new Map(initial.players.map((player) => [player.id, player.name])),
  });
  for (let index = 0; index < state.players.length; index += 1) {
    state = reduce(state, { type: "reveal-role" });
    state = reduce(state, { type: "hide-role" });
  }
  return state;
}
