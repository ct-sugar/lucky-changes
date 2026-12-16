'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cast } = require('../skills/lucky-changes/scripts/engine.js');

// 香港天文台月历与年历，均按 UTC+8。年、月柱另按立春和交节推算。
// https://www.hko.gov.hk/en/gts/astron2024/files/2024cal02.pdf
// https://www.hko.gov.hk/tc/gts/astron2025/files/HKO_almanac_2025.pdf#page=6 及第 14 页
// https://www.hko.gov.hk/en/gts/astron2026/files/2026cal02.pdf
// https://www.hko.gov.hk/tc/gts/astron2026/files/2026cal12.pdf
// https://www.hko.gov.hk/sc/gts/time/stemsandbranches.htm

const reference = '2026-12-16 10:56:05';
const signature = r => [r.hexagram.number, r.moving, r.changed.number];

// 每行末三项为本卦序号、动爻位置和之卦序号。
const cases = [
  ['巳时，除八整除取坤', reference,
    [2026, 11, 8, false, '丙午'], ['丙午', '庚子', '甲子', '己巳'], [45, 2, 47]],
  ['立春后春节前，卦数按农历年，四柱按节气年', '2026-02-10 12:00',
    [2025, 12, 23, false, '乙巳'], ['丙午', '庚寅', '乙卯', '壬午'], [12, 6, 45]],
  ['正月初一零时换农历年', '2024-02-10 00:00',
    [2024, 1, 1, false, '甲辰'], ['甲辰', '丙寅', '甲辰', '甲子'], [23, 2, 4]],
  ['春节后立春前，年支比年柱先切换', '2025-01-29 12:00',
    [2025, 1, 1, false, '乙巳'], ['甲辰', '丁丑', '戊戌', '戊午'], [15, 3, 2]],
  ['闰六月初一仍取月数六', '2025-07-25 12:00',
    [2025, 6, 1, true, '乙巳'], ['乙巳', '癸未', '乙未', '壬午'], [42, 2, 61]],
];

for (const [title, at, expectedLunar, pillars, expectedCast] of cases) {
  test(title, () => {
    const result = cast({ at });
    const { year, month, day, leap, yearPillar } = result.time.lunar;
    assert.deepEqual([year, month, day, leap, yearPillar], expectedLunar);
    assert.deepEqual(result.time.pillars, pillars);
    assert.equal(result.time.hourBranch, pillars[3][1]);
    assert.deepEqual(signature(result), expectedCast);
    assert.equal(result.natal, null);
  });
}

test('问事时刻不随出生资料改变，出生时间与直接提供四柱得到相同命盘', () => {
  const birth = '2024-02-10 00:00';
  const pillars = ['甲辰', '丙寅', '甲辰', '甲子'];
  const base = cast({ at: reference });
  for (const options of [{ birth }, { pillars: pillars.join(' ') }]) {
    const result = cast({ at: reference, ...options });
    assert.deepEqual(result.natal.pillars, pillars);
    assert.deepEqual(result.time.pillars, base.time.pillars);
    assert.deepEqual(signature(result), signature(base));
    assert.equal(result.mutual.number, 53);
  }
});

test('同一瞬间的时区写法等价，含跨公历日期的负偏移', () => {
  for (const at of ['2026-12-16T02:56:05Z', '2026-12-16T10:56:05+08:00',
    '2026-12-15T21:56:05-05:00']) {
    const r = cast({ at });
    assert.deepEqual(r.time.pillars, ['丙午', '庚子', '甲子', '己巳']);
    assert.deepEqual(signature(r), [45, 2, 47]);
  }
});

test('11:00 整从巳时换为午时，时支、时干和动爻同步更新', () => {
  const before = cast({ at: '2026-12-16 10:59:59' });
  const after = cast({ at: '2026-12-16 11:00:00' });
  assert.equal(before.time.pillars[3], '己巳');
  assert.equal(after.time.pillars[3], '庚午');
  assert.deepEqual(signature(before), [45, 2, 47]);
  assert.deepEqual(signature(after), [43, 3, 58]);
});

test('立春交节时刻切换年柱和月柱，农历日与起卦数保持不变', () => {
  // 2026 年 2 月 4 日 04:02 立春。两侧留出历表的分钟舍入余量。
  const early = cast({ at: '2026-02-04 04:00' });
  const late = cast({ at: '2026-02-04 04:05' });
  assert.deepEqual(early.time.pillars.slice(0, 2), ['乙巳', '己丑']);
  assert.deepEqual(late.time.pillars.slice(0, 2), ['丙午', '庚寅']);
  assert.equal(early.time.lunar.day, 17);
  assert.equal(late.time.lunar.day, 17);
  assert.deepEqual(signature(early), signature(late));
});

test('夜子时仅按指定日界改日柱和时柱，问事农历日始终零时更新', () => {
  const at = '2026-12-16 23:00';
  const midnight = cast({ at });
  const zi = cast({ at, dayBoundary: 'zi' });
  const next = cast({ at: '2026-12-17 00:00', dayBoundary: 'midnight' });
  assert.deepEqual(midnight.time.pillars.slice(2), ['甲子', '甲子']);
  assert.deepEqual(zi.time.pillars.slice(2), ['乙丑', '丙子']);
  assert.deepEqual(next.time.pillars.slice(2), ['乙丑', '丙子']);
  assert.deepEqual([midnight, zi, next].map(r => r.time.lunar.day), [8, 8, 9]);
  assert.deepEqual(signature(midnight), signature(zi));
  assert.notDeepEqual(signature(zi), signature(next));
});

test('拒绝不存在的日期和时间，包括非法的出生日期', () => {
  for (const value of ['2025-02-29 12:00', '2026-04-31 10:00',
    '2026-13-01 00:00', '2026-12-16 24:00', '2026-12-16 23:60']) {
    assert.throws(() => cast({ at: value }), value);
    assert.throws(() => cast({ at: reference, birth: value }), value);
  }
});

test('拒绝冲突的出生资料、缺柱、非法字与干支阴阳错配', () => {
  const at = reference;
  assert.throws(() => cast({ at, birth: at, pillars: '丙午 庚子 甲子 己巳' }));
  for (const pillars of ['丙午 庚子 甲子', '丙午 庚子 甲子 己蛇', '丙午 庚子 甲丑 己巳']) {
    assert.throws(() => cast({ at, pillars }), pillars);
  }
});
