/** Vertical title offset in CSS pixels, driven entirely by normalized scroll. */
export function getIntroTitleOffset(progress: number, travel: number, reducedMotion = false): number {
  const p = Math.min(1, Math.max(0, progress));
  if (reducedMotion) return travel * (1 - p);

  const overshoot = Math.min(8, travel * 0.05);
  if (p < 0.9) {
    const t = p / 0.9;
    // Spread acceleration across the entire approach, with no abrupt final segment.
    return (2 * t ** 3 - 3 * t ** 2 + 1) * travel
      + (t ** 3 - 2 * t ** 2 + t) * -travel * 0.9
      + (-2 * t ** 3 + 3 * t ** 2) * -overshoot;
  }

  const t = (p - 0.9) / 0.1;
  return -overshoot * (1 - t * t * (3 - 2 * t));
}
