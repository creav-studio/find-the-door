// 한국어 화면 /ko/
import { e, json, num, kday, head, block, question, questionOf, shopOf } from './html.mjs';
import * as D from './data.mjs';
import { PHOTO, scene, hundred } from './parts.mjs';
import { search } from './home.mjs';

const { FACT, AROUND, WEEK, STREET, star, hidden: H, real } = D;
const S = FACT.sign;
const ends = (w) => (w.charCodeAt(w.length - 1) - 44032) % 28 > 0; // 받침
const until = S.to.slice(0, 4) === S.from.slice(0, 4) ? kday(S.to).slice(6) : kday(S.to);

const street = `<div class="street">
<p class="top"><b>Find the Door</b><a id="eng" href="/" lang="en" hreflang="en">English</a></p>
<header><h1>외국인 친구는 <span class="tie">이 간판들을</span> 읽지 못합니다</h1>
<p id="who1">친구에게 <strong>${STREET.signs[0].ko}</strong>에서 만나자고 했다면, 친구 휴대폰에서는 그 간판만 켜집니다.</p></header>
${scene('한글 간판이 빽빽한 대전의 밤거리')}
<p id="say" aria-live="polite" hidden></p>
<div class="two"><button type="button" id="light" class="main" hidden>간판 켜기</button><a id="jump" class="main" href="#invite">가게 보내기</a><button type="button" id="next">다른 간판 켜 보기</button></div>
<p id="proof" class="cred" hidden></p>
<div class="gap"><p>AI는 ${e(H.p.ko)}의 <a href="#block">${e(H.x.sign)}</a>${ends(H.x.sign) ? '을' : '를'} ${H.o.named}번 추천하면서 주소는 한 번도 말하지 않았습니다. ${AROUND.r}m 안에 다른 가게가 ${H.o.n}곳 있습니다.</p>
<p class="links"><a href="${shopOf(H.x)}">GenRank.com ${e(H.x.sign)}</a><a href="${questionOf(H.p)}">${e(H.p.ko)} 답변, ${kday(WEEK)}</a></p></div>
<p class="cred">실제 거리에서는 휴대폰 카메라로 비춘 간판을 이렇게 읽습니다. <a href="${PHOTO}">사진: Aatu Dorochenko</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ko">CC BY-SA 4.0</a>. 잘라 냈습니다.</p>
</div>`;

const invite = `<section id="invite"><h2>외국인 친구에게 가게를 보내세요</h2>
<p>친구가 가게 앞에서 링크를 열고 휴대폰을 들면 거리는 회색이 되고 그 가게 간판만 켜집니다. 설치와 가입이 없습니다.</p>
<form id="send-form">
<label for="kname">만날 가게 이름</label>
<input id="kname" autocomplete="off" maxlength="24" placeholder="${e(star.x.sign)}" aria-describedby="note">
<select id="karea" aria-label="어느 지역 가게인가요" hidden></select>
<div class="ticket" id="ticket" aria-hidden="true"><small>친구 화면</small><strong id="tsign">${e(star.x.sign)}</strong><span id="tname"></span></div>
<p id="note" aria-live="polite">간판에 적힌 한글 이름을 그대로 적으세요.</p>
<label for="kwhen">만날 시간 (안 적어도 됩니다)</label>
<input id="kwhen" type="datetime-local" aria-describedby="kat">
<p id="kat" aria-live="polite">적으면 친구가 달력에 넣을 수 있고, 달력 알림에서 이 가게를 다시 엽니다.</p>
<button id="share" class="main">친구에게 링크 보내기</button>
<button type="button" id="try" class="line">내 카메라로 먼저 찾아 보기</button>
<a id="view" href="/" target="_blank" hidden>친구가 볼 화면 열기</a>
</form></section>`;

const neighbours = `<section class="crowd" id="block">
<h2>${AROUND.r}m 안에 이름 ${H.o.n + 1}개, <span class="tie">${e(H.x.sign)}은 하나</span></h2>
<p>AI는 ${e(H.p.ko)}의 ${e(H.x.sign)}${ends(H.x.sign) ? '을' : '를'} ${H.o.named}번 추천하면서 주소는 한 번도 말하지 않았습니다. 아래는 그 문 앞 ${AROUND.r}m 안에 등록된 식당, 카페, 술집입니다. 한글을 읽는 사람도 찾는 데 시간이 걸립니다.</p>
${block({
  sign: H.x.sign,
  names: H.o.names,
  hint: `${H.x.sign}${ends(H.x.sign) ? '을' : '를'} 눈으로 찾아 누르거나, 아래 단추로 켜 보세요.`,
  light: `${H.x.sign} 켜기`,
  label: `${H.x.sign} 주변의 식당, 카페, 술집 ${H.o.n + 1}곳`,
})}
<p class="links"><a href="${H.x.path}">${e(H.x.sign)} 간판 화면</a><a href="${shopOf(H.x)}">GenRank.com ${e(H.x.sign)}</a><a href="${questionOf(H.p)}">GenRank.com ${e(H.p.ko)} 답변, ${kday(S.from)}부터 ${until}까지</a></p>
</section>`.replace(`${e(H.x.sign)}은 하나`, `${e(H.x.sign)}${ends(H.x.sign) ? '은' : '는'} 하나`);

