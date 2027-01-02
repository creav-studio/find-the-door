// 화면에 실은 가게 목록(첫 HTML 의 #all)과 문 앞 50m 의 이웃 이름(neighbours.json)
import { roman } from './roman.js';
import { name } from './words.js';

export const { week, pages, real } = JSON.parse(document.getElementById('all').textContent);
export const plain = (s) => s.toLowerCase().replace(/[^a-z0-9가-힣]/g, '');
export const day = (w, l = 'en-GB') =>
  new Date(w + 'T00:00:00').toLocaleDateString(l, { day: 'numeric', month: 'long', year: 'numeric' });

export const shops = pages.flatMap((p) =>
  p.places.map(([s, said, floor, path, gr]) => ({
    s,
    u: path,
    area: path.split('/')[1],
    said,
    of: p.of,
    floor,
    gr,
    en: p.en,
    ko: p.ko,
    src: p.src,
    keys: [plain(s), plain(roman(s)), plain(name(s))],
  })),
);
export const shopUrl = (x) => 'https://www.genrank.com/ko-kr/e/' + encodeURIComponent(x.gr);

/** 이름이 같은 가게가 여러 곳이면 주소(u)나 지역(area)으로 고른다 */
export const same = (s) => shops.filter((x) => x.s === s);
export const info = (d) => {
  const all = same(d.s);
  return all.find((x) => x.u === d.u) || all.find((x) => x.area === d.area) || all[0] || { s: d.s, floor: '' };
};

// 찾는 이름과 헷갈릴 수 있는 이름: 목록에 있으면 그 문 앞의 이웃, 없으면 목록의 모든 가게
let names;
export const rivals = async (x) => {
  const all = { names: shops.map((y) => y.s), beside: [] };
  if (!x.u) return all;
  // 받지 못하면 목록의 모든 가게와 비교하고, 이웃 안내는 못 한다고 알린다
  try {
    names ??= fetch('/neighbours.json', { signal: AbortSignal.timeout(6000) }).then((r) => (r.ok ? r.json() : Promise.reject()));
    const N = await names;
    return { names: [...N[x.u][0]], beside: N[x.u][1] };
  } catch {
    names = null;
    return { ...all, lost: true, blind: true };
  }
};

/** 저장한 가게가 새 회차에서 더 언급됐는지 덜 언급됐는지 */
export const change = (d, x) => {
  if (!d.week || d.week >= week) return '';
  if (!x.of) return 'gone';
  return x.said === d.said ? 'same' : x.said > d.said ? 'up' : 'down';
};
/** 저장할 때 함께 적어 두는 값. 다음 회차와 비교한다 */
export const record = (x) => ({ s: x.s, ...(x.u ? { u: x.u, said: x.said, of: x.of, week } : {}) });
