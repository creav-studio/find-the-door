// 한국어 화면: 외국인 친구의 휴대폰에서 간판이 어떻게 켜지는지 보고, 친구에게 가게 링크를 보낸다.
import {street} from './street.js';import {name} from './words.js';import {open as find} from './find.js';import * as meet from './meet.js';
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const bat=w=>{const c=w.charCodeAt(w.length-1)-44032;return c>=0&&c<11172&&c%28>0};
street($('scene'),JSON.parse($('signs').textContent),{
  want:s=>['친구에게 ',el('strong',{textContent:s.ko}),'에서 만나자고 했다면, 친구 휴대폰에서는 그 간판만 켜집니다.'],
  label:n=>`간판 ${n}`,hint:'간판 켜기를 눌러 친구가 볼 화면을 확인하세요.',reading:'거리의 간판을 하나씩 읽습니다.',light:'간판 켜기',mine:'친구에게 가게 보내기',
  wrong:s=>`${s.ko} 간판입니다. 친구와 만날 가게가 아닙니다.`,
  right:s=>`맞습니다. 한글을 못 읽는 친구는 휴대폰으로 ${s.ko}${bat(s.ko)?'을':'를'} 이렇게 찾습니다.`,
  proof:(n,t,k)=>`이 사진을 간판 읽기에 넣은 결과입니다. 글자가 있는 곳 ${n}군데를 읽었고 이 간판은 ${t}${bat(t)?'으':''}로 읽었습니다.`,
  shown:s=>`한글을 못 읽는 친구도 휴대폰으로 ${s.ko}${bat(s.ko)?'을':'를'} 이렇게 찾습니다.`,
  go:()=>{$('invite').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('kname').focus({preventScroll:true})}});
const I=$('kname'),N=$('note'),B=$('share'),V=$('view'),typed=()=>I.value.replace(/[^가-힣0-9 ]/g,'').replace(/ +/g,' ').trim(),good=s=>/[가-힣]/.test(s)&&s.length>1&&s.length<25;
const K=$('kwhen'),time=()=>meet.good(K.value)?K.value:'',link=s=>new URL('/#doors='+encodeURIComponent(s)+(time()?'&at='+meet.pack(time()):''),location.href).href;
K.oninput=()=>{$('kat').textContent=time()?`친구 화면에 ${meet.when(time(),'ko-KR')} 약속으로 보이고, 친구 달력에 넣으면 10분 전에 알려 줍니다.`:'적으면 친구가 달력에 넣을 수 있고, 10분 전에 알림이 옵니다.';I.oninput()};
I.oninput=()=>{const s=typed(),ok=good(s);V.hidden=!ok;if(ok)V.href=link(s);N.textContent=ok?`친구 화면에 보이는 이름: ${name(s)}`:'간판에 적힌 한글 이름을 그대로 적으세요.'};
$('send-form').onsubmit=async e=>{e.preventDefault();const s=typed();if(!good(s)){N.textContent='한글 이름을 두 글자 이상 적으세요.';I.focus();return}
  const url=link(s),text=`See you at ${name(s)}${time()?`, ${meet.when(time())}`:''}. Open this near the shop and hold up your phone. Only its sign lights up.`;
  try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(text+' '+url);B.textContent='링크를 복사했습니다'}}catch(x){if(x.name!=='AbortError'){N.textContent='복사하지 못했습니다. 아래 주소를 길게 눌러 복사하세요.';V.textContent=url}}};
// 만든 사람도 링크를 보내기 전에 자기 휴대폰으로 해 볼 수 있다
$('try').onclick=()=>{const s=typed();if(!good(s)){N.textContent='찾을 가게의 한글 이름을 먼저 적으세요.';I.focus();return}find({sign:s,floor:''},[],true)};
const R=$('real');if(R)R.onclick=()=>{const d=JSON.parse(R.dataset.real);find(d,d.others,'/real.jpg')};
// 새 이름을 받지 못한 주에는 그렇다고 알린다
fetch('/week.json',{cache:'no-store'}).then(r=>r.json()).then(({tried,ok})=>{if(ok===false&&/^\d{4}-\d\d-\d\d$/.test(tried)){$('held').hidden=false;$('held').textContent=`${+tried.slice(5,7)}월 ${+tried.slice(8)}일에 GenRank.com에서 새 답변을 받지 못했습니다. 지난 회차를 보여 드리고 있고, 일요일마다 다시 받습니다.`}}).catch(()=>{});
try{$('eng').onclick=()=>{localStorage.lang='en'}}catch{}
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
