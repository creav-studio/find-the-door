// 첫 화면의 거리 사진. 처음에는 간판이 모두 켜져 있고, 단추 하나를 누르면 휴대폰이 간판을 읽은 뒤 찾는 간판만 남는다.
// 켜진 뒤에는 다른 간판도 눌러서 켜 볼 수 있다. 눈으로 먼저 찾아 눌러도 된다.
// 읽은 위치와 글자(D.read)는 photo/read.mjs 가 같은 사진을 간판 읽기에 넣어 얻은 기록이다. 그래서 내려받을 것이 없다.
// 손으로 누를 수 있는 자리(D.signs)만 사람이 적었다. 말은 화면(영어, 한국어)마다 다르다.
const $ = (i) => document.getElementById(i),
  still = () => matchMedia('(prefers-reduced-motion:reduce)').matches,
  wait = (ms) => new Promise((f) => setTimeout(f, ms));

export function street(D, T) {
  const F = $('scene'),
    P = $('pan'),
    ring = $('ring'),
    cut = $('cut'),
    M = $('tip'),
    first = D.signs.find((s) => s.id === D.ask[0]);
  let busy = 0,
    t0 = 0,
    lit = false;
  const at = (e, [x, y, w, h]) => {
    e.style.left = (x / D.w) * 100 + '%';
    e.style.top = (y / D.h) * 100 + '%';
    e.style.width = (w / D.w) * 100 + '%';
    e.style.height = (h / D.h) * 100 + '%';
  };
  const clear = () => P.querySelectorAll('.tag').forEach((e) => e.remove());

  // 읽은 간판마다 테두리와 읽은 글자를 붙인다
  const tag = (r) => {
    const e = document.createElement('span'),
      t = document.createElement('b');
    e.className = 'tag';
    e.lang = 'ko';
    e.setAttribute('aria-hidden', 'true');
    t.textContent = r.t;
    e.append(t);
    at(e, r.b);
    P.append(e);
    // 이름표는 사진 안에 다 보이게 옮기고, 다른 이름표와 겹치면 간판의 아래, 위, 옆을 차례로 써 본다. 다 겹치면 테두리만 남긴다
    const S = F.getBoundingClientRect(),
      q = e.getBoundingClientRect(),
      W = t.offsetWidth,
      H = t.offsetHeight,
      used = [...P.querySelectorAll('.tag b')].filter((o) => o !== t).map((o) => o.getBoundingClientRect());
    const fit = [
      [0, 0],
      [0, q.height - H],
      [0, -H],
      [0, q.height],
      [q.width, 0],
      [-W, 0],
    ]
      .map(([x, y]) => [
        Math.min(Math.max(q.left + x, S.left + 4), S.right - W - 4),
        Math.min(Math.max(q.top + y, S.top + 4), S.bottom - H - 4),
      ])
      .find(
        ([x, y]) => !used.some((c) => x < c.right + 2 && c.left - 2 < x + W && y < c.bottom + 2 && c.top - 2 < y + H),
      );
    if (!fit) return t.remove();
    t.style.left = fit[0] - q.left - 1 + 'px';
    t.style.top = fit[1] - q.top + 'px';
  };

  // 읽은 간판 하나만 남기고 나머지 불을 끈다
  function alone(s) {
    clear();
    const [x, y, w, h] = s.id in D.hit ? D.read[D.hit[s.id]].b : s.box[0],
      m = Math.min(w, h) * (s.id in D.hit ? 0.38 : 0.06),
      l = Math.max(0, x - m),
      t = Math.max(0, y - m),
      b = [l, t, Math.min(D.w, x + w + m) - l, Math.min(D.h, y + h + m) - t];
    cut.style.clipPath = `inset(${(b[1] / D.h) * 100}% ${100 - ((b[0] + b[2]) / D.w) * 100}% ${100 - ((b[1] + b[3]) / D.h) * 100}% ${(b[0] / D.w) * 100}%)`;
    at(ring, b);
    ring.className = 'lamp';
    F.className = '';
    void F.offsetWidth; // 다른 간판을 눌러도 깜빡이며 켜지게 한다
    F.className = 'lit';
    lit = true;
    $('who1').replaceChildren(...T.title(s));
  }

  /** 위에서 아래로 읽어 내려간 뒤 그 간판만 켠다 */
  async function run(s = first) {
    const id = ++busy;
    clear();
    ring.className = '';
    M.textContent = T.reading;
    if (!still()) {
      F.className = 'scan';
      for (const r of [...D.read].sort((a, b) => a.b[1] - b.b[1])) {
        tag(r);
        await wait(65);
        if (id !== busy) return;
      }
      await wait(550);
      if (id !== busy) return;
    }
    alone(s);
    M.textContent = T.shown(s);
    T.done?.();
  }
  D.signs.forEach((s, n) =>
    s.box.forEach((b) => {
      const e = document.createElement('button');
      e.type = 'button';
      e.setAttribute('aria-label', T.label(n + 1));
      at(e, b);
      e.onclick = () => {
        T.touched?.();
        busy++;
        if (lit) {
          alone(s);
          M.textContent = T.shown(s);
        } else if (s === first) {
          alone(s);
          M.textContent = T.right(s, Math.max(1, Math.round((performance.now() - t0) / 1000)));
          T.done?.();
        } else {
          clear();
          F.className = '';
          at(ring, b);
          ring.className = 'miss';
          M.textContent = T.wrong(s);
        }
      };
      P.append(e);
    }),
  );

  // 아무것도 누르지 않고 보고만 있으면 6초 뒤에 저절로 한 번 켠다
  const seen = new IntersectionObserver(
    (v) => {
      if (!v[0].isIntersecting) return;
      seen.disconnect();
      t0 = performance.now();
      const id = busy;
      setTimeout(() => id === busy && !T.hold?.() && run(), 6000);
    },
    { threshold: 0.4 },
  );
  seen.observe(F);
  return { run, sign: (v) => D.signs.find((s) => s.ko === v) };
}
