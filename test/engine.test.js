'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs=require('node:fs'), path=require('node:path');
const { spawnSync }=require('node:child_process');
const app = require('..');
const base=path.resolve(__dirname,'../skills/lucky-changes/scripts');
const hexagrams = require(path.join(base,'hexagrams.js'));
const at='2026-12-16 10:30';

test('校验离线历法文件和卦库',()=>{
  const digest = createHash('sha256').update(fs.readFileSync(path.join(base,'vendor/lunar.js'))).digest('hex');
  assert.equal(digest,'dbd3d2e84c84d6ebb1a302873b29159fce5d7934743b6c6115a432012dac9683');
  assert.equal(hexagrams.length,64);
  assert.equal(new Set(hexagrams.map(h=>h.bits)).size,64);
  assert.equal(new Set(hexagrams.map(h=>h.number)).size,64);
  for (const h of hexagrams) {
    assert.match(h.bits,/^[01]{6}$/);assert.equal(h.lines.length,6);
    assert.ok(h.judgment && h.image && h.theme && h.tuan);
    for(const [i,line] of h.lines.entries()) {
      assert.ok(line.image && line.text);
      assert.ok(line.label.includes('初二三四五上'[i]));
      assert.ok(line.label.includes(h.bits[i]==='1'?'九':'六'));
    }
  }
});

test('观梅占，辰年十二月十七申时',()=>{
  const r=app.calculate(5,12,17,9);
  assert.deepEqual([r.hexagram.name,r.line.label,r.changed.name],['革','初九','咸']);
  assert.deepEqual([r.numbers.first,r.numbers.total],[34,43]);
});

test('穷举 51,840 种取数组合，检查卦序、互卦与单爻变换',()=>{
  // 按上卦为行、下卦为列，均为乾兑离震巽坎艮坤。
  const grid=[
    [1,10,13,25,44,6,33,12],[43,58,49,17,28,47,31,45],
    [14,38,30,21,50,64,56,35],[34,54,55,51,32,40,62,16],
    [9,61,37,42,57,59,53,20],[5,60,63,3,48,29,39,8],
    [26,41,22,27,18,4,52,23],[11,19,36,24,46,7,15,2]
  ];
  const reached=new Set();
  for(let y=1;y<=12;y++)for(let m=1;m<=12;m++)for(let d=1;d<=30;d++)for(let h=1;h<=12;h++){
    const r=app.calculate(y,m,d,h),a=y+m+d,b=a+h;
    const bits=r.hexagram.bits;
    assert.equal(r.hexagram.number,grid[(a%8||8)-1][(b%8||8)-1]);
    assert.equal(r.moving,b%6||6);
    assert.equal(r.mutual.bits,[1,2,3,2,3,4].map(i=>bits[i]).join(''));
    for(let j=0;j<6;j++)assert.equal(bits[j]!==r.changed.bits[j],j===r.moving-1);
    reached.add(r.hexagram.number);
  }
  assert.equal(reached.size,64);
});

test('日主、体用及五行，个人数据不会改动时间卦',()=>{
  const a=app.cast({at}), b=app.cast({at,birth:'1990-08-16 14:15'});
  assert.deepEqual(b.natal.pillars,['庚午','甲申','癸丑','己未']);
  assert.deepEqual(b.natal.counts,{木:1,火:1,土:3,金:2,水:1});
  assert.equal(b.natal.dayMaster.stem,'癸');
  assert.equal(b.beforeRelation.name,'用生体');
  assert.equal(b.natal.links[0].name,'体卦生日主');
  assert.deepEqual({...b,natal:null},a);
  assert.equal(a.natal,null);
  assert.equal(app.format(b).includes('1990-08-16'),false);
  assert.notDeepEqual(app.cast({at,pillars:'甲辰丙寅甲辰甲子'}).natal.links,b.natal.links);
});

test('公历生日、农历闰月和手录四柱相符',()=>{
  const r=app.cast({at,birthLunar:'2025-06-01 12:00',birthLeap:true});
  const p=app.cast({at,birth:'2025-07-25 12:00'});
  assert.deepEqual(r.natal.pillars,p.natal.pillars);
  assert.deepEqual(app.cast({at,pillars:p.natal.pillars}).natal.dayMaster,r.natal.dayMaster);
  assert.notDeepEqual(app.cast({at,birthLunar:'2025-06-01 12:00'}).natal.pillars,p.natal.pillars);
});

test('边界错误显式失败，不以默认值掩盖',()=>{
  for(const options of [
    {birthLunar:'2025-02-01 12:00',birthLeap:true},{birthLeap:true},{birth:'2027-01-02 14:00'},
    {dayBoundary:'invalid'},{pillars:'甲辰 甲寅 甲辰 甲子'},{pillars:'甲辰 丙寅 甲辰 丙子'},
    {birthLunar:'2023-01-01 12:00',pillars:'甲辰丙寅甲辰甲子'},{question:'甲\n乙'},
    {at:'2026-01-02 00:59+15:00'},{at:'2101-03-01 00:00'},{unrecognized:true}
  ])assert.throws(()=>app.cast({at,...options}));
  for (const a of [[0,2,3,1],[1,13,2,5],[2,1,31,1],[3,2,4,1.5]])assert.throws(()=>app.calculate(...a));
});

test('CLI 读取 JSON 标准输入，非法资料返回非零退出码且不回显原文',()=>{
  const cli=(args,input)=>spawnSync(process.execPath,[path.join(base,'cast.js'),...args],{encoding:'utf8',input});
  const good=cli(['--stdin','--json'],JSON.stringify({at,pillars:'庚午 甲申 癸丑 己未'}));
  assert.equal(good.status,0);
  assert.equal(JSON.parse(good.stdout).natal.dayMaster.stem,'癸');
  assert.equal(cli(['--at',at]).stdout.includes('出生四柱参读'),false);
  const bad=cli(['--stdin'],'{"birth":"sensitive"}');
  assert.notEqual(bad.status,0);assert.equal(bad.stderr.includes('sensitive'),false);
  assert.equal(bad.stdout,'');
});
