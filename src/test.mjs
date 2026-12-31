// npm test: 로마자 표기, 간판 이름 비교, 저장, 보내는 주소, 약속 시간
import assert from 'node:assert/strict';
import fs from 'node:fs';
const box = {};
globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => (box[k] = v) };
globalThis.location = { href: 'https://door.test/', hash: '' };
const { roman } = await import('./roman.js');
const { isIt } = await import('./match.js');
const doors = await import('./doors.js');
const meet = await import('./meet.js');

let n = 0;
const test = (title, run) => {
  run();
  n++;
};
const names = {
  난포: 'nanpo',
  성수: 'seongsu',
  종로: 'jongno',
  신라: 'silla',
  독립문: 'dongnimmun',
  먹는: 'meongneun',
  한옥: 'hanok',
  별내: 'byeollae',
  소문난성수감자탕: 'somunnanseongsugamjatang',
  왕십리: 'wangsimni',
  버섯집: 'beoseotjip',
  압구정: 'apgujeong',
  밀본: 'milbon',
  정선부뚜막: 'jeongseonbuttumak',
  강남: 'gangnam',
  닭: 'dak',
  값: 'gap',
  '할머니의 레시피': 'halmeoniui resipi',
};
for (const [ko, en] of Object.entries(names)) test(ko, () => assert.equal(roman(ko), en));

test('조금 틀리게 읽어도 켠다', () => assert.ok(isIt(['대한곰창'], '대한곱창')));
test('다른 이름은 켜지 않는다', () => assert.equal(isIt(['만월당'], '대한곱창'), 0));
test('이웃 이름에 더 가까우면 켜지 않는다', () =>
  assert.equal(isIt(['만선감자옹심이'], '병산감자옹심이', ['만선감자옹심이']), 0));
test('문 앞 이웃 이름은 하나도 켜지지 않는다', () => {
  for (const [key, o] of Object.entries(JSON.parse(fs.readFileSync('src/around.json')).each)) {
    const sign = key.split('|')[0];
    const near = o.names.filter((x) => x !== sign);
    for (const x of near) assert.equal(isIt([x], sign, near), 0, `${sign} ← ${x}`);
  }
});

const seongsu = { s: '난포', u: '/seongsu/korean-food/nanpo/' };
const yongsan = { s: '난포', u: '/yongsan-itaewon/korean-food/nanpo/' };
test('이름이 같은 두 가게를 따로 저장한다', () => {
  doors.save(yongsan);
  assert.ok(doors.has(yongsan));
  assert.ok(!doors.has(seongsu));
  doors.save(seongsu);
  doors.drop(yongsan);
  assert.deepEqual(doors.all(), [seongsu]);
});
test('보내는 주소에 지역과 영문이 남는다', () => {
  const hash = '#doors=' + [yongsan, { s: '이마트24 A' }].map(doors.pack).join(',') + '&at=202701021830';
  assert.deepEqual(doors.sent(hash), [{ s: '난포', area: 'yongsan-itaewon' }, { s: '이마트24 A' }]);
  assert.equal(doors.sentAt(hash), '2027-01-02T18:30');
});
test('이상한 주소는 버린다', () => assert.deepEqual(doors.sent('#doors=%3Cscript%3E,%E0%A4%A'), []));
test('약속은 한국 시간이고 하루 안의 것만 위로 올린다', () => {
  const at2 = '2027-01-02T18:30';
  assert.equal(new Date(meet.ms(at2)).toISOString(), '2027-01-02T09:30:00.000Z');
  assert.ok(meet.soon([{ s: '난포', at2 }], meet.ms(at2) - 36e5));
  assert.ok(!meet.soon([{ s: '난포', at2 }], meet.ms(at2) - 2 * 864e5));
  assert.match(meet.ics(yongsan, at2), /DTSTART:20270102T093000Z[^]*TRIGGER:-PT10M/);
});
console.log(`${n}가지 통과`);
