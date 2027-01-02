// src/*.json 을 읽어 화면에 쓸 것만 고른다
import fs from 'node:fs';
import { roman } from '../src/roman.js';
import { alike, nextDoor } from '../src/match.js';
import { len } from './html.mjs';

export const read = (f) => JSON.parse(fs.readFileSync('src/' + f, 'utf8'));
export const PAGES = read('pages.json'); // 지역 17곳 × 카페, 한식
export const FACT = read('fact.json');
export const AROUND = read('around.json');
export const STREET = read('street.json'); // 첫 화면 거리 사진의 간판 위치
export const WEEK = PAGES[0].week;
export const kinds = { cafes: 'cafes', 'korean-food': 'Korean food' };
export const page = (key) => PAGES.find((p) => `${p.cat}--${p.region}` === key);
export const around = (x) => AROUND.each[x.sign + '|' + x.addr];

// 가게마다 주소를 하나씩 준다: /seongsu/korean-food/nanpo/
for (const p of PAGES) {
  const used = new Set();
  for (const x of p.places) {
    const base = roman(x.sign)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    x.path = `/${p.slug}/${p.kind}/${slug}/`;
  }
}
export const areas = [...new Map(PAGES.map((p) => [p.slug, p])).values()];

const metres = (a, b) =>
  Math.hypot((a.lat - b.lat) * 111320, (a.lng - b.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180));
/** 같은 지역의 다른 가게를 가까운 순서로 */
export function nearest(p, x) {
  const seen = new Set([x.sign]);
  return PAGES.filter((o) => o.slug === p.slug)
    .flatMap((o) => o.places.map((y) => ({ y, m: metres(x, y) })))
    .sort((a, b) => a.m - b.m)
    .filter((v) => !seen.has(v.y.sign) && seen.add(v.y.sign));
}

// 보이면 거의 다 온 것으로 볼 이웃. 전국에 같은 이름이 있는 것은 collect/around.py 가 뺐고(only),
// 여기서는 화면에 있는 가게와 그 이웃 가운데 100m 넘게 떨어진 곳의 비슷한 이름까지 뺀다
export const landmarks = (() => {
  const letters = (s) => [...new Set(s.replace(/[^가-힣A-Za-z]/g, '').toLowerCase())];
  const index = new Map(); // 글자 → 그 글자가 든 이름과 그 이름이 있는 곳
  const spots = new Map();
  for (const p of PAGES)
    for (const x of p.places)
      for (const s of [x.sign, ...around(x).names]) {
        if (!spots.has(s)) {
          spots.set(s, []);
          for (const c of letters(s)) index.set(c, [...(index.get(c) || []), s]);
        }
        spots.get(s).push(x);
      }
  const twins = new Map();
  const same = (s) => {
    if (!twins.has(s))
      twins.set(
        s,
        [...new Set(letters(s).flatMap((c) => index.get(c)))].filter((o) => alike(o, s) >= 0.85),
      );
    return twins.get(s);
  };
  return (x) =>
    around(x).only.filter(
      (s) => s !== x.sign && nextDoor([s], [s], x.sign) && !same(s).some((o) => spots.get(o).some((y) => metres(x, y) > 100)),
    );
})();

// 이름을 적는 곳에 보기로 보여 주는 가게
const starPage = PAGES.find((p) => p.slug === 'seongsu' && p.kind === 'korean-food');
export const star = { p: starPage, x: starPage.places[0] };

// 전국 체인은 새 이름으로 보여 주지 않는다
const CHAIN = /스타벅스|투썸|이디야|메가|컴포즈|빽다방|할리스|폴바셋|파스쿠찌|커피빈/;
// 이번 회차에 처음 나온 가게. 지역마다 하나씩, 많이 언급된 순서
export const fresh = (() => {
  const slugs = new Set();
  return PAGES.flatMap((p) => p.places.filter((x) => x.new && !CHAIN.test(x.sign)).map((x) => ({ p, x })))
    .sort((a, b) => b.x.said - a.x.said)
    .filter((v) => !slugs.has(v.p.slug) && slugs.add(v.p.slug))
    .slice(0, 8);
})();

// 찾기 힘든 문: 네 번 넘게 추천하면서 주소도 지도도 준 적 없는 가게를 주변이 빽빽한 순서로
const unseen = new Set();
const hardest = PAGES.flatMap((p) => p.places.map((x) => ({ p, x, o: around(x) })))
  .filter((v) => v.o.named > 3 && !v.o.told)
  .sort((a, b) => b.o.n - a.o.n)
  .filter((v) => !unseen.has(v.x.sign) && unseen.add(v.x.sign));
export const hidden = hardest.find((v) => v.o.named > 4) || hardest[0];
export const hard = hardest.filter((v) => v !== hidden).slice(0, 5);

// 한 번도 주소를 알려 주지 않았고 문 앞에 다른 이름이 20곳 넘게 있는 가게
export const lost = Object.values(AROUND.each).filter((o) => o.named && !o.told && o.n >= 20).length;

// 이름 벽: 지역마다 가장 많이 언급된 이름을 하나씩. 위에서 이야기한 가게(hidden)를 켜 둔다
export const wall = (() => {
  const got = [];
  for (let n = 0; n < 3; n++)
    for (const p of PAGES) {
      const x = p.places[n];
      const fits = x && x !== hidden.x && len(x.sign) <= 5 && !x.sign.includes(' ');
      if (
        fits &&
        got.length < 12 &&
        p.slug !== hidden.p.slug &&
        !got.some((w) => w.p.slug === p.slug || w.x.sign === x.sign)
      )
        got.push({ p, x });
    }
  const tall = got.find((w) => len(w.x.sign) === 3);
  const flat = got.filter((w) => w !== tall);
  return { tall, cells: [flat[0], tall, flat[1], flat[2], hidden, ...flat.slice(3, 9)].filter(Boolean) };
})();

// 층: 같은 가게는 한 번만 센다
const known = [
  ...new Map(
    PAGES.flatMap((p) => p.places)
      .filter((x) => x.known)
      .map((x) => [x.sign + x.addr, x]),
  ).values(),
];
export const floors = [
  ['6th floor and up', (f) => +f > 5],
  ['5th floor', (f) => f === '5'],
  ['4th floor', (f) => f === '4'],
  ['3rd floor', (f) => f === '3'],
  ['2nd floor', (f) => f === '2'],
  ['Street level', (f) => !f],
  ['Basement', (f) => f === 'B'],
].map(([title, test]) => [title, known.filter((x) => test(x.floor)).length]);
if (floors.reduce((a, v) => a + v[1], 0) !== FACT.up.known) throw Error('층 수가 맞지 않음');

// 실제 거리 사진: 강릉 카페 답변에 나온 봉봉방앗간. 회차가 바뀌어 목록에서 빠지면 보여 주지 않는다
const realPage = page('places-cafes--gangneung');
const realShop = realPage.places.find((x) => x.sign === '봉봉방앗간');
export const real = realShop && {
  p: realPage,
  x: realShop,
  shown: fs.existsSync('src/moment.mp4'),
  others: [...realShop.decoy, ...realPage.places.map((y) => y.sign)],
  photo:
    'https://commons.wikimedia.org/wiki/File:2016%EB%85%84_4%EC%9B%94_%EA%B0%95%EC%9B%90%EB%8F%84_%EA%B0%95%EB%A6%89%EC%8B%9C_%EB%B4%89%EB%B4%89%EB%B0%A9%EC%95%97%EA%B0%84_DSC00109.jpg',
};
