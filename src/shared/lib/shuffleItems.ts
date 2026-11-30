/** Copy and shuffle items; avoid a known first value when another value exists. */
export function shuffleItems<T>(
  items: readonly T[],
  random: () => number = Math.random,
  avoidFirst?: T,
  keyForItem: (item: T) => unknown = (item) => item,
): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = randomIndex(index + 1, random);
    [shuffled[index], shuffled[target]] = [shuffled[target]!, shuffled[index]!];
  }
  if (avoidFirst !== undefined && shuffled.length > 0 && keyForItem(shuffled[0]!) === keyForItem(avoidFirst)) {
    const alternatives = shuffled.flatMap((item, index) => keyForItem(item) !== keyForItem(avoidFirst) ? [index] : []);
    if (alternatives.length > 0) {
      const target = alternatives[randomIndex(alternatives.length, random)]!;
      [shuffled[0], shuffled[target]] = [shuffled[target]!, shuffled[0]!];
    }
  }
  return shuffled;
}

function randomIndex(length: number, random: () => number): number {
  const value = random();
  const bounded = Number.isFinite(value) ? Math.min(Math.max(value, 0), 1 - Number.EPSILON) : 0;
  return Math.floor(bounded * length);
}
