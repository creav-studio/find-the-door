// 만나는 시간. 값은 '2027-01-02T18:30' 처럼 한국 시간으로 적고, 어느 나라 휴대폰에서 열어도 한국 시간으로 읽는다.
import {name} from './words.js';
export const good=v=>/^20\d\d-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d$/.test(v||'')&&!isNaN(ms(v));
export const ms=v=>Date.parse(v+':00+09:00');
export const pack=v=>v.replace(/\D/g,''),unpack=t=>/^\d{12}$/.test(t||'')?`${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)}T${t.slice(8,10)}:${t.slice(10)}`:'';
export const when=(v,l='en-GB')=>new Intl.DateTimeFormat(l,{timeZone:'Asia/Seoul',weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit',hour12:l==='ko-KR'}).format(ms(v));
// 곧 갈 가게: 하루 안에 남았거나 두 시간 안에 지난 약속
export const soon=(D,now=Date.now())=>D.filter(d=>!d.found&&good(d.at2)&&ms(d.at2)>now-72e5&&ms(d.at2)<now+864e5).sort((a,b)=>ms(a.at2)-ms(b.at2))[0];
const z=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,''),esc=s=>s.replace(/[\\;,]/g,'\\$&');
const words=s=>({title:`${name(s)} (${s})`,url:new URL('/#doors='+encodeURIComponent(s),location.href).href});
export function ics(s,v){const w=words(s),a=ms(v);return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Find the Door//EN','BEGIN:VEVENT',`UID:${a}-${encodeURIComponent(s)}@door`,`DTSTAMP:${z(Date.now())}`,`DTSTART:${z(a)}`,`DTEND:${z(a+36e5)}`,`SUMMARY:${esc(w.title)}`,`DESCRIPTION:${esc('Open this in the street and hold up your phone. Only its sign lights up. ')}${w.url}`,`URL:${w.url}`,'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${esc(w.title)}`,'TRIGGER:-PT10M','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')}
export const google=(s,v)=>{const w=words(s),a=ms(v);return'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:w.title,dates:z(a)+'/'+z(a+36e5),details:'Open this in the street and hold up your phone. Only its sign lights up. '+w.url})};
// 안드로이드는 구글 캘린더로, 나머지는 달력 파일로 넣는다. 달력이 10분 전에 알리고, 그 안의 주소가 이 가게를 다시 연다
export function put(s,v){if(/android/i.test(navigator.userAgent)){open(google(s,v),'_blank','noopener');return}
  const u=URL.createObjectURL(new Blob([ics(s,v)],{type:'text/calendar'})),a=Object.assign(document.createElement('a'),{href:u,download:'find-the-door.ics'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3e4)}
