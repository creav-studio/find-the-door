// 센 결과 /facts/: 답변을 모두 읽고 센 것과, 숫자마다 근거가 된 GenRank.com 질문
import { name, floor } from '../src/words.js';
import { e, num, day, head, question, questionOf } from './html.mjs';
import * as D from './data.mjs';
import { dots, hundred } from './parts.mjs';

const { FACT, AROUND, PAGES } = D;
const S = FACT.sign;
const U = FACT.up;
const A = FACT.away;
const ask = (key, text) => `<a href="${question(...key.split('--'))}">${text}</a>`;
const spot = (key) => e(D.page(key).en);

const share = { 2: 'two', 3: 'three', 4: 'four', 5: 'five' }[Math.round(U.known / U.up)];
const quote = AROUND.quote;
const proofs = (list) => `<ul class="proof">${list.join('')}</ul>`;
const why = `<section class="why">
<h2>AI gave no address ${num(AROUND.named - AROUND.addr)} times out of ${num(AROUND.named)}</h2>
${hundred('One plate is one in a hundred times AI named a place. Filled: it also gave an address or a map link.')}
<p>That is no address and no map link. ${AROUND.never} of the ${AROUND.seen} places here never got one since ${day(S.from)}. Half of them have ${AROUND.mid} or more other places within ${AROUND.r} metres, and ${AROUND.many} have 20 or more.</p>
<p><b>${D.lost} places have both problems.</b> AI has never given an address for them, and 20 or more other names share the ${AROUND.r} metres around the door. You can arrive and still not know which door it is.</p>
<p>AI named a place ${num(S.names)} times in all. We left out ${num(S.names - AROUND.named)} where the answer spells the name in a way we could not find again in its text.</p>
${
  quote
    ? proofs([
        `<li><strong lang="ko">${e(quote.sign)}</strong> <q lang="ko">${e(quote.ko)}</q> <span>${e(quote.en)}. That is AI recommending it, with no address.</span> ${ask(quote.q, `${spot(quote.q)}, ${day(quote.week)}`)}</li>`,
      ])
    : ''
}
<h3>The hardest doors this week</h3>
<p>AI recommends them without an address or a map link, and the street around them is full.</p>
<ul class="near hard">${D.hard
  .map(
    (v) =>
      `<li><a href="${v.x.path}"><strong lang="ko">${e(v.x.sign)}</strong><span>${[name(v.x.sign), e(v.p.en), floor(v.x.floor)].filter(Boolean).join(', ')}</span></a><small><b>${v.o.n}</b> others in ${AROUND.r} m<br><a href="${questionOf(v.p)}">named ${v.o.named} times</a></small></li>`,
  )
  .join('')}</ul>
<h3>AI named a place ${num(S.names)} times. It mentioned the sign ${S.n} times.</h3>
<figure class="night">${dots(`${S.answers} AI answers, ${S.lit.length} of them mention a shop sign`)}<figcaption>One mark is one AI answer, oldest first. Lit: the ${S.lit.length} that mention a shop’s sign.</figcaption></figure>
<p>${S.none === S.n ? 'Every time' : `${S.none} times`}, it was to say there is no sign, or hardly one. We counted this in all ${S.answers} answers behind this site, ${day(S.from)} to ${day(S.to)}.</p>
${proofs(
  S.show.map(
    (x) =>
      `<li><strong lang="ko">${e(x.name)}</strong> <q lang="ko">${e(x.quote)}</q> <span>${e(x.en)}</span> ${ask(x.q, `${spot(x.q)}, ${day(x.week)}`)}</li>`,
  ),
)}
<h3>One door in ${share} is not at street level</h3>
<p>Shop records give a floor for ${U.known} of the places AI named here. ${U.up} are upstairs or in a basement. AI named those ${num(U.told.times)} times, and ${num(U.told.silent)} times it did not say which floor. We tell you when to look up.</p>
<ul class="tower" style="--max:${Math.max(...D.floors.map((v) => v[1]))}">${D.floors
  .map(
    ([t, n]) =>
      `<li${t === 'Street level' ? ' class="ground"' : ''}><span>${t}</span><i style="--w:${n}"></i><b>${n}</b></li>`,
  )
  .join('')}</ul>
<h3>The right name in the wrong city</h3>
<p><strong lang="ko">${e(A.name)}</strong> (${name(A.name)}) has one registered address, in ${ask(A.home, spot(A.home))}. AI also recommended it in ${A.places.length} other areas, namely ${A.places
  .map((x) => ask(x.q, spot(x.q)))
  .join(', ')
  .replace(/, ([^,]*)$/, ' and $1')}. We leave out a name like that unless its address checks out.</p>
<details><summary>The ${PAGES.length} questions behind these numbers</summary>
<p>Each one opens on GenRank.com, where you can read the answers.</p>
<ol class="asked">${PAGES.map(
  (p) =>
    `<li><a href="${questionOf(p)}" lang="ko">${e(p.q)}</a><small>${e(p.en)}, ${D.kinds[p.kind]}, ${p.of} answers</small></li>`,
).join('')}</ol></details></section>`;

const footer = `<footer>출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a>, ${day(S.from)} to ${day(S.to)}. AI mentions, not a quality rating. Address, floor and neighbours: Small Enterprise and Market Service, commercial district data.</footer>`;

export const facts = () =>
  head({
    title: `What ${S.answers} AI answers say about finding a door in Korea`,
    text: `AI named Korean cafes and restaurants ${num(S.names)} times and mentioned a shop sign ${S.n} times. Every number links to its question on GenRank.com.`,
    path: '/facts/',
    og: 'home',
    cls: 'home facts',
  }) +
  `<main>
<header class="lead"><p class="crumb"><a href="/">Find the Door</a><a href="/ko/facts/" lang="ko" hreflang="ko">한국어</a></p>
<h1>AI tells you where to eat, not which door it is</h1>
<p>We read ${S.answers} answers on GenRank.com, ${day(S.from)} to ${day(S.to)}, and counted what they leave out.</p></header>
${why}
${footer}
</main></body></html>`;
