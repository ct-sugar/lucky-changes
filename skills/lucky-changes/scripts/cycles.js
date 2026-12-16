/* All timestamps are Beijing civil time. Intervals include start and exclude end. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports)
    module.exports = factory(require('./calendar.js'), require('./vendor/lunar.js'));
  else root.ZhouyiCycles = factory(root.ZhouyiCalendar, root);
})(globalThis, function (cal, library) {
  'use strict';
  const { Solar } = library;
  const solar = stamp => Solar.fromYmdHms(...stamp.split(/\D/).map(Number));
  const springs = new Map();
  function spring(year) {
    if (!springs.has(year)) {
      const terms = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable();
      springs.set(year, terms['立春'].toYmdHms());
    }
    return springs.get(year);
  }

  function annuals(at) {
    let year = Number(at.slice(0, 4));
    if (at < spring(year)) year--;
    const years = [];
    // The year containing January 1901 began at the preceding 立春.
    for (; years.length < 10 && year <= 2100; year++) {
      const pillar = cal.stems[(year - 4) % 10] + cal.branches[(year - 4) % 12];
      years.push({year, pillar, start:spring(year), end:year < 2100 ? spring(year + 1) : null});
    }
    return years;
  }

  function chooseDirections(yang, gender, direction) {
    if (direction !== undefined && !['forward', 'backward'].includes(direction))
      throw Error('排运方向请选择 forward 或 backward。');
    if (gender === undefined) return direction ? [direction] : ['forward', 'backward'];
    if (!['male', 'female'].includes(gender)) throw Error('排运性别请选择 male 或 female。');
    const derived = (gender === 'male') === yang ? 'forward' : 'backward';
    if (direction && direction !== derived) throw Error('排运方向与年干阴阳、所给性别冲突，请核对或只指定方向。');
    return [derived];
  }

  function automatic(birth, forward, yang) {
    const lunar = solar(birth).getLunar();
    // getYun accepts a sex flag only. Encode the chosen direction for this year stem.
    const yun = lunar.getEightChar().getYun(Number(forward === yang), 2);
    const term = forward ? lunar.getNextJie() : lunar.getPrevJie();
    const minutes = Math.abs(term.getSolar().subtractMinute(lunar.getSolar()));
    const jie = {name:term.getName(), at:term.getSolar().toYmdHms(), minutes};
    const age = {years:yun.getStartYear(), months:yun.getStartMonth(),
      days:yun.getStartDay(), hours:yun.getStartHour()};
    return {source:'auto', startAt:yun.getStartSolar().toYmdHms(), age, jie};
  }

  function plan(direction, month, first, at) {
    const sign = direction === 'forward' ? 1 : -1;
    const stem = cal.stems.indexOf(month[0]), branch = cal.branches.indexOf(month[1]);
    const anchor = first.startAt && solar(first.startAt);
    // Always measure from the first date, so Feb 29 returns in later leap years.
    const boundary = n => anchor ? anchor.nextYear(10 * n).toYmdHms() : null;
    const periods = [];
    let start = first.startAt;
    for (let index = 1; index <= 10 || (start && start <= at); index++) {
      const offset = 60 + sign * index;
      const pillar = cal.stems[(stem + offset) % 10] + cal.branches[(branch + offset) % 12];
      const end = boundary(index);
      periods.push({index, pillar, start, end});
      start = end;
    }
    const current = periods.find(p => p.start && p.start <= at && at < p.end) || null;
    const status = !anchor ? 'unknown' : current ? 'active' : 'pending';
    return {direction, ...first, status, current, periods};
  }

  function build({birth, pillars, at, gender, direction, startAt}) {
    const [year, month] = cal.parsePillars(pillars);
    const yang = cal.stems.indexOf(year[0]) % 2 === 0;
    const directions = chooseDirections(yang, gender, direction);
    at = cal.calendar(at).beijing;
    if (birth != null) {
      const natal = cal.calendar(birth);
      birth = natal.beijing;
      if (birth > at) throw Error('出生时间不能晚于问事时间。');
      if (year !== natal.pillars[0] || month !== natal.pillars[1])
        throw Error('所给年月柱与出生时间不符，请核对节气。');
    }
    if (startAt !== undefined) {
      startAt = cal.calendar(startAt).beijing;
      if (birth && startAt < birth) throw Error('首运时间不能早于出生时间。');
    }
    const plans = directions.map(dir => {
      const first = birth && !startAt ? automatic(birth, dir === 'forward', yang) :
        {source:startAt ? 'manual' : 'sequence', startAt:startAt || null, age:null, jie:null};
      return plan(dir, month, first, at);
    });
    const years = annuals(at);
    const notes = [];
    if (directions.length === 2) notes.push('未指定排运方向或性别，顺排与逆排分别列为备选，不合并判断。');
    if (startAt) notes.push('按手录首运时刻排期，不反推起运年龄。');
    else if (!birth) notes.push('仅凭四柱可列大运顺序。缺少出生时间或首运时刻，无法确定当前大运。');
    else notes.push('顺排取后一个节，逆排取前一个节（含交节时刻）。两端去秒后相减，三日折一年，起运时间为估算。');
    if (years.at(-1).end === null) notes.push('流年列至 2100 年，末年结束时刻超出历法范围。');
    if (plans.some(p => p.periods.at(-1).end > '2100-12-31 23:59:59'))
      notes.push('2100 年后仅列按首运推算的交运日期，不列对应流年。');
    return {annual:years[0], years, plans, notes};
  }
  return {build};
});
