/**
 * How big the stickers on an open page of the book are: as big as fits, so that five fill the screen and thirty
 * still show at once. When even small ones do not fit, they stay comfortable to tap and the page scrolls.
 */
const LARGEST = 320;
const SMALLEST = 92;
const SCROLLING = 132;
/** Same as `.open .stickers` and its neighbours in play.css. */
const GAP = 16;
const ROW_GAP = 14;
const NAME = 42;
const HEADING = 34;
const GROUP_GAP = 16;

export function layPage(groups: readonly number[], width: number, height: number): { card: number; columns: number } {
  const across = (card: number) => Math.max(1, Math.floor((width + GAP) / (card + GAP)));
  const headings = groups.length > 1 ? groups.length * HEADING : 0;
  let best: { card: number; columns: number; lines: number } | undefined;
  for (let card = LARGEST; card >= SMALLEST; card -= 4) {
    const columns = across(card);
    const lines = groups.reduce((sum, n) => sum + Math.ceil(n / columns), 0);
    if (lines * (card * 0.86 + NAME + ROW_GAP) + groups.length * GROUP_GAP + headings > height) continue;
    if (!best) best = { card, columns, lines };
    // One group: spread evenly over its rows, so 6 is 3 + 3 and not 5 + 1.
    if (groups.length === 1) return { card, columns: Math.ceil(groups[0]! / lines) };
    // Several: a slightly smaller card is worth it when it saves a row with one sticker on it.
    if (card < best.card * 0.92) break;
    if (lines < best.lines) best = { card, columns, lines };
  }
  return best ?? { card: SCROLLING, columns: across(SCROLLING) };
}

/** Gap for a row that is longer than the screen: the last sticker in sight is cut in half, so it is plain that there are more. */
export function rowGap(width: number, card: number): number {
  const whole = Math.max(1, Math.floor(width / (card + 9) - 0.5));
  return width / (whole + 0.5) - card;
}
