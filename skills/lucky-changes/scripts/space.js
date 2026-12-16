/* A local reading of confirmed observations. No pixels, EXIF or location data are consumed. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ZhouyiSpace = factory();
})(globalThis, function () {
  'use strict';
  const five = '木火土金水';
  const directions = Object.freeze({N:'北', NE:'东北', E:'东', SE:'东南', S:'南', SW:'西南', W:'西', NW:'西北', center:'中心'});
  const compass = Object.keys(directions).slice(0,8);
  const objects = Object.freeze({door:'门', plant:'绿植', desk:'书桌', bed:'床', window:'窗', mirror:'镜子', water:'水景', stove:'灶', other:'其他物件'});
  const features = Object.freeze({
    clear:'通行顺畅', blocked:'通道受阻', bright:'采光充足', dim:'采光偏弱', aligned:'门窗直对',
    glare:'有反光眩光', backed:'背后有靠', exposed:'视线直达私密区', healthy:'植株长势良好', wilted:'植株枯萎'
  });

  // One analogy per object for consistency. Materials and other schools may suggest different readings.
  const profiles = {
    door: ['土','《说卦》以艮为门阙，这里借艮土看出入的界限。',
      '迎客与私密','从门外走到室内，试试能否顺手关门、放下随身物品，又不让访客一眼看尽起居区。',
      '借门看机会的进出。若用于接待，试请第一次来的人独自找到入口，看看在哪一步犹豫。'],
    plant: ['木','取巽木的生长之象，重在生机能否维持。',
      '居住与养护','先核对品种的光照需求，再看叶片是否挤到过道。试放一周，在同一时段记录光线和叶片变化。',
      '借长势看持续积累。若养护费力或妨碍使用，先调整位置，无须添购所谓招财植物。'],
    desk: ['木','借木的生发比喻学习积累，未推断桌面材质。',
      '工作与专注','在常用座位坐一会儿，记录经过的人、背后动静和屏幕反光，先调整干扰最明显的一项。',
      '把积累落实到工作。比较调整前后，同一项任务被打断几次、能否按时完成。'],
    bed: ['土','取艮止、安定之意，借艮土谈休息。',
      '休息与私密','从枕边看门口和窗户，再从门口反向查看。若频繁有人经过，可先调整遮光和视线。',
      '休息区宜便于收纳和打理，先找出反复丢放、重复购买的物品。'],
    window: ['火','借离明取光照之象，按离火参读。',
      '采光与视线','在上午和下午各看一次光线落点，试调窗帘开合，比较明暗和私密程度。',
      '借明亮看展示。若是接待区，可在不同光线下检查价签或说明是否清晰。'],
    mirror: ['金','取《梅花易数》将镜归乾的类象，按乾金参读。',
      '反射与人际','分别从入口和常坐处看镜中景物，找出会被反射的私人区域或干扰视线的亮点。',
      '借镜看复核。检查反射是否遮乱标识，或让展示区显得杂乱。'],
    water: ['水','以坎水取流动之象。',
      '动静与维护','在常坐处听一听流水声，比较开、关时的感受，再看日常清理是否方便。',
      '借流水看流通。把维护时间和日常开销也计入取舍，水景本身不能说明收益。'],
    stove: ['火','取离火之象，着眼于备餐和供养。',
      '家务与协作','按备料、烹调、上桌的顺序走一遍，找出家人会互相挡路的地方，先调整收纳。',
      '从日常耗用看节余。核对食材存放与取用，看看能否减少过期和重复采购。'],
    other: [null,'物件类别尚未细分，保留方位信息，暂不指定物件五行。',
      '空间使用','说明日常用途，比较摆放前后通行、采光和视线有何变化。',
      '先明确物件能解决的实际问题，再权衡占用空间和维护成本。']
  };
  const checks = {
    blocked:'先移开挡路的可移动物，再走一遍常用路线。',
    glare:'从常用视角找出反光来源，试调遮光或观看角度。',
    exposed:'从来客的视角复查，试用不挡路的帘子遮住私密区。',
    wilted:'先查光照、浇水和根系状况，不能据此断家运。',
    aligned:'门窗直对可借作“直通”之象，实地感受风和视线，不能据此断漏财。',
    dim:'在实际使用时段复查亮度，照片曝光会影响观感。',
    bright:'留意一天中光线最强的时段。',
    clear:'保持现有通道宽度。',
    backed:'留意背后是否仍有人频繁走动。',
    healthy:'记录当前养护方式，留作移位后的对照。'
  };
  const has = (map,key) => typeof key === 'string' && Object.hasOwn(map,key);

  function sector(value, isFacing) {
    if (value == null) return null;
    let code=value, degrees=null, nearBoundary=false;
    if (typeof value==='number' && value>=0 && value<360) {
      degrees=value;
      // Half-open sectors. Keep 337.5° ... 360° and 0° ... 22.5° in the same north sector.
      const i=value<22.5 || value>=337.5 ? 0 : Math.floor((value-22.5)/45)+1;
      code=compass[i];
      nearBoundary=Math.abs(value%45-22.5)<=2;
    }
    if (!has(directions,code) || (isFacing && code==='center'))
      throw Error((isFacing?'朝向':'位置')+'请填八方代码或 0 至小于 360 的数字度数，只有位置可填 center。');
    const i=compass.indexOf(code);
    return {code,label:directions[code],degrees,nearBoundary,
      trigram:'坎艮震巽离坤兑乾'[i]||null, element:'水土木木火土金金'[i]||null};
  }

  function observations(input) {
    if (!input || typeof input!=='object' || Array.isArray(input) ||
        Object.keys(input).some(k=>!['object','position','facing','features'].includes(k)))
      throw Error('空间参数只接受物件、位置、朝向和可见特征。');
    const {object,features:list=[]}=input;
    if (!has(objects,object)) throw Error('请指定可识别的物件类别。');
    if (!Array.isArray(list) || list.length>Object.keys(features).length ||
        new Set(list).size!==list.length || ![...list].every(k=>has(features,k)))
      throw Error('可见特征须为不重复的有效代码数组。');
    for (const [a,b] of [['clear','blocked'],['bright','dim'],['healthy','wilted']])
      if (list.includes(a) && list.includes(b)) throw Error(features[a]+'和'+features[b]+'不能同时选择。');
    if (object!=='plant' && list.some(k=>k==='healthy'||k==='wilted')) throw Error('植株长势仅适用于绿植。');
    return {object,label:objects[object],element:profiles[object][0],
      position:sector(input.position,false),facing:sector(input.facing,true),
      features:Object.keys(checks).filter(k=>list.includes(k))};
  }

  // By how many generating steps does the first element precede the second?
  function delta(a,b) {
    return (five.indexOf(b)-five.indexOf(a)+5)%5;
  }
  function compare(role,field,element) {
    const a=field.element,b=element,k=delta(a,b);
    const formula=[a+'与'+b+'同类',a+'生'+b,a+'克'+b,b+'克'+a,b+'生'+a][k];
    const reading=['同气相应','方位生助物件，有助益之象','方位克制物件，留意环境限制',
      '物件克制方位，留意对周边的影响','物件生助方位，重在投入与维持'][k];
    return {role,formula,reading,tone:['support','support','check','check','give'][k],nearBoundary:field.nearBoundary};
  }

  function personal(natal,parts) {
    if (natal==null) return null;
    const day=natal.dayMaster?.element, useful=natal.balance?.useful??null, favorable=natal.balance?.favorable??null;
    if (![...five].includes(day) || ![useful,favorable].every(e=>e===null||[...five].includes(e)))
      throw Error('个人参读需要有效的日主五行和喜用候选。');
    const wealth=five[(five.indexOf(day)+2)%5];
    const links=parts.map(({role,element,nearBoundary})=>({
      role,element,nearBoundary,
      relation:['与日主同类','得日主所生','受日主所克','克日主','生日主'][delta(day,element)],
      match:element===useful?'候选用神':element===favorable?'候选喜神':null,
      wealth:element===wealth
    }));
    const preferred=compass.filter(k=>[useful,favorable].includes(sector(k,false).element));
    return {day,useful,favorable,wealth,links,preferred};
  }
  function personalText(person) {
    if (!person) return '未提供出生四柱，仅看局部布置。是否与个人喜用相合，暂不判断。';
    const {day,useful,favorable,links}=person;
    const candidates=[useful&&'候选用神为'+useful,favorable&&'候选喜神为'+favorable].filter(Boolean);
    const facts=links.map(l=>l.role+'属'+l.element+'，'+l.relation+(l.match?'，与'+l.match+'相合':'')+(l.nearBoundary?'（待复测）':''));
    const intro='日主属'+day+(candidates.length?'，'+candidates.join('，'):'')+'。';
    const summary=facts.length?facts.join('。')+'。':'缺少可供比对的五行。';
    if (!candidates.length) return intro+summary+'命局未定喜用，生扶日主也不能直接断为旺身。';
    if (links.some(l=>l.match&&!l.nearBoundary))
      return intro+summary+'有象义上的呼应，可作为同等实用方案之间的偏好，不能认定能改运。';
    if (links.some(l=>l.match)) return intro+summary+'相合之处在分界附近，复测前暂不判断是否相宜。';
    return intro+summary+'暂无明确的喜用呼应，不能据此认定不利本人。';
  }

  function describeField(field,role) {
    if (!field) return role+'未知';
    if (field.code==='center') return '位于中心，不配八方卦';
    let angle='';
    if (field.degrees!==null) {
      // Keep the full angle for classification, round only the displayed bearing of a plan.
      const value=Number(field.degrees.toFixed(2))%360;
      angle='（'+(value===field.degrees?'':'约')+value+'°）';
    }
    return (role==='位置'?'位于':'朝向')+field.label+'方'+angle+'，属'+field.trigram+field.element;
  }
  function verdict(s) {
    const caution=s.features.filter(k=>['blocked','glare','exposed','wilted'].includes(k));
    const positive=s.features.filter(k=>['clear','backed','healthy'].includes(k));
    const stable=s.relations.filter(r=>!r.nearBoundary);
    const support=stable.some(r=>r.tone==='support');
    const check=stable.some(r=>r.tone==='check');
    if (caution.length) return '局部有碍，先处理'+caution.map(k=>features[k].replace(/^有/,'')).join('、')+'的问题。即使方位相合，也不宜忽略使用上的不便。';
    if (check && (support || positive.length)) return '有利有制，宜结合实际使用复核相克的一面，不宜只取吉象。';
    if (check) return '方物相克，传统取象偏慎。先核对具体不便，不据此判凶或大动布局。';
    if (support || positive.length) return '局部取象偏吉。若实际使用也顺手，可以保留现状。';
    return '目前不足以断局部吉凶，先对照日常使用情况。';
  }

  function build(space,natal) {
    const s=observations(space);
    const [,analogy,topic,action,resource]=profiles[s.object];
    const fields=[['位置',s.position],['朝向',s.facing]].filter(([,v])=>v?.element);
    s.relations=s.element?fields.map(([role,v])=>compare(role,v,s.element)):[];
    const parts=fields.map(([role,{element,nearBoundary}])=>({role,element,nearBoundary}));
    if (s.element) parts.unshift({role:s.label,element:s.element,nearBoundary:false});
    s.person=personal(natal,parts);

    const direction=[describeField(s.position,'位置'),describeField(s.facing,'朝向')];
    if (!s.position) direction.push('可从房间或住宅中心量向物件，注明用的是哪一处中心');
    if (s.object==='door'&&!s.facing) direction.push('门向请从门内朝门外测量');
    if (s.object==='plant'&&s.facing) direction.push('绿植只按指定的展示面参看朝向');
    if (fields.some(([,v])=>v.nearBoundary)) direction.push('度数接近分界，建议复测，暂不凭该方向定吉凶');
    direction.push('镜头指向不能直接代替位置或朝向');
    const local=s.features.length?'已确认'+s.features.map(k=>features[k]).join('、')+'。':'未标注现场特征。';
    const relations=s.relations.map(r=>'按'+r.role+'看，'+r.formula+'，'+r.reading+(r.nearBoundary?'（待复测）':'')+'。').join('');
    let alternatives='';
    if (s.person?.preferred.length && ['plant','desk','mirror'].includes(s.object)
        && (!s.person.preferred.includes(s.position?.code) || s.position.nearBoundary)) {
      const sites=s.person.preferred.map(k=>directions[k]).join('、');
      alternatives='若有多个同样实用的位置，可从同一中心量出'+sites+'方，任选一处与原位对照。这些方向仅按候选喜用的同类五行列出。';
    }

    let wealth=fields.some(([,v])=>v.code==='SE'&&!v.nearBoundary)
      ?'东南属巽，可借《说卦》“近利市”联想到交易机会，不能据此指定固定财位。':'';
    if (s.person) {
      const correspond=s.person.links.filter(l=>l.wealth&&!l.nearBoundary).map(l=>l.role);
      wealth+='按日主所克取财星五行，为'+s.person.wealth+'。'+(correspond.length?
        correspond.join('、')+'与之同类，只是财的意象。':'暂未见明确对应，也不代表破财。');
    }
    s.sections=[
      {title:s.label+'的局部吉凶',text:local+verdict(s)},
      {title:'方位依据',text:direction.join('。')+'。'},
      {title:'物象与五行',text:analogy+relations},
      {title:'与个人是否相宜',text:personalText(s.person)},
      {title:'财运与资源',text:wealth+resource+'摆设无法保证生财。'},
      {title:topic,text:s.features.map(k=>checks[k]).join('')+action+alternatives},
      {title:'适用范围',text:'以上按后天八方和本工具的物象类比，限于所选局部。屋宅坐向、全屋格局和飞星盘均未从单张照片推定。'}
    ];
    return s;
  }
  return {build,objects,features,directions};
});
