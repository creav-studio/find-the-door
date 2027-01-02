import { load, look } from './eye.js';
import { exact, isIt, nextDoor } from './match.js';
import { make } from './clip.js';
import { pack } from './doors.js';
import { name, look as lookUp } from './words.js';
// 한국어 화면에서 열면 한국어로 말한다
const w = (en, ko) => (document.documentElement.lang === 'ko' ? ko : en);
const E = document.createElement('dialog');
E.id = 'finder';
E.setAttribute('aria-label', w('Find the sign', '간판 찾기'));
E.innerHTML =
  '<div class="view"><p class="aim" aria-hidden="true"><b lang="ko"></b></p><video playsinline muted></video><canvas></canvas></div><div class="bar"><p class="want"><strong lang="ko"></strong><span></span></p><p class="msg" aria-live="polite"></p><p class="told" hidden><a target="_blank" rel="noopener"></a></p><div class="row"></div></div>';
document.body.append(E);
const V = E.querySelector('video'),
  C = E.querySelector('canvas'),
  M = E.querySelector('.msg'),
  R = E.querySelector('.row'),
  L = E.querySelector('.told'),
  say = (t) => {
    M.textContent = t;
    M.classList.toggle('near', t.startsWith(NEAR));
    L.hidden = true;
  };
const NEAR = w('You are close.', '거의 다 왔습니다.');
let run = 0,
  stream,
  P,
  O,
  around50, // 문 앞 50m 의 이름(Promise). names: 읽은 글자가 더 가까우면 켜지 않는다, beside: 보이면 거의 다 왔다, lost: 못 받음, blind: 견줄 이름이 없음
  last;
const stop = () => {
  run++;
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  V.srcObject = null;
};
E.addEventListener('close', stop);
const file = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true });
E.append(file);
const btn = (...b) =>
  R.replaceChildren(
    ...b.map(([t, f], i) => {
      const x = document.createElement('button');
      x.textContent = t;
      x.onclick = f;
      if (!i) x.className = 'main';
      return x;
    }),
  );
const CLOSE = [w('Close', '닫기'), () => E.close()],
  PHOTO = [w('Use a photo', '사진 고르기'), () => file.click()],
  DRAWN = [
    w('Practice street', '연습 거리'),
    async () => {
      await type();
      still(street());
    },
  ],
  CAM = [w('Open camera', '카메라 켜기'), () => camera()];
