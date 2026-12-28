// 첫 화면 거리 사진(street.jpg)을 이 도구의 간판 읽기(eye.js, match.js)에 넣고 나온 결과를 src/street.json 에 적는다.
// 첫 화면은 이 기록을 보여 준다. 위치도 글자도 손으로 고치지 않는다. 쓰기: node build.mjs && node photo/read.mjs && node build.mjs
import P from 'puppeteer-core';import http from 'node:http';import fs from 'node:fs';
const T={html:'text/html',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',json:'application/json',jpg:'image/jpeg'};
const sv=http.createServer((q,r)=>{const f='site'+decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html');if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(4473);
const D=JSON.parse(fs.readFileSync('src/street.json','utf8')),b=await P.launch({executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{const p=await b.newPage();await p.setBypassServiceWorker(true);await p.goto('http://localhost:4473/ko/',{waitUntil:'load'});
const R=await p.evaluate(async D=>{const {load,look}=await import('/eye.js'),{isIt,score}=await import('/match.js');await load(()=>{});const i=new Image;i.src='/street.jpg';await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);
  const k=D.w/c.width,B=(await look(c)).filter(b=>b.reads.some(t=>/[가-힣]{2}/.test(t))),hit={};
  for(const id of D.ask){const s=D.signs.find(x=>x.id===id),o=D.signs.filter(x=>x!==s).map(x=>x.ko),n=B.findIndex(b=>isIt(b.reads,s.ko,o));if(n<0)throw Error(s.ko+' 못 찾음');hit[id]=n;B[n].t=B[n].reads.map(t=>[score(t,s.ko),t]).sort((a,b)=>b[0]-a[0])[0][1]}
  return{read:B.map(b=>({b:[b.x,b.y,b.w,b.h].map(v=>Math.round(v*k)),t:b.t||b.reads[b.reads.length>>1]||b.reads.find(Boolean)})),hit}},D);
fs.writeFileSync('src/street.json',JSON.stringify({...D,...R}));console.log(R.read.length,'개 읽음',R.read.map(x=>x.t).join(' '),R.hit)}finally{await b.close();sv.close()}
