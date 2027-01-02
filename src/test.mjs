// npm test: 로마자 표기, 간판 이름 비교, 저장, 보내는 주소, 약속 시간
import assert from 'node:assert/strict';
import fs from 'node:fs';
const box = {};
globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => (box[k] = v) };
globalThis.location = { href: 'https://door.test/', hash: '' };
const { roman } = await import('./roman.js');
const { exact, isIt, landmarks, nextDoor } = await import('./match.js');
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

test('지점 이름이 붙은 자기 가게는 이웃으로 치지 않는다', () => {
  for (const [key, o] of Object.entries(JSON.parse(fs.readFileSync('src/around.json')).each))
    assert.ok([...key.split('|')[0]].length < 3 || !o.names.some((n) => n.replace(/[^가-힣A-Za-z0-9]/g, '').includes(key.split('|')[0].replace(/[^가-힣A-Za-z0-9]/g, ''))), key);
});
test('다른 지역의 어떤 이름을 읽어도 거의 다 왔다고 하지 않는다', async () => {
  const { PAGES, around, landmarks } = await import('../pages/data.mjs');
  const S = PAGES.flatMap((p) => p.places.map((x) => ({ town: p.slug, x, b: landmarks(x) })));
  const far = new Map(); // 이름 → 그 이름이 있는 지역
  for (const { town, x } of S)
    for (const s of [x.sign, ...around(x).names]) far.set(s, (far.get(s) || new Set()).add(town));
  // 목록의 가게 이름은 모두, 이웃 이름은 40개에 하나씩
  const signs = new Set(S.map((v) => v.x.sign));
  const pick = [...far].filter(([s], i) => signs.has(s) || i % 40 === 0);
  let n = 0;
  for (const { town, x, b } of S)
    for (const [s, T] of pick)
      if (!T.has(town)) {
        n++;
        assert.ok(!nextDoor([s], b, x.sign), `${x.sign} ← ${s}`);
      }
  for (const { x, b } of S) for (const s of b) assert.ok(nextDoor([s], b, x.sign), `${x.sign} ← ${s}`); // 적어 둔 이웃은 모두 안내가 된다
  console.log(`  ${n}번 맞춰 봄, 안내가 되는 가게 ${S.filter((v) => v.b.length).length}곳`);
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
test('이웃 간판은 이름 전체가 맞을 때만 믿는다', () => {
  assert.equal(nextDoor(['만월당 042-123-4567'], ['만월당'], '대한곱창'), '만월당');
  assert.ok(!nextDoor(['공주칼국수 쭈꾸미'], ['수칼국수'], '대한곱창'));
  assert.ok(!nextDoor(['다니스테이크하우스'], ['스테이'], '대한곱창'));
});
test('비슷한 이웃이 둘이면 더 가까운 이름을 알린다', () =>
  assert.equal(nextDoor(['하프커피로스터스'], ['히트커피로스터스', '하프커피로스터스'], '난포'), '하프커피로스터스'));
test('숫자가 붙은 이웃 이름으로 다른 가게를 가깝다고 하지 않는다', () => {
  const only = (ko) => Object.entries(JSON.parse(fs.readFileSync(new URL('./around.json', import.meta.url))).each).find(([k]) => k.startsWith(ko + '|'))[1].only;
  for (const [ko, s] of [['트리클', '부대찌게'], ['오복돼지국밥', '대패부대'], ['뽀빠이', '북성로 종로３가감자탕'], ['오캄', '화계장터2'], ['개화정', '슈퍼스타2'], ['반들한식뷔페', '만선타운3'], ['업스탠딩', '르몽블랑']]) assert.ok(!only(ko).includes(s), ko);
});
test('비교할 이웃 이름이 없으면 이름의 일부가 같은 간판을 켜지 않는다', () => {
  assert.ok(!exact(['한옥서울커피'], '서울커피') && !exact(['삼천비비큐'], '삼천빌리지') && exact(['서울 커피'], '서울커피'));
});
test('주소를 센 횟수가 답변 수와 어긋나지 않는다', () => {
  const a = JSON.parse(fs.readFileSync(new URL('./around.json', import.meta.url)));
  // 집계 코드가 망가지면 이름을 못 알아봐 횟수가 크게 준다. 답변마다 이름이 평균 5개 넘게 나온다
  const { answers } = JSON.parse(fs.readFileSync(new URL('./fact.json', import.meta.url))).sign;
  assert.ok(a.addr < a.named && a.named / answers > 5, `${a.named} / ${answers}`);
});
console.log(`${n}가지 통과`);
