# Lucky Changes · 赛博周易使用手册

按北京时间用《梅花易数》的年月日时法起卦。**没有生辰八字也能直接算。** 给出生辰或四柱后，沿用同一个问事时刻，增加十神、藏干、喜用神候选、大运与流年。也可以发门、绿植等照片，告诉 Skill 方位，单独看风水或结合命理参读。

提供离线网页、Node.js 命令行、JavaScript 模块和可单独安装的 Codex Skill。使用同一套取数规则，内置六十四卦、三百八十四爻及对应传文。无需 API 密钥，无需安装 npm 依赖。

[English](README.md) · [中文版介绍](README.zh-CN.md) · [新手示例](docs/examples.md)

![赛博周易离线计算器示例](docs/preview.png)

## 先试一下

下载源码并完整解压，双击根目录的 **[index.html](index.html)**。网页打开时按北京时间计算一卦。需要复核时可以固定时刻，另起一卦请点“取当前时间”，再点“起卦并解读”。单文件版可以直接双击打开。

| 手头的资料 | 选择 | 得到的结果 |
|---|---|---|
| 没有生日或不想提供 | 不用八字 | 本卦、互卦、动爻、之卦、取数、经传与体用 |
| 有出生年月日时 | 出生时间 | 公历或农历排四柱，农历支持闰月。估计首运时刻，列当运、流年和命卦合读 |
| 已经排好八字 | 已有四柱 | 输入年、月、日、时四柱。列运序与流年，可选填首运时间定位当运 |
| 有照片或知道物件方向 | 图片风水与方位参读 | 自填位置和朝向，查看八方、局部吉凶、财运意象和布置建议。有八字再看个人喜用 |

例如将问事时间固定为北京时间 **2026 年 12 月 16 日 10:30**。午年取 7，农历十一月初八，巳时取 6。7＋11＋8＝26，除八余二为兑。再加 6 得 32，除八整除取坤，除六余二。得**泽地萃，六二动，互卦风山渐，之卦泽水困**。

选“已有四柱”，输入虚构示例 `庚午 甲申 癸丑 己未`，保持问事时间不变，再次计算。结果会增加癸水日主等信息。问事时间决定卦，出生资料用于参读。网页和命令行记录所问事项，按卦提供固定的白话提示。需要围绕具体问题展开讨论，可使用 Skill。

## 上传图片时怎样说

**方向由你指定**。门向从室内朝外看，物件所在位置从房间或住宅中心量。两者可以只给一项。方位可填八个方向或度数，正北 0°，正东 90°。一个简单的例子如下图。

![演示用房间平面图，标出门、窗、房间中心和绿植](docs/room.png)

查看[同一张图，补充八字前后怎么看](docs/example.md)，对照没有生日时的局部解读与补充生辰后的完整示例。

> $lucky-changes 这是房间平面图。门向南，绿植在房间东南角。先不提供生日。请分别解释是否适合、有没有生财的寓意，哪些地方要到现场再看。

> $lucky-changes 沿用刚才的问事时刻。我补充一组演示资料，公历 1990 年 8 月 7 日 14:15 北京时间出生，顺排大运。请把绿植与日主、喜用、大运、流年和卦爻合起来看。

- **支持看图的 AI 会话**中，发送照片和方位即可。Skill 负责识别可见物件与环境，再调用本地计算脚本。一图多物分别分析。图上绿植没有压到开门弧线，仍应实测开门后会不会碰到枝叶。
- **纯离线网页**中，勾选“图片风水与方位参读”，选本地 JPEG、PNG 或 WebP（20 MB 以内，可选）。手动确认物件和可见情况，选位置、朝向或输入度数。普通照片可以点击标记，标记仅用于对照。网页不内置视觉模型。即使不选图片，也能单独填方向和现场情况。
- **带方向的平面图**还有标点模式。填写图上方指向的度数，先点房间中心，再点物件，就能从平面图算出所在方位。朝向仍另填。仅适用于同比例无透视畸变的图。
- 支持门、绿植、书桌、床、窗、镜子、水景、灶和其他物件。只讨论给定的局部。“与喜用相合”“财星同类”等均是传统象义，不能换算成收益或改运承诺。详见[字段与取象](skills/lucky-changes/references/space.md)。