const shot = (s, w, h) => {
  const k = Math.min(1, 1280 / Math.max(w, h)),
    c = document.createElement('canvas');
  c.width = w * k;
  c.height = h * k;
  c.getContext('2d').drawImage(s, 0, 0, c.width, c.height);
  return c;
};
// 어두운 사진은 덜 눌러서 거리 모습이 남게 한다
const dim = (im) => {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0, 16, 16);
  const d = g.getImageData(0, 0, 16, 16).data;
  let s = 0;
  for (let i = 0; i < d.length; i += 4) s += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
  const v = Math.round(255 * Math.min(0.85, Math.max(0.42, 52 / (s / 256 + 1))));
  return `rgb(${v},${v},${v})`;
};
const fade = (g, im) => {
  for (const [op, col] of [
    ['saturation', '#808080'],
    ['multiply', dim(im)],
  ]) {
    g.globalCompositeOperation = op;
    g.fillStyle = col;
    g.fillRect(0, 0, im.width, im.height);
  }
  g.globalCompositeOperation = 'source-over';
};
// 켤 네모: 읽은 글자보다 조금 넓게
const around = (im, hit) => {
  const m = Math.min(hit.w, hit.h) * 0.12,
    mx = hit.w > hit.h ? hit.h * 0.45 : m,
    x = Math.max(0, hit.x - mx),
    y = Math.max(0, hit.y - m);
  return { x, y, w: Math.min(im.width - x, hit.w + 2 * mx), h: Math.min(im.height - y, hit.h + 2 * m) };
};
// 이웃 간판은 반쯤 밝히고 흰 테두리와 영문 이름을 붙인다. im 이 없으면(카메라 위) 테두리와 이름만
function tag(g, size, B, im) {
  const width = size.width,
    s = Math.max(16, width / 32);
  for (const n of B) {
    if (!n.beside) continue;
    const b = { ...around(size, n), beside: n.beside };
    if (im) {
      g.globalAlpha = 0.6;
      g.drawImage(im, b.x, b.y, b.w, b.h, b.x, b.y, b.w, b.h);
      g.globalAlpha = 1;
    }
    g.strokeStyle = '#fff';
    g.lineWidth = s / 6;
    g.strokeRect(b.x, b.y, b.w, b.h);
    g.font = `600 ${s}px "IBM Plex Sans KR", sans-serif`;
    g.textBaseline = 'top';
    const t = name(b.beside),
      w = g.measureText(t).width + s,
      x = Math.max(0, Math.min(b.x, width - w)),
      y = b.y > s * 1.6 ? b.y - s * 1.6 : b.y + b.h;
    g.fillStyle = '#fff';
    g.fillRect(x, y, w, s * 1.6);
    g.fillStyle = '#1c2023';
    g.fillText(t, x + s / 2, y + s * 0.25);
  }
}
function paint(im, B, hit) {
  C.width = im.width;
  C.height = im.height;
  const g = C.getContext('2d');
  g.drawImage(im, 0, 0);
  fade(g, im);
  tag(g, im, B, im);
  if (hit) {
    const { x, y, w, h } = around(im, hit);
    g.drawImage(im, x, y, w, h, x, y, w, h);
    g.lineWidth = Math.max(5, im.width / 130);
    g.strokeStyle = '#ffd84a';
    g.strokeRect(x, y, w, h);
    const z = Math.min((im.height * 0.46) / h, (im.width * 0.42) / w);
    if (z > 1.5) {
      const zw = w * z,
        zh = h * z,
        zx = x + w / 2 < im.width / 2 ? im.width - zw - im.width * 0.04 : im.width * 0.04,
        zy = im.height - zh - im.height * 0.05;
      g.beginPath();
      g.moveTo(x + w / 2, y + h);
      g.lineTo(zx + zw / 2, zy);
      g.lineWidth /= 2;
      g.stroke();
      g.lineWidth *= 2;
      g.imageSmoothingQuality = 'high';
      g.drawImage(im, x, y, w, h, zx, zy, zw, zh);
      g.strokeRect(zx, zy, zw, zh);
    }
  }
  C.className = '';
  C.hidden = false;
  V.hidden = true;
}
// 찾는 동안 방금 읽은 간판에 얇은 테두리를 잠깐 보여 준다
let wipe;
function trace(w, h, B) {
  C.className = 'live';
  C.width = w;
  C.height = h;
  C.hidden = false;
  const g = C.getContext('2d');
  g.strokeStyle = '#fff';
  g.lineWidth = Math.max(2, w / 400);
  for (const b of B) g.strokeRect(b.x, b.y, b.w, b.h);
  tag(g, { width: w, height: h }, B);
  clearTimeout(wipe);
  wipe = setTimeout(() => {
    if (C.className === 'live') g.clearRect(0, 0, w, h);
  }, 700);
}
async function check(im) {
  const B = await look(im).catch(() => look(im)); // 한 번은 다시 읽어 본다
  const { names, beside, lost, blind } = await around50; // 이웃 이름이 오기 전에는 켜지 않는다. 길어도 6초 안에 정해진다
  // 비교할 이웃 이름이 없으면 찾는 이름이 그대로 읽힌 간판만 켠다
  const hit = B.find((b) => blind ? exact(b.reads, P.sign) : isIt(b.reads, P.sign, [...O, ...names])) || null;
  // 이웃은 거의 그대로 읽혔을 때만 알린다. 잘못 알리면 엉뚱한 골목에서 멈춘다
  for (const b of B) if (b !== hit) b.beside = nextDoor(b.reads, beside, P.sign);
  return { B, hit, by: B.find((b) => b.beside)?.beside, lost };
}
// 찾은 간판만 작게 잘라 알린다. 저장은 doors.js 가 이 휴대폰 안에 한다
function tell(im, h) {
  const m = Math.min(h.w, h.h) * 0.12,
    k = Math.min(1, 280 / (h.w + 2 * m)),
    c = document.createElement('canvas');
  c.width = (h.w + 2 * m) * k;
  c.height = (h.h + 2 * m) * k;
  c.getContext('2d').drawImage(im, h.x - m, h.y - m, h.w + 2 * m, h.h + 2 * m, 0, 0, c.width, c.height);
  dispatchEvent(new CustomEvent('door-found', { detail: { s: P.sign, u: P.u, pic: c.toDataURL('image/jpeg', 0.72) } }));
}
const found = () =>
  w(
    `This one is ${name(P.sign)}. ${lookUp(P.floor)}`.trim(),
    `${P.sign} 간판을 찾았습니다.${P.floor === 'B' ? ' 지하에 있으니 내려가는 계단을 찾으세요.' : P.floor ? ` ${P.floor}층에 있으니 위를 보세요.` : ''}`,
  );
