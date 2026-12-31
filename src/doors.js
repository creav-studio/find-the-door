// 저장한 가게. 이 휴대폰의 브라우저에만 있고 서버로 보내지 않는다.
// 이름이 같은 가게가 여러 곳이라 주소(u)까지 같아야 같은 가게로 본다. 한국어 화면은 친구에게 보낸 가게를 따로 적는다
import { unpack } from './meet.js';
const KEY = globalThis.document?.documentElement.lang === 'ko' ? 'sent' : 'doors';
export const all = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};
const put = (a) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
    return true;
  } catch {
    return false;
  }
};
export const isSame = (a, b) => a.s === b.s && (!a.u || !b.u || a.u === b.u);
export const get = (x) => all().find((d) => isSame(d, x));
export const has = (x) => !!get(x);
export const drop = (x) => put(all().filter((d) => !isSame(d, x)));
export function save(x) {
  const a = all();
  const i = a.findIndex((d) => isSame(d, x));
  const v = i < 0 ? x : { ...a[i], ...x };
  const list = (y) => (i < 0 ? [y, ...a] : a.map((d, n) => (n === i ? y : d)));
  if (put(list(v))) return true;
  const { pic, ...rest } = v; // 저장 공간이 모자라면 사진 없이 저장
  return put(list(rest));
}

// 주소에 담는 것: 난포@seongsu,밀본 과 약속 시간 at=202701021830 (한국 시간)
const area = (d) => d.area || d.u?.split('/')[1];
export const pack = (d) => encodeURIComponent(d.s) + (area(d) ? '@' + area(d) : '');
export const link = () => new URL('/#doors=' + all().map(pack).join(','), location.href).href;
const part = (hash, key) =>
  (
    hash
      .slice(1)
      .split('&')
      .find((x) => x.startsWith(key + '=')) || ''
  ).slice(key.length + 1);
export const sentAt = (hash = location.hash) => unpack(part(hash, 'at'));
export const NAME = /^(?=.*[가-힣])[가-힣A-Za-z0-9 &.'+-]{2,24}$/;
export const sent = (hash = location.hash) =>
  part(hash, 'doors')
    .split(',')
    .map((x) => {
      const [s, a] = x.split('@');
      try {
        return { s: decodeURIComponent(s), ...(/^[a-z-]+$/.test(a || '') ? { area: a } : {}) };
      } catch {
        return { s: '' };
      }
    })
    .filter((d) => NAME.test(d.s))
    .slice(0, 30);
