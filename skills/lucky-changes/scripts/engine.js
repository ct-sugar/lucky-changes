(function (root, factory) {
  if (typeof module === 'object' && module.exports)
    module.exports = factory(require('./calendar.js'), require('./hexagrams.js'),require('./natal.js'),require('./space.js'),require('./plan.js'));
  else root.Zhouyi = factory(root.ZhouyiCalendar, root.ZhouyiHexagrams,root.ZhouyiNatal,root.ZhouyiSpace,root.ZhouyiPlan);
})(globalThis, function (cal, library, natal, space, plan) {
  'use strict';
  const trigrams = [
    ['乾','天','金','111'], ['兑','泽','金','110'], ['离','火','火','101'], ['震','雷','木','100'],
    ['巽','风','木','011'], ['坎','水','水','010'], ['艮','山','土','001'], ['坤','地','土','000']
  ].map(([name,image,element,bits],i)=>({name,image,element,bits,number:i+1}));
  const tri = bits => trigrams.find(t=>t.bits===bits);
  const index = new Map(library.map(g=>[g.bits,g]));
  if(index.size!==64) throw Error('卦库不完整。');
  function figure(bits) {
    const {number,name,judgment,theme,image,tuan} = index.get(bits);
    const upper=tri(bits.slice(3)), lower=tri(bits.slice(0,3));
    const title=upper===lower?name+'为'+upper.image:upper.image+lower.image+name;
    return {number,name,title,bits,upper,lower,judgment,theme,image,tuan};
  }
  const mod = (n,d) => 1 + (n-1)%d;
  function calculate(year, month, day, hour) {
    for(const [x,max] of [[year,12],[month,12],[day,30],[hour,12]])
      if(!Number.isInteger(x) || x<1 || x>max) throw Error('年支、月、日或时支序数超出范围。');
    const first=year+month+day, total=first+hour;
    const upper=mod(first,8), lower=mod(total,8), moving=mod(total,6);
    const bits=trigrams[lower-1].bits+trigrams[upper-1].bits;
    const j=moving-1;
    const hexagram=figure(bits);
    const changed=figure(bits.slice(0,j)+(bits[j]==='1'?'0':'1')+bits.slice(j+1));
    const mutual=figure(bits.slice(1,4)+bits.slice(2,5));
    const paired=(j+3)%6;
    const {label,text,image}=index.get(bits).lines[j];
    const line={label,text,image,central:[2,5].includes(moving),
      proper:bits[j]===String(moving%2),responds:bits[paired]!==bits[j],
      opposite:index.get(bits).lines[paired].label};
    const body=j<3?hexagram.upper:hexagram.lower;
    const use=j<3?hexagram.lower:hexagram.upper;
    const after=j<3?changed.lower:changed.upper;
    return {numbers:{year,month,day,hour,first,total,upper,lower},moving,
      hexagram,mutual,changed,line,body,use,after,
      beforeRelation:relation(body.element,use.element,'体','用'),
      afterRelation:relation(body.element,after.element,'体','变后用卦')};
  }

  // The order of cal.five is the generating cycle. Each phase controls the one two steps ahead.
  function relation(a,b,x,y) {
    const k=(cal.five.indexOf(b)-cal.five.indexOf(a)+5)%5;
    const name=[x+'与'+y+'同类',x+'生'+y,x+'克'+y,y+'克'+x,y+'生'+x][k];
    return {name,formula:[a+'与'+b+'同类',a+'生'+b,a+'克'+b,b+'克'+a,b+'生'+a][k],
      cue:['双方有相似之处，先核对分工是否重复。','你可能需要主动投入，先定时间和精力的上限。',
        '有可以主动推进的部分，先选一件可控制的小事。','先确认限制来自哪里，哪些条件可以协商。',
        '留意可以借用的支持，并确认它能否持续。'][k]};
  }
  function person(opts, reading) {
    const keys=['birth','birthLunar','pillars'].filter(k=>opts[k]!==undefined);
    if (keys.length>1) throw Error('公历出生时间、农历出生时间和已有四柱只能选一种。');
    if (opts.birthLeap!==undefined && (typeof opts.birthLeap!=='boolean' || opts.birthLunar===undefined))
      throw Error('闰月标记只适用于农历出生时间，值须为布尔值。');
    if (!keys.length) {
      if(['gender','direction','startAt'].some(k=>opts[k]!==undefined))throw Error('排大运需要出生时刻或四柱。单独起卦请省略排运参数。');
      return null;
    }
    const source=keys[0];
    let pillars,birthAt;
    if (source==='pillars') pillars=cal.parsePillars(opts.pillars);
    else {
      const date=source==='birth'?opts.birth:cal.lunarBirth(opts.birthLunar,opts.birthLeap);
      const birth=cal.calendar(date,reading.dayBoundary);
      if (birth.beijing>reading.time.beijing) throw Error('出生时间不能晚于问事时间。');
      pillars=birth.pillars;
      birthAt=birth.beijing;
    }
    const stem=pillars[2][0], element=cal.element(stem);
    const dayMaster={stem,element,polarity:cal.stems.indexOf(stem)%2===0?'阳':'阴'};
    const counts=Object.fromEntries([...cal.five].map(k=>[k,0]));
    const characters=[...pillars.join('')].map(c=>{
      const e=cal.element(c);
      counts[e]++;
      return {char:c,element:e};
    });
    const links=['body','use','after'].map((key,i)=>{
      const t=reading[key],role=['体卦','用卦','变后用卦'][i];
      return {role, trigram:t.name, element:t.element, ...relation(element,t.element,'日主',role)};
    });
    const base={source,pillars,dayMaster,counts,characters,links};
    return {...base,...natal.analyze(base,reading,{birth:birthAt,gender:opts.gender,direction:opts.direction,startAt:opts.startAt})};
  }
  function analyzeSpace(input,person=null) {
    const scene=plan.resolve(input);
    if(!scene || typeof scene!=='object'||Array.isArray(scene))throw Error('空间资料须为一个对象。');
    const obj={...scene};
    const names={'北':'N','东北':'NE','东':'E','东南':'SE','南':'S','西南':'SW','西':'W','西北':'NW','中心':'center'};
    for(const key of ['position','facing']){
      if(typeof obj[key]!=='string')continue;
      const word=obj[key].trim().replace(/^正([东南西北])$/,'$1');
      if(Object.hasOwn(names,word))obj[key]=names[word];
    }
    return space.build(obj,person);
  }
  function cast(opts={}) {
    if (!opts || typeof opts!=='object' || Array.isArray(opts)) throw Error('参数应为对象。');
    const allowed=['at','question','dayBoundary','birth','birthLunar','birthLeap','pillars','gender','direction','startAt','space'];
    if (Object.keys(opts).some(k=>!allowed.includes(k))) throw Error('存在未知参数，请核对字段。');
    const {at=cal.now(),question='',dayBoundary='midnight'}=opts;
    if (!['midnight','zi'].includes(dayBoundary)) throw Error('日界请选择 midnight 或 zi。');
    if (typeof question!=='string' || question.length>500 || /[\x00-\x1f\x7f-\x9f]/.test(question))
      throw Error('所问事项须为不超过 500 字的单行文字。');
    const time=cal.calendar(at,dayBoundary);
    const {month,day,yearPillar}=time.lunar;
    const reading={question:question.trim(),dayBoundary,time,
      ...calculate(cal.branches.indexOf(yearPillar[1])+1,month,day,cal.branches.indexOf(time.hourBranch)+1)};
    reading.natal=person(opts,reading);
    if(opts.space!==undefined)reading.space=analyzeSpace(opts.space,reading.natal);
    reading.notes=[];
    if(time.lunar.leap)reading.notes.push('问事适逢闰月，按同名月数取数。');
    if(time.lunar.yearPillar!==time.pillars[0])reading.notes.push('春节与立春分界不同。起卦取农历年支，问事年柱按交立春划分。');
    if(time.beijing.slice(11,13)==='23')reading.notes.push('当前为晚子时。四柱按选定日界推日干和时干，农历取数仍用钟表日。');
    if(reading.natal?.source==='pillars')reading.notes.push('直接使用所给出生四柱。仅核验干支组合及年起月、日起时，不反推生日。');
    return reading;
  }

  function lineNote(r) {
    const l=r.line;
    const center=l.central?'居中':'不居中',pos=l.proper?'当位':'不当位';
    const link=l.responds?'阴阳相应':'同为'+(r.hexagram.bits[r.moving-1]==='1'?'阳':'阴')+'爻';
    return l.label+'在'+(r.moving<=3?'下':'上')+'卦，'+center+'、'+pos+'，与'+l.opposite+link+'。爻位辅助读辞，不能单凭位置判吉凶。';
  }
  function format(r) {
    const {time:t,numbers:n,hexagram:g,mutual:m,changed:z,line:l,natal:b}=r;
    const a=t.lunar;
    const lines=[g.title+' · '+l.label+'动 · 之'+z.title,''];
    if(r.question)lines.push('所问　'+r.question);
    lines.push('问事时间　'+t.beijing+' 北京时间（UTC+8）',
      '农历　'+a.yearPillar+'年（'+a.zodiac+'）'+(a.leap?'闰':'')+a.month+'月'+a.day+'日 '+t.hourBranch+'时',
      '问事四柱　'+t.pillars.join('　')+'（按'+(r.dayBoundary==='zi'?'23:00':'00:00')+'换日）',
      ...r.notes,'','取数与卦变',
      '上卦　'+n.year+' + '+n.month+' + '+n.day+' = '+n.first+'，除 8 取 '+n.upper+'，得'+g.upper.name+'。',
      '下卦　'+n.first+' + '+n.hour+' = '+n.total+'，除 8 取 '+n.lower+'，得'+g.lower.name+'。',
      '动爻　'+n.total+' 除 6 取 '+r.moving+'，自下向上数。以上均取余数，余零取除数。',
      '','经传对读','本卦　'+g.number+' '+g.title+'　'+g.judgment,'大象　'+g.image,
      '动爻　'+l.label+'　'+l.text,'小象　'+l.image,lineNote(r),
      '互卦　'+m.number+' '+m.title+'（下互取二三四，上互取三四五）',
      '之卦　'+z.number+' '+z.title+'　'+z.judgment,
      '','现实参读','处境　'+g.theme,'过程　'+m.theme,'变化　'+z.theme,
      '','体用五行','体为'+r.body.name+r.body.element+'，用为'+r.use.name+r.use.element+'，变后为'+r.after.name+r.after.element+'。',
      r.beforeRelation.name+'（'+r.beforeRelation.formula+'）。'+r.beforeRelation.cue,
      r.use.element===r.after.element?'变化前后用卦五行相同，体用关系不变。':
        r.afterRelation.name+'（'+r.afterRelation.formula+'）。'+r.afterRelation.cue);
    if (b) {
      const dm=b.dayMaster;
      lines.push('','出生四柱参读','出生四柱　'+b.pillars.join('　'),
        '日主　'+dm.stem+'（'+dm.polarity+dm.element+'）',
        '表层五行　'+Object.entries(b.counts).map(([k,v])=>k+v).join('　'),
        '表层计数每字计一次。下方另按藏干与月令分析扶抑。',
        ...b.links.map((x,i)=>x.role+'为'+x.trigram+x.element+'，'+x.name+'。'+
          (b.links.slice(0,i).some(v=>v.element===x.element)?'五行关系与前面相同。':x.cue)),
        '日主与卦的五行对照属于辅助读法，不改变问事卦。',...natal.lines(b));
    }
    if(r.space)lines.push('','空间与风水参读',...r.space.sections.map(s=>s.title+'　'+s.text));
    lines.push('','传统文化研习与自我反思用。卦象不保证未来结果。');
    return lines.join('\n');
  }
  return {cast,calculate,format,analyzeSpace,lineNote,now:cal.now};
});
