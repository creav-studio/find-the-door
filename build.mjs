// src/*.json → site/ 고정 HTML 469쪽. 쓰기: BASE=http://localhost:8080 node build.mjs
// 화면은 pages/ 에 하나씩 있다: home(첫 화면), korean(한국어), area(지역 목록), shop(가게), facts(센 결과)
import fs from 'node:fs';
import crypto from 'node:crypto';
import { BASE, head, json } from './pages/html.mjs';
import { PAGES, WEEK, around, landmarks, read } from './pages/data.mjs';
import { home } from './pages/home.mjs';
import { korean } from './pages/korean.mjs';
import { facts } from './pages/facts.mjs';
import { factsKo } from './pages/facts-ko.mjs';
import { area } from './pages/area.mjs';
import { shop } from './pages/shop.mjs';

const out = (file, text) => {
  fs.mkdirSync('site/' + file.replace(/[^/]*$/, ''), { recursive: true });
  fs.writeFileSync('site/' + file, text);
};
const COPY = [
  ...['style.css', 'phone.css', 'wide.css'],
  ...['home.js', 'ko.js', 'app.js', 'street.js', 'block.js', 'find.js', 'clip.js', 'eye.js', 'match.js'],
  ...['meet.js', 'doors.js', 'places.js', 'roman.js', 'words.js'],
  ...['street.jpg', 'real.jpg', 'moment.jpg', 'moment.mp4', 'icon-192.png', 'icon-512.png'],
];

fs.rmSync('site', { recursive: true, force: true }); // 빠진 가게의 옛 숫자가 남지 않게 새로 만든다
fs.mkdirSync('site', { recursive: true });
for (const f of COPY) if (fs.existsSync('src/' + f)) fs.copyFileSync('src/' + f, 'site/' + f);
fs.cpSync('src/m', 'site/m', { recursive: true }); // 간판 읽기 모델
fs.cpSync('src/og', 'site/og', { recursive: true }); // 공유 그림

out('index.html', home());
out('ko/index.html', korean());
out('facts/index.html', facts());
out('ko/facts/index.html', factsKo());
for (const p of PAGES) {
  out(`${p.slug}/${p.kind}/index.html`, area(p));
  for (const x of p.places) out(x.path.slice(1) + 'index.html', shop(p, x));
}
out(
  '404.html',
  head({
    title: 'Page not found: Find the Door',
    text: 'This page does not exist.',
    path: '/404.html',
    og: 'home',
    cls: 'one',
  }) +
    `<main><header><h1>Page not found</h1><p>This address does not exist. Places change every week. <a href="/">Go to the wall of signs</a> and start again.</p></header></main></body></html>`,
);

// 문 앞 이웃 이름: [켜지 않으려고 비교할 이름, 보이면 거의 다 왔다고 알릴 이름]
out('neighbours.json', json(Object.fromEntries(PAGES.flatMap((p) => p.places.map((x) => [x.path, [around(x).names, landmarks(x)]])))));

// tried, ok: 마지막으로 GenRank API 를 부른 날과 결과. 실패하면 화면에 알린다
const status = fs.existsSync('src/status.json') ? read('status.json') : {};
out('week.json', json({ week: WEEK, ...status }));

const urls = [
  '/',
  '/ko/',
  '/facts/',
  '/ko/facts/',
  ...PAGES.flatMap((p) => [`/${p.slug}/${p.kind}/`, ...p.places.map((x) => x.path)]),
];
const entries = urls.map((u) => `<url><loc>${BASE}${u}</loc><lastmod>${WEEK}</lastmod></url>`).join('');
out(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`,
);
out('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
out(
  'manifest.webmanifest',
  JSON.stringify({
    name: 'Find the Door',
    short_name: 'Find the Door',
    start_url: '/',
    display: 'standalone',
    background_color: '#1c2023',
    theme_color: '#1c2023',
    icons: [192, 512].map((n) => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })),
  }),
);

// 화면이나 코드가 바뀌면 휴대폰에 담아 둔 것도 새로 받는다
const id = crypto.createHash('sha1');
for (const f of ['index.html', 'ko/index.html', ...COPY.filter((f) => /\.(js|css)$/.test(f))])
  id.update(fs.readFileSync('site/' + f));
out('sw.js', fs.readFileSync('src/sw.js', 'utf8').replace('__BUILD__', id.digest('hex').slice(0, 10)));

out(
  '_headers',
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(self), microphone=(), geolocation=()
${process.env.TEST ? '  X-Robots-Tag: noindex\n' : ''}/m/*
  Cache-Control: public, max-age=604800
/sw.js
  Cache-Control: no-cache
/week.json
  Cache-Control: no-store
`,
);

// 지난 회차에 있던 가게 주소로 들어오면 그 지역 목록으로 보낸다
const now = new Set(urls);
const past = [...new Set([...read('past.json'), ...urls.filter((u) => u.split('/').length === 5)])].sort();
fs.writeFileSync('src/past.json', JSON.stringify(past));
const gone = past.filter((u) => !now.has(u));
out(
  '_redirects',
  gone
    .slice(-1900)
    .map((u) => `${u} ${u.split('/').slice(0, 3).join('/')}/ 302`)
    .join('\n') + '\n',
);
console.log(urls.length, '쪽 만듦, 옛 가게 주소', gone.length);
