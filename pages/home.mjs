// 첫 화면 /
import { name, floor, hue } from '../src/words.js';
import { e, json, num, len, day, head, block, told, proof, shopLink, shopOf, questionOf } from './html.mjs';
import * as D from './data.mjs';
import { PHOTO, scene, hundred } from './parts.mjs';

const { FACT, AROUND, PAGES, WEEK, STREET, star, hidden: H, real } = D;
const S = FACT.sign;

const gift = `<section id="gift" class="gift" hidden>
<h2></h2><ul></ul><p id="at" hidden></p>
<button type="button" id="gofind" class="main"></button>
<button type="button" id="cal" class="soft" hidden>Add to my calendar</button>
<button type="button" id="take">Keep for later</button>
</section>`;

const street = `<div class="street">
<p class="top"><b>Find the Door</b><a id="back" href="#doors" hidden>Your doors</a><a id="kor" href="/ko/" lang="ko" hreflang="ko">한국어</a></p>
<header><h1>Hold up your phone. Only your door lights up.</h1></header>
<form id="go"><label for="name">Which place are you looking for?</label>
<div class="ask"><input id="name" aria-describedby="tip" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="24" placeholder="Nanpo or 난포"><button class="main">Find</button></div>
<p id="tip" aria-live="polite">Any shop works if you paste its Korean name.</p><ul id="hits" class="hits"></ul></form>
${scene('A night street in Daejeon with a dozen Korean shop signs')}
<p id="who1">Looking for <strong lang="ko">${STREET.signs[0].ko}</strong>? Only its sign stays lit.</p>
<p id="say" aria-live="polite" hidden></p>
<div class="two"><button type="button" id="light" class="main" hidden>Light it up</button><button type="button" id="next">Try it on another sign</button></div>
<p id="proof" class="cred" hidden></p>
<div class="gap"><p>AI recommended <a href="#block">${name(H.x.sign)}</a> ${H.o.named} times and never gave its address. ${H.o.n} other places are within ${AROUND.r} metres.</p>
<p class="links"><a href="${shopOf(H.x)}">${name(H.x.sign)} on GenRank.com</a><a href="${questionOf(H.p)}">${e(H.p.en)} answers, ${day(WEEK)}</a></p></div>
<p class="cred">The frames and letters are what our sign reader got from this photo. In a real street it reads your camera, on your phone. <a href="${PHOTO}">Photo: Aatu Dorochenko</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>, cropped.</p>
</div>`;

const { tall, cells } = D.wall;
const cell = (w, n) => {
  const on = w === H;
  const cls = [`f${on ? 0 : [1, 3, 0][n % 3]}`, w === tall && 'tall', on && 'on'].filter(Boolean).join(' ');
  const text = w === tall ? [...w.x.sign].join('<br>') : e(w.x.sign);
  return `<button type="button" class="${cls}" data-s="${e(w.x.sign)}" data-hue="${on ? hue(w.x.sign) : ''}" aria-pressed="${on}" aria-label="${name(w.x.sign)}"><span lang="ko" style="--n:${len(w.x.sign)}">${text}</span></button>`;
};
const picker = `<div class="street pickup">
<header><h2>Or start from a place AI recommends</h2></header>
<div class="wall" id="wall">${cells.map(cell).join('')}</div>
<section class="pick" aria-live="polite">
<div><h2 id="who">${name(H.x.sign)}</h2><p id="where">${[H.p.en, floor(H.x.floor)].filter(Boolean).join(', ')}</p></div>
<button type="button" id="save" aria-pressed="false">Save</button>
<p id="told" class="links">${proof(H.p, H.x)}${shopLink(H.x)}</p>
<button type="button" id="find" class="main">Find ${name(H.x.sign)} with my camera</button>
<div class="also"><a id="more" href="${H.x.path}">Show a taxi driver</a><button type="button" id="practice">Practice on a drawing</button></div>
</section></div>
<div class="state" id="state" data-is="wait"><p role="status">Checking for a newer edition than ${day(WEEK)}.</p><button type="button" id="again" hidden>Try again</button></div>`;

const neighbours = `<section class="crowd" id="block">
<h2>${H.o.n + 1} names within ${AROUND.r}&nbsp;metres. One is ${name(H.x.sign)}.</h2>
<p>These are the restaurants, cafes and bars registered around its door in ${e(H.p.en)}. Find <strong lang="ko">${e(H.x.sign)}</strong> yourself, or light it up.</p>
${block({
  sign: H.x.sign,
  names: H.o.names,
  hint: 'Tap any name to see how it reads in English letters.',
  light: `Light up ${name(H.x.sign)}`,
  label: `${H.o.n + 1} places to eat or drink around ${name(H.x.sign)}`,
})}
<p class="links"><a href="${H.x.path}">About this door</a><a href="${shopOf(H.x)}">${name(H.x.sign)} on GenRank.com</a><a href="${questionOf(H.p)}">Named ${H.o.named} times, ${day(S.from)} to ${day(S.to)}</a></p>
</section>`;

