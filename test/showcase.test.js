'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {cast}=require('..');
const cal=require('../skills/lucky-changes/scripts/calendar.js');
const at='2028-05-18T10:30:00+08:00';
test('The three clocks in the public demo describe the same instant',()=>{
  const r=cast({at});
  for(const value of ['2028-05-17T22:30:00-04:00','2028-05-18T02:30:00Z'])
    assert.deepEqual(cast({at:value}),r);
  assert.deepEqual([r.time.lunar.month,r.time.lunar.day,r.time.hourBranch],[4,24,'巳']);
  assert.deepEqual([r.numbers.first,r.numbers.total,r.moving],[37,43,1]);
  assert.deepEqual([r.hexagram,r.mutual,r.changed].map(h=>[h.number,h.bits]),[[37,'101011'],[64,'010101'],[53,'001011']]);
});
test('Fictional Gregorian and lunar birthdays agree, with the original reading preserved',()=>{
  const birth='1988-06-18T13:20:00+08:00';
  const {lunar,hourBranch}=cal.calendar(birth);
  assert.deepEqual([lunar.month,lunar.day,lunar.leap,hourBranch],[5,5,false,'未']);
  const a=cast({at,birth,direction:'forward'});
  const b=cast({at,birthLunar:'1988-05-05 13:20',birthLeap:false,direction:'forward'});
  assert.deepEqual({...a.natal,source:b.natal.source},b.natal);
  assert.deepEqual({...a,natal:null},cast({at}));
  const n=a.natal;
  assert.deepEqual(n.pillars,['戊辰','戊午','甲辰','辛未']);
  assert.equal(n.cycles.plans[0].current.pillar,'壬戌');
  assert.equal(n.cycles.annual.pillar,'戊申');
  assert.equal(n.balance.supportPercent,10);assert.equal(n.balance.useful,null);
});
test('The public desk case supplies the door sector only',()=>{
  const s=cast({at,space:{object:'door',position:'NW'}}).space;
  assert.equal(s.position.trigram,'乾');
  assert.equal(s.facing,null);assert.equal(s.person,null);
  assert.deepEqual(s.features,[]);
});
