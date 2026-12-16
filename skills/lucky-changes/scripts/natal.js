(function (root, factory) {
  if (typeof module === 'object' && module.exports)
    module.exports=factory(require('./calendar.js'),require('./cycles.js'),require('./vendor/lunar.js'));
  else root.ZhouyiNatal=factory(root.ZhouyiCalendar,root.ZhouyiCycles,root);
})(globalThis,function(cal,cycles,library){
  'use strict';
  const {ZHI_HIDE_GAN,SHI_SHEN}=library.LunarUtil;
  const names=['年柱','月柱','日柱','时柱'];
  const focus={
    比肩:'先分清自己与同伴各自负责什么，再确认谁能独立推进。',
    劫财:'合作前把共享资源、分配办法和退出条件说清楚。',
    食神:'把想法做成一个可以展示的小样，收集实际反应。',
    伤官:'指出问题时同时给出可验证的替代方案，留意表达方式。',
    偏财:'遇到计划外的机会，先核实来源、成本和可持续性。',
    正财:'把稳定来源、固定支出和已有承诺写在一起核对。',
    七杀:'遇到时间或外部压力，先区分硬性期限和可协商条件。',
    正官:'先核对规则、责任边界和验收标准，再作承诺。',
    偏印:'遇到陌生信息，找一份独立材料交叉核实。',
    正印:'找能提供资料或指导的人，确认支持能持续多久。'
  };
  const god=(day,stem)=>SHI_SHEN[day+stem];
  function profile(pillar,day) {
    const [stem,branch]=pillar;
    return {pillar,stem,branch,element:cal.element(stem),god:god(day,stem),
      hidden:ZHI_HIDE_GAN[branch].map((s,i)=>({stem:s,element:cal.element(s),god:god(day,s),main:i===0}))};
  }
  const hideLabel=x=>x.hidden.map(h=>h.stem+'·'+h.god).join('、');
  const phases=(day,n)=>cal.five[(cal.five.indexOf(day)+n)%5];
  const climate={木:'生发',火:'温热',土:'承载',金:'收敛',水:'寒润'};
  // Integer tenths avoid rounding near thresholds. This heuristic is not a classical formula.
  function assessment(columns,dm) {
    const elements=[...cal.five], e=dm.element;
    const [out,wealth,officer,seal]=[1,2,3,4].map(i=>phases(e,i));
    const supports=x=>x===e || x===seal;
    const roots=columns.filter(x=>x.hidden.some(h=>h.element===e)).map(x=>x.label+x.branch);
    const visible=columns.filter((x,i)=>i!==2 && supports(x.element)).map(x=>x.label+x.stem);
    const month=columns[1], main=month.hidden[0];
    const through=month.hidden.filter(h=>columns.some(c=>c.stem===h.stem)).map(h=>h.stem);
    function score(monthWeight) {
      const weights=Object.fromEntries(elements.map(x=>[x,0]));
      for(const [i,c] of columns.entries()) {
        if(i!==2)weights[c.element]+=10;
        const share=[[],[10],[7,3],[6,3,1]][c.hidden.length];
        for(const [j,h] of c.hidden.entries())weights[h.element]+=share[j]*(i===1?monthWeight:1);
      }
      const total=60+10*monthWeight;
      const ratio=(weights[e]+weights[seal])/total;
      return {ratio,weights};
    }
    const {weights,ratio}=score(3), alt=score(2).ratio;
    const percent=x=>Math.round(x*1000)/10;
    const pole=x=>x<.45?'偏弱':x>.55?'偏强':'接近平衡';
    const strength=pole(ratio);
    const weak=weights[wealth]>weights[officer]+weights[out]?
      {useful:e,favorable:seal,reason:'财星耗身较显，先取比劫帮身，再以印星生身'}:
      {useful:seal,favorable:e,reason:'先取印星生身，再以比劫相助'};
    const strong=weights[seal]>weights[e]?
      {useful:wealth,favorable:out,reason:'印星比同类更重，先取财星制印，再以食伤泄身生财'}:
      {useful:out,favorable:wealth,reason:'先取食伤疏泄，再以财星承接'};
    let warning='';
    if(ratio<=.15 || ratio>=.85) warning='生扶比例处于极端，需另辨专旺或从格等条件';
    else if(!roots.length) warning='地支不见日主同五行之根，须复核能否受生扶';
    else if(strength==='接近平衡')warning='两侧接近，单靠扶抑不足以定取舍';
    else if(pole(alt)!==strength)warning='调低月令权重会改变分组，结论对取法敏感';
    const pick=warning?null:strength==='偏强'?strong:weak;
    const option=x=>'用'+x.useful+'、喜'+x.favorable;
    const summary=pick?'候选用神为'+pick.useful+'，辅助喜神为'+pick.favorable+'。'+pick.reason+'。':
      '暂不定喜用神。'+warning+'。若另经复核可用普通扶抑法，需扶身时可比较'+option(weak)+'，需抑泄时可比较'+option(strong)+'。';
    const evidence=month.branch+'月本气'+main.stem+main.element+'（'+main.god+'），'+
      (supports(main.element)?'本气生扶日主':'本气属克、泄或耗的一方')+'。'+(through.length?'月支藏干中，'+through.join('、')+'透出':'月支藏干未透出')+
      '。'+(roots.length?'日主在'+roots.join('、')+'有同五行之根':'地支中未见日主同五行之根')+'。'+
      (visible.length?'天干中有'+visible.join('、')+'生扶日主':'其余三干未见生扶')+'。';
    const detail='日主'+e+'与生扶它的'+seal+'合占 '+percent(ratio)+'%，按本工具的扶抑模型为'+strength+
      '。将月支权重由 3 降至 2 后占 '+percent(alt)+'%。'+
      '月令本气取'+climate[main.element]+'之象，尚未逐项校正寒暖燥湿、合化或特殊格局。';
    return {strength,roots,visible,through,supportPercent:percent(ratio),alternativePercent:percent(alt),
      weights:Object.fromEntries(elements.map(k=>[k,weights[k]/10])),
      useful:pick?.useful??null,favorable:pick?.favorable??null,warning,summary,evidence,detail,
      alternatives:pick?null:{weak,strong}};
  }
  function contact(a,b) {
    if(a===b)return '同支';
    if(Math.abs(cal.branches.indexOf(a)-cal.branches.indexOf(b))===6)return '六冲';
    if(['子丑','寅亥','卯戌','辰酉','巳申','午未'].some(pair=>pair.includes(a)&&pair.includes(b)))return '六合';
    return '';
  }
  const direction=p=>p.direction==='forward'?'顺排':'逆排';
  function match(e,b){
    return e===b.useful?'与候选用神同五行':e===b.favorable?'与候选喜神同五行':'';
  }
  function enrich(cycles,columns,dm,b) {
    function decorate(x) {
      Object.assign(x,profile(x.pillar,dm.stem));
      x.contacts=columns.flatMap(c=>{
        const type=contact(x.branch,c.branch);
        return type?[x.branch+'与'+c.label+c.branch+type]:[];
      });
      x.match=match(x.element,b);
      x.focus=focus[x.god];
    }
    cycles.years.forEach(decorate);
    for(const p of cycles.plans){
      p.periods.forEach(decorate);
      const a=p.age;
      p.label=direction(p);
      p.explanation=p.source==='auto'?'以'+p.jie.name+'（'+p.jie.at+'）为界，相距 '+p.jie.minutes+
        ' 分钟，约 '+a.years+' 年 '+a.months+' 个月 '+a.days+' 天 '+a.hours+' 小时起运，首运始于 '+p.startAt+'。':
        p.source==='manual'?'按指定时刻 '+p.startAt+' 交首运。':'有运序，未定交运时刻。';
      p.summary=p.current?'第 '+p.current.index+' 运 '+p.current.pillar+'（'+p.current.god+'），'+p.current.start+
        ' 至 '+p.current.end+'。':p.status==='pending'?'问事时尚未交首运。':'无法定位问事时的大运。';
    }
  }
  function synthesis(reading,cycles,b) {
    const {hexagram:g,mutual:m,changed:z,line,body,use,after}=reading;
    const y=cycles.annual;
    const tag=(role,x)=>role+x.name+x.element+(match(x.element,b)?'（'+match(x.element,b)+'）':'');
    const flow=x=>x.stem+x.element+'为'+x.god+(x.match?'，'+x.match:'')+'，'+x.branch+'藏'+hideLabel(x)+'。'+
      (x.contacts.length?x.contacts.join('，')+'。':'');
    const parts=[
      {title:'本卦与流年',text:g.title+'提示，'+g.theme+'问事在'+y.pillar+'流年，'+flow(y)+'从'+y.god+'的角度，'+y.focus},
      {title:'动爻与体用',text:line.label+'「'+line.text+'」'+tag('体卦',body)+'，'+tag('用卦',use)+'，'+tag('变后用卦',after)+
        '。由“'+reading.beforeRelation.name+'”'+(use.element===after.element?'看，前后关系相同。':'转为“'+reading.afterRelation.name+'”。')+
        reading.afterRelation.cue+(b.useful?'喜用只作五行对照，不直接改判爻辞吉凶。':'本盘暂未定喜用，体用关系仍可独立理解。')}];
    for(const p of cycles.plans){
      const u=p.current;
      if(!u)continue;
      const link=contact(u.branch,y.branch);
      const joint=link?'运支'+u.branch+'与岁支'+y.branch+link+'。'+
        ({六合:'看双方能否形成具体协作。',六冲:'提前保留调整时间和替代方案。',同支:'注意同一问题会否被反复提起。'})[link]:'';
      parts.push({title:(cycles.plans.length>1?'若按':'')+direction(p)+' · 运年同参',
        text:u.pillar+'大运，'+flow(u)+joint+'可把'+u.god+'作为长期课题，'+u.focus+
        (u.god===y.god?'运年天干十神相同，可把这一点列为今年的核查重点。':'本年再用'+y.god+'的视角检查这一步，避免用一年的得失判断整段大运。')});
    }
    parts.push({title:'从互卦到之卦',text:'过程看'+m.title+'。'+m.theme+'再看'+z.title+'。'+z.theme+
      '先试一个能撤回的小步骤，约定何时、用什么事实检验是否继续。'});
    return parts;
  }
  function analyze(person,reading,options) {
    const {pillars,dayMaster:dm}=person;
    const columns=pillars.map((p,i)=>({...profile(p,dm.stem),label:names[i],...(i===2?{god:'日主'}:{})}));
    const balance=assessment(columns,dm);
    const timeline=cycles.build({...options,pillars,at:reading.time.beijing});
    enrich(timeline,columns,dm,balance);
    return {columns,balance,cycles:timeline,synthesis:synthesis(reading,timeline,balance)};
  }
  function lines(n) {
    const {columns,balance:b,cycles:c,synthesis:s}=n;
    const show=x=>x.pillar+' '+x.god+'　藏'+hideLabel(x)+(x.match?'　'+x.match:'')+
      (x.contacts?.length?'　'+x.contacts.join('，'):'');
    return ['','十神与藏干',...columns.map(x=>x.label+'　'+show(x)),
      '','扶抑与喜用神',b.evidence,b.detail,b.summary,
      '此为自定权重的候选分析，不按缺项补五行，亦不等同于用卦。',
      '','大运 · 北京时间，含起点不含终点',...c.notes,
      ...c.plans.flatMap(p=>[p.label+'　'+p.explanation,p.summary,...p.periods.map(x=>
        '第'+x.index+'运　'+(x.start?x.start+' 起　':'')+show(x))]),
      '','流年 · 以立春为界',...c.years.map(x=>x.start+' 起　'+show(x)),
      '同支、六合和六冲只列关系，不据此推断具体事件。','',
      '命理与卦爻合读',...s.map(x=>x.title+'　'+x.text)];
  }
  return {analyze,lines};
});
