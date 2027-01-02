// 간판을 찾은 순간을 4초 영상으로 만든다: 거리, 읽는 테두리, 회색, 간판 하나.
// 모두 휴대폰 안에서 만들고, 사용자가 보낼 때만 밖으로 나간다. 영상을 못 만드는 브라우저에서는 마지막 장면을 사진으로 준다.
const SIZE = 720,
  BAR = 148,
  TIME = 4.2,
  // 메신저에서 바로 열리는 mp4 만 쓴다
  KIND = ['video/mp4;codecs=avc1.42E01F', 'video/mp4'].find((t) => globalThis.MediaRecorder?.isTypeSupported(t));
const even = (n) => Math.round(n / 2) * 2,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  ease = (t) => t * t * (3 - 2 * t),
  part = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

/** 간판이 가운데쯤 오도록 정사각형에서 세로 5:4 사이로 자른다 */
export function crop(im, hit) {
  const w = Math.min(im.width, Math.max(im.height, hit.w * 1.1)),
    h = Math.min(im.height, w * 1.25);
  return {
    x: clamp(hit.x + hit.w / 2 - w / 2, 0, im.width - w),
    y: clamp(hit.y + hit.h / 2 - h / 2, 0, im.height - h),
    w,
    h,
  };
}

/** im: 원본, grey: 어둡게 한 같은 크기 그림, B: 읽은 곳, box: 켤 간판 */
function film({ im, grey, B, box, sign, name }) {
  const R = crop(im, box),
    k = SIZE / R.w,
    H = even(R.h * k),
    c = canvas(SIZE, H + BAR),
    g = c.getContext('2d'),
    still = matchMedia('(prefers-reduced-motion: reduce)').matches,
    at = (b) => [(b.x - R.x) * k, (b.y - R.y) * k, b.w * k, b.h * k],
    [x, y, w, h] = at(box),
    zoom = still ? 1 : clamp(Math.min((SIZE * 0.7) / w, (H * 0.7) / h), 1, 1.5),
    lay = (s) => g.drawImage(s, R.x, R.y, R.w, R.h, 0, 0, SIZE, H);
  let size = 62;
  const font = () => `${size}px "Black Han Sans", sans-serif`;
  for (g.font = font(); g.measureText(sign).width > 430 && size > 24; g.font = font()) size -= 2;
  return {
    c,
    H,
    draw(t) {
      const dark = part(t, 1.5, 1.9),
        on = still ? t > 1.9 : (t > 2.05 && t < 2.15) || (t > 2.25 && t < 2.33) || t > 2.45,
        go = part(t, 2.5, 3.6),
        z = 1 + (zoom - 1) * go;
      g.save();
      g.beginPath();
      g.rect(0, 0, SIZE, H);
      g.clip();
      // 키워도 가장자리가 비지 않는 데까지만 간판을 가운데로 옮긴다
      g.translate(clamp(SIZE / 2 - (x + w / 2) * z, SIZE - SIZE * z, 0) * go, clamp(H / 2 - (y + h / 2) * z, H - H * z, 0) * go);
      g.scale(z, z);
      lay(im);
      if (dark) {
        g.globalAlpha = dark;
        lay(grey);
        g.globalAlpha = 1;
      }
      // 읽은 간판마다 테두리가 차례로 생겼다가 회색과 함께 사라진다
      g.strokeStyle = '#fff';
      g.lineWidth = 3;
      g.globalAlpha = 1 - dark;
      B.slice(0, Math.ceil(part(t, 0.5, 1.4) * B.length)).forEach((b) => g.strokeRect(...at(b)));
      g.globalAlpha = 1;
      if (on) {
        g.drawImage(im, box.x, box.y, box.w, box.h, x, y, w, h);
        g.lineWidth = 7 / z;
        g.strokeStyle = '#ffd84a';
        g.strokeRect(x, y, w, h);
      }
      g.restore();
      g.fillStyle = '#1c2023';
      g.fillRect(0, H, SIZE, BAR);
      g.textBaseline = 'alphabetic';
      g.textAlign = 'left';
      g.fillStyle = '#ffd84a';
      g.font = font();
      g.fillText(sign, 32, H + 78);
      g.fillStyle = '#fff';
      g.font = '28px "IBM Plex Sans KR", sans-serif';
      g.fillText(name, 32, H + 120, 430);
      g.textAlign = 'right';
      g.font = '600 26px "IBM Plex Sans KR", sans-serif';
      g.fillText('Find the Door', SIZE - 32, H + 78);
      g.fillStyle = '#c3cacd';
      g.font = '24px "IBM Plex Sans KR", sans-serif';
      g.fillText('door.creav.kr', SIZE - 32, H + 118);
    },
  };
}
const photo = (F) => {
  F.draw(TIME);
  return new Promise((ok) => F.c.toBlob((b) => ok(b && { blob: b, ext: 'jpg' }), 'image/jpeg', 0.9));
};
/** show(canvas, 높이): 만드는 동안 화면에도 같은 장면을 보여 준다. stop(): 참이면 그만둔다 */
export async function make(x, show, stop) {
  await Promise.all([
    document.fonts.load('62px "Black Han Sans"', x.sign),
    document.fonts.load('600 26px "IBM Plex Sans KR"'),
  ]).catch(() => {});
  if (stop()) return null;
  const F = film(x);
  const blob = await record(F, show, stop).catch((e) => console.error('record:', e?.message || e));
  if (stop()) return null;
  return blob ? { blob, ext: 'mp4' } : photo(F);
}
// 장면을 그리면서 녹화한다. 녹화를 못 하거나 도중에 어긋나면 아무것도 돌려주지 않고, 그때는 사진을 쓴다
async function record(F, show, stop) {
  let rec, tape;
  let broken = !KIND;
  const got = [];
  const away = () => (broken = true);
  document.addEventListener('visibilitychange', away);
  try {
    if (KIND) {
      tape = F.c.captureStream(30);
      rec = new MediaRecorder(tape, { mimeType: KIND, videoBitsPerSecond: 4e6 });
      rec.ondataavailable = (e) => e.data.size && got.push(e.data);
      rec.onerror = () => (broken = true);
      F.draw(0);
      rec.start();
    }
  } catch {
    broken = true;
  }
  const done = new Promise((ok) => rec && (rec.onstop = ok));
  try {
    const from = performance.now();
    for (let t = 0; t < TIME; t = (performance.now() - from) / 1000) {
      if (stop()) return;
      F.draw(t);
      show(F.c, F.H);
      // 다른 앱으로 나가면 장면이 멈춘 채 녹화된다. 그때도 0.5초마다 그만둘지 확인한다
      const drawn = await Promise.race([
        new Promise((ok) => requestAnimationFrame(() => ok(true))),
        new Promise((ok) => setTimeout(ok, 500, false)),
      ]);
      if (!drawn || document.hidden) broken = true;
    }
    F.draw(TIME);
    if (broken || rec.state !== 'recording') return;
    rec.stop();
    const late = await Promise.race([done, new Promise((ok) => setTimeout(ok, 4000, 'late'))]);
    const blob = new Blob(got, { type: 'video/mp4' });
    if (late !== 'late' && !broken && blob.size > 20000 && (await plays(blob))) return blob;
  } finally {
    document.removeEventListener('visibilitychange', away);
    if (rec && rec.state !== 'inactive') rec.stop();
    tape?.getTracks().forEach((t) => t.stop());
  }
}
// 만든 영상을 이 브라우저가 열 수 있나. 녹화는 이미 탈 없이 끝났으니, 답이 늦으면 열리는 것으로 본다
const plays = (blob) =>
  new Promise((ok) => {
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'metadata' }),
      u = URL.createObjectURL(blob),
      end = (r) => {
        ok(r);
        v.removeAttribute('src');
        URL.revokeObjectURL(u);
      };
    v.onloadedmetadata = () => end(true);
    v.onerror = () => end(false);
    setTimeout(end, 1500, true);
    v.src = u;
  });

/** 첫 화면의 견본: 보이는 동안만 돌리고, 움직임 줄이기를 켠 사람에게는 마지막 장면을 보여 준다 */
export function sample(v) {
  if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  new IntersectionObserver(([x]) => (x.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.4 }).observe(v);
}
