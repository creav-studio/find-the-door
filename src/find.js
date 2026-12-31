import { load, look } from './eye.js';
import { isIt } from './match.js';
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
    L.hidden = true;
  };
let run = 0,
  stream,
  P,
  O,
  near = [], // 문 앞 이웃 이름. 읽은 글자가 여기에 더 가까우면 켜지 않는다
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
function paint(im, B, hit) {
  C.width = im.width;
  C.height = im.height;
  const g = C.getContext('2d');
  g.drawImage(im, 0, 0);
  for (const [op, col] of [
    ['saturation', '#808080'],
    ['multiply', dim(im)],
  ]) {
    g.globalCompositeOperation = op;
    g.fillStyle = col;
    g.fillRect(0, 0, im.width, im.height);
  }
  g.globalCompositeOperation = 'source-over';
  if (hit) {
    const m = Math.min(hit.w, hit.h) * 0.12,
      mx = hit.w > hit.h ? hit.h * 0.45 : m,
      x = Math.max(0, hit.x - mx),
      y = Math.max(0, hit.y - m),
      w = Math.min(im.width - x, hit.w + 2 * mx),
      h = Math.min(im.height - y, hit.h + 2 * m);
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
  clearTimeout(wipe);
  wipe = setTimeout(() => {
    if (C.className === 'live') g.clearRect(0, 0, w, h);
  }, 700);
}
async function check(im) {
  const B = await look(im).catch(() => look(im)); // 한 번은 다시 읽어 본다
  return { B, hit: B.find((b) => isIt(b.reads, P.sign, [...O, ...near])) || null };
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
async function still(im, real) {
  last = () => still(im, real);
  stop();
  const id = run;
  paint(im, [], null);
  btn(CLOSE);
  try {
    await ready(id);
    if (id !== run) return;
    say(w('Reading the signs.', '간판을 읽는 중입니다.'));
    const { B, hit } = await check(im);
    if (id !== run) return;
    paint(im, B, hit);
    if (hit && real) tell(im, hit);
    say(
      hit
        ? `${found()} ${w(`We read ${word(B.length)}.`, `글자가 있는 곳 ${B.length}군데를 읽었습니다.`)}`
        : B.length
          ? w(
              `Not here. We read ${word(B.length)} and none is ${name(P.sign)}.`,
              `이 사진에는 없습니다. ${B.length}군데를 읽었지만 ${P.sign} 간판은 없었습니다.`,
            )
          : w(
              'No lettering found. Move closer or use a sharper photo.',
              '글자를 찾지 못했습니다. 더 가까이 가거나 선명한 사진을 쓰세요.',
            ),
    );
    if (hit) named();
    btn(CAM, PHOTO, DRAWN, CLOSE);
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
  try {
    stream = await navigator.mediaDevices.getUserMedia({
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
  if (id !== run) {
    stream.getTracks().forEach((t) => t.stop());
    return;
  }
  V.srcObject = stream;
  try {
    await V.play();
    await ready(id);
    say(w('Point at the signs across the street. Go slowly.', '길 건너 간판을 천천히 비추세요.'));
    btn(PHOTO, CLOSE);
    R.firstChild.className = '';
    let quiet = 0;
    while (id === run) {
      if (!V.videoWidth) {
        await new Promise((r) => setTimeout(r, 120));
        continue;
      }
      const im = shot(V, V.videoWidth, V.videoHeight),
        { B, hit } = await check(im);
      if (id !== run) return;
      if (hit) {
        // 막 들어온 순간에 멈추지 않게 조금 더 보고, 가장 크게 잡힌 화면을 고른다
        let best = { im, B, hit };
        say(w('I see it. Hold still.', '찾았습니다. 잠깐 그대로 계세요.'));
        trace(im.width, im.height, [hit]);
        const until = performance.now() + 1600;
        for (let k = 0; k < 4 && performance.now() < until; k++) {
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
        btn([w('Keep looking', '계속 찾기'), camera], CLOSE);
        return;
      }
      trace(im.width, im.height, B);
      im.width = 0;
      say(
        B.length
          ? w(
              `Read ${word(B.length)}. Not here yet, keep turning.`,
              `${B.length}군데를 읽었습니다. 아직 없으니 천천히 더 돌려 보세요.`,
            )
          : ++quiet > 4
            ? w('No lettering in view. Move closer to the signs.', '글자가 보이지 않습니다. 간판에 더 가까이 가세요.')
            : w('Point at the signs across the street.', '길 건너 간판을 비추세요.'),
      );
      await new Promise((r) => setTimeout(r, 60));
    }
  } catch (e) {
    if (id === run) fail(e);
  }
}
file.onchange = async () => {
  const f = file.files[0];
  file.value = '';
  if (!f) return;
  try {
    const b = await createImageBitmap(f);
    still(shot(b, b.width, b.height), true);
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
  near = [];
  rivals?.then((list) => {
    if (P === p) near = list.filter((x) => x !== p.sign);
  });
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
    if (id === run) still(shot(b, b.width, b.height));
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