## 作为 Codex Skill

使用 Node.js 20 或以上版本。将 [skills/lucky-changes](skills/lucky-changes/) 整个目录放入当前工作区的 `.agents/skills/` 或个人技能目录。安装后请确保文件路径是 `lucky-changes/SKILL.md`，并保留同级的 `scripts`、`references`、`agents`。单独的 Skill 压缩包已有该目录，直接解压到技能目录即可。

可在支持技能的会话中试用以下请求。

> $lucky-changes 按当前北京时间起卦，看看怎样推进一次合作，不提供我的生日。

> $lucky-changes 沿用上一卦的问事时刻。补充出生四柱“庚午 甲申 癸丑 己未”，解释加入八字后多了哪些信息。

> $lucky-changes 问事时间为 2026 年 12 月 16 日上午 10:30，出生于农历 1990 年闰五月初十下午 2:15，均为北京时间，请分开列出两套四柱。

## 八字怎样加入原卦

给出生时刻后，可按年干阴阳和传统男女性别选项取顺逆，也可直接指定顺排或逆排。两项都不给就展示两套方案。起运采用节令分钟差的折算法，流年按交立春切换。出生时间、排运方向和空间资料都不改变同一时刻的本卦、动爻、互卦或之卦。

举例，固定北京时间 2026 年 12 月 16 日 10:30，沿用上面的 1990 年 8 月 7 日示例。排出庚午、癸未、甲辰、辛未，顺排当时在丁亥大运、丙午流年。示例中甲木日主按扶抑模型偏弱，候选用水、喜木。东南的巽木和绿色植物都可借木来读。结合萃六二，可以先保持门口便于迎客，让植物不挤占通道，观察一周再看是否值得移位。上面的推演属于文化解读。

## 命令行

在仓库根目录执行。以下均为示例资料。

```sh
# 当前北京时间，无需八字
node skills/lucky-changes/scripts/cast.js

# 固定时刻，可复算
node skills/lucky-changes/scripts/cast.js --at "2026-12-16 10:30" --question "怎样推进合作？"

# 已有四柱
node skills/lucky-changes/scripts/cast.js --at "2026-12-16 10:30" --pillars "庚午 甲申 癸丑 己未"

# 公历出生时刻，返回 JSON
node skills/lucky-changes/scripts/cast.js --birth "1990-08-16 14:15" --json

# 农历出生时刻，闰月另加 --leap
node skills/lucky-changes/scripts/cast.js --birth-lunar "1990-05-10 14:15" --leap

# 顺排大运，流年和藏干十神自动加入。需要 JSON 时可加 --json
node skills/lucky-changes/scripts/cast.js --at "2026-12-16 10:30" --birth "1990-08-07 14:15" --direction forward

# 手录四柱与首运交接时间
node skills/lucky-changes/scripts/cast.js --pillars "庚午 甲申 癸丑 己未" --direction forward --start-at "1998-03-05 10:15"

# 只给门朝向，不提供出生资料。下例适用 Bash 或 PowerShell 7.3+ 的标准参数传递模式
node skills/lucky-changes/scripts/cast.js --space '{"object":"door","facing":"南","features":["aligned"]}'

# 子初换四柱日
node skills/lucky-changes/scripts/cast.js --at "2026-12-16 23:30" --day-boundary zi
```

`--stdin` 从标准输入读取一个 UTF-8 JSON 对象，可加 `--json` 输出结构化结果，再加 `--brief` 保留当下运年与大运顺序，省略长表。输入字段同下方 API。一次读取到 EOF。参数错误会返回非零退出码，错误信息写到标准错误。

## JavaScript 接口

```js
const { cast, format, analyzeSpace } = require('./');
const options = { at: '2026-12-16T02:30:00Z', question: '怎样推进合作？' };
const first = cast(options);
const next = cast({ ...options, pillars: '庚午 甲申 癸丑 己未' });
console.log(first.hexagram.title, first.line.label, first.changed.title);
console.log(next.natal.dayMaster, next.natal.links);
console.log(format(next));
const space = { object: 'plant', position: '东南', features: ['healthy'] };
const joint = cast({ ...options, birth: '1990-08-07 14:15', direction: 'forward', space });
console.log(joint.natal.balance, joint.natal.cycles.annual, joint.space.sections);
console.log(analyzeSpace({ object: 'door', facing: 180 })); // 单独看门向
```

