// 저장한 가게. 이 휴대폰의 브라우저에만 있고 서버로 보내지 않는다.
import {unpack} from './meet.js';
const K='doors';
export const all=()=>{try{return JSON.parse(localStorage.getItem(K))||[]}catch{return[]}};
const put=a=>{try{localStorage.setItem(K,JSON.stringify(a));return true}catch{return false}};
export const has=s=>all().some(d=>d.s===s);
export const drop=s=>put(all().filter(d=>d.s!==s));
export function save(d){const a=all(),i=a.findIndex(x=>x.s===d.s),v=i<0?d:{...a[i],...d};
  const withIt=x=>i<0?[x,...a]:a.map((y,n)=>n===i?x:y);
  if(put(withIt(v)))return true;const{pic,...rest}=v;return put(withIt(rest))} // 자리가 모자라면 사진 없이 저장
// 일행에게 보내는 주소: 이름만 담는다
export const link=()=>new URL('/#doors='+all().map(d=>encodeURIComponent(d.s)).join(','),location.href).href;
// 약속 시간이 있으면 뒤에 &at=202701021830 이 붙는다(한국 시간)
const hash=()=>location.hash.slice(1).split('&'),part=k=>(hash().find(x=>x.startsWith(k+'='))||'').slice(k.length+1);
export const sentAt=()=>unpack(part('at'));
export const sent=()=>location.hash.startsWith('#doors=')?part('doors').split(',').map(x=>{try{return decodeURIComponent(x)}catch{return''}}).filter(x=>/^[가-힣0-9 ]{2,24}$/.test(x)).slice(0,30):[];
