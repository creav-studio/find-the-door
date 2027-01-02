// 지역 목록과 가게 화면
import { name, floor, cap } from './words.js';
import { open as find } from './find.js';
import * as doors from './doors.js';
import { blocks } from './block.js';
const $ = (i) => document.getElementById(i),
  D = JSON.parse($('data').textContent),
  P = D.places,
  rows = [...document.querySelectorAll('#list>li')];
let i = 0,
  ko = null;
if ('speechSynthesis' in window) {
  const pick = () => (ko = speechSynthesis.getVoices().find((v) => v.lang.startsWith('ko')));
  pick();
  speechSynthesis.onvoiceschanged = pick;
}
const fit = () => {
  const s = $('sign').firstElementChild;
  s.style.fontSize = '100px';
  s.style.fontSize = Math.min(84, (100 * ($('sign').clientWidth - 40)) / s.offsetWidth) + 'px';
};
// 저장할 때의 언급 횟수도 적어 두고 다음 회차와 비교한다
const me = () => ({ s: P[i].sign, u: P[i].path, said: P[i].said, of: D.of, week: D.week });
const mark = () => {
  const d = doors.get(me());
  $('save').textContent = d?.found ? 'Found' : d ? 'Saved' : 'Save';
  $('save').setAttribute('aria-pressed', !!d);
};
function show(n, move) {
  i = n;
  const p = P[n];
  if (rows.length) {
    rows[n].append($('panel'));
    $('panel').hidden = false;
    rows.forEach((r, k) => r.firstElementChild.setAttribute('aria-expanded', k === n));
    const s = document.createElement('span');
    s.lang = 'ko';
    s.textContent = p.sign;
    $('sign').replaceChildren(s);
    $('said').textContent = `Named in ${p.said} of ${D.of} AI answers`;
    $('shop').href = 'https://www.genrank.com/ko-kr/e/' + encodeURIComponent(p.gr);
    $('shop').textContent = `${name(p.sign)} on GenRank.com`;
    $('map').href = 'https://map.naver.com/p/search/' + encodeURIComponent(p.addr);
    $('page').href = p.path;
  }
  $('hear').textContent = 'Hear it';
  fit();
  mark();
  document.fonts.load('96px "Black Han Sans"', p.sign).then(fit, () => {});
  if (move)
    rows[n].scrollIntoView({
      block: 'start',
      behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth',
    });
}
rows.forEach((r, n) => (r.firstElementChild.onclick = () => show(n, true)));
addEventListener('resize', () => $('sign').clientWidth && fit());
let names;
const rivals = async (p) => {
  names ??= fetch('/neighbours.json', { signal: AbortSignal.timeout(6000) }).then((r) => (r.ok ? r.json() : Promise.reject()));
  try {
    const N = await names;
    return { names: N[p.path][0], beside: N[p.path][1] };
  } catch {
    names = null;
    return { names: D.around || [], beside: [], lost: true, blind: !D.around };
  }
};
const others = () => [...P.map((p) => p.sign), ...(D.near || []), ...P[i].decoy];
const want = (p) => ({ ...p, u: p.path, of: D.of, src: D.src, when: D.when });
$('find').onclick = () => find(want(P[i]), others(), true, rivals(P[i]));
$('save').onclick = () => {
  doors.has(me()) ? doors.drop(me()) : doors.save({ ...me(), at: Date.now() });
  mark();
};
addEventListener('door-found', (e) => {
  doors.save({ ...me(), ...e.detail, found: Date.now() });
  mark();
});
$('hear').onclick = (e) => {
  if (!ko) {
    e.target.textContent = 'No Korean voice';
    return;
  }
  const u = new SpeechSynthesisUtterance(P[i].sign);
  u.voice = ko;
  u.lang = 'ko-KR';
  u.rate = 0.75;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
};
$('driver').onclick = () => {
  const p = P[i];
  $('card').innerHTML =
    `<div class="kr" lang="ko">기사님, 여기로 가 주세요.</div><div class="big" lang="ko">${p.ko}</div><div class="ad" lang="ko">${p.addr}${p.floor ? `<br>${p.floor === 'B' ? '지하' : p.floor + '층'}` : ''}</div><div>Driver, please take me here. ${name(p.sign)}, ${D.en}.</div><p class="note">${p.two ? 'Public shop records and an AI answer give this same address.' : 'This address comes from public shop records only. Places move, so call or check a map before a long ride.'}</p><button class="close">Close</button>`;
  $('dlg').showModal();
  $('card').querySelector('.close').onclick = () => $('dlg').close();
};
blocks();
const at = P.findIndex((p) => {
  try {
    return p.sign === decodeURIComponent(location.hash.slice(1));
  } catch {
    return false;
  }
});
if (at >= 0 || !rows.length) show(Math.max(0, at), at > 0);
if (location.hash === '#practice') find(want(P[0]), others(), 'drawn');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
