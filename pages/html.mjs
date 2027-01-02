// 모든 화면이 같이 쓰는 것: 주소, 날짜, GenRank.com 링크, <head>
import { name } from '../src/words.js';

export const BASE = (process.env.BASE || 'https://example.invalid').replace(/\/$/, '');

const SAFE = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const e = (s) => String(s).replace(/[&<>"]/g, (c) => SAFE[c]);
export const json = (x) => JSON.stringify(x).replace(/</g, '\\u003c');
export const num = (n) => n.toLocaleString('en');
export const len = (s) => [...s].length;

const MONTHS = 'January February March April May June July August September October November December'.split(' ');
// '2026-12-27' → '27 December 2026' / '2026년 12월 27일'
export const day = (w) => `${+w.slice(8)} ${MONTHS[w.slice(5, 7) - 1]} ${w.slice(0, 4)}`;
export const kday = (w) => `${w.slice(0, 4)}년 ${+w.slice(5, 7)}월 ${+w.slice(8)}일`;

// GenRank.com 으로 가는 주소: 질문 화면과 가게 화면
export const GENRANK = 'https://www.genrank.com/ko-kr';
export const question = (cat, region) => `${GENRANK}/q/${cat}--${region}`;
export const questionOf = (p) => question(p.cat, p.region);
export const shopOf = (x) => `${GENRANK}/e/${encodeURIComponent(x.gr)}`;

// "Named in 14 of 24 AI answers" 처럼 숫자를 적은 글이 곧 근거로 가는 링크다
export const told = (p, x) => `Named in ${x.said} of ${p.of} AI answers`;
export const proof = (p, x) =>
  `<a id="src" href="${questionOf(p)}"><span id="said">${told(p, x)}</span>, four weeks to ${day(p.week)}</a>`;
export const shopLink = (x) => `<a id="shop" href="${shopOf(x)}">${name(x.sign)} on GenRank.com</a>`;

const FONT =
  'https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Do+Hyeon&family=Song+Myung&family=IBM+Plex+Sans+KR:wght@400;600&display=swap';

// 한국어 휴대폰이면 한국어 체험부터 보여 준다.
// 받은 가게 링크, 저장한 가게가 있는 사람, 영어를 고른 사람은 그대로 둔다
const TO_KOREAN = `<script>try{if(/^ko/i.test(navigator.language)&&!location.hash&&!localStorage.doors&&localStorage.lang!=='en')location.replace('/ko/')}catch{}</script>`;

/** 화면마다 다른 제목, 설명, 대표 주소, 공유 그림을 첫 HTML 에 넣는다 */
export function head({ title, text, path, og, cls, lang = 'en', extra = '' }) {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${e(title)}</title>
<meta name="description" content="${e(text)}">
<link rel="canonical" href="${BASE}${path}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(text)}">
<meta property="og:url" content="${BASE}${path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Find the Door">
<meta property="og:image" content="${BASE}/og/${og}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1c2023">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/icon-192.png">
<link rel="apple-touch-icon" href="/icon-192.png">
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/phone.css" media="(max-width: 859px)">
<link rel="stylesheet" href="/wide.css" media="(min-width: 860px)">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONT}">
${extra}</head>${path === '/' ? TO_KOREAN : ''}
<body class="${cls}">
`;
}

/**
 * 이웃 간판 벽: 문 앞 50m 안에 등록된 식당, 카페, 술집의 이름과 찾는 가게 하나.
 * 처음에는 모두 켜져 있고, 단추를 누르면 찾는 이름만 남는다(src/block.js)
 */
export function block({ sign, names, light, hint, label }) {
  // 찾는 가게는 가운데쯤 둔다. 이름으로 정하므로 다시 만들어도 같은 곳이다
  const at = Math.floor(names.length * 0.35) + (sign.charCodeAt(0) % Math.max(1, Math.ceil(names.length * 0.3)));
  const all = [...names.slice(0, at), sign, ...names.slice(at)];
  const cells = all.map(
    // 셋 중 둘은 흰색과 아이보리, 나머지는 거리에서 흔한 진한 간판
    (n, i) => `<li class="c${i === at ? 3 : [4, 1, 0, 1, 4, 3, 1, 4, 5, 1, 4, 2, 1][i % 13]}"${i === at ? ' data-you' : ''}>${e(n)}</li>`,
  );
  return `<div class="block" data-sign="${e(sign)}">
<ul lang="ko" aria-label="${e(label)}">${cells.join('')}</ul>
<p class="block-say" aria-live="polite">${hint}</p>
<button type="button" class="main">${light}</button>
</div>`;
}
