'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 let zh=false,topic='love',globalInstall=false,zone=2;
 const installBase=$('installCommand').textContent;
 const timers=new Map();
 const t=(a,b)=>zh?b:a;
 const set=(id,en,cn)=>$(id).textContent=t(en,cn);
 const press=(id,yes)=>$(id).setAttribute('aria-pressed',String(yes));
 const item=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el;};
 function resetLabel(id){
  clearTimeout(timers.get(id));
  $(id).textContent=id==='copy'?t('Copy prompt','复制提问'):id==='copyInstall'?t('Copy command','复制安装命令'):t('Copy test','复制测试命令');
 }
 const times=[
  ['May 17, 2028, 10:30 p.m. UTC−04:00','2028 年 5 月 17 日 22:30（UTC−04:00）','2028-05-17T22:30:00-04:00'],
  ['May 18, 2028, 2:30 a.m. UTC','2028 年 5 月 18 日 02:30（UTC）','2028-05-18T02:30:00Z'],
  ['May 18, 2028, 10:30 a.m. UTC+08:00','2028 年 5 月 18 日 10:30（北京时间）','2028-05-18T10:30:00+08:00']
 ];
 function show(){
  document.documentElement.lang=zh?'zh-CN':'en';
  press('zh',zh);press('en',!zh);
  set('exlink','Examples','体验示例');set('calink','Calendar','历法');set('inlink','Install','安装');
  set('mission','Explore the I Ching, BaZi and Feng Shui with an AI skill that speaks your language.','用你熟悉的语言，读卦、看八字、聊风水。');
  set('pitch','Pick a question, copy it into a new Codex chat and make it your own. Ask in any language you like.','选一个问题，复制到新的 Codex 对话里，把细节换成自己的情况。可以用熟悉的语言提问。');
  set('setupHeading','Install the skill','安装技能');
  set('project','This project','当前项目');set('global','Codex · all projects','Codex · 所有项目');
  press('project',!globalInstall);press('global',globalInstall);
  const tokens=(installBase+(globalInstall?' -a codex -g':'')).split(' ');
  $('installCommand').replaceChildren(...tokens.flatMap((word,i)=>i?[' ',item('span',word)]:[item('span',word)]));
  $('installHint').textContent=globalInstall?
   t('Run in a terminal with Node.js 22.20+ and Git. This installs the skill for Codex across all projects.','在终端运行，需要 Node.js 22.20 或以上及 Git。安装后，所有项目的 Codex 都可以使用。'):
   t('Run in your project’s terminal with Node.js 22.20+ and Git. Choose your agent when prompted.','在项目文件夹打开终端运行，需要 Node.js 22.20 或以上及 Git。按提示选择 AI 工具。');
  set('start','Manual install · Node.js 20+','手动安装 · Node.js 20 起');
  set('examplesHeading','What would you like to ask?','你想问什么？');
  set('loveTab','Love & marriage','感情姻缘');set('roomTab','Office Feng Shui','办公室风水');set('dateTab','Timing','择时');
  set('ask','Your question','你的提问');
  for(const id of ['copy','copyInstall','copyCmd'])resetLabel(id);
  for(const id of ['love','room','date']){
   press(id+'Tab',topic===id);$(id).hidden=topic!==id;
  }
  ['west','utc','east'].forEach((id,i)=>press(id,i===zone));
  const dt=times[zone][zh?1:0];
  const added=$('add').checked;
  $('personal').hidden=!added;
  const questions={
   love:t('I’m a single man born on May 15, 1992, at 8:15 p.m. in New York (UTC-04:00). I’d like to meet someone and eventually get married. What does my birth chart suggest about my love life in 2028? Please explain in plain English and suggest one thing I can try.','我是男性，单身，公历 1992 年 5 月 15 日晚 8:15 出生于纽约（UTC-04:00）。我想认识一个能走到结婚的人。请结合八字看看我 2028 年的姻缘，用大白话讲讲，再给我一个能尝试的做法。'),
   room:t('I’ve attached photos of my office. From my chair, the door is on the right, my monitor is in front, the window is on the left and a coworker sits behind me. The door is in the northwest part of the room. I don’t know which way I face. How might the feng shui affect my focus and career luck? What can I change for free?','这是我的办公室照片。我坐下时，右手是门，正前方是电脑，左手是窗，身后是同事。门在房间西北侧，我不知道自己面朝哪个方向。这里风水怎么样？对专注和事业运有什么说法？不花钱的话，最先调整哪里？'),
   date:t('Is '+dt+' a good time to show my team a prototype?',dt+'适合向团队演示原型吗？')
  };
  $('question').textContent=questions[topic];
  $('hint').hidden=topic==='date';
  $('hint').textContent=topic==='love'?
   t('Fictional example. Use your local birth date and time. Unsure of the time zone? Give your city and ask the agent to check.','生辰为虚构示例。按出生地当地公历和钟表时间填写。时区不确定时，可提供出生城市，请 AI 核对。'):
   t('Attach photos in a chat that accepts images, or just describe your desk. Hide faces and screens. Leave out compass directions you don’t know.','把照片附在支持看图的对话里，先遮挡人脸和屏幕。也可以只用文字描述。不知道东南西北就省略方位。');
  set('loveHeading','Whose timeline are you following?','你想结婚，还是觉得该结婚了？');
  set('loveAnswer','The same pair of symbols appears in the ten-year cycle and the reading for mid-2028. One traditional interpretation is pressure to meet a deadline. Think about whether you’re ready to settle down or feel you should be married by now.','2028 年年中，流年和所在的十年大运同为戊申。按传统取象，可以把这次重复看成一个提醒，分清自己准备好成家的愿望和外界催婚的压力。');
  $('loveTry').replaceChildren(item('strong',t('On your next date, try asking ','下次约会可以问问对方，')),t('“What would a good ordinary weekend together look like?” If you picture a house full of friends and they picture a quiet morning for two, talk about how you might make room for both.','“如果我们一起过一个普通周末，你最想怎么过？”如果你喜欢邀朋友来家里，对方想安静过个二人世界，试着聊聊能不能为两种偏好都留出时间。'));
  set('chartTitle','How does a birthday become a reading?','出生时间是怎样换算和解读的？');
  set('chartFacts','This skill converts May 15 at 8:15 p.m. in New York (UTC−04:00) to May 16 at 8:15 a.m. in Beijing. In BaZi, four pairs of characters represent the birth year, month, day and hour. Here they are 壬申 · 乙巳 · 壬辰 · 甲辰.','纽约当地时间 1992 年 5 月 15 日 20:15（UTC−04:00）换到北京时间已是次日 08:15。八字用四对干支记出生年、月、日、时，本例为壬申、乙巳、壬辰、甲辰。');
  set('chartNote','The pair 戊申 marks both the March 2019–March 2029 cycle and the year in May 2028. The pressure theme is a traditional interpretation. It cannot tell you when you’ll meet someone.','按本例顺排，2019 年 3 月至 2029 年 3 月走戊申大运，2028 年 5 月也在戊申流年。对壬水日主而言，戊为七杀，可借指外在压力。由此无法推定具体婚期。');
  set('time','One instant in three time zones. Beijing time is May 18 at 10:30, the 24th day of the fourth lunar month.','切换时区，时刻不变。折算到北京是 5 月 18 日 10:30，对应农历四月廿四巳时。');
  $('answer').replaceChildren(item('strong',t('Yes, for a small internal demo. ','适合小范围试演。')),t('Agree on roles before you start. Show one working feature, flag what is unfinished and ask for one specific piece of feedback. Check that the hour works for everyone joining remotely.','先定好谁操作、谁记录，展示一个能运行的功能。说明还有哪些工作没完成，只问团队一个具体问题。跨时区时，先确认大家都方便参加。'));
  $('figs').replaceChildren();
  for(const [id,en,cn] of [['37','The Family','风火家人'],['64','Before Completion','火水未济'],['53','Gradual Progress','风山渐']]){
    const e=item('div','');
    const role=id==='37'?t('Start','本卦'):id==='64'?t('Process','互卦'):t('Change','之卦');
    e.append(item('small',role+' · '+id),item('strong',t(en,cn)));$('figs').append(e);
  }
  set('lineTitle','Why a family in a work question?','问团队演示，为什么得到家人卦？');
  set('line','“閑有家，悔亡。” The first line of The Family speaks of setting expectations in a household early. On a team, try deciding who runs the demo and who handles questions. The two later figures suggest work in progress and a gradual rollout.','初九「閑有家，悔亡。」借家庭立规矩的意象，提醒团队及早讲清分工。未济提示还有收尾工作，渐提示按步骤推进。先试演，再决定何时扩大范围。');
  set('birthLabel','Add a fictional birth chart','加入虚构生辰作对照');
  set('birthHelp','June 18, 1988, 13:20 UTC+08:00. Forward cycles. No personal information needed.','虚构案例采用 1988 年 6 月 18 日 13:20，北京时间，顺排大运。');
  set('birth','The reading stays the same. BaZi adds a second lens. In this example, ask a teammate to run through the demo independently and agree when to switch to a recording if it stalls.','原卦不变。结合壬戌大运的偏印与戊申流年的偏财取象，可请同事独立跑一遍演示流程，提前约定何时切换到备用录像，再估算新增需求的成本。');
  set('compare','The birthday falls on the fifth day of lunar month five. The four pillars are 戊辰, 戊午, 甲辰 and 辛未. The model withholds an element recommendation here because the chart is heavily weighted to one side.','公历生日对应农历五月初五未时。四柱为戊辰、戊午、甲辰、辛未。生扶权重处于极端，程序暂不定喜用。');
  set('calcTitle','See how six lines are chosen','查看起卦过程');
  set('numbers','The Monkey year counts as 9. Add lunar month 4 and day 24 to get 37. Dividing by 8 leaves 5, giving Wind above. Add 6 for the Snake hour (09:00 to 10:59) to get 43. The remainder after dividing by 8 is 3, giving Fire below. Dividing 43 by 6 leaves 1, so the bottom line changes.','申年 9 加农历月 4 和日 24 得 37，除八余 5，上巽。巳时数 6，加上得 43，除八余 3，下离。43 除六余 1，初爻动。风火家人初九动，之卦风山渐。');
  $('command').textContent='node scripts/cast.js --at "'+times[zone][2]+'" --json';
  set('caption','Four photo views redrawn as one diagram. The yellow chair is yours. Not to scale.','四张现场照片的匿名示意图。黄色座椅代表提问者，图示不按比例。');
  $('plan').alt=t('Door to the right, monitor in front, window on the left and another desk behind.','右手门、正面电脑、左侧窗和后方工位。');
  set('roomHeading','Keep the desk. Check the space behind it first.','先保留座位，优先检查身后的活动空间。');
  set('roomAnswer','The side entrance leaves the screen straight ahead. In Feng Shui, a steady space behind you symbolizes support at work. Your chairs share that space. Pull both back together. If they touch, stagger them for a week and count interruptions. A photo can’t predict a promotion.','门在右侧，正面可以专心看屏幕。风水里常把座后安稳比作事业上有靠。两把椅子共用活动空间，试着同时拉开，若相碰就错开一周，记录工作被打断的次数。单凭布局无法断定能否升职。');
  const points=[
   ['Door on the right. Check the path when chairs are pulled out.','右手大门。椅子拉出后再看入口动线。'],
   ['Monitor in front. Bundle loose cables to free up a page of writing space.','正面电脑。收拢线缆，腾出一页纸的书写空间。'],
   ['Window on the left. Adjust the blind and check for screen glare twice a day.','左侧墙窗。上午和下午各试一次卷帘高度，观察屏幕反光。'],
   ['Another desk behind. Try offsetting the two chairs before changing seats.','背后工位。先让两张椅背错开，再考虑换座。']];
  $('places').replaceChildren(...points.map(([e,c],i)=>{const li=item('li','');li.append(item('b',String(i+1)),item('span',t(e,c)));return li;}));
  set('orient','Northwest is the door’s location from the room center. It corresponds to Qian, or Heaven, in the traditional eight directions. The compass heading of the chair is unknown.','西北乾位指从房间中心看门的位置。仅凭门在右边，无法确定椅子的坐向，也不能据此断定学业结果。');
  set('calendarHeading','Which calendar should I use?','我需要自己查农历吗？');
  set('calOne','Use your ordinary Gregorian date, local time and UTC offset. Include the offset that applied on that date. Without an offset the calculator assumes Beijing time (UTC+8).','不需要。输入公历日期、当地钟表时间和当时有效的 UTC 偏移即可。省略偏移时，程序按北京时间 UTC+8 处理。');
  set('calTwo','For this time-based I Ching method, the skill converts your instant to Beijing time and looks up the Chinese lunisolar date. Lunar months follow the Moon. Solar markers keep the calendar aligned with the seasons.','梅花易数时间起卦会先换到北京时间，再自动查中国传统农历。农历是阴阳合历，月序跟随月相，也借助节气安排闰月，使月份与季节相合。');
  set('calThree','BaZi means “eight characters.” Two characters describe each of the birth year, month, day and hour. The year changes at the Start of Spring and months change at designated solar terms. These boundaries can differ from lunar New Year and new moons.','八字用四对干支分别记出生年、月、日、时。年柱以立春为界，月柱依节令切换，和农历初一的边界可能不同。出生资料不参与问事卦取数。');
  set('calendarRef','Hong Kong Observatory','香港天文台');set('lineRef','I Ching, hexagram 37','《周易》家人卦');
  set('installHeading','Manual install for Codex','手动安装到 Codex');
  const steps=[
   ['Use Node.js 20 or newer. All calendar code and the 64 hexagrams are bundled.','准备 Node.js 20 或更高版本。历法库和六十四卦均已内置。'],
   ['Unzip the skill into the workspace’s .agents/skills/ folder. From source, copy skills/lucky-changes/ there instead.','将独立技能包解压到工作区的 .agents/skills/ 目录。若使用源码包，复制其中的 skills/lucky-changes/ 到该目录。'],
   ['Check that .agents/skills/lucky-changes/SKILL.md exists. Start a fresh chat and paste the example prompt.','确认路径为 .agents/skills/lucky-changes/SKILL.md。开启新会话并粘贴示例提问。']];
  $('steps').replaceChildren(...steps.map(v=>item('li',v[zh?1:0])));
  set('quick','Try “$lucky-changes Read this moment in plain English. I’m new to the I Ching.”','试着输入「$lucky-changes 按现在的时间起卦，用大白话解释。」');
  set('cli','Optional calculator test in the skill folder','可选 · 在技能目录测试计算');
  set('note','The calculator returns structured JSON and Chinese source text. The agent translates and explains it. Photo review needs a vision-capable agent.','本地程序返回 JSON 和中文原文，翻译与讲解由 AI 完成。查看上传照片需要支持视觉的 AI。');
  set('download','Download skill ZIP','下载 Skill 压缩包');
  set('about','Skill details','技能信息');set('name','Lucky is a wish for good fortune. Changes comes from the Book of Changes, the English title of the I Ching.','Lucky 取吉意，Changes 呼应《易经》的英文书名 The Book of Changes。');
  const spec=[['Skill','技能名','lucky-changes'],['Version','版本','2.0.1'],['Runtime','运行环境','Node.js 20+'],['License','许可','MIT'],['Calendar','历法',t('Built in','内置')],['Birth details','出生资料',t('Optional','选填')]];
  $('spec').replaceChildren(...spec.map(([a,b,v])=>{const e=item('div','');e.append(item('dt',t(a,b)),item('dd',v));return e;}));
  set('modes','Choose your language','选择解读方式');
  $('formats').replaceChildren(...[
   ['Beginner','入门','“What does this mean for my day?”','“今天该怎么安排？请用大白话。”'],
   ['Bilingual','双语','“Show the Chinese line and explain it in English.”','“请对照原文，用英语解释含义。”'],
   ['Traditional','原典','“Walk me through the original text and the calculation.”','“请列出卦爻辞、体用和取数过程。”']].map(([a,b,c,d])=>{const p=item('p','');p.append(item('b',t(a,b)),item('br',''),t(c,d));return p;}));
  set('privacy','Your privacy','隐私');
  set('data','These examples are local. The calculator makes no network requests. Photos or messages you send to an AI service follow that service’s data policy. Crop out faces, screens and identifiers first.','示例在本地展示，计算引擎无需联网。发给 AI 的照片和消息由相应服务处理。分享前请遮去人脸、屏幕与身份信息。');
  set('foot','cyber zhouYI is a cultural guide for reflection. Its readings cannot establish future outcomes. All birth data shown in this demo is fictional.','赛博周易供传统文化研习和个人反思。解读不保证未来结果。演示生辰均为虚构。');
 }
 function prompt(){
  const parts=['$lucky-changes',$('question').textContent];
  if(topic==='date'){
   if($('add').checked)parts.push(t('Use a fictional birth time of 1988-06-18 13:20 UTC+08:00, forward cycles.','请按虚构出生时间 1988-06-18 13:20 UTC+08:00 顺排大运。'));
   parts.push(t('Explain it for a beginner.','请用中文通俗解释。'));
  }
  return parts.join(' ');
 }
 async function copy(id,value){
  try{await navigator.clipboard.writeText(value);}
  catch{
   const el=document.createElement('textarea');el.value=value;document.body.append(el);el.select();
   let copied=false;try{copied=document.execCommand('copy');}catch{}el.remove();
   if(!copied){
    const target=$('manualCopy');
    target.hidden=false;target.value=value;target.focus();target.select();
    set(id,'Select & copy','请手动复制');
    target.onblur=()=>{target.hidden=true;resetLabel(id);};
    return;
   }
  }
  if(value!==(id==='copy'?prompt():$(id==='copyInstall'?'installCommand':'command').textContent))return;
  clearTimeout(timers.get(id));set(id,'Copied','已复制');timers.set(id,setTimeout(()=>resetLabel(id),1800));
 }
 $('copy').onclick=()=>copy('copy',prompt());$('copyCmd').onclick=()=>copy('copyCmd',$('command').textContent);
 $('en').onclick=()=>{zh=false;show();};$('zh').onclick=()=>{zh=true;show();};
 $('copyInstall').onclick=()=>copy('copyInstall',$('installCommand').textContent);
 $('project').onclick=()=>{globalInstall=false;show();};
 $('global').onclick=()=>{globalInstall=true;show();};
 for(const id of ['love','room','date'])$(id+'Tab').onclick=()=>{topic=id;show();};
 $('add').onchange=show;
 ['west','utc','east'].forEach((id,i)=>$(id).onclick=()=>{zone=i;show();});
 const zip=document.querySelector('#bundle');
 if(zip){$('download').href='data:application/zip;base64,'+zip.textContent.trim();$('download').hidden=false;}
 show();
})();
