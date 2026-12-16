# Lucky Changes · Two readings in English and Chinese

[English home](../README.md) · [中文首页](../README.zh-CN.md)

## Is this a good time for a demo? 这天适合演示吗？

> $lucky-changes I’m new to the I Ching. We can show our prototype to the team on May 18, 2028 at 10:30 a.m. Beijing time. Should we do it? Please show me how the date works.
>
> $lucky-changes 我没读过《易经》。北京时间 2028 年 5 月 18 日上午 10:30，适合给团队演示原型吗？能告诉我日期是怎么算的吗？

**Yes for a rehearsal, with a clear scope.** Pick one feature that works. Let one person present while a teammate records questions. Ask the audience which part they would find difficult to use. If essential people cannot attend at that hour, change the slot.

**适合在团队内试演，先定好范围。** 选一个能正常运行的功能，一人演示，一人记录。请在场的人指出最难上手的一步。如果关键成员无法参加，就先换时间。

### From an everyday date to six lines · 从公历到卦象

The *I Ching* is a Chinese classic built around 64 six-line figures, called **hexagrams**. This skill uses a later time-based method called *Mei Hua Yi Shu* (Plum Blossom Numerology) to select a figure and a line to read. Other ways of consulting the book exist.

《周易》有六十四卦，每卦六爻。本例采用后世《梅花易数》的年月日时法来选卦和动爻。这里问的是指定时刻的一场演示，同一天换个时辰可能得到不同的卦。

| Step · 步骤 | Result · 结果 |
|---|---|
| Gregorian input · 当地公历 | May 17 at 22:30 UTC−04:00 = May 18 at 02:30 UTC = May 18 at 10:30 UTC+08:00 |
| Chinese lunisolar date · 中国农历 | Year of the Monkey, month 4, day 24, Snake hour · 戊申年四月廿四巳时 |
| Upper three lines · 上卦 | 9 + 4 + 24 = 37. Remainder after division by 8 is 5 · 巽 Wind |
| Lower three lines · 下卦 | 37 + 6 = 43. Remainder after division by 8 is 3 · 离 Fire |
| Changing line · 动爻 | 43 divided by 6 leaves 1. Read from the bottom · 初爻动 |
| Reading · 卦象 | 37 The Family 家人 → 53 Gradual Progress 渐. Inner figure 64 Before Completion 未济 |

Here Monkey and Snake are simply two of twelve traditional time labels. The skill uses the Chinese lunisolar date after converting to Beijing time. The number 37 in the first sum happens to match the figure number. The pairing of Wind over Fire selects figure 37.

申是年支，第九位。巳是时支，第六位。上卦的和恰好为 37，卦序由上巽下离的组合确定，两个 37 只是巧合。

> 初九　閑有家，悔亡。
>
> 《小象》　閑有家，志未變也。

**A plain-language translation.** Set expectations at home early and you will have less to regret. The commentary points to acting before intentions shift. A team is also a group with shared responsibilities. The connection to the demo is a modern analogy. The inner figure suggests unfinished work, and the new figure suggests gradual progress.

**白话读法**　家庭早立规矩，日后可以少些后悔。《小象》点出要趁心意未变时着手。把家庭的分工借到团队协作上，可以把尚未完成的部分提前讲清。互卦未济提示还有收尾，变卦渐提示分步推进。

