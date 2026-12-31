// 첫 화면의 거리 사진. 화면에 들어오면 거리의 불이 꺼지고 찾는 간판 하나만 남는다.
// 다른 간판으로 해 보면 눈으로 먼저 찾아 보고, 켜면 휴대폰이 간판을 하나씩 읽은 뒤 그 간판만 남는다.
// 읽은 위치와 글자(D.read)는 photo/read.mjs 가 같은 사진을 간판 읽기에 넣어 얻은 기록이다. 그래서 내려받을 것이 없다.
// 손으로 누를 수 있는 자리(D.signs)만 사람이 적었다. 말은 화면(영어, 한국어)마다 다르다.
const $ = (i) => document.getElementById(i),
  still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export function street(box, D, T) {
  const F = $('scene'),
    ring = $('ring'),
    cut = $('cut'),
    M = $('say'),
    go = $('light'),
    next = $('next'),
    proof = $('proof'),
    jump = $('jump'); // 한국어 화면에만 있다
  let n = 0,
    t0 = 0,
    done = true, // 처음에는 저절로 켜지므로 누를 것이 없다
    busy = 0;
  const at = (e, [x, y, w, h]) => {
    e.style.left = (x / D.w) * 100 + '%';
    e.style.top = (y / D.h) * 100 + '%';
    e.style.width = (w / D.w) * 100 + '%';
    e.style.height = (h / D.h) * 100 + '%';
  };
  const now = () => D.signs.find((s) => s.id === D.ask[n]),
    off = (v) => F.querySelectorAll('button').forEach((b) => (b.disabled = v)),
    clear = () => F.querySelectorAll('.tag').forEach((e) => e.remove());
  function ask() {
    busy++;
    clear();
    done = false;
    t0 = 0;
    F.className = '';
    ring.className = '';
    M.textContent = T.hint;
    M.hidden = false;
    proof.hidden = true;
    go.disabled = go.hidden = false;
    $('who1').replaceChildren(...T.want(now()));
    next.hidden = true;
    if (jump) jump.hidden = true;
    off(false);
  }
  // 읽은 간판마다 테두리와 읽은 글자를 잠깐 붙인다. 위에서 아래로 훑는다
  const tag = (r) => {
    const e = document.createElement('span'),
      t = document.createElement('b');
    e.className = 'tag';
    e.lang = 'ko';
    e.setAttribute('aria-hidden', 'true');
    t.textContent = r.t;
    e.append(t);
    at(e, r.b);
    F.append(e);
    // 이름표는 사진 안에 다 보이게 옮기고, 다른 이름표와 겹치면 간판의 아래, 위, 옆을 차례로 써 본다. 다 겹치면 테두리만 남긴다
    const S = F.getBoundingClientRect(),
      q = e.getBoundingClientRect(),
      W = t.offsetWidth,
      H = t.offsetHeight,
      used = [...F.querySelectorAll('.tag b')].filter((o) => o !== t).map((o) => o.getBoundingClientRect());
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
  async function scan() {
    const id = ++busy;
    go.disabled = true;
    off(true);
    ring.className = '';
    F.className = 'scan';
    M.textContent = T.reading;
    for (const r of [...D.read].sort((a, b) => a.b[1] - b.b[1])) {
      tag(r);
      await new Promise((f) => setTimeout(f, 85));
      if (id !== busy) return false;
    }
    await new Promise((f) => setTimeout(f, 650));
    return id === busy;
  }
  async function lit(byHand) {
    const s = now(),
      r = D.read[D.hit[s.id]],
      secs = byHand && t0 ? Math.max(1, Math.round((performance.now() - t0) / 1000)) : 0;
    if (!byHand && !still() && !(await scan())) return;
    alone(r);
    $('who1').replaceChildren(...T.only(s));
    M.textContent = secs ? T.right(s, secs) : T.shown(s);
    proof.textContent = T.proof(D.read.length, r.t, s.ko);
    proof.hidden = false;
    go.hidden = true;
    next.hidden = false;
    if (jump) jump.hidden = false;
  }
  // 읽은 간판 하나만 남기고 나머지 불을 끈다
  function alone(r) {
    clear();
    done = true;
    const [x, y, w, h] = r.b,
      m = Math.min(w, h) * 0.38,
      b = [Math.max(0, x - m), Math.max(0, y - m), w + 2 * m, h + 2 * m];
    cut.style.clipPath = `inset(${(b[1] / D.h) * 100}% ${100 - ((b[0] + b[2]) / D.w) * 100}% ${100 - ((b[1] + b[3]) / D.h) * 100}% ${(b[0] / D.w) * 100}%)`;
    at(ring, b);
    ring.className = 'lamp';
    F.className = 'lit';
    off(true);
  }
  D.signs.forEach((s) =>
    s.box.forEach((b) => {
      const e = document.createElement('button');
      e.type = 'button';
      e.setAttribute('aria-label', T.label(D.signs.indexOf(s) + 1));
      at(e, b);
      e.onclick = () => {
        if (done) return;
        if (s === now()) return lit(true);
        at(ring, b);
        ring.className = 'miss';
        M.textContent = T.wrong(s);
      };
      F.append(e);
    }),
  );
  // 사진이 보이면 잠깐 거리를 다 보여 준 뒤 불을 끈다
  const seen = new IntersectionObserver(
    (v) => {
      if (!v[0].isIntersecting) return;
      seen.disconnect();
      const id = ++busy;
      setTimeout(() => id === busy && alone(D.read[D.hit[now().id]]), still() ? 0 : 900);
    },
    { threshold: 0.4 },
  );
  seen.observe(F);
  off(true);
  go.onclick = () => lit(false);
  next.onclick = () => {
    n = (n + 1) % D.ask.length;
    ask();
    t0 = performance.now();
  };
}
