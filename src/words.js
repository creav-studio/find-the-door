// 화면과 빌드가 같이 쓰는 말
import { roman } from './roman.js';
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
const LOAN = {
  투썸플레이스: 'A Twosome Place',
  스타벅스: 'Starbucks',
  클럽: 'Club',
  카페: 'Cafe',
  커피: 'Coffee',
  베이커리: 'Bakery',
  로스터리: 'Roastery',
  로스터스: 'Roasters',
  하우스: 'House',
  호텔: 'Hotel',
  디저트: 'Dessert',
  스탠드: 'Stand',
  아파트먼트: 'Apartment',
};
// 외래어는 소리대로(Kape) 말고 아는 철자로(Cafe) 적는다
export const name = (s) =>
  s
    .split(new RegExp(`(${Object.keys(LOAN).join('|')})`))
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => LOAN[x] || cap(roman(x)))
    .join(' ');
const nth = (n) =>
  n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
export const floor = (f) => (!f ? '' : f === 'B' ? 'Basement' : `${nth(+f)} floor`);
export const look = (f) =>
  !f
    ? ''
    : f === 'B'
      ? 'It is in the basement. Look for stairs going down.'
      : `It is on the ${nth(+f)} floor. Look up, then find the way in.`;
export const hue = (s) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 4; // 켜진 간판 색
