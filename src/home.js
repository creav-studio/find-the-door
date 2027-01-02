// 첫 화면: 간판 벽에서 누르거나 이름을 적으면 그 간판만 켜지고, 바로 카메라로 찾는다.
import { sample } from './clip.js';
import { name, floor, hue } from './words.js';
import { open as find } from './find.js';
import * as doors from './doors.js';
import { blocks } from './block.js';
import { street } from './street.js';
import * as meet from './meet.js';
import { shops, info, plain, week, real, rivals, change, record, day, shopUrl } from './places.js';
const $ = (i) => document.getElementById(i),
  el = (t, p = {}, ...k) => {
    const e = Object.assign(document.createElement(t), p);
    e.append(...k);
    return e;
  },
  ko = (t, s, c = '') => el(t, { lang: 'ko', textContent: s, className: c });
const I = $('name'),
  WALL = [...$('wall').children],
  LIT = $('wall').querySelector('.on');
let now = info({ s: LIT.dataset.s });
const say = (t) => ($('tip').textContent = t),
  kr = (v) => /[가-힣]/.test(v);

function light(x, cell) {
  now = x;
  if (!cell) cell = WALL.find((b) => b.dataset.s === x.s);
  if (!cell) {
    cell = LIT;
    cell.dataset.s = x.s;
    cell.replaceChildren(ko('span', x.s));
    cell.setAttribute('aria-label', name(x.s));
  }
  WALL.forEach((b) => {
    const on = b === cell;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
    b.dataset.hue = on ? hue(x.s) : '';
  });
  const t = cell.firstElementChild,
    n = [...x.s].length;
  t.style.setProperty('--n', n);
  $('who').textContent = name(x.s);
  $('where').textContent = x.en
    ? [x.en, floor(x.floor)].filter(Boolean).join(', ')
    : 'Not on our list. The camera can still find it.';
  $('told').hidden = $('more').hidden = !x.of;
  if (x.of) {
    $('said').textContent = `Named in ${x.said} of ${x.of} AI answers`;
    $('src').href = x.src;
    $('shop').href = shopUrl(x);
    $('shop').textContent = `${name(x.s)} on GenRank.com`;
    $('more').href = x.u;
  }
  $('find').textContent = `Find ${name(x.s)} with my camera`;
  mark();
}
const mark = () => {
  const on = doors.has(now);
  $('save').textContent = on ? 'Saved' : 'Save';
  $('save').setAttribute('aria-pressed', on);
};
WALL.forEach(
  (b) =>
    (b.onclick = () => {
      I.value = '';
      $('hits').replaceChildren();
      light(info({ s: b.dataset.s }), b);
    }),
);

