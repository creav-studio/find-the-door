// 첫 화면과 한국어 화면이 같이 쓰는 그림
import { FACT, AROUND } from './data.mjs';

export const PHOTO = 'https://commons.wikimedia.org/wiki/File:Daejeon_lights.jpg';

export const scene = (alt) => `<div id="scene" role="group" aria-label="${alt}">
<div id="pan"><img src="/street.jpg" width="1280" height="1120" alt="${alt}" fetchpriority="high">
<img id="cut" src="/street.jpg" width="1280" height="1120" alt=""><i id="ring"></i></div>
</div>`;

/**
 * 가게를 말한 100번 가운데 주소가 있던 비율. 한국 건물마다 붙은 파란 번호판 모양이다.
 * 채운 것은 주소나 지도 링크가 있던 것, 빈 것은 없던 것
 */
export function hundred(text, ko) {
  const full = Math.round((AROUND.addr / AROUND.named) * 100);
  const label = ko ? `건물번호판 100개 가운데 ${full}개가 채워져 있음` : `${full} of 100 building plates are filled in`;
  const one = (n) => `M${(n % 20) * 20 + 2} ${Math.floor(n / 20) * 22 + 8}l8-6 8 6v11h-16z`;
  const path = (from, to) => Array.from({ length: to - from }, (_, i) => one(from + i)).join('');
  return `<figure class="hundred"><svg class="plates" viewBox="0 0 400 110" role="img" aria-label="${label}"><path fill="#1d4f91" stroke="#1d4f91" stroke-width="1.5" d="${path(0, full)}"/><path fill="none" stroke="#8b9690" stroke-width="1.5" d="${path(full, 100)}"/></svg><figcaption>${text}</figcaption></figure>`;
}

/** AI 답변 하나를 표시 하나로. 간판을 말한 답변만 켠다 */
export function dots(label) {
  const lit = new Set(FACT.sign.lit);
  const wide = 40;
  const on = [];
  const off = [];
  for (let n = 0; n < FACT.sign.answers; n++)
    (lit.has(n) ? on : off).push(`M${(n % wide) * 10 + 1} ${Math.floor(n / wide) * 10 + 2}h8v5h-8z`);
  const tall = Math.ceil(FACT.sign.answers / wide) * 10;
  return `<svg class="dots" viewBox="0 0 400 ${tall}" role="img" aria-label="${label}"><path fill="#4a5257" d="${off.join('')}"/><path fill="#ffd84a" d="${on.join('')}"/></svg>`;
}

// 찾은 순간 영상의 견본. 화면에 들어올 때만 소리 없이 되풀이한다 (src/clip.js 가 만든 것)
export const moment = (label) =>
  `<video id="moment" src="/moment.mp4" poster="/moment.jpg" width="720" height="868" muted loop playsinline preload="none" aria-label="${label}"></video>`;
