'use strict';
(() => {
  const $ = id=>document.getElementById(id);
  const engine=window.Zhouyi;
  const form=$('form');
  let current=null;
  const mode=()=>form.elements.mode.value;
  function fields(){
    $('birthFields').hidden=mode()!=='birth';
    $('pillarFields').hidden=mode()!=='pillars';
    $('cycleFields').hidden=mode()==='none';
    $('solarFields').hidden=$('kind').value!=='solar';
    $('lunarFields').hidden=!$('solarFields').hidden;
    $('note').textContent=mode()==='none'?'按问事时间取卦，不需要生日。之后补充八字可沿用同一时刻。':
      mode()==='pillars'?'仅有四柱先排运序。填写首运时刻后可定位当前大运。':'按出生节气估算交运时刻。补充八字不改变时间卦。';
  }

  function glyph(g, moving){
    const type = moving ? 'paint' : '';
    return '<div class="glyph '+type+'" aria-hidden="true">'+
      [...g.bits].reverse().map((v,j)=>'<i class="bit'+v+(6-j===moving?' move':'')+'"></i>').join('')+'</div>';
  }
  function summary(g,label,moving) {
    return '<div class="figure"><div class="minor">'+label+' · '+g.number+'</div>'+
      glyph(g,moving)+'<h3>'+g.title+'</h3><div class="minor">上'+g.upper.name+'　下'+g.lower.name+'</div></div>';
  }
  function personal(n) {
    const dm=n.dayMaster;
    return '<section id="personal"><h3>出生四柱参读</h3><div class="birthrow">'+
      n.pillars.map((v,i)=>'<div><small>'+'年月日时'[i]+'柱</small><strong>'+v+'</strong></div>').join('')+
      '</div><p>日主为 <b>'+dm.stem+'（'+dm.polarity+dm.element+'）</b>。八个字按主五行计数如下。</p>'+
      '<div class="count">'+Object.entries(n.counts).map(([e,k])=>'<span>'+e+' <b>'+k+'</b></span>').join('')+
      '</div><p class="hint">表层计数供核对。藏干、通根与月令另列如下。</p>'+
      '<h4>十神与藏干</h4>'+table(n.columns)+
      '<h4>喜用神 · 扶抑候选</h4><p>'+n.balance.evidence+'</p><p>'+n.balance.detail+'</p>'+
      '<p class="insight">'+n.balance.summary+'</p><p class="hint">比例采用项目自定权重。点页首“算法与出处”查看取法。</p>'+
      '<details><summary>查看日主与体用的五行关系</summary>'+
      n.links.map((x,i)=>'<p><b>'+x.name+'</b>（'+x.trigram+x.element+'）　'+
        (n.links.slice(0,i).some(v=>v.element===x.element)?'五行关系与前面相同。':x.cue)+'</p>').join('')+'</details></section>'+
      timeline(n.cycles)+'<section id="joint"><h3>命理与卦爻合读</h3>'+paragraphs(n.synthesis)+'</section>';
  }
  const paragraphs=items=>items.map(item=>'<p><b>'+item.title+'</b>　'+item.text+'</p>').join('');
  function table(rows,active){
    const dates=rows[0].start!==undefined;
    return '<div class="tablebox"><table><thead><tr><th>'+(dates?'起始 · 北京时间':'四柱')+'</th><th>干支</th><th>天干十神</th><th>藏干 · 十神'+(dates?'及关系':'')+'</th></tr></thead><tbody>'+
      rows.map(x=>'<tr'+(active===x?' class="active"':'')+'><td>'+(x.label||x.start||'第 '+x.index+' 运')+
        '</td><th scope="row">'+x.pillar+'</th><td>'+x.god+'</td><td>'+x.hidden.map(h=>h.stem+'·'+h.god).join('　')+
        (x.match?'<br>'+x.match:'')+(x.contacts?.length?'<br>'+x.contacts.join('，'):'')+'</td></tr>').join('')+'</tbody></table></div>';
  }
  function timeline(c){
    return '<section id="cycles"><h3>大运与流年</h3>'+c.notes.map(s=>'<p class="hint">'+s+'</p>').join('')+
      c.plans.map(p=>'<h4>'+p.label+'大运</h4><p>'+p.explanation+'</p><p><b>'+p.summary+'</b></p>'+
      '<details><summary>展开'+p.label+'运表</summary>'+table(p.periods,p.current)+'</details>').join('')+
      '<h4>问事流年 · '+c.annual.pillar+'年</h4><p>'+c.annual.start+' 立春起'+(c.annual.end?'，至 '+c.annual.end:'')+'。</p>'+
      '<details><summary>展开流年表 · 共 '+c.years.length+' 年</summary>'+table(c.years,c.annual)+'</details>'+
      '<p class="hint">含起点，不含终点。运年与出生地支的同支、六合、六冲只列关系，不据此断事。</p></section>';
  }
  function spatial(s){
    const codes=['NW','N','NE','W','center','E','SW','S','SE'];
    const cells=codes.map(k=>{
      const loc=s.position?.code===k, face=s.facing?.code===k;
      return '<div class="'+(loc?'loc ':'')+(face?'face':'')+'">'+window.ZhouyiSpace.directions[k]+
        ((loc||face)?'<small>'+(loc&&face?'所在 · 朝向':loc?'所在':'朝向')+'</small>':'')+'</div>';
    });
    return '<section id="spaceResult"><h3>空间与风水 · '+s.label+'</h3>'+
      ((s.position||s.facing)?'<div class="compasswrap"><div class="compass">'+cells.join('')+'</div><div>'+
        paragraphs(s.sections.slice(0,2))+'</div></div>'+paragraphs(s.sections.slice(2)):paragraphs(s.sections))+'</section>';
  }
  // Only library strings and validated, structured fields enter this HTML.
  // User-authored text is assigned separately with textContent.
  function render(r){
    const {hexagram:g,mutual:m,changed:z,line:l,time:t,moving:j,numbers:n}=r;
    const a=t.lunar;
    const top='<div class="kicker">'+t.beijing+'　北京时间 · '+a.yearPillar+'年'+(a.leap?'闰':'')+a.month+'月'+a.day+'日'+t.hourBranch+'时</div>'+
      '<h2>'+g.title+'<em>'+l.label+'动</em>之'+z.title+'</h2><p id="topic"></p>'+
      '<div class="board">'+summary(g,'本卦',j)+summary(m,'互卦',0)+summary(z,'之卦',j)+'</div>'+
      '<div class="footnote">朱色标出变化的第 '+j+' 爻，由下往上数。</div>';
    const math='<details class="math"><summary>查看取数与问事四柱</summary>'+
      '<p>问事四柱　'+t.pillars.join('　')+'。按'+(r.dayBoundary==='zi'?' 23:00 ':' 00:00 ')+'换日。</p>'+
      '<p>上卦　'+a.yearPillar[1]+'年 '+n.year+' ＋ '+n.month+' 月 ＋ '+n.day+' 日 ＝ '+n.first+'，除八取 '+n.upper+'，得'+g.upper.name+'。</p>'+
      '<p>下卦　'+n.first+' ＋ '+t.hourBranch+'时 '+n.hour+' ＝ '+n.total+'，除八取 '+n.lower+'，得'+g.lower.name+'。</p>'+
      '<p>动爻　'+n.total+' 除六取 '+j+'。以上取余数，整除取除数。</p></details>';
    const reading='<section><h3>动爻 · '+g.name+'卦'+l.label+'</h3><blockquote>'+l.text+'</blockquote>'+
      '<p>《小象》　'+l.image+'</p><p class="hint">'+engine.lineNote(r)+'</p></section>'+
      '<section><h3>三卦参读</h3>'+[[g,'处境'],[m,'过程'],[z,'变化']].map(([x,h])=>
       '<p><b>'+h+' · '+x.name+'</b>　'+x.theme+'</p>').join('')+
      '<details><summary>展开三卦的卦辞、彖传与大象</summary>'+[g,m,z].map(x=>
       '<h4>'+x.title+'</h4><p>'+x.judgment+'</p><p>《彖》　'+x.tuan+'</p><p>《大象》　'+x.image+'</p>').join('')+'</details></section>'+
      '<section><h3>体用五行</h3><p>体为'+r.body.name+r.body.element+'，用为'+r.use.name+r.use.element+'，变后为'+r.after.name+r.after.element+'。</p>'+
      '<p><b>'+r.beforeRelation.name+'</b>（'+r.beforeRelation.formula+'）　'+r.beforeRelation.cue+'</p>'+
      (r.use.element===r.after.element?'<p>变化前后用卦五行相同，体用关系不变。</p>':
        '<p><b>'+r.afterRelation.name+'</b>（'+r.afterRelation.formula+'）　'+r.afterRelation.cue+'</p>')+'</section>';
    const nav=[['spaceResult','空间风水',r.space],['divination','卦爻',true],['personal','八字喜用',r.natal],['cycles','大运流年',r.natal],['joint','合读',r.natal]];
    const jumps=r.space||r.natal?'<nav aria-label="解读目录">'+nav.filter(x=>x[2]).map(x=>'<a href="#'+x[0]+'">'+x[1]+'</a>').join('')+'</nav>':'';
    $('result').innerHTML=top+r.notes.map(s=>'<p class="hint">'+s+'</p>').join('')+math+jumps+
      (r.space?spatial(r.space):'')+'<div id="divination">'+reading+'</div>'+(r.natal?personal(r.natal):'');
    $('topic').textContent=r.question;
    $('topic').hidden=!r.question;
  }
  function recalc(){
    $('error').hidden=true;
    try {
      const o={at:$('at').value, question:$('question').value,dayBoundary:$('boundary').value};
      if(mode()==='birth'){
        if($('kind').value==='solar') o.birth=$('birth').value;
        else {o.birthLunar=$('birthLunar').value;o.birthLeap=$('leap').checked;}
      }
      if(mode()==='pillars') o.pillars=$('pillars').value;
      if(mode()==='pillars' && $('startAt').value)o.startAt=$('startAt').value;
      const d=$('direction').value;
      if(mode()!=='none' && d)o[['male','female'].includes(d)?'gender':'direction']=d;
      o.space=window.ZhouyiPhoto.read();
      const result=engine.cast(o);
      render(result);
      current=result;
      $('save').disabled=false;$('dirty').hidden=true;$('empty').hidden=true;$('result').hidden=false;
      return true;
    }catch(e){
      $('error').textContent=e.message;$('error').hidden=false;
      $('save').disabled=true;return false;
    }
  }
  function reset() {
    form.reset();
    window.ZhouyiPhoto.reset();
    $('result').replaceChildren();current=null;$('empty').hidden=false;
    $('save').disabled=true;$('error').hidden=true;$('dirty').hidden=true;
    $('at').value=engine.now().replace(' ','T');fields();
  }
  function dirty() {
    fields();$('dirty').hidden=!current;$('save').disabled=true;$('error').hidden=true;
    if ($('personal')||$('spaceResult')) $('result').hidden=true;
  }
  form.addEventListener('input',dirty);
  form.addEventListener('change',dirty);
  form.onsubmit=e=>{e.preventDefault();if(recalc() && window.innerWidth<851)$('result').scrollIntoView();};
  $('refresh').onclick=()=>{$('at').value=engine.now().replace(' ','T');dirty();};
  $('clear').onclick=reset;
  $('how').onclick=()=>$('method').showModal();
  $('save').onclick=()=>{
    if(!current || $('save').disabled)return;
    const blob=new Blob(['\uFEFF'+engine.format(current)],{type:'text/plain;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='周易-'+current.time.beijing.replace(/\D/g,'')+'.txt';
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
  reset();recalc();
})();
