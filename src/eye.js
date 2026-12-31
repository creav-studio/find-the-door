// 휴대폰 안에서만 도는 간판 읽기. 사진과 영상은 어디로도 보내지 않는다.
let ort, spot, read, dict;
const at = (f) => new URL('m/' + f, import.meta.url).href;
const cv = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  },
  cx = (c) => c.getContext('2d', { willReadFrequently: true });
// 끊김, 오류 코드, 받다가 멈춤은 모두 '못 받음'으로 알린다
const missing = () => {
  throw Error('download');
};
const get = (f, tick, signal) => pull(f, tick, signal).catch(missing);
async function pull(f, tick, signal) {
  const r = await fetch(at(f), { signal });
  if (!r.ok) missing();
  const R = r.body.getReader(),
    out = [];
  for (;;) {
    const { done, value } = await R.read();
    if (done) break;
    out.push(value);
    tick(value.length);
  }
  return new Uint8Array(await new Blob(out).arrayBuffer());
}
// 준비가 한 번 어긋나면 조용히 한 번 더 해 본다. 내려받기 실패는 바로 알린다
let job;
export const load = (say) =>
  (job ??= start(say)
    .catch((e) => {
      if (e?.message === 'download') throw e;
      return start(say);
    })
    .catch((e) => {
      job = null;
      throw e;
    }));
const SIZE = 331000; // 받는 파일 33.1MB 의 1%
const start = async (say) => {
  let got = 0;
  const t = (n) => say(Math.min(99, Math.round((got += n) / SIZE)));
  ort = await import(at('ort.wasm.min.mjs')).catch(missing);
  ort.env.wasm.wasmPaths = at('');
  ort.env.wasm.numThreads = 1;
  ort.env.logLevel = 'error';
  // 하나라도 못 받으면 나머지도 멈춘다. 늦게 온 진행률이 알림을 덮지 않게 한다
  const all = new AbortController(),
    s = all.signal;
  const [w, a, b, d] = await Promise.all([
    get('ort-wasm-simd-threaded.wasm', t, s),
    get('spot.onnx', t, s),
    get('read.onnx', t, s),
    get('dict.json', () => {}, s).then((x) => JSON.parse(new TextDecoder().decode(x))),
  ]).catch((e) => {
    all.abort();
    throw e;
  });
  dict = d;
  ort.env.wasm.wasmBinary = w.buffer;
  spot = await ort.InferenceSession.create(a);
  read = await ort.InferenceSession.create(b);
};
async function line(c) {
  const w = Math.min(640, Math.max(48, Math.round((c.width * 48) / c.height))),
    k = cv(w, 48),
    g = cx(k);
  g.drawImage(c, 0, 0, w, 48);
  const d = g.getImageData(0, 0, w, 48).data;
  k.width = 0;
  const n = w * 48,
    a = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) a[j * n + i] = d[i * 4 + 2 - j] / 127.5 - 1;
  const r = (await read.run({ [read.inputNames[0]]: new ort.Tensor('float32', a, [1, 3, 48, w]) }))[
      read.outputNames[0]
    ],
    [, T, V] = r.dims;
  let s = '',
    l = 0;
  for (let t = 0; t < T; t++) {
    let b = 0,
      m = -1;
    for (let v = 0, o = t * V; v < V; v++)
      if (r.data[o + v] > m) {
        m = r.data[o + v];
        b = v;
      }
    if (b && b !== l) s += dict[b - 1] ?? ' ';
    l = b;
  }
  return s;
}
async function places(im) {
  const s = 960 / Math.max(im.width, im.height),
    W = Math.max(32, Math.round((im.width * s) / 32) * 32),
    H = Math.max(32, Math.round((im.height * s) / 32) * 32),
    k = cv(W, H),
    g = cx(k);
  g.drawImage(im, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  k.width = 0;
  const n = W * H,
    a = new Float32Array(3 * n),
    M = [0.485, 0.456, 0.406],
    S = [0.229, 0.224, 0.225];
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) a[c * n + i] = (d[i * 4 + 2 - c] / 255 - M[c]) / S[c];
  const p = (await spot.run({ [spot.inputNames[0]]: new ort.Tensor('float32', a, [1, 3, H, W]) }))[spot.outputNames[0]]
      .data,
    seen = new Uint8Array(n),
    out = [];
  for (let i = 0; i < n; i++) {
    if (seen[i] || p[i] < 0.3) continue;
    const q = [i];
    let x0 = W,
      x1 = 0,
      y0 = H,
      y1 = 0,
      c = 0,
      u = 0;
    seen[i] = 1;
    while (q.length) {
      const j = q.pop(),
        x = j % W,
        y = (j / W) | 0;
      c++;
      u += p[j];
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
      for (const e of [x ? j - 1 : -1, x < W - 1 ? j + 1 : -1, j - W, j + W])
        if (e >= 0 && e < n && !seen[e] && p[e] >= 0.3) {
          seen[e] = 1;
          q.push(e);
        }
    }
    if (c < 40 || u / c < 0.5) continue;
    const h = y1 - y0,
      w = x1 - x0,
      m = Math.min(h, w) * 0.45,
      X = im.width / W,
      Y = im.height / H;
    out.push({ x: Math.max(0, (x0 - m) * X), y: Math.max(0, (y0 - m) * Y), w: (w + 2 * m) * X, h: (h + 2 * m) * Y });
  }
  return out.sort((a, b) => b.w * b.h - a.w * a.h).slice(0, 30);
}
// 간판마다 {x,y,w,h,reads}. 세로 간판은 글자 수를 셋으로 짐작해 눕혀 읽는다.
export async function look(im) {
  const B = await places(im);
  for (const b of B) {
    if (b.h > b.w * 1.6) {
      b.reads = [];
      const n = Math.round(b.h / b.w);
      for (const k of new Set([n - 1, n, n + 1].filter((v) => v > 1 && v < 10))) {
        const c = cv(k * 48, 48),
          g = cx(c);
        for (let i = 0; i < k; i++) g.drawImage(im, b.x, b.y + (b.h * i) / k, b.w, b.h / k, i * 48, 0, 48, 48);
        b.reads.push(await line(c));
        c.width = 0;
      }
    } else {
      const c = cv(Math.max(8, b.w | 0), Math.max(8, b.h | 0));
      cx(c).drawImage(im, b.x, b.y, b.w, b.h, 0, 0, c.width, c.height);
      b.reads = [await line(c)];
      c.width = 0;
    }
  }
  return B;
}
