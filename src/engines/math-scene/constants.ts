/** Client-safe vocabulary shared with the build-time schema. */
/** Decimal chart places, highest first: thousands … ones, tenths, hundredths, thousandths. */
export const DPLACES = ['Th', 'H', 'T', 'O', 't', 'h', 'th'] as const;
/** Places on the blocks mat, highest first, and the trades between neighbours. */
export const PLACES = ['Th', 'H', 'T', 'O'] as const;
export const TRADES = ['O>T', 'T>H', 'H>Th', 'T>O', 'H>T', 'Th>H'] as const;
/** The slips a + or − column can show (docs/96 §2.1; worked out in lib/sums.ts). */
export const SUM_SLIPS = ['carry-not-added', 'digits-concatenated', 'left-aligned', 'smaller-from-larger', 'trade-not-reduced', 'zeros-to-tens', 'zero-nine-only', 'operation-swapped'] as const;