const test = real && {
  sign: real.x.sign,
  floor: real.x.floor,
  said: real.x.said,
  of: real.p.of,
  src: questionOf(real.p),
  when: kday(WEEK),
  others: real.others,
};
const photo = !real?.shown
  ? ''
  : `<section class="real"><h2>강릉의 실제 거리에서 찾은 간판</h2>
<p>AI가 추천한 카페 ${e(real.x.sign)}입니다. 거리 사진과 이름만 넣었더니 간판 글자를 읽고 나머지를 회색으로 바꿨습니다.</p>
<figure><img src="/real-lit.jpg" width="1280" height="853" loading="lazy" alt="회색 거리에서 ${e(real.x.sign)} 간판만 색이 남은 사진"></figure>
<button type="button" id="real" class="line" data-real="${e(JSON.stringify(test))}">이 사진을 직접 읽혀 보기</button>
<p class="links"><a href="${questionOf(real.p)}">AI 답변 ${real.p.of}개 중 ${real.x.said}개가 추천, ${kday(WEEK)}까지 4주</a><a href="${shopOf(real.x)}">GenRank.com ${e(real.x.sign)}</a><a href="${real.photo}">사진: 최광모, 2016, CC0</a></p></section>`;

// 센 결과는 /ko/facts/ 에 모으고, 여기에는 한 가지만 보여 준다
const why = `<section class="why" id="why">
<h2>AI는 ${num(AROUND.named)}번 가운데 <span class="tie">${num(AROUND.named - AROUND.addr)}번</span> 주소를 말하지 않았습니다</h2>
${hundred('번호판 하나가 AI가 가게를 말한 100번 중 한 번입니다. 채운 것만 주소나 지도 링크가 있었습니다.', true)}
<p><a href="/ko/facts/">AI 답변 ${S.answers}개에서 센 것 모두 보기</a></p></section>`;

const sent = `<section id="sent" hidden><h2>친구에게 보낸 가게</h2>
<p>일요일마다 새 AI 답변에서 더 언급됐는지 덜 언급됐는지 알려 드립니다. 이 휴대폰에만 저장합니다.</p><ul id="sentlist" class="mine"></ul></section>`;

const news = !D.fresh.length
  ? ''
  : `<section class="new"><h2>이번 주에 처음 나온 가게</h2>
<p>${kday(WEEK)} 회차에 처음 나온 이름입니다. 누르면 친구에게 보낼 가게로 넣어 드립니다. 다음 회차는 일요일에 나옵니다.</p>
<ul class="tiles">${D.fresh
      .slice(0, 4)
      .map(
        ({ p, x }, n) =>
          `<li><button type="button" class="plate c${n % 6}" data-send="${e(x.sign)}" data-area="${p.slug}" aria-label="${e(x.sign)} 보내기"><strong>${e(x.sign)}</strong></button><span>${e(p.ko)} ${p.kind === 'cafes' ? '카페' : '한식'}</span><a class="count" href="${questionOf(p)}">AI 답변 ${p.of}개 중 ${x.said}개</a></li>`,
      )
      .join('')}</ul></section>`;

const where = `<section class="where"><h2>AI가 추천한 가게의 간판 보기</h2>
<div class="areas"><ul>${D.areas.map((a) => `<li><strong><b>${e(a.ko)}</b>${e(a.en)}</strong><a href="/${a.slug}/korean-food/">한식</a><a href="/${a.slug}/cafes/">카페</a></li>`).join('')}</ul></div></section>`;

const footer = `<footer>출처: <a href="${questionOf(star.p)}">GenRank.com</a>, ${kday(WEEK)} 회차. <span id="held" hidden></span> AI 답변에 나온 횟수이며 품질 순위가 아닙니다. 주소, 층, 주변 가게: 소상공인시장진흥공단 상가 정보. 문을 닫은 곳이 늦게 빠질 수 있습니다. AI 도구로 만들었습니다. 간판 글자는 휴대폰 안에서 읽으며 사진을 어디로도 보내지 않습니다.</footer>`;

export const korean = () =>
  head({
    title: '외국인 친구에게 보내는 가게 간판: Find the Door',
    text: '외국인 친구는 한글 간판을 읽지 못합니다. 만날 가게를 링크로 보내면, 친구가 휴대폰을 들었을 때 그 간판만 켜집니다.',
    path: '/ko/',
    og: 'ko',
    cls: 'home ko',
    lang: 'ko',
  }) +
  `<main>
${[street, sent, invite, neighbours, news, photo, why, where].join('\n')}
${footer}
</main>
<script type="application/json" id="signs">${json(STREET)}</script>
<script type="application/json" id="all">${json(search)}</script>
<script type="module" src="/ko.js"></script>
</body></html>`;
