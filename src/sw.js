// 신호가 약한 거리에서도 열리게 한다. 간판 읽기 파일은 한 번 받아 두고, 화면은 새것을 먼저 찾는다.
const V='page-__BUILD__',M='reader-1',CORE=['/','/ko/','/street.js','/street.jpg','/ko.js','/home.js','/app.js','/find.js','/eye.js','/match.js','/roman.js','/words.js','/doors.js','/meet.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==M).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// 휴대폰에 저장할 공간이 없어 담기에 실패해도 받은 것은 그대로 쓴다
const keep=async(name,q,r)=>{if(r.ok){const k=r.clone();try{await(await caches.open(name)).put(q,k)}catch{}}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.pathname==='/week.json')return; // 새 회차 확인은 저장본으로 답하지 않는다
  if(u.origin===location.origin&&u.pathname.startsWith('/m/')||/^fonts\.(gstatic|googleapis)\.com$/.test(u.host))return e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>keep(M,q,r))));
  if(u.origin!==location.origin)return;
  e.respondWith((async()=>{const old=()=>caches.match(q,{ignoreSearch:true});try{const t=AbortSignal.timeout(5000),r=await fetch(q,{signal:t});return await keep(V,q,r)}catch(x){const r=await old();if(r)return r;throw x}})())});
