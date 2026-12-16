/* Civil timestamps are always normalized to UTC+08:00, independent of host TZ. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./vendor/lunar.js'));
  else root.ZhouyiCalendar = factory(root);
})(globalThis, function (lunarLibrary) {
  'use strict';
  const { Solar, Lunar } = lunarLibrary;
  const stems = '甲乙丙丁戊己庚辛壬癸';
  const branches = '子丑寅卯辰巳午未申酉戌亥';
  const animals = '鼠牛虎兔龙蛇马羊猴鸡狗猪';
  const five = '木火土金水';
  const element = c => stems.includes(c) ? five[Math.floor(stems.indexOf(c) / 2)] :
    '水土木木土火火土金金土水'[branches.indexOf(c)];
  const pad = x => String(x).padStart(2, '0');

  function parts(epoch) {
    const d = new Date(epoch + 8 * 3600000);
    const a = [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(),
      d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()];
    if (!(a[0] >= 1901 && a[0] <= 2100)) throw Error('换算后的公历年份须在 1901 至 2100 年。');
    return a;
  }
  const stamp = a => a.slice(0, 3).map(pad).join('-') + ' ' + a.slice(3).map(pad).join(':');
  const now = () => stamp(parts(Date.now()));
  function parse(value) {
    if (typeof value !== 'string') throw Error('请使用日期时间字符串。');
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})?$/.exec(value.trim());
    if (!m) throw Error('需要完整的日期和时间，例如 2026-02-10 12:00，可加 Z 或 +08:00。');
    const [y, mo, day, h, min, sec] = m.slice(1, 7).map(v => Number(v || 0));
    const epoch = Date.UTC(y, mo-1, day, h, min, sec);
    const check = new Date(epoch);
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 ||
        check.getUTCDate() !== day || h > 23 || min > 59 || sec > 59) throw Error('公历日期或时间不存在。');
    const zone = m[7] || '+08:00';
    let offset = 0;
    if (zone !== 'Z') {
      const zh = Number(zone.slice(1,3)), zm = Number(zone.slice(4));
      if (zh > 14 || zm > 59 || (zh === 14 && zm)) throw Error('时区偏移超出支持范围。');
      offset = (zone[0] === '-' ? -1 : 1) * (zh * 60 + zm);
    }
    return parts(epoch - offset * 60000);
  }

  function lunarBirth(value, leap) {
    if (typeof value !== 'string') throw Error('请用字符串输入农历出生时间。');
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value.trim());
    if (!m) throw Error('农历出生时间请用北京时间 YYYY-MM-DD HH:mm，闰月另行标记。');
    const [y,mo,d,h,min,s] = m.slice(1).map(v => Number(v || 0));
    if (y < 1900 || y > 2100 || !mo || mo>12 || !d || d>30 || h>23 || min>59 || s>59)
      throw Error('农历出生日期或时间超出范围。');
    let solar;
    try {
      solar = Lunar.fromYmdHms(y, leap ? -mo : mo, d, h, min, s).getSolar();
      const l = solar.getLunar();
      if (l.getYear() !== y || l.getMonth() !== (leap ? -mo : mo) || l.getDay() !== d) throw Error();
    } catch {
      throw Error('该农历日期不存在，请检查大小月和闰月。');
    }
    return solar.toYmdHms();
  }

  function calendar(value, boundary) {
    const a = parse(value);
    const l = Solar.fromYmdHms(...a).getLunar();
    const day = boundary === 'zi' ? l.getDayInGanZhiExact() : l.getDayInGanZhiExact2();
    const hour = Math.floor((a[3]+1)/2) % 12;
    // Match the hour stem to the selected day, including the late Zi hour.
    const hs = stems[(2*stems.indexOf(day[0]) + hour) % 10];
    const yearPillar = l.getYearInGanZhi();
    const lunar = {year:l.getYear(), month:Math.abs(l.getMonth()), day:l.getDay(),
      leap:l.getMonth()<0, yearPillar, zodiac:animals[branches.indexOf(yearPillar[1])]};
    return {beijing:stamp(a), lunar, hourBranch:branches[hour],
      pillars:[l.getYearInGanZhiExact(), l.getMonthInGanZhiExact(), day, hs+branches[hour]]};
  }

  function parsePillars(value) {
    const s = Array.isArray(value) && value.length===4 && value.every(p=>typeof p==='string' && p.length===2)
      ? value.join('') : typeof value==='string' ? value.replace(/[\s,，、/]+/g,'') : '';
    if (s.length !== 8) throw Error('请按年、月、日、时提供四组干支，共八个字。');
    const p = s.match(/.{2}/gu);
    if (!p || p.length!==4) throw Error('四柱格式错误。');
    for (const [i,x] of p.entries()) {
      const a=stems.indexOf(x[0]), b=branches.indexOf(x[1]);
      if (a<0 || b<0 || a%2!==b%2) throw Error('年月日时'[i]+'柱不是有效的六十甲子组合。');
    }
    const monthStep = (branches.indexOf(p[1][1])+10)%12;
    if (p[1][0] !== stems[(stems.indexOf(p[0][0])*2+2+monthStep)%10])
      throw Error('年干与月柱不符，请按立春和节月口径核对。');
    if (p[3][0] !== stems[(stems.indexOf(p[2][0])*2+branches.indexOf(p[3][1]))%10])
      throw Error('日干与时柱不符，请核对日界及晚子时取法。');
    return p;
  }
  return {calendar, lunarBirth, parsePillars, now, stems, branches, five, element};
});
