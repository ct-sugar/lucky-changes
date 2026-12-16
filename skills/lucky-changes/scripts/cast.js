#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const { parseArgs } = require('node:util');
const engine = require('./engine.js');

const help = [
  'Lucky Changes · 赛博周易 · 离线版（Node.js 20+）',
  'node cast.js [--at "YYYY-MM-DD HH:mm:ss"] [--question "所问事项"] [--json]',
  '不填 --at 时读取当前北京时间。可加 Z 或 ±HH:mm。',
  '可选出生资料，以下三项互斥',
  '  --birth "YYYY-MM-DD HH:mm"       公历出生时间',
  '  --birth-lunar "YYYY-MM-DD HH:mm" 农历出生时间，闰月另加 --leap',
  '  --pillars "甲辰 丙寅 甲辰 甲子"   直接输入年、月、日、时四柱',
  '  --day-boundary midnight|zi       四柱在 00:00 或 23:00 换日',
  '  --gender male|female             按年干阴阳取传统顺逆，省略可并列两案',
  '  --direction forward|backward     直接指定顺排或逆排，无需性别',
  '  --start-at "YYYY-MM-DD HH:mm"    手录首运时间，覆盖自动日期',
  '  --space JSON                     空间对象，含 object 和可选 position、facing、features 或 plan',
  '  --stdin                          从标准输入读一个 JSON 对象，字段同 JS API',
  '  --json                           输出结构化结果',
  '  --brief                          与 --json 合用，仅保留问事当下运年，省略长表',
  '真实生日建议使用离线网页或 --stdin，避免出现在命令历史。'
].join('\n');
function run(){
  const args=parseArgs({options:{
    at:{type:'string'},question:{type:'string'},birth:{type:'string'},
    'birth-lunar':{type:'string'},leap:{type:'boolean'},pillars:{type:'string'},
    gender:{type:'string'},direction:{type:'string'},'start-at':{type:'string'},space:{type:'string'},
    'day-boundary':{type:'string'}, json:{type:'boolean'},brief:{type:'boolean'},stdin:{type:'boolean'},
    help:{type:'boolean',short:'h'}
  }}).values;
  if(args.help){console.log(help);return;}
  if(args.brief && !args.json)throw Error('--brief 需与 --json 合用。');
  let opts;
  if(args.stdin) {
    if(Object.keys(args).some(k=>!['stdin','json','brief'].includes(k))) throw Error('--stdin 只可与 --json、--brief 共用。');
    try { opts=JSON.parse(fs.readFileSync(0,'utf8').replace(/^\uFEFF/,'')); }
    catch { throw Error('请从标准输入提供一个 UTF-8 JSON 对象。'); }
  } else {
    opts={at:args.at,question:args.question,birth:args.birth,birthLunar:args['birth-lunar'],
      birthLeap:args.leap,pillars:args.pillars,dayBoundary:args['day-boundary'],
      gender:args.gender,direction:args.direction,startAt:args['start-at']};
    if(args.space!==undefined){
      try {opts.space=JSON.parse(args.space);}
      catch {throw Error('--space 请使用有效的 JSON 对象。');}
    }
  }
  const result=engine.cast(opts);
  if(args.brief && result.natal){
    const c=result.natal.cycles;
    delete c.years;
    for(const plan of c.plans) {
      plan.order=plan.periods.map(x=>x.pillar);
      delete plan.periods;
    }
  }
  console.log(args.json ? JSON.stringify(result,null,2) : engine.format(result));
}
try {run();}
catch(error) {
  const msg=error.code?.startsWith('ERR_PARSE_ARGS') ? '参数错误，请运行 --help。' : error.message;
  process.stderr.write('无法起卦。'+msg+'\n');
  process.exitCode=1;
}
