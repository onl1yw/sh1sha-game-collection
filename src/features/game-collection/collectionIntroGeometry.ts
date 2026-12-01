/** Shared scroll endpoint for title motion and gesture settling, in CSS pixels. */
export function getIntroScrollTarget(games: Element): number {
  const rect = games.getBoundingClientRect();
  if (rect.width === 0) return 0;
  const margin = Number.parseFloat(getComputedStyle(games).scrollMarginTop) || 0;
  return Math.max(0, rect.top + window.scrollY - margin);
}