function match(v) {
  const q = plain(v),
    W = v.split(/\s+/).map(plain).filter(Boolean);
  if (q.length < (kr(v) ? 1 : 2)) return [];
  const rank = (x) =>
    x.keys.some((k) => k.startsWith(q))
      ? 0
      : q.length > 2 && x.keys.some((k) => k.includes(q) || (W.length > 1 && W.every((w) => k.includes(w))))
        ? 1
        : 2;
  return shops
    .map((x) => [rank(x), x])
    .filter((v) => v[0] < 2)
    .sort((a, b) => a[0] - b[0] || a[1].keys[1].length - b[1].keys[1].length)
    .map((v) => v[1])
    .slice(0, 5);
}
const typed = () => I.value.replace(/[^가-힣A-Za-z0-9 &.'+-]/g, '').trim();
I.oninput = () => {
  say('');
  $('tip').className = '';
  label();
  const m = match(I.value),
    s = typed();
  // 한글을 적었는데 똑같은 이름이 없으면 적은 그대로 찾고, 비슷한 가게는 아래에 보여 준다
  const exact = kr(s) && plain(s).length > 1 && !m.some((x) => x.keys[0] === plain(s));
  if (exact) light({ s, floor: '' });
  else if (m.length) {
    light(m[0]);
    say(`Looking for ${m[0].s}, ${name(m[0].s)} in ${m[0].en}.`);
  } else if (plain(s).length > 2) {
    say(`No shop called “${s}” on our list. Paste its Korean name from your map app or booking, and the camera can still find it.`);
    $('tip').className = 'none';
  }
  $('hits').replaceChildren(
    ...(exact ? m : m.slice(1)).map((x) => {
      const b = el(
        'button',
        {
          type: 'button',
          onclick: () => {
            light(x);
            $('hits').replaceChildren();
          },
        },
        ko('strong', x.s),
        el('span', { textContent: `${name(x.s)}, ${x.en}` }),
      );
      return el('li', {}, b);
    }),
  );
};
const want = (x) => ({ sign: x.s, u: x.u, floor: x.floor, said: x.said, of: x.of, src: x.src, when: day(week) });
const go = (x = now) => {
  I.blur();
  find(
    want(x),
    WALL.map((b) => b.dataset.s),
    true,
    rivals(x),
  );
};
$('go').onsubmit = (e) => {
  e.preventDefault();
  const s = typed();
  if (!s || show.sign(s)) {
    I.blur();
    show.run(show.sign(s));
    return;
  }
  if (!match(I.value).length && !(kr(s) && plain(s).length > 1)) {
    say('We need the Korean spelling to read the sign. Paste it from your map app or booking.');
    return;
  }
  go();
};
$('find').onclick = () => go();
$('practice').onclick = () =>
  find(
    want(now),
    WALL.map((b) => b.dataset.s),
    'drawn',
  );
if (real && $('real')) $('real').onclick = () => find(want(info(real)), real.others, '/real.jpg');
$('save').onclick = () => {
  doors.has(now)
    ? doors.drop(now)
    : doors.save({ ...record(now), at: Date.now() }) || say('This browser does not let us save.');
  mark();
  list();
};
addEventListener('door-found', (e) => {
  doors.save({ ...record(info(e.detail)), ...e.detail, found: Date.now() });
  mark();
  list();
});

// 갈 시간을 정하면 달력이 알리고, 달력 속 주소가 이 가게를 다시 연다
const plan = (d) => {
  const i = el('input', { type: 'datetime-local', value: d.at2 || '' }),
    go = el('button', {
      type: 'button',
      textContent: 'Add to calendar',
      onclick: () => {
        if (!meet.good(i.value)) {
          i.focus();
          i.showPicker?.();
          return;
        }
        doors.save({ s: d.s, u: d.u, at2: i.value });
        meet.put(d, i.value);
        list();
      },
    }),
    s = el('summary', { textContent: d.at2 ? 'Change the time' : 'Remind me there' });
  i.setAttribute('aria-label', `When you go to ${name(d.s)}, Korean time`);
  return el(
    'details',
    { className: 'plan' },
    s,
    el('p', {
      textContent: 'Your calendar reminds you, and the link in it opens this door again. Korean time.',
    }),
    i,
    go,
  );
};
const date = (t) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
// 저장한 가게가 새 회차에서 더 언급됐는지 덜 언급됐는지. 저장한 때의 횟수와 비교한다
function trend(d, x) {
  const how = change(d, x);
  if (!x.of && !how) return ''; // 목록에 없던 가게
  if (how === 'gone')
    return el('p', {
      className: 'trend',
      textContent: `Not on our list this week. It was in ${d.said} of ${d.of} answers in the four weeks to ${day(d.week)}.`,
    });
  if (!d.week) doors.save(record(x));
  const now = `In ${x.said} of ${x.of} AI answers`;
  const text = !how
    ? `${now}, four weeks to ${day(week)}`
    : how === 'same'
      ? `${now}, the same as on ${day(d.week)}`
      : `${now}, ${how} from ${d.said} on ${day(d.week)}`;
  return el('p', { className: 'trend' }, el('a', { href: x.src, textContent: text }));
}
function list() {
  const D = doors.all(),
    news = D.filter((d) => /up|down|gone/.test(change(d, info(d)))).length;
  $('mine').replaceChildren(
    ...D.map((d) => {
      const x = info(d),
        art = d.pic
          ? el('img', { src: d.pic, alt: `Your photo of the ${name(d.s)} sign` })
          : el('span', { className: 'mini' }, ko('span', d.s));
      const rm = el('button', {
        type: 'button',
        className: 'rm',
        textContent: 'Remove',
        onclick: () => {
          doors.drop(d);
          mark();
          list();
        },
      });
      rm.setAttribute('aria-label', `Remove ${name(d.s)}`);
      return el(
        'li',
        { className: d.found ? 'done' : '' },
        art,
        el(
          'div',
          {},
          x.u ? el('a', { href: x.u, textContent: name(d.s) }) : el('strong', { textContent: name(d.s) }),
          el('small', {
            textContent: d.found
              ? `Found ${date(d.found)}`
              : meet.good(d.at2)
                ? meet.when(d.at2)
                : [x.en, 'not found yet'].filter(Boolean).join(', '),
          }),
        ),
        d.found
          ? ''
          : el('button', {
              type: 'button',
              textContent: 'Find',
              onclick: () => {
                light(x);
                go();
              },
            }),
        rm,
        trend(d, x),
        ...(d.found ? [] : [plan(d)]),
      );
    }),
  );
  $('empty').hidden = !!D.length;
  $('back').hidden = !D.length;
  $('back').textContent = `Your doors (${D.length})${news ? `, ${news} changed` : ''}`;
  $('send').hidden = !D.length;
}
$('send').onclick = async () => {
  const url = doors.link(),
    n = doors.all().length;
  try {
    if (navigator.share)
      await navigator.share({
        title: 'Doors to find in Korea',
        text: `${n} ${n === 1 ? 'place' : 'places'} to find`,
        url,
      });
    else {
      await navigator.clipboard.writeText(url);
      $('send').textContent = 'Link copied';
    }
  } catch (e) {
    if (e.name !== 'AbortError') $('send').textContent = 'Could not copy the link';
  }
};
// 누가 보낸 가게로 들어오면 맨 위에 보여 주고 바로 카메라로 이어 준다
// 저장한 약속이 하루 안으로 다가오면 다시 열었을 때도 맨 위에 그 가게가 나온다
const near = doors.sent().length ? null : meet.soon(doors.all()),
  S = near ? [near] : doors.sent().map(info),
  T = near ? near.at2 : doors.sentAt();
if (S.length) {
  const box = $('gift'),
    keep = () => {
      S.forEach((d) => {
        if (!doors.has(d)) doors.save({ ...record(info(d)), at: Date.now() });
        if (meet.good(T)) doors.save({ s: d.s, u: d.u, at2: T });
      });
      history.replaceState(null, '', location.pathname);
      mark();
      list();
    };
  box.hidden = false;
  box.querySelector('h2').textContent =
    S.length === 1
      ? near
        ? `You are going to ${name(S[0].s)}`
        : `Someone is taking you to ${name(S[0].s)}`
      : `Someone sent you ${S.length} doors`;
  box
    .querySelector('ul')
    .replaceChildren(
      ...S.map((d) =>
        el('li', {}, ko('strong', d.s), ...(S.length > 1 ? [el('span', { textContent: name(d.s) })] : [])),
      ),
    );
  const to = info(S[0]);
  light(to);
  // 같은 이름의 가게가 다른 지역에도 있어서 어느 지역의 몇 층인지 먼저 밝힌다
  if (S.length === 1 && to.u)
    $('there').append(
      el('b', { textContent: [to.en, floor(to.floor)].filter(Boolean).join(', ') }),
      el('a', { href: to.u, textContent: 'Address for a taxi' }),
    );
  else $('there').hidden = true;
  // 갈 곳이 정해져 있으니 거리 사진 체험은 이웃 간판 다음으로 내린다
  $('block').after(document.querySelector('.first'));
  if (meet.good(T)) {
    $('at').hidden = false;
    $('at').textContent = meet.when(T) + ', Korean time';
    $('cal').hidden = false;
    $('cal').onclick = () => {
      keep();
      meet.put(S[0], T);
      $('cal').textContent = 'Added. It opens this door again.';
    };
  }
  if (near) $('take').hidden = true;
  $('gofind').textContent = `Find ${name(S[0].s)} with my camera`;
  $('gofind').onclick = () => {
    keep();
    go(to);
  };
  $('take').onclick = () => {
    keep();
    box.hidden = true;
    $('doors').scrollIntoView();
  };
}
// 새 회차가 있는지 묻는다. 기다림, 느림, 실패, 늦음, 새 회차를 모두 말로 알리고 지금 보는 날짜를 밝힌다
const state = (is, t, act) => {
  const B = $('state'),
    b = $('again');
  B.dataset.is = is;
  B.firstElementChild.textContent = t;
  b.hidden = !act;
  if (act) {
    b.textContent = act[0];
    b.onclick = act[1];
  }
};
async function check() {
  state('wait', `Checking for a newer edition than ${day(week)}.`);
  const slow = setTimeout(
    () => state('slow', `Still checking, the connection is slow. You can already use the names from ${day(week)}.`),
    3000,
  );
  try {
    const r = await fetch('/week.json', { cache: 'no-store', signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw Error(r.status);
    const { week: w, tried, ok } = await r.json();
    if (!/^\d{4}-\d\d-\d\d$/.test(w)) throw Error('week');
    if (w > week)
      state('new', `The edition of ${day(w)} is ready. You are looking at ${day(week)}.`, [
        'Show it',
        () => location.reload(),
      ]);
    else if (ok === false && /^\d{4}-\d\d-\d\d$/.test(tried))
      state(
        'held',
        `GenRank.com did not answer when we asked for new names on ${day(tried)}. You are looking at ${day(week)}, and we ask again every Sunday.`,
      );
    else if (Date.now() - Date.parse(week) > 9 * 864e5)
      state('late', `The next edition is late. These names are from ${day(week)}.`);
    else state('ok', `Names from GenRank.com, ${day(week)}. This is the newest we have.`);
  } catch {
    state(
      'fail',
      navigator.onLine
        ? `We could not check for a newer edition. The names from ${day(week)} still work.`
        : `You are offline. The names from ${day(week)} are saved on this phone and the camera still works.`,
      ['Try again', check],
    );
  } finally {
    clearTimeout(slow);
  }
}
// 열어 둔 화면에서 친구가 보낸 다른 주소를 누르면 새로 연다
addEventListener('hashchange', () => doors.sent().length && location.reload());
blocks();
check();
// 적은 것이 없으면 사진 속 간판을 켜고, 이름을 적으면 카메라로 찾는다. 단추는 늘 하나다
let lit = false;
const label = () =>
  ($('light').textContent = typed() && !show.sign(typed()) ? 'Find it' : lit ? 'Play again' : 'Light it up');
const show = street(JSON.parse($('signs').textContent), {
  label: (n) => `Sign ${n}`,
  reading: 'Reading every sign in the street.',
  wrong: (s) => `That one says ${s.en}.`,
  title: (s) => ['This one is ', ko('strong', s.ko), '.'],
  right: (s, t) => `You found it in ${t} ${t === 1 ? 'second' : 'seconds'}. Tap any other sign, or type your place.`,
  shown: (s) => `${s.en}${s.mean ? `, ${s.mean}` : ''}. Tap any other sign, or type your place.`,
  done: () => {
    I.placeholder = 'English or 한국어';
    lit = true;
    label();
  },
  hold: () => document.activeElement === I || !!I.value,
});
if ((navigator.languages || [navigator.language]).some((l) => /^ko/i.test(l))) $('kor').className = 'show';
list();
mark();
if ($('go').dataset.early) $('go').requestSubmit(); // 코드가 내려오기 전에 누른 경우
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
sample(document.getElementById('moment'));
