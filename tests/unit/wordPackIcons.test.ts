import {
  Atom,
  Brain,
  BriefcaseBusiness,
  Calculator,
  Castle,
  Cherry,
  Clapperboard,
  CookingPot,
  CupSoda,
  Globe2,
  House,
  Landmark,
  Leaf,
  Lightbulb,
  MapPin,
  MessagesSquare,
  Pill,
  Pickaxe,
  Popcorn,
  Shapes,
  Skull,
  Smartphone,
  Star,
} from "lucide-react";
import { describe, expect, it } from "vitest";

import { getWordPackIcon } from "../../src/shared/ui/wordPackIcons";

describe("shared word pack icons", () => {
  it.each([
    ["cinema", Clapperboard],
    ["physics", Atom],
    ["mathematics", Calculator],
    ["places", MapPin],
    ["everyday", House],
    ["slang", MessagesSquare],
    ["think-a-little", Lightbulb],
    ["explain-harder", Brain],
    ["insane", Skull],
    ["people-activities", BriefcaseBusiness],
    ["animals-nature", Leaf],
    ["food-kitchen", CookingPot],
    ["famous-characters", Star],
    ["minecraft", Pickaxe],
    ["disney", Castle],
    ["phone-apps", Smartphone],
    ["chip-flavors", Popcorn],
    ["drinks", CupSoda],
    ["politicians", Landmark],
    ["countries", Globe2],
    ["berries", Cherry],
    ["drugs", Pill],
  ])("maps %s to its icon", (themeId, expectedIcon) => {
    expect(getWordPackIcon(themeId)).toBe(expectedIcon);
  });

  it("uses a neutral icon for a future theme", () => {
    expect(getWordPackIcon("future-theme")).toBe(Shapes);
  });
});