- `at` 省略时用当前时间。公历格式 `YYYY-MM-DD HH:mm[:ss]` 或用 T 分隔的等价格式，可附 Z 或 ±HH:mm。无偏移时视为北京时间。
- `birth`、`birthLunar`、`pillars` 三选一或全部省略。`birthLeap` 为布尔值，仅可用于农历生日。四柱接受八字字符串或四元素数组。
- `dayBoundary` 默认 `midnight`，可选 `zi`。`question` 为可选单行文本，最多 500 个 UTF-16 码元。
- `time.pillars` 始终属于问事时刻。`natal` 没有出生资料时为 null，否则包含 `pillars`、`dayMaster`、`counts`、`characters`、`links`、`columns`、`balance`、`cycles` 及 `synthesis`。
- 有出生资料才可传 `gender`（male、female）、`direction`（forward、backward）或 `startAt`。方向和性别冲突时报错。手录首运覆盖自动计算。`cycles.plans` 列出顺逆、起运依据、各步和当前大运，`cycles.years` 自问事时的立春年列至多 10 年。时间区间含起点不含终点。
- 可传 `space` 对象。字段有 `object`、`position`、`facing`、`features` 和可选的平面图 `plan`。位置和标点定位互斥。`analyzeSpace(space, natal)` 可以只分析布局，第二个参数可省略。
- `hexagram`、`mutual`、`changed` 各含卦名、序号、卦画及经传内容。`bits` 从下往上，1 为阳，0 为阴。`moving` 从 1 数到 6。`calculate(year, month, day, hour)` 可用已确定的年支序数、农历月数、日数和时支序数复算卦象。

## 规则与使用边界

- 所有时刻换算到固定 UTC+8，支持归一化后公历 1901–2100 年。未校正真太阳时或历史夏令时，交节交界附近应复核历表。
- 起卦用农历年、月、日与时支。正月初一换年，午夜换日，闰月按同名月数。问事与出生四柱采用立春换年、交节换月。日柱默认 00:00 换日，可选 23:00，时干跟随选定日干。
- 手录四柱仅核对六十甲子、年干起月与日干起时的规则，不反向推算实际生日。采用其他晚子时取法的四柱可能不匹配。
- 表层五行按八个字的主五行计数。扶抑模型另算月令与藏干权重，明确展示候选与敏感性。无根、接近平衡、过于偏枯或权重改变后结论不稳时，暂不定喜用。日主和体用五行的联系属于工具的辅助比较，不能据此宣称预测更准确。详细取法、版本与依据见[方法说明](skills/lucky-changes/references/method.md)。
- 本项目用于传统文化研习与个人反思，不能保证未来结果，也不应代替专业决策。

## 隐私

网页直接在本机运行，不读写本地存储，不发送网络请求。“保存解读”会下载包含问题、四柱、运年与空间描述的文本，不附照片。节气时间与起运分钟差可能反推出出生时间。真实个人资料请避免写到命令行历史或提交到仓库。使用 Skill 时，发到对话中的资料会按所用 AI 平台的规则处理。希望全程留在本机时，使用离线网页。

## 测试和构建

```sh
node --test
node tools/build.js
```

测试包含历表案例、立春与春节、晚子时、闰月、异常输入、四柱一致性、十二支藏干、百组十神、交运边界、位置与朝向、平面图旋转、六十四卦及 51,840 组取数的穷举检查。穷举覆盖数值组合，实际农历中并非每个月都有三十日。构建命令生成 `dist/lucky-changes.html`，可单独分享。仓库自带 GitHub Actions 测试配置。

## 来源与许可

代码和原创说明采用 [MIT](LICENSE)。历法库为 [lunar-javascript 1.7.9](https://github.com/6tail/lunar-javascript)，保留[上游许可](skills/lucky-changes/scripts/vendor/LICENSE)。古文取公版[《易經》电子本](https://www.gutenberg.org/ebooks/25501)，电子本整理者为 Winnie Zhou，部分文字与标点参照通行本调整。详见[第三方说明](NOTICE.md)。
