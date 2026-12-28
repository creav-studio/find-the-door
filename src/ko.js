// 한국어 화면: 한글을 못 읽는 눈으로 거리를 보고, 외국인 친구에게 가게 링크를 보낸다.
import {street} from './street.js';import {name} from './words.js';
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const flip=s=>el('strong',{className:'flip'},...[...s].map(c=>el('i',{textContent:c})));
const bat=w=>{const c=w.charCodeAt(w.length-1)-44032;return c>=0&&c<11172&&c%28>0};
street($('scene'),JSON.parse($('signs').textContent),{
  want:s=>{const f=flip(s.ko);f.setAttribute('aria-label',s.ko);return['친구가 ',f,'에서 기다립니다. 같은 글자를 찾아 누르세요.']},
  label:n=>`간판 ${n}`,hint:'찾기 어려우면 간판 켜기를 누르세요.',light:'간판 켜기',mine:'친구에게 가게 보내기',
  wrong:()=>'다른 가게입니다. 다시 찾아 보세요.',
  right:(s,t)=>`맞습니다. ${t}초 걸렸습니다. 원래 이름은 ${s.ko}${bat(s.ko)?'이고':'고'}, 글자를 거꾸로 돌려 두었습니다.`,
  shown:s=>`이 간판입니다. 원래 이름은 ${s.ko}${bat(s.ko)?'이고':'고'}, 글자를 거꾸로 돌려 두었습니다.`,
  go:()=>{$('invite').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});$('kname').focus({preventScroll:true})}});
const I=$('kname'),N=$('note'),B=$('share'),V=$('view'),typed=()=>I.value.replace(/[^가-힣0-9 ]/g,'').replace(/ +/g,' ').trim(),good=s=>/[가-힣]/.test(s)&&s.length>1&&s.length<25;
const link=s=>new URL('/#doors='+encodeURIComponent(s),location.href).href;
I.oninput=()=>{const s=typed(),ok=good(s);V.hidden=!ok;if(ok)V.href=link(s);N.textContent=ok?`친구 화면에 보이는 이름: ${name(s)}`:'간판에 적힌 한글 이름을 그대로 적으세요.'};
$('send-form').onsubmit=async e=>{e.preventDefault();const s=typed();if(!good(s)){N.textContent='한글 이름을 두 글자 이상 적으세요.';I.focus();return}
  const url=link(s),text=`See you at ${name(s)}. Open this near the shop and hold up your phone. Only its sign lights up.`;
  try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(text+' '+url);B.textContent='링크를 복사했습니다'}}catch(x){if(x.name!=='AbortError'){N.textContent='복사하지 못했습니다. 아래 주소를 길게 눌러 복사하세요.';V.textContent=url}}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