Sources · 查核依据　[Original line · 家人](https://zh.wikisource.org/wiki/周易/家人) · [Time method · 起法](https://zh.wikisource.org/wiki/梅花易數/卷一) · [2028 calendar · 对照表](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2028e.pdf)

### What changes if we add a birth chart? 补充生辰后有什么变化？

> $lucky-changes Use this fictional birthday, June 18, 1988 at 13:20 UTC+08:00, and forward cycles. Keep the event time fixed.
>
> $lucky-changes 沿用刚才的时刻，加入虚构生日，公历 1988 年 6 月 18 日下午 1:20，北京时间。大运顺排。

**The original six lines stay the same.** A BaZi reading adds a personal frame. Its name means “eight characters,” grouped into four pairs that mark birth year, month, day and hour. The month and year use solar boundaries. This is why you should give the original date, clock and offset rather than manually replacing the month number.

**本卦不变。** 八字用四对干支表示出生年、月、日、时。年以立春为界，月按节令划分，不能仅把公历月换成农历月。此处输入与演示无关的虚构资料，供复算。

| Chart detail · 项目 | Calculated value · 计算结果 |
|---|---|
| Traditional birthday · 农历生日 | Month 5, day 5, Goat hour · 戊辰年五月初五未时 |
| Four pillars · 年月日时 | 戊辰 · 戊午 · 甲辰 · 辛未 |
| Day stem · 日主 | 甲木 · Yang Wood |
| Active ten-year cycle · 当运 | 壬戌 · 2024-09-08 to 2034-09-08 · 偏印 |
| Year of the demo · 流年 | 戊申 · 偏财 |
| Element preference · 喜用 | Undecided. Support weight 10% · 生扶权重为 10%，触发极端值保护，不强定喜用 |

**A personal follow-up.** The cycle suggests a second perspective. The year suggests weighing unexpected demands on time or resources. Ask a colleague to run the demo without your help. Agree on a fallback recording and estimate the cost of any new requests before promising changes. The percentage above describes the model’s own weighting, never a chance of success.

**个人参读**　把偏印借作换个视角复核，偏财借作临时需求与资源取舍。先请同事独立演练一次，约定何时切到备用录像。现场遇到新增需求，先核对成本再承诺。上表比例只描述模型权重，不能当作成功率。

[1988 calendar · 对照表](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/1988e.pdf) · [Method and limits](../skills/lucky-changes/references/method.en.md) · [算法边界](../skills/lucky-changes/references/method.md)

<a id="workspace"></a>

## A workspace in four views · 四张照片看实验室座位

> $lucky-changes I write at the yellow chair. The door is in the northwest part of the lab and to my right. Would you keep this desk?
>
> $lucky-changes 我在图中黄色椅子的位置写论文，门在实验室西北侧，坐下时在我右边。要不要换工位？

![An original diagram based on the four views. The person at the yellow chair faces the top of the diagram.](workspace.svg)

**Keep the desk for now. Try one change at a time.** The diagram combines four viewpoints into one approximate layout. Top means the direction the seated person looks. Neither north nor the exact door swing was measured. The illustration contains no original photographs.

**建议暂时保留，逐项试调。** 图上方表示落座后的正前方。示意图按相对位置重绘，未测量比例、北向或门扇开合角度。没有使用原照片。

| View · 视角 | What the photo showed · 图中可见 | What to check · 现场验证 |
|---|---|---|
| 1 · Right 右侧 | Door curtain, foliage and aisle · 门帘、绿植、过道 | Walk in while the chairs are pulled out. Do the leaves catch a bag? 椅子拉出后走一遍，进门时背包会碰叶子吗？ |
| 2 · Ahead 正前 | Monitor, papers and cables · 显示器、纸张和线缆 | Clear a page of writing space. 腾出一页纸的书写区。 |
| 3 · Left 左侧 | Wall, shaded window and two pots · 墙、卷帘窗、两盆绿植 | Compare screen glare before and after adjusting the blind. 上午和下午各试一次帘高。 |
| 4 · Behind 背后 | A second workstation, chair backs facing each other · 同事工位、椅背相对 | Pull both chairs back. If they touch, try offsetting them. 同时拉椅，若相碰先试错位。 |

In traditional Feng Shui, a stable area behind a seat is associated with support. Here the backs of two movable chairs share space. The door’s stated northwest location corresponds to *Qian* (Heaven) in the eight directions. A door to your right does not establish your seat’s compass heading. A room photo cannot predict academic success or income.

传统形势取象讲究座后安稳。这里优先验证两人能否自由起身。用户给出的西北方对应乾位，但大门位置、开门朝向和座位朝向各有不同。不能凭工位照片断言能否毕业或生财。

**Try it for a week.** Count interruptions during the same daily writing period before and after one adjustment. Keep the change only if it helps both desks.

**试一周**　选每天同一段写作时间，记录调整前后被打断的次数。两人使用都更顺手，再保留新布局。

[Room reading notes](../skills/lucky-changes/references/space.en.md) · [方位说明](../skills/lucky-changes/references/space.md)
