import { describe, expect, it } from "vitest";

import { shuffleItems } from "../../src/shared/lib/shuffleItems";

describe("shuffleItems", () => {
  it.each([0, 0.25, 0.5, 0.99, 1, -1, NaN])("preserves the pool and avoids a repeated first item with RNG %s", (value) => {
    const original = ["a", "b", "c", "d"];
    const next = shuffleItems(original, () => value, "a");
    expect(next[0]).not.toBe("a");
    expect([...next].sort()).toEqual(original);
    expect(original).toEqual(["a", "b", "c", "d"]);
  });

  it("keeps an unavoidable final item and handles empty or duplicate inputs", () => {
    expect(shuffleItems([], () => 0)).toEqual([]);
    expect(shuffleItems(["a"], () => 0, "a")).toEqual(["a"]);
    expect(shuffleItems(["a", "a"], () => 0, "a")).toEqual(["a", "a"]);
    expect(shuffleItems(["a", "a", "b"], () => 0.99, "a")).toEqual(["b", "a", "a"]);
  });

  it("supports falsy values and keeps object identity", () => {
    expect(shuffleItems([0, 1, 2], () => 0.99, 0)[0]).not.toBe(0);
    const first = { id: "a" };
    const second = { id: "b" };
    expect(shuffleItems([first, second], () => 0.99, first)).toEqual([second, first]);
  });
});
