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
