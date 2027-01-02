// 가게 화면 /seongsu/korean-food/nanpo/
import { name, floor, look, cap } from '../src/words.js';
import { roman } from '../src/roman.js';
import { e, json, len, day, head, block, proof, shopLink, questionOf } from './html.mjs';
import { AROUND, FACT, around, nearest, kinds } from './data.mjs';

export const dialog = '<dialog id="dlg"><div class="card" id="card"></div></dialog>';
export const sign = (x) =>
  `<div class="sign" id="sign"><span lang="ko" style="font-size:72px">${e(x.sign)}</span></div>`;
const map = (x) => 'https://map.naver.com/p/search/' + encodeURIComponent(x.addr);
export const actions = (x) => `<div class="do">
<button class="main" id="find">Find this sign with my camera</button>
<button id="save" aria-pressed="false">Save</button>
<a id="map" target="_blank" rel="noopener" href="${map(x)}">Map</a>
<button id="driver">For a taxi</button>
<button id="hear">Hear it</button>
</div>`;
export const footer = (p) =>
  `<footer>출처: <a href="${questionOf(p)}">GenRank.com</a>, ${day(p.week)}. This is how often AI services named a place in four weeks, not a quality rating and not GenRank.com’s own order. Address, floor and neighbours: Small Enterprise and Market Service, commercial district data. A place that has closed can stay in those records for a while.</footer>`;

const times = (n) => (n === 1 ? 'once' : `${n} times`);
/** AI 가 이 가게를 말하면서 주소도 알려 주었나 */
function address(o) {
  if (!o.named) return '';
  // 위의 횟수는 GenRank 의 한 항목, 여기는 '난포 서울숲'처럼 다르게 적힌 이름까지 더한 횟수라 서로 다를 수 있다
  const since = `${o.named > 1 ? 'Counting other spellings, ' : ''}AI named it ${times(o.named)}`;
  if (!o.told) return `${since} and never gave an address or a map link.`;
  return o.told === o.named
    ? `${since}, always with an address or a map link.`
    : `${since}, but gave an address or a map link only ${times(o.told)}.`;
}

// 같은 이름도 간판마다 글씨가 다르다. 자주 보이는 네 가지를 글꼴로 보여 준다
const looks = (x) => `<section class="looks"><h2>How the letters can look</h2>
<p>One name, four kinds of sign. Read it from left to right or from top to bottom.</p>
<div class="four" lang="ko" style="--n:${[...x.sign].length}">
<span class="a">${e(x.sign)}</span><span class="v">${[...x.sign.replace(/ /g, '')].join('<br>')}</span><span class="b">${e(x.sign)}</span><span class="c">${e(x.sign)}</span>
</div>
<ol class="sounds">${[...x.sign]
  .filter((c) => /[가-힣]/.test(c))
  .map((c) => `<li><b lang="ko">${c}</b>${roman(c)}</li>`)
  .join('')}</ol></section>`;

const crowd = (p, x, o) => {
  if (o.names.length < 4) return '';
  const names = o.names.slice(0, 23);
  const all = names.length === o.names.length;
  return `<section class="crowd"><h2>The names around its door</h2>
<p>${all ? `All ${o.n}` : `The nearest ${names.length} of ${o.n}`} other restaurants, cafes and bars registered within ${AROUND.r} metres. If you see some of these, you are close. A similar name next door will not light up.</p>
${block({
  sign: x.sign,
  names,
  hint: 'Tap any name to see how it reads in English letters.',
  light: `Light up ${name(x.sign)}`,
  label: `${names.length} names around ${name(x.sign)}`,
})}</section>`;
};

const far = (m) => (m < 950 ? Math.max(50, Math.round(m / 50) * 50) + ' m' : (m / 1000).toFixed(1) + ' km');

export function shop(p, x) {
  const en = name(x.sign);
  const o = around(x);
  const near = nearest(p, x);
  const where = x.floor
    ? look(x.floor)
    : x.known
      ? 'Street level.'
      : 'Not on record. Check above and below the street too.';
  const others = o.n ? `${o.n} other ${o.n === 1 ? 'place' : 'places'}` : 'No other place';
  const data = {
    en: p.en,
    of: p.of,
    src: questionOf(p),
    when: day(p.week),
    week: p.week,
    around: o.names,
    places: [x],
    near: near.slice(0, 8).map((v) => v.y.sign),
  };
  return (
    head({
      title: `${en} (${x.sign}), ${p.en}: find the door`,
      text: `Which sign says ${x.sign}? See ${en} in ${p.en}${x.floor ? `, ${floor(x.floor).toLowerCase()}` : ''}, show the address to a taxi driver, and let your camera pick out the sign.`,
      path: x.path,
      og: `${p.slug}-${p.kind}`,
      cls: 'one door',
    }) +
    `<main>
<header><p class="crumb"><a href="/">Find the Door</a><a href="/${p.slug}/${p.kind}/">${e(p.en)} ${kinds[p.kind]}</a></p>
<h1 style="--w:${Math.max(...en.split(' ').map(len))}">${en}</h1><p>A ${p.kind === 'cafes' ? 'cafe' : 'Korean restaurant'} in ${e(p.en)}. This is how its name looks in Korean.</p>${x.floor ? `<p class="level">${where}</p>` : ''}</header>
<section>${sign(x)}${actions(x)}
<p class="links">${proof(p, x)}${shopLink(x)}</p>
<dl>${x.floor ? '' : `<dt>Floor</dt><dd>${where}</dd>`}
<dt>Around it</dt><dd>${others} to eat or drink within ${AROUND.r} m.</dd>
${o.named ? `<dt>Since ${day(FACT.sign.from).replace(/ \d{4}$/, '')}</dt><dd>${address(o)}</dd>` : ''}
<dt>Address</dt><dd lang="ko">${e(x.addr)}</dd>
${x.new ? `<dt>New</dt><dd>First named in the edition of ${day(p.week)}.</dd>` : ''}</dl></section>
${looks(x)}
${crowd(p, x, o)}
<section><h2>Other doors near here</h2><p class="fact">Distance is in a straight line.</p>
<ul class="near">${near
      .slice(0, 3)
      .map(
        (v) =>
          `<li><a href="${v.y.path}"><strong lang="ko">${e(v.y.sign)}</strong><span>${name(v.y.sign)}</span></a><small>${far(v.m)}</small></li>`,
      )
      .join('')}</ul></section>
${footer(p)}
</main>${dialog}
<script type="application/json" id="data">${json(data)}</script>
<script type="module" src="/app.js"></script>
</body></html>`
  );
}
