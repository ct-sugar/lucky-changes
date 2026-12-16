'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const engine=require('..');
const cal=require('../skills/lucky-changes/scripts/calendar.js');
const {bearing}=require('../skills/lucky-changes/scripts/plan.js');
const cli=require.resolve('../skills/lucky-changes/scripts/cast.js');
const at='2026-12-16 10:30';
const example={at,birth:'1990-08-07 14:15',direction:'forward'};
const space={object:'plant',position:'东南',features:['healthy','clear']};
function read(opts={}){return engine.cast({at,...opts}).natal;}
function run(args,input){return spawnSync(process.execPath,[cli,...args],{encoding:'utf8',input:JSON.stringify(input)});}

test('四柱逐支藏干和天干十神，核对 12 支及全部 100 种十神配对',()=>{
  const hidden=['癸','己癸辛','甲丙戊','乙','戊乙癸','丙庚戊','丁己','己丁乙','庚壬戊','辛','戊辛丁','壬甲'];
  const strings=['比肩','劫财','食神','伤官','偏财','正财','七杀','正官','偏印','正印'];
  const pairs=new Set(),branches=new Set();
  for(let i=0;i<60;i++){
    const dd=new Date(Date.UTC(2000,0,1+i)).toISOString().slice(0,10);
    const n=read({birth:dd+' 12:00',direction:'forward'});
    const d=cal.stems.indexOf(n.dayMaster.stem);
    const check=x=>{
      const t=cal.stems.indexOf(x.stem);
      const offset=(Math.floor(t/2)-Math.floor(d/2)+5)%5;
      assert.equal(x.god,strings[offset*2+((t+d)%2)]);
      pairs.add(n.dayMaster.stem+x.stem);
    };
    for(const c of [...n.columns,...n.cycles.years]){
      const j=cal.branches.indexOf(c.branch);
      branches.add(j);
      assert.equal(c.hidden.map(h=>h.stem).join(''),hidden[j]);
      assert.equal(c.hidden[0].main,true);
      assert.equal(c.hidden[0].element,cal.element(c.branch));
      if(c.label==='日柱')assert.equal(c.god,'日主');
      else check(c);
      c.hidden.forEach(check);
    }
    assert.equal(Math.round(Object.values(n.balance.weights).reduce((a,b)=>a+b)*10),90);
  }
  assert.equal(pairs.size,100);
  assert.equal(branches.size,12);
});
test('喜用候选有依据。普通强弱、无根、近界、权重敏感与极端局分开',()=>{
  const b=day=>read({birth:'1990-08-'+day+' 14:15'}).balance;
  assert.deepEqual([b('01').strength,b('01').useful,b('01').favorable],['偏强','金','水']);
  assert.deepEqual([b('07').strength,b('07').useful,b('07').favorable],['偏弱','水','木']);
  assert.equal(b('07').supportPercent,20);
  assert.equal(b('07').roots.length,3);
  assert.deepEqual(b('16').through,['庚']);
  assert.match(b('03').warning,/之根/);
  assert.match(b('09').warning,/权重/);
  assert.match(b('16').warning,/接近/);
  const extreme=read({pillars:'癸亥 甲子 甲子 甲子'}).balance;
  assert.match(extreme.warning,/极端/);
  for(const x of [b('03'),b('09'),b('16'),extreme]){
    assert.equal(x.useful,null);assert.equal(x.favorable,null);
    assert.ok(x.alternatives.weak.useful && x.alternatives.strong.useful);
  }
});
test('大运、流年、体用与空间相互对照，仍沿用完全相同的时间卦',()=>{
  const simple=engine.cast({at});
  const added=engine.cast({...example,space});
  const {space:s,natal:n,...rest}=added;
  assert.deepEqual({...rest,natal:null},simple);
  assert.equal(n.cycles.annual.pillar,'丙午');
  assert.equal(n.cycles.annual.god,'食神');
  assert.equal(n.cycles.plans[0].current.pillar,'丁亥');
  assert.equal(n.cycles.plans[0].current.god,'伤官');
  assert.ok(n.cycles.annual.contacts.some(x=>x.endsWith('六合')));
  assert.equal(s.person.wealth,'土');
  assert.equal(s.person.links.find(x=>x.role==='位置').match,'候选喜神');
  const txt=engine.format(added);
  for(const item of ['六二','丁亥大运','丙午流年','候选用神为水','位于东南方','绿植','伤官','藏干'])assert.ok(txt.includes(item));
  assert.doesNotMatch(txt,/undefined|NaN|null|1990-08-07/);
  assert.equal(simple.natal,null);
  assert.equal(engine.cast({at,space}).space.person,null);
  assert.doesNotMatch(engine.format(simple),/喜用|藏干|大运|风水|生辰/);
  assert.deepEqual(read({birth:example.birth,gender:'male'}),n);
});
test('没有出生日期不逆推出运，手录首运可定位。无顺逆时合读并列',()=>{
  const birth='1990-08-16 14:15';
  const n=read({birth});
  const plain=read({pillars:n.pillars});
  assert.equal(plain.cycles.plans[0].current,null);
  assert.equal(plain.synthesis.some(x=>x.title.includes('运年同参')),false);
  assert.equal(n.synthesis.filter(x=>x.title.includes('运年同参')).length,2);
  const manual=read({pillars:n.pillars,startAt:'1998-03-05 10:15',direction:'forward'});
  assert.deepEqual(manual.cycles.plans[0].current,n.cycles.plans[0].current);
  assert.deepEqual(plain.balance,n.balance);
  for(const options of [{startAt:at},{gender:'male'},{direction:'backward'}])assert.throws(()=>read(options),/排大运/);
});
test('方位中文输入、门向、房间位置、正投影旋转和边界均可独立处理',()=>{
  const analyze=engine.analyzeSpace;
  const door=analyze({object:'door',facing:'正南'});
  assert.equal(door.position,null);assert.equal(door.facing.code,'S');
  assert.equal(analyze({object:'door',position:'西北',facing:'正东'}).position.code,'NW');
  assert.equal(analyze({object:'plant',position:'中心'}).position.element,null);
  const plan={center:[300,250],point:[400,350],top:0};
  assert.equal(analyze({object:'plant',plan}).position.degrees,135);
  assert.equal(bearing([2,2],[2,1],270),270);
  assert.equal(bearing([2,2],[1,2],90),0);
  assert.equal(bearing([2,2],[2,3],180),0);
  for(const bad of [{...space,plan},{object:'door',plan:{...plan,top:undefined}},
    {object:'plant',plan:{...plan,center:plan.point}},{object:'plant',position:'照片左边'},
    {object:'door',facing:'中心'},{object:'door',photo:'private.png'},{object:'plant',position:'constructor'},
    {object:'plant',position:'<img>'},null,[]])assert.throws(()=>engine.cast({at,space:bad}));
});
test('CLI 支持看图后结构化输入、完整运表、精简 JSON 以及独立门向',()=>{
  const input={...example,space};
  const main=run(['--stdin','--json'],input);
  assert.equal(main.status,0,main.stderr);
  const full=JSON.parse(main.stdout);
  const brief=JSON.parse(run(['--stdin','--json','--brief'],input).stdout);
  assert.equal(full.natal.cycles.years.length,10);
  assert.equal(brief.natal.cycles.years,undefined);
  assert.equal(brief.natal.cycles.plans[0].order.length,10);
  assert.deepEqual(brief.natal.cycles.plans[0].current,full.natal.cycles.plans[0].current);
  assert.deepEqual(brief.space,full.space);
  assert.equal(run(['--brief']).status,1);
  const text=run(['--at',at,'--space','{"object":"door","facing":"南"}']);
  assert.match(text.stdout,/位置未知。朝向南方/);
  const bad=run(['--space','PrivateFileName']);
  assert.equal(bad.status,1);assert.doesNotMatch(bad.stderr,/PrivateFileName/);
});
