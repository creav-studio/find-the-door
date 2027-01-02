// 읽은 글자와 찾는 이름을 자모로 풀어 비교한다. 이웃 가게 이름에 더 가까우면 켜지 않는다.
export const jamo = (s) =>
  [...String(s).replace(/[^가-힣A-Za-z0-9]/g, '')].flatMap((c) => {
    const n = c.charCodeAt(0) - 44032;
    return n < 0 || n > 11171
      ? [c.toLowerCase()]
      : ['a' + ((n / 588) | 0), 'b' + (((n % 588) / 28) | 0), ...(n % 28 ? ['c' + (n % 28)] : [])];
  });
const near = (a, b) => {
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
    p = q;
  }
  return 1 - p[b.length] / Math.max(a.length, b.length);
};
export function score(read, name) {
  const r = String(read).replace(/[^가-힣A-Za-z0-9]/g, ''),
    n = String(name).replace(/[^가-힣A-Za-z0-9]/g, '');
  if (!r || !n) return 0;
  const N = jamo(n);
  let s = near(jamo(r), N);
  if (r.length > n.length)
    for (let i = 0; i + n.length <= r.length; i++) {
      const w = near(jamo(r.slice(i, i + n.length)), N);
      if (w >= (n.length < 3 ? 1 : 0.8)) s = Math.max(s, w - 0.02);
    }
  return s;
}
export function isIt(reads, name, others = []) {
  let best = 0;
  for (const r of reads) {
    const s = score(r, name);
    if (s > best && others.every((o) => score(r, o) < s)) best = s;
  }
  return best >= ([...name].length < 3 ? 0.8 : 0.68) ? best : 0;
}
/** 찾는 이름이 그대로 읽힌 간판인가. 비교할 이웃 이름이 없을 때는 이것만 믿는다 */
export const exact = (reads, name) => reads.some((r) => jamo(r).join() === jamo(name).join());
const plain = (s) => jamo(String(s).replace(/[0-9-]/g, ''));
// 이웃 간판은 띄어 쓴 낱말이나 한 줄 전체가 그 이름일 때만 믿는다. 긴 이름의 일부가 같은 다른 가게를 막는다
export const alike = (read, name) => {
  const b = jamo(name);
  return Math.max(
    ...[...new Set([read, ...String(read).split(/\s+/)])].map((w) => {
      // 전화번호는 떼고 비교하되, 숫자까지 이름인 가게는 그대로 맞으면 먼저 고른다
      if (jamo(w).join() === b.join()) return 1;
      const a = plain(w);
      // 길이만으로도 0.85 가 될 수 없으면 비교하지 않는다
      return Math.min(a.length, b.length) / Math.max(a.length, b.length) < 0.85 ? 0 : near(a, b) * 0.99;
    }),
  );
};
/** 읽은 글자에 가장 가까운 이웃. 찾는 이름에 더 가까우면 알리지 않는다 */
export const nextDoor = (reads, beside, sign) => {
  const own = Math.max(0, ...reads.map((r) => score(r, sign)));
  const [a] = beside
    .map((s) => [Math.max(0, ...reads.map((r) => alike(r, s))), s])
    .sort((x, y) => y[0] - x[0]);
  return a && a[0] >= 0.85 && a[0] > own ? a[1] : undefined;
};
