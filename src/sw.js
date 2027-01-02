// 신호가 약한 거리에서도 열리게 한다. 간판 읽기 파일은 한 번 받아 두고, 화면은 새것을 먼저 찾는다.
const V = 'page-__BUILD__',
  M = 'reader-1',
  CORE = [
    '/',
    '/ko/',
    '/style.css',
    '/phone.css',
    '/wide.css',
    '/block.js',
    '/street.js',
    '/street.jpg',
    '/ko.js',
    '/home.js',
    '/app.js',
    '/find.js',
    '/clip.js',
    '/eye.js',
    '/match.js',
    '/roman.js',
    '/words.js',
    '/places.js',
    '/neighbours.json',
    '/doors.js',
    '/meet.js',
  ];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(V)
      .then((c) => c.addAll(CORE))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((k) => Promise.all(k.filter((x) => x !== V && x !== M).map((x) => caches.delete(x))))
      .then(() => self.clients.claim()),
  ),
);
// 휴대폰에 저장할 공간이 없어 담기에 실패해도 받은 것은 그대로 쓴다
const keep = (e, name, q, r) => {
  if (r.ok) {
    const k = r.clone();
    e.waitUntil(
      caches
        .open(name)
        .then((c) => c.put(q, k))
        .catch(() => {}),
    );
  }
  return r;
};
self.addEventListener('fetch', (e) => {
  const q = e.request,
    u = new URL(q.url);
  if (q.method !== 'GET' || u.pathname === '/week.json') return; // 새 회차 확인은 저장본으로 답하지 않는다
  if (
    (u.origin === location.origin && u.pathname.startsWith('/m/')) ||
    /^fonts\.(gstatic|googleapis)\.com$/.test(u.host)
  )
    return e.respondWith(caches.match(q).then((r) => r || fetch(q).then((r) => keep(e, M, q, r))));
  if (u.origin !== location.origin) return;
  e.respondWith(
    (async () => {
      const old = () => caches.match(q, { ignoreSearch: true });
      // 5초 안에 답이 오지 않으면 저장본을 쓴다. 답이 오기 시작하면 느려도 끝까지 받는다
      const stop = new AbortController(),
        t = setTimeout(() => stop.abort(), 5000);
      try {
        const r = await fetch(q, { signal: stop.signal });
        clearTimeout(t);
        return keep(e, V, q, r);
      } catch (x) {
        const r = await old();
        if (r) return r;
        throw x;
      }
    })(),
  );
});
