import { createLucideIcon } from "lucide-react";

// Lucide Lab's hat-top (ISC); pinned source and notice in THIRD_PARTY_NOTICES.md.
export const HatIcon = createLucideIcon("hat-top", [
  ["ellipse", { cx: "12", cy: "5", rx: "7", ry: "3", key: "top" }],
  ["path", {
    d: "M5 5c0 1 1 4 1 6v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4c0-2 1-5 1-6",
    key: "crown",
  }],
  ["path", { d: "M18 11c0 1.7-2.7 3-6 3s-6-1.3-6-3", key: "band" }],
  ["path", {
    d: "M6 11.2C3.6 12.3 2 14 2 16c0 3.3 4.5 6 10 6s10-2.7 10-6c0-2-1.6-3.7-4-4.8",
    key: "brim",
  }],
]);
