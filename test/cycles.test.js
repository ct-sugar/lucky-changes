'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {calendar} = require('../skills/lucky-changes/scripts/calendar.js');
const {build} = require('../skills/lucky-changes/scripts/cycles.js');

const at = '2026-12-16 10:56:05';
const pillars = ['庚午', '甲申', '癸丑', '己未'];
const raw = {at, birth:null, pillars};
const sample = {...raw, birth:'1990-08-16 14:15:00'};

test('未指明方向时按前后两节分列两案，按分钟折算起运', () => {
  const {plans} = build(sample);
  assert.deepEqual(plans.map(p => p.direction), ['forward', 'backward']);
  const [f, b] = plans;
  assert.equal(f.source, 'auto');
  assert.deepEqual(f.jie, {name:'白露', at:'1990-09-08 05:37:28', minutes:32602});
  assert.deepEqual(b.jie, {name:'立秋', at:'1990-08-08 02:45:32', minutes:12210});
  for (const p of plans) {
    const {years, months, days, hours} = p.age;
    assert.equal(4320 * years + 360 * months + 12 * days + hours / 2, p.jie.minutes);
    assert.equal(p.status, 'active');
    assert.equal(p.periods.length, 10);
  }
  assert.deepEqual(f.age, {years:7, months:6, days:16, hours:20});
  assert.equal(f.startAt, '1998-03-05 10:15:00');
  assert.equal(b.startAt, '1993-06-13 02:15:00');
  assert.deepEqual(f.current, {index:3, pillar:'丁亥', start:'2018-03-05 10:15:00', end:'2028-03-05 10:15:00'});
  assert.equal(b.current.pillar, '庚辰');
});

test('阳男阴女顺、阴男阳女逆，亦可只给方向', () => {
  const birth = '2025-07-25 12:00:00';
  const yin = {birth, pillars:calendar(birth).pillars, at};
  for (const [input, gender, direction] of [
    [sample, 'male', 'forward'], [sample, 'female', 'backward'],
    [yin, 'male', 'backward'], [yin, 'female', 'forward']
  ]) {
    const {plans} = build({...input, gender});
    assert.equal(plans.length, 1);
    assert.equal(plans[0].direction, direction);
    assert.deepEqual(build({...input, direction}).plans, plans);
    assert.deepEqual(build({...input, gender, direction}).plans, plans);
  }
});

test('起运前没有当前运，满十年时刻才换运', () => {
  const read = at => build({...sample, at, direction:'forward'}).plans[0];
  const pending = read('1998-03-05 10:14:59');
  assert.equal(pending.status, 'pending');
  assert.equal(pending.current, null);
  assert.equal(read('1998-03-05 10:15:00').current.pillar, '乙酉');
  assert.equal(read('2008-03-05 10:14:59').current.pillar, '乙酉');
  assert.equal(read('2008-03-05 10:15:00').current.pillar, '丙戌');
});

test('仅有四柱仍可排两路大运次序和流年，不臆造日期', () => {
  const {plans, notes, years} = build(raw);
  assert.deepEqual(plans.map(p => p.periods[0].pillar), ['乙酉', '癸未']);
  assert.match(notes.join(''), /无法确定当前大运/);
  for (const p of plans) {
    assert.equal(p.status, 'unknown');
    assert.equal(p.source, 'sequence');
    assert.equal(p.current, null);
    assert.equal(p.startAt, null);
    assert.equal(p.jie, null);
    assert.equal(p.age, null);
    assert.ok(p.periods.every(s => s.start === null && s.end === null));
  }
  assert.deepEqual(years.map(y => y.pillar), ['丙午','丁未','戊申','己酉','庚戌','辛亥','壬子','癸丑','甲寅','乙卯']);
});

test('有首运可手录，按原始闰日锚定，平年落到二月末', () => {
  const startAt = '2000-02-28T18:30:10Z';
  const {plans} = build({...raw, startAt});
  for (const p of plans) {
    assert.equal(p.source, 'manual');
    assert.equal(p.age, null);
    assert.equal(p.startAt, '2000-02-29 02:30:10');
    assert.equal(p.periods[0].end, '2010-02-28 02:30:10');
    assert.equal(p.current.start, '2020-02-29 02:30:10');
    assert.equal(p.current.end, '2030-02-28 02:30:10');
  }
  assert.deepEqual(build({...sample, startAt}).plans, plans);
});

test('闰日出生按年、月、日、小时依次折算，保留出生秒', () => {
  const birth = '2024-02-29 13:59:59';
  const [p] = build({at, birth, pillars:calendar(birth).pillars, direction:'forward'}).plans;
  assert.deepEqual(p.age, {years:1, months:7, days:11, hours:22});
  assert.equal(p.startAt, '2025-10-10 11:59:59');
});

// 香港天文台 2026 年 2 月月历列立春为 4 日 04:02，秒值按项目锁定的 lunar.js。
// https://www.hko.gov.hk/tc/gts/astron2026/files/2026cal02.pdf
test('以立春交节换流年，交节秒计入新年，逆排可取当下节', () => {
  const birth = '2026-02-04 04:02:08';
  const before = build({...raw, at:'2026-02-04 04:02:07'});
  const after = build({at:birth, birth, pillars:calendar(birth).pillars});
  assert.equal(before.annual.pillar, '乙巳');
  assert.equal(before.annual.year, 2025);
  assert.equal(before.annual.end, birth);
  assert.deepEqual(after.annual, before.years[1]);
  assert.equal(after.annual.pillar, '丙午');
  assert.equal(after.annual.start, birth);
  assert.equal(after.plans[0].jie.name, '惊蛰');
  assert.deepEqual(after.plans[1].jie, {name:'立春', at:birth, minutes:0});
  assert.equal(after.plans[1].startAt, birth);
});

test('1901 年初仍在前一流年，2100 年末截断后续流年，超过十步仍正确定位', () => {
  const birth = '1901-01-01 00:00:00';
  const early = build({...raw, at:birth});
  assert.equal(early.annual.year, 1900);
  assert.equal(early.annual.pillar, '庚子');
  const last = '2100-12-31 23:59:59';
  const late = build({at:last, birth, pillars:calendar(birth).pillars, direction:'backward'});
  assert.equal(late.years.length, 1);
  assert.equal(late.annual.pillar, '庚申');
  assert.equal(late.annual.end, null);
  assert.equal(late.plans[0].current.index, 20);
  const baby = build({at:last, birth:last, pillars:calendar(last).pillars});
  assert.ok(baby.plans.every(p => p.status === 'pending' && !p.current));
});

test('不接受冲突或无效的方向、日期和年月柱', () => {
  assert.throws(() => build({...sample, gender:'female', direction:'forward'}), /冲突/);
  assert.throws(() => build({...sample, gender:'other'}), /性别/);
  assert.throws(() => build({...sample, direction:'both'}), /方向/);
  assert.throws(() => build({...sample, startAt:'1989-03-01 12:30'}), /早于出生/);
  assert.throws(() => build({...sample, at:'1989-03-01 12:30'}), /晚于问事/);
  assert.throws(() => build({...sample, birth:'1989-03-01 12:30'}), /年月柱/);
  assert.throws(() => build({...raw, startAt:'2001-02-29 00:00'}), /不存在/);
  assert.throws(() => build({...raw, startAt:'2101-01-01 00:00'}), /2100/);
  assert.throws(() => build({...raw, at:'1900-12-31 23:59'}), /1901/);
});
