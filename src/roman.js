// 한글 이름을 국어의 로마자 표기법(소리 나는 대로)으로 옮긴다. 음절마다 따로 돌려준다.
const L = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const V = [
  'a',
  'ae',
  'ya',
  'yae',
  'eo',
  'e',
  'yeo',
  'ye',
  'o',
  'wa',
  'wae',
  'oe',
  'yo',
  'u',
  'wo',
  'we',
  'wi',
  'yu',
  'eu',
  'ui',
  'i',
];
// 받침 번호 → [대표 소리, 모음 앞에서 넘어가는 첫소리, 남는 받침]
const T = [
  '',
  'k',
  'k',
  'k',
  'n',
  'n',
  'n',
  't',
  'l',
  'k',
  'm',
  'l',
  'l',
  'l',
  'p',
  'l',
  'm',
  'p',
  'p',
  't',
  't',
  'ng',
  't',
  't',
  'k',
  't',
  'p',
  't',
];
const MOVE = {
  1: 'g',
  2: 'kk',
  3: ['k', 's'],
  4: 'n',
  5: ['n', 'j'],
  6: 'n',
  7: 'd',
  8: 'r',
  9: ['l', 'g'],
  10: ['l', 'm'],
  11: ['l', 'b'],
  16: 'm',
  17: 'b',
  18: ['p', 's'],
  19: 's',
  20: 'ss',
  22: 'j',
  23: 'ch',
  24: 'k',
  25: 't',
  26: 'p',
  27: '',
};
export function syllables(text) {
  const s = [...text].map((c) => {
    const n = c.charCodeAt(0) - 0xac00;
    return n >= 0 && n < 11172
      ? { c, l: L[(n / 588) | 0], li: (n / 588) | 0, v: V[((n % 588) / 28) | 0], t: n % 28 }
      : { c, raw: true };
  });
  s.forEach((x) => {
    if (!x.raw) x.f = T[x.t];
  });
  for (let i = 0; i < s.length - 1; i++) {
    const a = s[i],
      b = s[i + 1];
    if (a.raw || b.raw || !a.t) continue;
    if (b.li === 11) {
      const m = MOVE[a.t];
      if (m !== undefined) {
        if (Array.isArray(m)) {
          a.f = m[0];
          b.l = m[1];
        } else {
          a.f = '';
          b.l = m;
        }
      }
      continue;
    }
    if (b.l === 'n' || b.l === 'm') {
      if (a.f === 'k') a.f = 'ng';
      else if (a.f === 't') a.f = 'n';
      else if (a.f === 'p') a.f = 'm';
      else if (a.f === 'l' && b.l === 'n') b.l = 'l';
      continue;
    }
    if (b.li === 5) {
      if (a.f === 'l') {
        b.l = 'l';
      } else if (a.f === 'n') {
        a.f = 'l';
        b.l = 'l';
      } else {
        b.l = 'n';
        if (a.f === 'k') a.f = 'ng';
        else if (a.f === 't') a.f = 'n';
        else if (a.f === 'p') a.f = 'm';
      }
    }
  }
  return s.map((x) => (x.raw ? { ko: x.c, en: x.c.trim() } : { ko: x.c, en: x.l + x.v + x.f }));
}
export const roman = (t) =>
  syllables(t)
    .map((x) => x.en || ' ')
    .join('');
