export type Lang = 'ar' | 'en';

/** A key that types: [plain, with shift] in each language. */
export type CharKey = { id: string; en: [string, string]; ar: [string, string] };

const row = (ids: string[], en: string, enShift: string, ar: string[], arShift: Record<string, string> = {}): CharKey[] =>
  ids.map((id, i) => ({ id, en: [en[i], enShift[i]], ar: [ar[i], arShift[id] ?? ar[i]] }));
const letters = (s: string) => [...s].map((c) => `k${c}`);

/** The standard Arabic layout over QWERTY. The last keys of the first row carry what an address and
 *  a message need without shift: "@", and the full stop in Arabic. */
export const ROWS: CharKey[][] = [
  [
    ...row([...'1234567890'].map((d) => `d${d}`), '1234567890', '!"#$%&\'()0', [...'1234567890'], {
      d1: '!', d2: '"', d3: '#', d4: '$', d5: '%', d6: '&', d7: "'", d8: '(', d9: ')',
    }),
    { id: 'minus', en: ['-', '='], ar: ['ذ', '-'] },
    { id: 'dot', en: [',', '?'], ar: ['.', '؟'] },
    { id: 'at', en: ['@', '_'], ar: ['@', '_'] },
  ],
  row([...letters('qwertyuiop'), 'open', 'close'], 'qwertyuiop[]', 'QWERTYUIOP{}', [...'ضصثقفغعهخحجد'], { ky: 'إ', kp: '؛' }),
  row([...letters('asdfghjkl'), 'semi', 'quote'], "asdfghjkl;'", 'ASDFGHJKL:"', [...'شسيبلاتنمكط'], { kh: 'أ', kk: '،', semi: ':' }),
  row([...letters('zxcvbnm'), 'comma', 'period', 'slash'], 'zxcvbnm,./', 'ZXCVBNM<>?', ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ'], {
    kn: 'آ', comma: '،', period: '.', slash: '؟',
  }),
];

/** What is written on a key now. Capitals always, as on a real machine; the rest changes with shift. */
export function face(key: CharKey, lang: Lang, shift: boolean) {
  return key[lang][shift ? 1 : 0].toUpperCase();
}

const KEY_OF = new Map<string, string>();
for (const lang of ['en', 'ar'] as const)
  for (const level of [0, 1] as const)
    for (const key of ROWS.flat()) if (!KEY_OF.has(key[lang][level])) KEY_OF.set(key[lang][level], key.id);

/** The key that types a character, whichever language it belongs to. */
export function keyOf(char: string): string | undefined {
  if (char === ' ') return 'space';
  if (char === '\n') return 'enter';
  return KEY_OF.get(char);
}

export const isArabic = (char: string) => /[\u0600-\u08ff\ufb50-\ufefc]/.test(char) && !/[\u060c\u061b\u061f\u0660-\u0669]/.test(char);
export const isLatin = (char: string) => /[a-z]/i.test(char);