const photo = !real
  ? ''
  : `<section class="real"${real.shown ? '' : ' hidden'}>
<h2>A real door in Gangneung</h2>
<p>${name(real.x.sign)} is a cafe that AI recommends there. We gave the reader this street photo and its name. It read the painted sign and turned the rest grey.</p>
<figure><img src="/real-lit.jpg" width="1280" height="853" loading="lazy" alt="A two-storey house in grey. Only its shop sign, ${e(real.x.sign)}, is in colour with a yellow frame."></figure>
<button type="button" id="real" class="line">Run it on this photo yourself</button>
<p class="links"><a href="${questionOf(real.p)}">${told(real.p, real.x)}, four weeks to ${day(WEEK)}</a><a href="${shopOf(real.x)}">${name(real.x.sign)} on GenRank.com</a><a href="${real.x.path}">About this door</a><a href="${real.photo}">Photo: Choe Kwangmo, 2016, CC0</a></p>
</section>`;

const mine = `<section id="doors"><h2>Your doors</h2>
<p id="empty">Save a place and it waits here. Every Sunday we show whether AI names it more or less. When you find its sign, your photo of it stays here. All of it is kept on this phone only.</p>
<ul id="mine" class="mine"></ul>
<button type="button" id="send" hidden>Send this list to my travel partner</button></section>`;

const news = !D.fresh.length
  ? ''
  : `<section class="new"><h2>New names this week</h2>
<p>In the edition of ${day(WEEK)} and in no earlier answer we have read. The next edition comes on Sunday.</p>
<ul class="tiles">${D.fresh
      .slice(0, 4)
      .map(
        ({ p, x }, n) =>
          `<li><a class="plate c${n % 6}" href="${x.path}"><strong lang="ko">${e(x.sign)}</strong></a><a href="${x.path}">${name(x.sign)}</a><span>${e(p.en)}</span><a class="count" href="${questionOf(p)}">${x.said} of ${p.of} answers</a></li>`,
      )
      .join('')}</ul></section>`;

const where = `<section class="where"><h2>Not sure where to go? Start from what AI recommends</h2>
<nav class="areas" aria-label="Areas">${['Seoul', 'Busan', 'Beyond']
  .map(
    (g) =>
      `<div><h3>${g === 'Beyond' ? 'Other cities' : g}</h3><ul>${D.areas
        .filter((a) => a.group === g)
        .map(
          (a) =>
            `<li><strong><b lang="ko">${e(a.ko)}</b>${e(a.en)}</strong><a href="${a.slug}/korean-food/">Korean food</a><a href="${a.slug}/cafes/">Cafes</a></li>`,
        )
        .join('')}</ul></div>`,
  )
  .join('')}</nav></section>`;

// 센 결과는 /facts/ 에 모으고, 첫 화면에는 한 가지만 보여 준다
const why = `<section class="why" id="why">
<h2>AI gave no address ${num(AROUND.named - AROUND.addr)} times out of ${num(AROUND.named)}</h2>
${hundred('Korean buildings carry a blue number plate like these. One plate is one in a hundred times AI named a place. Filled: it also gave an address or a map link.')}
<p><a href="/facts/">What we counted in ${S.answers} AI answers</a></p></section>`;

const footer = `<footer>출처: <a href="${questionOf(star.p)}">GenRank.com</a>, edition ${day(WEEK)}. AI mentions, not a quality rating. Address, floor and neighbours: Small Enterprise and Market Service, commercial district data. A place that has closed can stay in those records for a while. Built with AI tools. Sign reading: PaddleOCR PP-OCRv5 and ONNX Runtime, running on your phone. <a href="m/licences.txt">Licences</a></footer>`;

// 이름 찾기에 쓰는 목록: [간판, 언급 횟수, 층, 주소, GenRank.com 이름]
export const search = {
  week: WEEK,
  real: real ? { s: real.x.sign, others: real.others } : null,
  pages: PAGES.map((p) => ({
    en: p.en,
    ko: p.ko,
    of: p.of,
    src: questionOf(p),
    places: p.places.map((x) => [x.sign, x.said, x.floor, x.path, x.gr]),
  })),
};

export const home = () =>
  head({
    title: 'Find the Door: your phone lights up the right Korean sign',
    text: 'Standing in a Korean street and cannot read the signs? Tap a name, hold up your phone, and every sign goes grey except yours.',
    path: '/',
    og: 'home',
    cls: 'home',
  }) +
  `<main>
${[gift, street, picker, neighbours, news, mine, photo, where, why].join('\n')}
${footer}
</main>
<script type="application/json" id="signs">${json(STREET)}</script>
<script type="application/json" id="all">${json(search)}</script>
<script type="module" src="/home.js"></script>
</body></html>`;
