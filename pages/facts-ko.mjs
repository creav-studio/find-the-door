// 센 결과의 한국어 화면 /ko/facts/
import { e, num, kday, head, question } from './html.mjs';
import * as D from './data.mjs';
import { dots, hundred } from './parts.mjs';

const { FACT, AROUND } = D;
const S = FACT.sign;
const U = FACT.up;
const ask = (key, week) =>
  `<a href="${question(...key.split('--'))}">GenRank.com ${e(D.page(key).ko)} 답변, ${kday(week)}</a>`;
const until = S.to.slice(0, 4) === S.from.slice(0, 4) ? kday(S.to).slice(6) : kday(S.to);

const quote = AROUND.quote;
const why = `<section class="why">
<h2>AI는 ${num(AROUND.named)}번 가운데 <span class="tie">${num(AROUND.named - AROUND.addr)}번</span> 주소를 말하지 않았습니다</h2>
${hundred('번호판 하나가 AI가 가게를 말한 100번 중 한 번입니다. 채운 것만 주소나 지도 링크가 있었습니다.', true)}
<p>주소도 지도 링크도 없었던 횟수입니다. 화면에 있는 가게 ${AROUND.seen}곳 중 ${AROUND.never}곳은 ${kday(S.from)} 뒤로 한 번도 알려 준 적이 없습니다. 가게 절반은 ${AROUND.r}m 안에 다른 식당과 카페가 ${AROUND.mid}곳 이상 있고, ${AROUND.many}곳은 20곳 이상입니다.</p>
<p><b>${D.lost}곳은 둘 다 해당합니다.</b> AI가 주소를 한 번도 알려 주지 않았고, 문 앞 ${AROUND.r}m에 다른 이름이 20개 이상 있습니다. 근처에 도착해도 어느 문인지 알기 어렵습니다.</p>
<p>AI가 가게를 말한 것은 모두 ${num(S.names)}번이고, 답변 본문에서 이름을 다시 찾지 못한 ${num(S.names - AROUND.named)}번은 뺐습니다.</p>
${
  quote
    ? `<ul class="proof"><li><strong>${e(quote.sign)}</strong> <q>${e(quote.ko)}</q><span>AI가 추천하면서 한 말입니다. 이 답변에도 주소는 없습니다.</span> ${ask(quote.q, quote.week)}</li></ul>`
    : ''
}
<h3>가게 이름은 ${num(S.names)}번, <span class="tie">간판은 ${S.n}번</span> 말했습니다</h3>
<figure class="night">${dots(`AI 답변 ${S.answers}개 가운데 간판을 말한 답변 ${S.lit.length}개`)}<figcaption>표시 하나가 AI 답변 하나입니다. 켜진 ${S.lit.length}개만 간판을 말했습니다.</figcaption></figure>
<p>${S.none === S.n ? `${S.n}번 모두` : `그 가운데 ${S.none}번은`} 간판이 없거나 거의 없다는 말이었습니다. ${kday(S.from)}부터 ${until}까지 답변 ${S.answers}개를 모두 셌습니다.</p>
<ul class="proof">${S.show.map((x) => `<li><strong>${e(x.name)}</strong> <q>${e(x.quote)}</q> ${ask(x.q, x.week)}</li>`).join('')}</ul>
<p>층을 아는 가게 ${U.known}곳 가운데 ${U.up}곳은 1층이 아닙니다. AI는 이 가게들을 ${num(U.told.times)}번 말하면서 ${num(U.told.silent)}번은 몇 층인지 말하지 않았습니다. 그런 가게는 위나 지하를 보라고 알려 줍니다.</p>
</section>`;

export const factsKo = () =>
  head({
    title: `AI 답변 ${S.answers}개에서 센 가게 주소와 간판: Find the Door`,
    text: `AI는 한국 가게를 ${num(S.names)}번 말하면서 간판은 ${S.n}번 말했습니다. 숫자마다 GenRank.com 질문으로 이어집니다.`,
    path: '/ko/facts/',
    og: 'ko',
    cls: 'home ko facts',
    lang: 'ko',
  }) +
  `<main>
<header class="lead"><p class="crumb"><a href="/ko/">Find the Door</a><a href="/facts/" lang="en" hreflang="en">English</a></p>
<h1>AI는 맛집을 알려 주지만 <span class="tie">어느 문인지는</span> 말하지 않습니다</h1>
<p>GenRank.com의 답변 ${S.answers}개를 읽고, 빠진 것을 셌습니다.</p></header>
${why}
<footer>출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a>, ${kday(S.from)}부터 ${until}까지. AI 답변에 나온 횟수이며 품질 순위가 아닙니다. 주소, 층, 주변 가게: 소상공인시장진흥공단 상가 정보.</footer>
</main></body></html>`;
