// 지역 목록 /seongsu/korean-food/
import { name, floor, cap } from '../src/words.js';
import { BASE, e, json, day, head, proof, shopLink, shopOf, questionOf } from './html.mjs';
import { PAGES, kinds } from './data.mjs';
import { actions, sign, footer, dialog } from './shop.mjs';

const row = (p) => (x, n) => {
  const notes = [floor(x.floor), x.new ? 'New this week' : ''].filter(Boolean).join(', ');
  const panel = `<section id="panel" hidden>${sign(x)}${actions(x)}
<p class="links">${proof(p, x)}${shopLink(x)}<a id="page" href="${x.path}">All about this door</a></p></section>`;
  return `<li><button aria-expanded="false"><strong lang="ko">${e(x.sign)}</strong><span>${name(x.sign)}</span>${notes ? `<em>${notes}</em>` : ''}</button><a class="count" href="${shopOf(x)}" aria-label="${name(x.sign)} on GenRank.com, ${x.said} of ${p.of} answers"><b>${x.said}</b> of ${p.of}</a>${n ? '' : panel}</li>`;
};

export function area(p) {
  const kind = kinds[p.kind];
  const other = PAGES.find((x) => x.slug === p.slug && x.kind !== p.kind);
  const path = `/${p.slug}/${p.kind}/`;
  const title = `${p.en} ${kind}: read the Korean sign, find the door`;
  const list = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    itemListElement: p.places.map((x, n) => ({
      '@type': 'ListItem',
      position: n + 1,
      name: `${x.ko} (${name(x.sign)})`,
      url: BASE + x.path,
    })),
  };
  const data = { en: p.en, of: p.of, src: questionOf(p), when: day(p.week), week: p.week, places: p.places };
  return (
    head({
      title,
      text: `${p.places.length} ${p.kind === 'cafes' ? 'cafes' : 'restaurants'} AI names when people ask in Korean about ${p.en}. See each Korean sign, which floor it is on, and an address card for your taxi driver.`,
      path,
      og: `${p.slug}-${p.kind}`,
      cls: 'one',
      extra: `<script type="application/ld+json">${json(list)}</script>\n`,
    }) +
    `<main>
<header><p class="crumb"><a href="/">Find the Door</a><a href="../${other.kind}/">${cap(kinds[other.kind])} in ${e(p.en)}</a></p>
<h1>${e(p.en)} ${kind} that AI recommends</h1>
<p>Tap the place you are going to. When you are close, your camera picks out its sign.</p></header>
<nav aria-label="Places"><p class="key"><span>Most named first</span><a href="${questionOf(p)}">AI answers, four weeks to ${day(p.week)}</a></p>
<ol class="list" id="list">${p.places.map(row(p)).join('\n')}</ol>
<p class="fact">AI services were asked “<a href="${questionOf(p)}" lang="ko">${e(p.q)}</a>” for four weeks, up to ${day(p.week)}. Each number opens that shop on GenRank.com. A new edition comes every Sunday.</p></nav>
${footer(p)}
</main>${dialog}
<script type="application/json" id="data">${json(data)}</script>
<script type="module" src="/app.js"></script>
</body></html>`
  );
}
