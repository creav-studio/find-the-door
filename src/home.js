// 첫 화면: 간판 벽에서 누르거나 이름을 적으면 그 간판만 켜지고, 바로 카메라로 찾는다.
import {roman} from './roman.js';import {name,floor,hue} from './words.js';import {open as find} from './find.js';import * as doors from './doors.js';
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},ko=(t,s,c='')=>el(t,{lang:'ko',textContent:s,className:c});
const nz=s=>s.toLowerCase().replace(/[^a-z0-9가-힣]/g,''),I=$('name'),WALL=[...$('wall').children],LIT=$('wall').querySelector('.on');
const {week,pages}=JSON.parse($('all').textContent);
const A=pages.flatMap(p=>p.places.map(([s,said,f,path])=>({s,said,floor:f,of:p.of,en:p.en,url:path,src:p.src,k:[nz(s),nz(roman(s)),nz(name(s))]})));
const known=s=>A.find(x=>x.s===s),info=s=>known(s)||{s,floor:''};let now=info(LIT.dataset.s);
const TIP=$('tip').textContent,say=t=>$('tip').textContent=t,kr=v=>/[가-힣]/.test(v);

function light(x,cell){now=x;
  if(!cell)cell=WALL.find(b=>b.dataset.s===x.s);
  if(!cell){cell=LIT;cell.dataset.s=x.s;cell.replaceChildren(ko('span',x.s))}
  WALL.forEach(b=>{const on=b===cell;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.dataset.hue=on?hue(x.s):''});
  const t=cell.firstElementChild,n=[...x.s].length;t.style.setProperty('--n',n);
  $('who').textContent=name(x.s);$('where').textContent=x.en?[x.en,floor(x.floor)].filter(Boolean).join(', '):'Not on our list. The camera can still find it.';
  $('told').hidden=!x.of;if(x.of){$('said').textContent=`Named in ${x.said} of ${x.of} AI answers.`;$('src').href=x.src;$('more').href=x.url}
  $('find').textContent=`Find ${name(x.s)} with my camera`;mark()}
const mark=()=>{const on=doors.has(now.s);$('save').textContent=on?'Saved':'Save';$('save').setAttribute('aria-pressed',on)};
WALL.forEach(b=>b.onclick=()=>{I.value='';$('hits').replaceChildren();light(info(b.dataset.s),b)});

function match(v){const q=nz(v),W=v.split(/\s+/).map(nz).filter(Boolean);if(q.length<(kr(v)?1:2))return[];
  const rank=x=>x.k.some(k=>k.startsWith(q))?0:q.length>2&&x.k.some(k=>k.includes(q)||W.length>1&&W.every(w=>k.includes(w)))?1:2;
  return A.map(x=>[rank(x),x]).filter(v=>v[0]<2).sort((a,b)=>a[0]-b[0]||a[1].k[1].length-b[1].k[1].length).map(v=>v[1]).slice(0,5)}
const typed=()=>I.value.replace(/[^가-힣A-Za-z0-9 ]/g,'').trim();
I.oninput=()=>{say(TIP);const m=match(I.value),s=typed();
  if(m.length)light(m[0]);else if(kr(s)&&nz(s).length>1)light({s,floor:''});else if(nz(s).length>2)say('Not on our list in English. Paste the Korean name from your map app or booking.');
  $('hits').replaceChildren(...(m.length>1?m.slice(1):[]).map(x=>{const b=el('button',{type:'button',onclick:()=>{light(x);$('hits').replaceChildren()}},ko('strong',x.s),el('span',{textContent:`${name(x.s)}, ${x.en}`}));return el('li',{},b)}))};
const go=()=>{I.blur();find({sign:now.s,floor:now.floor},WALL.map(b=>b.dataset.s),true)};
$('go').onsubmit=e=>{e.preventDefault();const s=typed();if(s&&!match(I.value).length&&!(kr(s)&&nz(s).length>1)){say('We need the Korean spelling to read the sign. Paste it from your map app or booking.');return}go()};
$('find').onclick=go;$('practice').onclick=()=>find({sign:now.s,floor:now.floor},WALL.map(b=>b.dataset.s),'drawn');
$('save').onclick=()=>{doors.has(now.s)?doors.drop(now.s):doors.save({s:now.s,at:Date.now()})||say('This browser does not let us save.');mark();list()};
addEventListener('door-found',e=>{doors.save({...e.detail,found:Date.now()});mark();list()});

const date=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'long'});
function list(){const D=doors.all();$('mine').replaceChildren(...D.map(d=>{const x=info(d.s),art=d.pic?el('img',{src:d.pic,alt:`Your photo of the ${name(d.s)} sign`}):el('span',{className:'mini'},ko('span',d.s));
  const rm=el('button',{type:'button',className:'rm',textContent:'Remove',onclick:()=>{doors.drop(d.s);mark();list()}});rm.setAttribute('aria-label',`Remove ${name(d.s)}`);
  return el('li',{className:d.found?'done':''},art,el('div',{},x.url?el('a',{href:x.url,textContent:name(d.s)}):el('strong',{textContent:name(d.s)}),el('small',{textContent:d.found?`Found ${date(d.found)}`:[x.en,'not found yet'].filter(Boolean).join(', ')})),d.found?'':el('button',{type:'button',textContent:'Find',onclick:()=>{light(x);go()}}),rm)}));
  $('empty').hidden=!!D.length;$('send').hidden=!D.length}
$('send').onclick=async()=>{const url=doors.link(),n=doors.all().length;try{if(navigator.share)await navigator.share({title:'Doors to find in Korea',text:`${n} ${n===1?'place':'places'} to find`,url});else{await navigator.clipboard.writeText(url);$('send').textContent='Link copied'}}catch(e){if(e.name!=='AbortError')$('send').textContent='Could not copy the link'}};
const S=doors.sent();if(S.length){const box=$('gift');box.hidden=false;box.firstElementChild.textContent=`Someone sent you ${S.length} ${S.length===1?'door':'doors'}: ${S.map(name).join(', ')}.`;$('take').onclick=()=>{S.forEach(s=>doors.has(s)||doors.save({s,at:Date.now()}));box.hidden=true;history.replaceState(null,'',location.pathname);mark();list();$('doors').scrollIntoView()}}
// 새 회차가 늦으면 지금 보는 것이 언제 것인지 알린다
if(Date.now()-Date.parse(week)>9*864e5)$('late').hidden=false;
list();mark();if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
