// 쪽마다 1200×630 공유 그림. src/og/ 에 저장
import P from 'puppeteer-core';
import fs from 'node:fs';
import { roman } from './src/roman.js';
const PG = JSON.parse(fs.readFileSync('./src/pages.json')),
  cap = (s) => s[0].toUpperCase() + s.slice(1),
  O = './src/og/';
fs.mkdirSync(O, { recursive: true });
const b = await P.launch({ executablePath: process.env.CHROME, headless: true });
const p = await b.newPage();
await p.setViewport({ width: 1200, height: 630 });
const html = (big, sub, g, on) =>
  `<!doctype html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Do+Hyeon&family=Song+Myung&family=IBM+Plex+Sans+KR:wght@400;600&display=block"><style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:470px 1fr;font-family:"IBM Plex Sans KR";color:#17201c;background:#fff}.l{padding:56px 36px 48px 52px;display:flex;flex-direction:column}h1{font-size:54px;line-height:1.12;letter-spacing:-.02em;margin:0;font-weight:600}p{font-size:27px;line-height:1.4;margin:24px 0 0;color:#5b6660}.b{margin-top:auto;font-weight:600;font-size:26px}.g{background:#24282c;padding:24px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.g span{background:#3d4246;color:#a9afb3;display:grid;place-items:center;white-space:nowrap;overflow:hidden}.on{background:#0b5d3b!important;color:#fff!important;outline:9px solid #ffd84a}</style><div class=l><h1>${big}</h1><p>${sub}</p><div class=b>door.creav.kr</div></div><div class=g>${g.map((t, n) => `<span class="${n === 4 ? 'on' : ''}" style="font-family:'${['Do Hyeon', 'Song Myung', 'Black Han Sans'][n === 4 ? 2 : n % 3]}';font-size:${Math.min(n === 4 ? 92 : 50, ((n === 4 ? 205 : 190) / [...t].length) * 1.02)}px">${t}</span>`).join('')}</div>`;
const go = async (f, ...a) => {
  await p.evaluate(
    (h) => {
      document.body.innerHTML = h.slice(h.indexOf('</style>') + 8);
    },
    html(...a),
  );
  await p.evaluate(
    (t) =>
      Promise.race([
        Promise.all(
          ['Black Han Sans', 'Do Hyeon', 'Song Myung', 'IBM Plex Sans KR'].flatMap((f) =>
            [400, 600].map((w) => document.fonts.load(`${w} 50px "${f}"`, t)),
          ),
        ),
        new Promise((r) => setTimeout(r, 4000)),
      ]),
    a.flat().join(''),
  );
  await p.screenshot({ path: O + f, type: 'jpeg', quality: 86 });
};
await p.setContent(html('', '', [], 0), { waitUntil: 'load', timeout: 15000 }).catch(() => {});
const grid = (q, i) => {
  const o = [...q.places.filter((_, n) => n !== i).map((x) => x.sign), ...q.places[i].decoy].slice(0, 8);
  return [...o.slice(0, 4), q.places[i].sign, ...o.slice(4)];
};
const t = Date.now();
const h = PG.find((q) => q.slug === 'seongsu' && q.kind === 'korean-food');
await go(
  'home.jpg',
  'Hold up your phone. Only your door lights up.',
  'Find a Korean shop when you cannot read the signs.',
  grid(h, 0),
);
for (const q of PG) {
  const i = Math.max(
    0,
    q.places.findIndex((x) => x.sign.length < 6),
  );
  await go(
    `${q.slug}-${q.kind}.jpg`,
    `${q.en}<br>${q.kind === 'cafes' ? 'cafes' : 'Korean food'}`,
    `Which sign is ${cap(roman(q.places[i].sign))}? Your camera finds it.`,
    grid(q, i),
  );
}
console.log(PG.length + 1, '장', Date.now() - t, 'ms');
await b.close();