// 찾은 가게가 AI 답변에 몇 번 나왔는지, 근거가 된 GenRank.com 질문과 함께 보여 준다
const named = () => {
  if (!P.of) return;
  L.hidden = false;
  L.firstChild.href = P.src;
  L.firstChild.textContent = w(
    `Named in ${P.said} of ${P.of} AI answers on GenRank.com, four weeks to ${P.when}`,
    `GenRank.com AI 답변 ${P.of}개 중 ${P.said}개에 나옴, ${P.when}까지 4주`,
  );
};
const closeBy = (s) =>
  w(
    `${NEAR} ${name(s)} is registered within 50 metres of ${name(P.sign)}. Look around you.`,
    `${NEAR} ${P.sign}에서 50m 안에 등록된 가게 ${s}의 간판이 보입니다.`,
  );
// 이웃 이름을 못 받았을 때 덧붙이는 말
const noNames = () =>
  w(
    ' The names next door did not load, so we cannot say when you are close.',
    ' 이웃 가게 이름을 받지 못해 가까이 왔는지는 알려 드리지 못합니다.',
  );
// 찾은 순간을 짧은 영상으로 만들어 두고, 단추를 눌러야 보낸다
async function keep(im, B, hit, ...rest) {
  const id = run,
    grey = document.createElement('canvas');
  grey.width = im.width;
  grey.height = im.height;
  const g = grey.getContext('2d');
  g.drawImage(im, 0, 0);
  fade(g, im);
  btn([w('Making your clip', '영상을 만드는 중'), () => {}], ...rest);
  R.firstChild.disabled = true;
  const got = await make(
    { im, grey, B, box: around(im, hit), sign: P.sign, name: name(P.sign) },
    (c, h) => {
      if (C.width !== c.width || C.height !== h) {
        C.width = c.width;
        C.height = h;
      }
      C.getContext('2d').drawImage(c, 0, 0);
    },
    () => id !== run || !E.open,
  ).catch((e) => console.error('clip:', e.message));
  grey.width = 0;
  if (id !== run || !E.open) return;
  paint(im, B, hit);
  if (!got) {
    M.textContent += w(' The clip could not be made on this browser.', ' 이 브라우저에서는 영상을 만들지 못했습니다.');
    return btn(...rest);
  }
  const film = got.ext === 'mp4',
    f = new File([got.blob], `find-the-door.${got.ext}`, { type: got.blob.type }),
    url = new URL('/#doors=' + pack({ s: P.sign, u: P.u }), location.href).href,
    text = `I found ${name(P.sign)} (${P.sign}) in Korea. Find it with your phone: ${url}`,
    what = film ? w('clip', '영상') : w('picture', '사진');
  const save = [
      w(`Save this ${what}`, `이 ${what} 저장`),
      () => {
        const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(f), download: f.name });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
      },
    ],
    send = [
      w(`Send this ${what}`, `이 ${what} 보내기`),
      () =>
        navigator.share({ files: [f], text }).catch((e) => {
          if (e.name === 'AbortError' || id !== run) return;
          // 앱 안의 브라우저처럼 보내기가 막힌 곳에서는 저장으로 바꿔 준다
          M.textContent = w('It could not be sent from here. Save it instead.', '여기서는 보낼 수 없습니다. 대신 저장하세요.');
          btn(save, ...rest);
        }),
    ];
  btn(navigator.canShare?.({ files: [f], text }) ? send : save, ...rest);
}
const word = (n) => (n === 1 ? '1 sign' : n + ' signs');
async function ready(id) {
  say(
    w('Getting the sign reader, about 33 MB, once.', '간판 읽기 파일을 받습니다. 약 33MB이고 처음 한 번만 받습니다.'),
  );
  const slow = setTimeout(() => {
    late = true;
  }, 15000);
  let late = false;
  try {
    await load((n) => {
      if (id === run)
        say(
          late
            ? w(
                `Slow connection, ${n}% so far. Keep this open. You only need it once.`,
                `연결이 느립니다. ${n}% 받았습니다. 이 화면을 그대로 두세요.`,
              )
            : w(`Getting the sign reader, ${n}%.`, `간판 읽기 파일을 받는 중입니다. ${n}%`),
        );
    });
  } finally {
    clearTimeout(slow);
  }
}
const fail = (e) => {
  console.error('sign reader:', e?.message || e);
  say(
    e?.message === 'download'
      ? w(
          'The sign reader did not download. Check your connection and try again.',
          '간판 읽기 파일을 받지 못했습니다. 인터넷 연결을 확인하고 다시 시도하세요.',
        )
      : w(
          'This browser could not run the sign reader. Try Chrome or Safari, up to date.',
          '이 브라우저에서는 간판을 읽을 수 없습니다. 최신 Chrome이나 Safari로 열어 주세요.',
        ),
  );
  btn([w('Try again', '다시 시도'), () => last()], CLOSE);
};
// from: 'mine' 내 사진, 'page' 화면에 실은 사진, 없으면 연습 그림
async function still(im, from) {
  last = () => still(im, from);
  stop();
  const id = run;
  paint(im, [], null);
  btn(CLOSE);
  try {
    await ready(id);
    if (id !== run) return;
    say(w('Reading the signs.', '간판을 읽는 중입니다.'));
    const { B, hit, by, lost } = await check(im);
    if (id !== run) return;
    paint(im, B, hit);
    if (hit && from === 'mine') tell(im, hit);
    say(
      hit
        ? `${found()} ${w(`We read ${word(B.length)}.`, `글자가 있는 곳 ${B.length}군데를 읽었습니다.`)}`
        : by
          ? closeBy(by)
          : B.length
            ? w(
                `Not here. We read ${word(B.length)} and none is ${name(P.sign)}.`,
                `이 사진에는 없습니다. ${B.length}군데를 읽었지만 ${P.sign} 간판은 없었습니다.`,
              ) + (lost ? noNames() : '')
          : w(
              'No lettering found. Move closer or use a sharper photo.',
              '글자를 찾지 못했습니다. 더 가까이 가거나 선명한 사진을 쓰세요.',
            ),
    );
    if (hit) named();
    if (hit && from) keep(im, B, hit, CAM, PHOTO, CLOSE);
    else btn(CAM, PHOTO, DRAWN, CLOSE);
  } catch (e) {
    if (id === run) fail(e);
  }
}
async function camera() {
  last = camera;
  stop();
  const id = run;
  C.hidden = true;
  V.hidden = false;
  say(
    w(
      'Allow the camera. The picture stays on your phone.',
      '카메라 사용을 허용해 주세요. 화면은 휴대폰 밖으로 나가지 않습니다.',
    ),
  );
  btn(CLOSE);
  let mine;
  try {
    mine = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } },
      audio: false,
    });
  } catch {
    if (id === run) {
      say(
        w(
          'The camera is off or blocked. You can use a photo, or try the practice street.',
          '카메라가 꺼져 있거나 막혀 있습니다. 사진을 고르거나 연습 거리로 해 보세요.',
        ),
      );
      btn(PHOTO, DRAWN, CLOSE);
    }
    return;
  }
  // 허용을 늦게 눌러 이미 닫았거나 다시 연 뒤라면 이 카메라만 끈다
  if (id !== run) return mine.getTracks().forEach((t) => t.stop());
  stream = mine;
  V.srcObject = stream;
  try {
    await V.play();
    await ready(id);
    say(w('Point at the signs across the street. Go slowly.', '길 건너 간판을 천천히 비추세요.'));
    btn(PHOTO, CLOSE);
    R.firstChild.className = '';
    let quiet = 0,
      seen = '', // 방금 본 이웃. 몇 초 동안 안내를 남긴다
      until = 0;
    while (id === run) {
      if (!V.videoWidth) {
        await new Promise((r) => setTimeout(r, 120));
        continue;
      }
      const im = shot(V, V.videoWidth, V.videoHeight),
        { B, hit, by, lost } = await check(im);
      if (id !== run) return;
      if (B.length) quiet = 0;
      if (by) {
        if (by !== seen) navigator.vibrate?.(60);
        seen = by;
        until = performance.now() + 6000;
      }
      if (hit) {
        // 막 들어온 순간에 멈추지 않게 조금 더 보고, 가장 크게 잡힌 화면을 고른다
        let best = { im, B, hit };
        say(w('I see it. Hold still.', '찾았습니다. 잠깐 그대로 계세요.'));
        trace(im.width, im.height, [hit]);
        const end = performance.now() + 1600;
        for (let k = 0; k < 4 && performance.now() < end; k++) {
          await new Promise((r) => setTimeout(r, 200));
          if (id !== run) return;
          const m = shot(V, V.videoWidth, V.videoHeight),
            c = await check(m);
          if (id !== run) return;
          if (c.hit && c.hit.w * c.hit.h > best.hit.w * best.hit.h) best = { im: m, ...c };
        }
        paint(best.im, best.B, best.hit);
        navigator.vibrate?.([80, 60, 160]);
        say(found());
        named();
        tell(best.im, best.hit);
        stop();
        keep(best.im, best.B, best.hit, [w('Keep looking', '계속 찾기'), camera], CLOSE);
        return;
      }
      trace(im.width, im.height, B);
      im.width = 0;
      say(
        performance.now() < until
          ? closeBy(seen)
          : B.length
            ? w(
                `Read ${word(B.length)}. Not here yet, keep turning.`,
                `${B.length}군데를 읽었습니다. 아직 없으니 천천히 더 돌려 보세요.`,
              ) + (lost ? noNames() : '')
            : ++quiet > 4
              ? w('No lettering in view. Move closer to the signs.', '글자가 보이지 않습니다. 간판에 더 가까이 가세요.')
              : w('Point at the signs across the street.', '길 건너 간판을 비추세요.'),
      );
      await new Promise((r) => setTimeout(r, 60));
    }
  } catch (e) {
    if (id !== run) return;
    stop(); // 읽지 못하면 카메라도 끈다
    V.hidden = true;
    fail(e);
  }
}
file.onchange = async () => {
  const f = file.files[0];
  file.value = '';
  if (!f) return;
  try {
    const b = await createImageBitmap(f);
    still(shot(b, b.width, b.height), 'mine');
  } catch {
    say(w('That photo could not be opened. Try a JPG or PNG.', '사진을 열 수 없습니다. JPG나 PNG로 해 보세요.'));
  }
};
// 연습 거리: 같은 지역의 실제 가게 이름으로 그린 그림(사진이 아님)
function street() {
  const W = 1080,
    H = 1350,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d'),
    F = ['Black Han Sans', 'Do Hyeon', 'Song Myung'],
    K = [
      ['#0b5d3b', '#fff'],
      ['#ffffff', '#b3171d'],
      ['#1b1b1b', '#f3efe6'],
      ['#ffd84a', '#1b1b1b'],
      ['#1d4f91', '#fff'],
      ['#b3171d', '#fff'],
    ],
    mix = (a) =>
      a
        .map((v) => [Math.random(), v])
        .sort((x, y) => x[0] - y[0])
        .map((v) => v[1]);
  const names = mix([P.sign, ...mix(O).slice(0, 8)]);
  g.fillStyle = '#2a2f3a';
  g.fillRect(0, 0, W, H);
  [
    [0, 340, '#8f8577'],
    [340, 400, '#a89c8a'],
    [740, 340, '#7d7f83'],
  ].forEach(([x, w, col], b) => {
    g.fillStyle = col;
    g.fillRect(x, 60 + ((b * 37) % 80), w, H);
    for (let f = 0; f < 3; f++)
      for (let k = 0; k < 3; k++) {
        g.fillStyle = Math.random() < 0.35 ? '#f4d98b' : '#39424d';
        g.fillRect(x + 26 + (k * (w - 40)) / 3, 330 + f * 330 + b * 20, (w - 110) / 3, 96);
      }
  });
  names.forEach((t, n) => {
    const [bg, fg] = K[(n * 5 + t.length) % 6],
      f = F[n % 3],
      col = n % 3,
      row = (n / 3) | 0,
      x = [18, 360, 760][col],
      w = [304, 360, 302][col],
      y = 150 + row * 330 + col * 20,
      up = col === 2 && [...t].length < 6 && !t.includes(' ');
    g.save();
    if (up) {
      const L = [...t],
        s = Math.min(78, 250 / L.length);
      g.translate(x + 100, y - 20);
      g.fillStyle = bg;
      g.fillRect(0, 0, s + 34, s * 1.08 * L.length + 30);
      g.fillStyle = fg;
      g.font = `${s}px "${f}"`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      L.forEach((q, i) => g.fillText(q, (s + 34) / 2, 20 + s * 1.08 * (i + 0.5)));
    } else {
      g.translate(x, y);
      g.transform(1, (col - 1) * 0.05, 0, 1, 0, 0);
      g.fillStyle = bg;
      g.fillRect(0, 0, w, 122);
      g.fillStyle = fg;
      let s = 84;
      do {
        g.font = `${s}px "${f}"`;
        s -= 2;
      } while (g.measureText(t).width > w - 40 && s > 20);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, w / 2, 64);
    }
    g.restore();
  });
  return c;
}
/** p: 찾는 가게, others: 화면에 있는 다른 이름, rivals: 문 앞 이웃 이름(Promise) */
export async function open(p, others, now, rivals) {
  P = p;
  around50 = Promise.resolve(rivals || { names: [], beside: [] }).then((r) => ({
    ...r,
    names: r.names.filter((x) => x !== p.sign),
  }));
  O = [...new Set(others)].filter((x) => x !== p.sign);
  E.querySelector('.want strong').textContent = p.sign;
  const aim = E.querySelector('.aim b');
  aim.textContent = p.sign;
  aim.style.setProperty('--n', [...p.sign].length);
  E.querySelector('.want span').textContent = w(name(p.sign), '');
  if (!E.open) E.showModal();
  C.hidden = true;
  V.hidden = true;
  stop();
  say(
    w(
      'Hold up your phone and turn slowly. Every sign goes grey except yours. The picture stays on your phone.',
      '휴대폰을 들고 천천히 돌리세요. 찾는 간판만 켜집니다. 화면은 휴대폰 밖으로 나가지 않습니다.',
    ),
  );
  btn(CAM, PHOTO, DRAWN, CLOSE);
  if (now) return now === 'drawn' ? DRAWN[1]() : now === true ? camera() : picture(now);
  type();
}
// 화면에 실은 사진으로 바로 읽는다
async function picture(u) {
  const id = run;
  say(w('Getting the photo.', '사진을 여는 중입니다.'));
  btn(CLOSE);
  try {
    const r = await fetch(u);
    if (!r.ok) throw 0;
    const b = await createImageBitmap(await r.blob());
    if (id === run) still(shot(b, b.width, b.height), 'page');
  } catch {
    if (id === run) {
      say(
        w(
          'The photo did not load. Check your connection and try again.',
          '사진을 받지 못했습니다. 인터넷 연결을 확인하고 다시 시도하세요.',
        ),
      );
      btn([w('Try again', '다시 시도'), () => picture(u)], CLOSE);
    }
  }
}
const type = () =>
  Promise.all(
    ['Black Han Sans', 'Do Hyeon', 'Song Myung'].map((f) =>
      document.fonts.load(`80px "${f}"`, [P.sign, ...O].join('')),
    ),
  ).catch(() => {});
