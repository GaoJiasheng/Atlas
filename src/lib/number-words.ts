/**
 * Whole numbers, decimals and money in words, on their own: the glossary card of a topic that is not a lesson reads
 * these and nothing else, so it does not load the lesson's times, measures and fractions with them
 * (src/engines/math-scene/lib/words.ts, which builds on this file). Pure.
 */
export const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

export function under100En(n: number): string {
  if (n < 20) return ONES[n]!;
  const t = TENS[Math.floor(n / 10)]!;
  return n % 10 ? `${t}-${ONES[n % 10]}` : t;
}

function under1000En(n: number): string {
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (!h) return under100En(rest);
  return rest ? `${ONES[h]} hundred and ${under100En(rest)}` : `${ONES[h]} hundred`;
}

/** English cardinal for 0–99 999, the British way ("three hundred and five", "one thousand and twenty"); digits beyond that. */
export function numberEn(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 99_999) return String(n);
  const k = Math.floor(n / 1000);
  const rest = n % 1000;
  if (!k) return under1000En(rest);
  const head = `${under100En(k)} thousand`;
  if (!rest) return head;
  return rest < 100 ? `${head} and ${under100En(rest)}` : `${head} ${under1000En(rest)}`;
}

const ZH_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
const ZH_PLACES = ['', '十', '百', '千', '万'];

/** Chinese numeral for 0–99 999（十、十二、一百零五、一千零二十、二万三千）; digits beyond that. */
export function numberZh(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 99_999) return String(n);
  if (n < 10) return ZH_DIGITS[n]!;
  const digits = String(n).split('').map(Number);
  const top = digits.length - 1;
  let out = '';
  let zero = false;
  digits.forEach((d, i) => {
    const place = top - i;
    if (d === 0) {
      zero = out !== '';
      return;
    }
    if (zero) out += '零';
    zero = false;
    // 10–19 read 十, 十一 … (not 一十一).
    out += (d === 1 && place === 1 && i === 0 ? '' : ZH_DIGITS[d]!) + ZH_PLACES[place]!;
  });
  return out;
}

/** A decimal from its whole part and the digits after the point, those read one by one (`more`: it goes on, `0.666…`). */
export function digitsWords(whole: number, digits: string, locale: 'en' | 'zh', more = false): string {
  const f = [...digits].map(Number);
  if (locale === 'zh') return `${numberZh(whole)}${f.length ? `点${f.map((x) => ZH_DIGITS[x]).join('')}` : ''}${more ? '，一直下去' : ''}`;
  return `${numberEn(whole)}${f.length ? ` point ${f.map((x) => ONES[x]).join(' ')}` : ''}${more ? ', and so on' : ''}`;
}

/** An amount of money read aloud: "2 dollars 35 cents", "35 cents", "3 dollars"; zh「2 元 35 分」「35 分」「3 元」. */
export function moneyWords(cents: number, locale: 'en' | 'zh'): string {
  const dollars = Math.floor(cents / 100);
  const c = cents % 100;
  if (locale === 'zh') return [dollars || !c ? `${dollars} 元` : '', c ? `${c} 分` : ''].filter(Boolean).join(' ');
  return [dollars || !c ? `${dollars} dollar${dollars === 1 ? '' : 's'}` : '', c ? `${c} cent${c === 1 ? '' : 's'}` : ''].filter(Boolean).join(' ');
}
