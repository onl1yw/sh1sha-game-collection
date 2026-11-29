import {
  Brain,
  BriefcaseBusiness,
  CookingPot,
  House,
  Leaf,
  Lightbulb,
  Skull,
  Star,
  type LucideIcon,
} from "lucide-react";

export const WORD_PACK_ICONS: Readonly<Partial<Record<string, LucideIcon>>> = {
  everyday: House,
  "think-a-little": Lightbulb,
  "explain-harder": Brain,
  insane: Skull,
  "people-activities": BriefcaseBusiness,
  "animals-nature": Leaf,
  "food-kitchen": CookingPot,
  "famous-characters": Star,
};
