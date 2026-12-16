'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require.resolve('../skills/lucky-changes/scripts/space.js');
const {build,objects,features,directions}=require(path);
const plant={object:'plant'};
const person={dayMaster:{element:'金'},balance:{useful:'木',favorable:'水'}};
const report=s=>s.sections.map(v=>v.text).join('\n');

test('位置与朝向独立。无方向或仅有朝向时不猜位置',()=>{
  const a=build({object:'door',features:['aligned']});
  assert.equal(a.position,null);
  assert.equal(a.facing,null);
  assert.equal(a.person,null);
  assert.deepEqual(a.relations,[]);
  assert.match(report(a),/未知.*未知.*中心.*门内朝门外.*镜头/);
  assert.match(report(a),/不能据此断漏财/);
  const b=build({object:'door',facing:0,position:null});
  assert.equal(b.position,null);
  assert.equal(b.facing.code,'N');
  assert.deepEqual(b.relations.map(r=>r.role),['朝向']);
  const c=build({object:'door',position:'SE',facing:'S'});
  assert.equal(c.position.trigram,'巽');
  assert.equal(c.facing.trigram,'离');
  assert.deepEqual(c.relations.map(r=>[r.role,r.formula]),[['位置','木克土'],['朝向','火生土']]);
  assert.match(c.sections[0].text,/有利有制/);
});

test('后天八方，顺时针半开区间，含北方回绕及中心',()=>{
  const codes=['N','NE','E','SE','S','SW','W','NW'];
  assert.equal(directions.center,'中心');
  for (const [i,code] of codes.entries()) {
    const center=i*45;
    const lo=(center+337.5)%360;
    const hi=center+22.5;
    for (const value of [code,lo,lo+0.001,center,hi-0.001]) {
      const a=build({...plant,position:value,facing:value});
      assert.deepEqual(a.position,a.facing);
      const p=a.position;
      assert.equal(p.code,code);
      assert.equal(p.degrees,value===code?null:value);
      assert.equal(p.trigram+p.element,['坎水','艮土','震木','巽木','离火','坤土','兑金','乾金'][i]);
      assert.equal(p.nearBoundary,value!==code&&value!==center);
    }
    assert.equal(build({...plant,position:hi}).position.code,codes[(i+1)%8]);
  }
  assert.equal(build({...plant,position:359.99999}).position.code,'N');
  const middle=build({...plant,position:'center'});
  assert.equal(middle.position.trigram,null);
  assert.equal(middle.position.element,null);
  assert.deepEqual(middle.relations,[]);
});

test('分界附近的数值仅作示意，不参与方位定吉和喜用定论',()=>{
  const data={dayMaster:{element:'火'},balance:{useful:'水',favorable:null}};
  for (const value of [20.5,21,22.49999,22.5,24.5,337.5]) {
    const s=build({...plant,position:value},data);
    assert.equal(s.position.nearBoundary,true);
    assert.match(report(s),/建议复测/);
    assert.doesNotMatch(report(s),/偏吉|取象偏慎|象义上的呼应/);
  }
  assert.equal(build({...plant,position:20.49}).position.nearBoundary,false);
  assert.match(report(build({...plant,position:0},data)),/偏吉/);
  const close=build({...plant,position:22.499999});
  assert.equal(close.position.code,'N');
  assert.equal(close.position.degrees,22.499999);
  assert.match(report(close),/约22.5°/);
});

test('绿植与五行生克。现场问题优先于方位取象',()=>{
  for(const [position,formula,tone] of [['N','水生木','support'],['E','木与木同类','support'],
    ['SW','木克土','check'],['W','金克木','check'],['S','木生火','give']]) {
    const r=build({...plant,position}).relations[0];
    assert.equal(r.formula,formula);assert.equal(r.tone,tone);
  }
  const data=Object.freeze({...plant,position:'SE',features:Object.freeze(['bright','healthy','blocked'])});
  const s=build(data,person);
  assert.match(s.sections[0].text,/局部有碍/);
  assert.match(report(s),/先移开挡路/);
  assert.match(report(s),/近利市/);
  assert.match(report(s),/无法保证生财/);
  assert.doesNotMatch(s.sections[0].text,/偏吉/);
  assert.deepEqual(data.features,['bright','healthy','blocked']);
  assert.deepEqual(s,build({...data,features:['blocked','healthy','bright']},person));
});

test('五行财星、个人喜用与方位分列，未定喜用或无命盘不下结论',()=>{
  for (const [day,wealth] of Object.entries({木:'土',火:'金',土:'水',金:'木',水:'火'})) {
    const s=build({...plant,position:'N'},{dayMaster:{element:day},balance:{useful:null,favorable:null}});
    assert.equal(s.person.wealth,wealth);
    assert.match(report(s),/未定喜用/);
    assert.deepEqual(s.person.preferred,[]);
  }
  const s=build({...plant,position:'N'},person);
  assert.deepEqual(s.person.links.map(l=>[l.role,l.match,l.wealth]),
    [['绿植','候选用神',true],['位置','候选喜神',false]]);
  assert.deepEqual(s.person.preferred,['N','E','SE']);
  assert.match(report(build({...plant,position:'SW'},person)),/北、东、东南方/);
  assert.doesNotMatch(report(build(plant)),/候选用神|财星五行/);
});

test('所有物件和特征均可读，浏览器与 Node 结果一致',()=>{
  const context=vm.createContext({});
  vm.runInContext(fs.readFileSync(path,'utf8'),context);
  for(const object of Object.keys(objects)) {
    for(const name of Object.keys(features)) {
      if (object!=='plant' && ['healthy','wilted'].includes(name)) continue;
      const arg={object,position:'SE',facing:283.5,features:[name]};
      const s=build(arg,person);
      assert.equal(JSON.stringify(context.ZhouyiSpace.build(arg,person)),JSON.stringify(s));
      assert.ok(report(s).includes(features[name]));
      assert.ok(s.sections.every(v=>v.title&&v.text&&!/undefined|null|NaN/.test(v.text)));
    }
  }
});

test('拒绝未知字段、越界数字、矛盾特征、镜头方向和不合法的喜用',()=>{
  for (const arg of [null,undefined,[],{},'门',{object:'toString'},{object:'__proto__'},{object:'<b>'},
    {...plant,camera:'N'},{...plant,features:'clear'},{...plant,features:['clear','clear']},
    {...plant,features:['constructor']},{...plant,features:['bright','dim']},{...plant,features:['clear','blocked']},
    {...plant,features:['healthy','wilted']},{object:'door',features:['healthy']},{...plant,facing:'center'}])
    assert.throws(()=>build(arg));
  for (const value of ['','0','north','constructor','东南',-1,360,Infinity,-Infinity,NaN,[],{},false]) {
    assert.throws(()=>build({...plant,position:value}));
    assert.throws(()=>build({...plant,facing:value}));
  }
  for (const natal of [{},{dayMaster:{element:''}},{...person,balance:{useful:'木火'}}])
    assert.throws(()=>build(plant,natal));
});
