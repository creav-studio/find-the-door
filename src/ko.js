// 한국어 화면: 외국인 친구의 휴대폰에서 간판이 어떻게 켜지는지 보고, 친구에게 가게 링크를 보낸다.
import { street } from './street.js';
import { name } from './words.js';
import { open as find } from './find.js';
import * as meet from './meet.js';
import { blocks } from './block.js';
import * as doors from './doors.js';
import { info, same, rivals, record, change, week, day } from './places.js';
const $ = (i) => document.getElementById(i),
  el = (t, p = {}, ...k) => {
    const e = Object.assign(document.createElement(t), p);
    e.append(...k);
    return e;
  };
const bat = (w) => {
  const c = w.charCodeAt(w.length - 1) - 44032;
  return c >= 0 && c < 11172 && c % 28 > 0;
};
const meetAt = (s) => [
  '친구에게 ',
  el('strong', { textContent: s.ko }),
  '에서 만나자고 했다면, 친구 휴대폰에서는 그 간판만 켜집니다.',
];
street($('scene'), JSON.parse($('signs').textContent), {
  want: meetAt,
  only: meetAt,
  label: (n) => `간판 ${n}`,
  hint: '간판 켜기를 눌러 친구가 볼 화면을 확인하세요.',
  reading: '거리의 간판을 하나씩 읽습니다.',
  wrong: (s) => `${s.ko} 간판입니다. 친구와 만날 가게가 아닙니다.`,
  right: (s) => `맞습니다. 한글을 못 읽는 친구는 휴대폰으로 ${s.ko}${bat(s.ko) ? '을' : '를'} 이렇게 찾습니다.`,
  proof: (n, t, k) =>
    `이 사진을 간판 읽기에 넣은 결과입니다. 글자가 있는 곳 ${n}군데를 읽었고 이 간판은 ${t}${bat(t) ? '으' : ''}로 읽었습니다.`,
  shown: (s) => `한글을 못 읽는 친구도 휴대폰으로 ${s.ko}${bat(s.ko) ? '을' : '를'} 이렇게 찾습니다.`,
});
const I = $('kname'),
  N = $('note'),
  B = $('share'),
  V = $('view'),
  typed = () =>
    I.value
      .replace(/[^가-힣A-Za-z0-9 &.'+-]/g, '')
      .replace(/ +/g, ' ')
      .trim(),
  good = (s) => doors.NAME.test(s);
// 이름이 같은 가게가 여러 지역에 있으면 어느 곳인지 고르게 한다
const Q = $('karea'),
  shop = () => info({ s: typed(), area: Q.hidden ? '' : Q.value });
function areas(s) {
  const all = same(s);
  Q.hidden = all.length < 2;
  if (Q.dataset.s === s) return;
  Q.dataset.s = s;
  Q.replaceChildren(...all.map((x) => el('option', { value: x.area, textContent: `${x.ko} ${x.s}` })));
}
const K = $('kwhen'),
  time = () => (meet.good(K.value) ? K.value : ''),
  link = (x) => new URL('/#doors=' + doors.pack(x) + (time() ? '&at=' + meet.pack(time()) : ''), location.href).href;
K.oninput = () => {
  $('kat').textContent = time()
    ? `친구 화면에 ${meet.when(time(), 'ko-KR')} 약속으로 보이고, 친구가 달력에 넣으면 알림에서 이 가게를 다시 엽니다.`
    : '적으면 친구가 달력에 넣을 수 있고, 달력 알림에서 이 가게를 다시 엽니다.';
  I.oninput();
};
I.oninput = () => {
  const s = typed(),
    ok = good(s);
  V.hidden = !ok;
  ticket(ok ? s : I.placeholder);
  areas(s);
  if (ok) V.href = link(shop());
  N.textContent = ok ? `친구 화면에 보이는 이름: ${name(s)}` : '간판에 적힌 한글 이름을 그대로 적으세요.';
};
Q.onchange = () => I.oninput();
// 적는 대로 친구가 볼 간판을 보여 준다
function ticket(s) {
  $('tsign').textContent = s;
  $('tsign').style.fontSize = Math.min(34, 420 / [...s].length) + 'px';
  $('tname').textContent = name(s);
}
ticket(I.placeholder);
blocks({
  other: (s) => `${s}입니다. 찾는 가게가 아닙니다.`,
  found: (s, t) => `맞습니다. 한글을 읽는데도 ${t}초 걸렸습니다. 외국인 친구에게는 이 간판만 켜집니다.`,
  lit: (s) => `${s} 하나만 남았습니다. 외국인 친구의 휴대폰에서는 거리가 이렇게 보입니다.`,
  again: '모두 다시 켜기',
});
$('send-form').onsubmit = async (e) => {
  e.preventDefault();
  const s = typed();
  if (!good(s)) {
    N.textContent = '한글 이름을 두 글자 이상 적으세요.';
    I.focus();
    return;
  }
  const url = link(shop()),
    text = `See you at ${name(s)}${time() ? `, ${meet.when(time())}` : ''}. Open this near the shop and hold up your phone. Only its sign lights up.`;
  try {
    if (navigator.share) await navigator.share({ text, url });
    else {
      await navigator.clipboard.writeText(text + ' ' + url);
      B.textContent = '링크를 복사했습니다';
    }
    doors.save({ ...record(shop()), at: Date.now(), at2: time() });
    list();
  } catch (x) {
    if (x.name !== 'AbortError') {
      N.textContent = '복사하지 못했습니다. 아래 주소를 길게 눌러 복사하세요.';
      V.textContent = url;
    }
  }
};
// 만든 사람도 링크를 보내기 전에 자기 휴대폰으로 해 볼 수 있다
$('try').onclick = () => {
  const s = typed();
  if (!good(s)) {
    N.textContent = '찾을 가게의 한글 이름을 먼저 적으세요.';
    I.focus();
    return;
  }
  const x = shop();
  find({ sign: s, u: x.u, floor: x.floor }, [], true, rivals(x));
};
// 보낸 가게: 약속 시간과 새 회차의 언급 횟수를 보여 주고, 다시 보낼 수 있다
function list() {
  const all = doors.all();
  $('sent').hidden = !all.length;
  $('sentlist').replaceChildren(
    ...all.map((d) => {
      const x = info(d);
      const how = change(d, x);
      const now = x.of ? `AI 답변 ${x.of}개 중 ${x.said}개` : '';
      const was = how && how !== 'same' ? `, ${day(d.week, 'ko-KR')}에는 ${d.said}개` : how ? ', 지난번과 같음' : '';
      const note =
        how === 'gone' ? `이번 주 목록에서 빠짐${was}` : now && `${now}, ${day(week, 'ko-KR')}까지 4주${was}`;
      return el(
        'li',
        {},
        el('span', { className: 'mini', textContent: d.s }),
        el(
          'div',
          {},
          el('strong', { textContent: d.s }),
          el('small', { textContent: meet.good(d.at2) ? meet.when(d.at2, 'ko-KR') : x.ko || '' }),
        ),
        el('button', { type: 'button', textContent: '다시 보내기', onclick: () => fill(d, d.at2) }),
        el('button', {
          type: 'button',
          className: 'rm',
          textContent: '지우기',
          onclick: () => {
            doors.drop(d);
            list();
          },
        }),
        ...(note ? [el('p', { className: 'trend' }, x.src ? el('a', { href: x.src, textContent: note }) : note)] : []),
      );
    }),
  );
}
// 고른 가게를 보내기 칸에 넣고 그곳으로 간다
function fill(d, at = '') {
  I.value = d.s;
  K.value = meet.good(at) ? at : '';
  areas(d.s);
  const slug = d.area || info(d).area;
  if (!Q.hidden && slug) Q.value = slug;
  K.oninput();
  $('invite').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
document
  .querySelectorAll('[data-send]')
  .forEach((b) => (b.onclick = () => fill({ s: b.dataset.send, area: b.dataset.area })));
list();
const R = $('real');
if (R)
  R.onclick = () => {
    const d = JSON.parse(R.dataset.real);
    find(d, d.others, '/real.jpg');
  };
// 새 이름을 받지 못한 주에는 그렇다고 알린다
fetch('/week.json', { cache: 'no-store' })
  .then((r) => r.json())
  .then(({ tried, ok }) => {
    if (ok === false && /^\d{4}-\d\d-\d\d$/.test(tried)) {
      $('held').hidden = false;
      $('held').textContent =
        `${+tried.slice(5, 7)}월 ${+tried.slice(8)}일에 GenRank.com에서 새 답변을 받지 못했습니다. 지난 회차를 보여 드리고 있고, 일요일마다 다시 받습니다.`;
    }
  })
  .catch(() => {});
try {
  $('eng').onclick = () => {
    localStorage.lang = 'en';
  };
} catch {}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
