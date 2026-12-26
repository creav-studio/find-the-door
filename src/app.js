// 지역 목록과 가게 화면
import {name,floor,cap} from './words.js';import {open as find} from './find.js';import * as doors from './doors.js';
const $=i=>document.getElementById(i),D=JSON.parse($('data').textContent),P=D.places,rows=[...document.querySelectorAll('#list>li')];let i=0,ko=null;
if('speechSynthesis'in window){const pick=()=>ko=speechSynthesis.getVoices().find(v=>v.lang.startsWith('ko'));pick();speechSynthesis.onvoiceschanged=pick}
const fit=()=>{const s=$('sign').firstElementChild;s.style.fontSize='100px';s.style.fontSize=Math.min(96,100*($('sign').clientWidth-40)/s.offsetWidth)+'px'};
const mark=()=>{const d=doors.all().find(d=>d.s===P[i].sign);$('save').textContent=d?.found?'Found':d?'Saved':'Save';$('save').setAttribute('aria-pressed',!!d)};
function show(n,move){i=n;const p=P[n];if(rows.length){rows[n].append($('panel'));rows.forEach((r,k)=>r.firstElementChild.setAttribute('aria-expanded',k===n));
  const s=document.createElement('span');s.lang='ko';s.textContent=p.sign;$('sign').replaceChildren(s);$('said').textContent=`Named in ${p.said} of ${D.of} AI answers`;$('shop').href='https://www.genrank.com/ko-kr/e/'+encodeURIComponent(p.gr);$('map').href='https://map.naver.com/p/search/'+encodeURIComponent(p.addr);$('page').href=p.path}
  $('hear').textContent='Hear it';fit();mark();document.fonts.load('96px "Black Han Sans"',p.sign).then(fit,()=>{});
  if(move)rows[n].scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
rows.forEach((r,n)=>r.firstElementChild.onclick=()=>show(n,true));addEventListener('resize',fit);
const others=()=>[...P.map(p=>p.sign),...(D.near||[]),...P[i].decoy];
const want=p=>({...p,of:D.of,src:D.src,when:D.when});
$('find').onclick=()=>find(want(P[i]),others(),true);
$('save').onclick=()=>{const s=P[i].sign;doors.has(s)?doors.drop(s):doors.save({s,at:Date.now()});mark()};
addEventListener('door-found',e=>{doors.save({...e.detail,found:Date.now()});mark()});
$('hear').onclick=e=>{if(!ko){e.target.textContent='No Korean voice';return}const u=new SpeechSynthesisUtterance(P[i].sign);u.voice=ko;u.lang='ko-KR';u.rate=.75;speechSynthesis.cancel();speechSynthesis.speak(u)};
$('driver').onclick=()=>{const p=P[i];$('card').innerHTML=`<div class="kr" lang="ko">기사님, 여기로 가 주세요.</div><div class="big" lang="ko">${p.ko}</div><div class="ad" lang="ko">${p.addr}${p.floor?`<br>${p.floor==='B'?'지하':p.floor+'층'}`:''}</div><div>Driver, please take me here. ${name(p.sign)}, ${D.en}.</div><p class="note">${p.two?'Public shop records and an AI answer give this same address.':'This address comes from public shop records only. Places move, so call or check a map before a long ride.'}</p><button class="close">Close</button>`;$('dlg').showModal();$('card').querySelector('.close').onclick=()=>$('dlg').close()};
const at=P.findIndex(p=>{try{return p.sign===decodeURIComponent(location.hash.slice(1))}catch{return false}});show(at<0?0:at,at>0);if(location.hash==='#practice')find(want(P[0]),others(),'drawn');
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
