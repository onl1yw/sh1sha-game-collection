import { describe, expect, it } from "vitest";
import { getIntroTitleOffset } from "../../src/features/game-collection/collectionIntroOffset";

describe("scroll-linked title landing", () => {
  it("passes above its resting position before the scroll finishes", () => {
    expect(getIntroTitleOffset(0, 300)).toBe(300);
    expect(getIntroTitleOffset(0.7, 300)).toBeGreaterThan(0);
    expect(getIntroTitleOffset(0.9, 300)).toBe(-8);
    expect(getIntroTitleOffset(0.95, 300)).toBeCloseTo(-4);
    expect(getIntroTitleOffset(1, 300)).toBeCloseTo(0);
    expect(getIntroTitleOffset(1.5, 300)).toBeCloseTo(0);
  });

  it("has one small crest followed by a smooth return on different screen heights", () => {
    for (const travel of [100, 300, 800]) {
      let previous = travel;
      for (let step = 1; step <= 100; step++) {
        const offset = getIntroTitleOffset(step / 100, travel);
        expect(offset).toBeGreaterThanOrEqual(-8);
        if (step <= 90) expect(offset).toBeLessThanOrEqual(previous);
        else expect(offset).toBeGreaterThanOrEqual(previous);
        previous = offset;
      }
    }
  });

  it("keeps reduced-motion positioning linear and avoids bouncing with zero travel", () => {
    expect(getIntroTitleOffset(0.9, 300, true)).toBeCloseTo(30);
    expect(getIntroTitleOffset(0.95, 0)).toBeCloseTo(0);
  });
});
