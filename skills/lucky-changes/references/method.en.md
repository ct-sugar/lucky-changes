# How the reading works

The *I Ching* (*Book of Changes*) uses 64 figures, each made of six solid or broken lines. This skill picks a figure and one changing line from the time of a question. Adding a birth chart gives you another way to read the same figure. Keep the original question time when adding details.

## Start with an ordinary calendar date

Enter the Gregorian date and time you normally use. The skill converts the instant to Beijing time (fixed UTC+08:00), then finds the date in the traditional Chinese **lunisolar calendar**. This calendar follows the Moon for its months and uses solar markers to keep the months in step with the seasons. You do not need to convert dates yourself.

For example, `2028-05-17T18:00:00-07:00` and `2028-05-18T09:00:00+08:00` describe the same instant. A missing offset means Beijing time. For a local time elsewhere, use the offset that applied there on that date, including daylight saving if applicable. The program does not look up historical time zones or adjust for the Sun's position at a particular longitude.

The supported Gregorian years after conversion are 1901–2100. If you already know a birth date in the Chinese calendar, use `birthLunar` with a Beijing clock time. Set `birthLeap` to `true` for a leap month. A leap month repeats a month number.

### Why two year labels can both be right

| Calculation | When the year changes | When the month or day changes |
|---|---|---|
| Time-based casting | Chinese New Year, the first day of month one | Use the Chinese month and day. Leap months keep the repeated number. The day changes at midnight. |
| Four Pillars and annual cycles | The instant of *Lichun* (立春, Start of Spring) | Twelve seasonal boundaries called *jie* (节) start the pillar months. The pillar day starts at midnight by default, or at 23:00 with `"dayBoundary":"zi"`. |

The hour stem follows the selected pillar day. At 23:00 the time-based cast still uses the current calendar day. If a timestamp falls within seconds of a seasonal boundary, compare both sides and acknowledge that calendar models may differ slightly.

## From time to a six-line figure

The twelve Earthly Branches label years and two-hour periods. Count from 1 to 12 in this order.

| Branch | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Number | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| Start hour | 23 | 01 | 03 | 05 | 07 | 09 | 11 | 13 | 15 | 17 | 19 | 21 |

1. Add the Chinese year's branch number, month number and day number. Divide by 8 and take the remainder to select the upper three lines, called a **trigram**.
2. Add the hour branch number to the original sum. Take the remainder after division by 8 for the lower trigram and by 6 for the changing line. A zero remainder means 8 or 6 respectively.
3. Count from the bottom. Flip only the changing line to obtain the resulting figure. Solid lines are yang (`1`), broken lines yin (`0`). The first character of `bits` is the bottom line.

| Number | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Trigram | 乾 Heaven | 兑 Lake | 离 Fire | 震 Thunder | 巽 Wind | 坎 Water | 艮 Mountain | 坤 Earth |

Read the original figure as the situation, the changing line as the point to examine and the resulting figure as a possible development. The inner figure uses lines 2–4 below and 3–5 above. Combining these overlapping trigrams into one reading is an interpretive choice. The trigram with the changing line is the *use* (用), the other the *body* (体). Compare the body with the use before and after the change. These are symbolic relationships, with no numerical rating for seasonal strength.

## Optional birth chart

*BaZi* means “eight characters.” Each of four pillars, one per year, month, day and hour, pairs a Heavenly Stem with an Earthly Branch. `time.pillars` refers to the question. `natal.pillars` refers to birth. For manually supplied pillars the engine checks valid pairs, the month stem against the year stem and the hour stem against the day stem. These checks cannot establish an actual birth date.

**Privacy.** A name, address or ID is unnecessary. Treat charts and exported readings as personal data. The seasonal boundary, elapsed minutes and cycle dates can reveal a birth time indirectly. Keep real inputs out of logs, shell history and published examples.

The birth day's stem is the **Day Master**, the reference point for comparing the five phases. In the repeating sequence Wood → Fire → Earth → Metal → Water, each phase generates the next and controls the one two steps ahead. The simple `counts` tally assigns one primary phase to each character.

Each branch also has *hidden stems*. The library uses this order, with the principal stem first.

| Branch | 子 | 丑 | 寅 | 卯 | 辰 | 巳 | 午 | 未 | 申 | 酉 | 戌 | 亥 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Hidden stems | 癸 | 己癸辛 | 甲丙戊 | 乙 | 戊乙癸 | 丙庚戊 | 丁己 | 己丁乙 | 庚壬戊 | 辛 | 戊辛丁 | 壬甲 |

The **Ten Gods** are traditional labels for relationships. Explain the relationship first. A label such as Wealth or Authority describes a pattern and makes no promise of money or status.

| Relation to the Day Master | Same yin/yang polarity | Opposite polarity |
|---|---|---|
| Same phase (Peers) | 比肩 Friend | 劫财 Rob Wealth |
| Generated by it (Output) | 食神 Eating God | 伤官 Hurting Officer |
| Controlled by it (Wealth) | 偏财 Indirect Wealth | 正财 Direct Wealth |
| Controls it (Authority) | 七杀 Seven Killings | 正官 Direct Officer |
| Generates it (Resources) | 偏印 Indirect Resource | 正印 Direct Resource |

A hidden stem in the month branch is *visible* if the same stem appears among the four exposed stems. A branch gives the Day Master a *root* if a hidden stem shares its phase. Report these observations separately without adding points twice.

## How the skill suggests balancing phases

This project uses a simplified support-and-restraint model. `useful` (用神) is the first candidate and `favorable` (喜神) its companion. Other schools define these terms differently. The *use* trigram belongs to a separate calculation.

1. Give the year, month and hour stems one unit each. The day stem serves as the reference. Give the month branch three units and each other branch one, for nine units total. Split each branch among its hidden stems in the order above, using 100%, 70/30 or 60/30/10. See `balance.weights`.
2. Divide Peers plus Resources by the total. Below 45% counts as relatively weak, above 55% as relatively strong, and the range between them, including both endpoints, as near balance. Repeat with a month branch weight of two and a total of eight. Compare unrounded shares.
3. Leave both candidates `null` if the first share is at most 15% or at least 85%, the chart has no root, the first result is near balance, or the two classifications disagree. `alternatives` describes conditional possibilities.
4. For a weak result try Resources followed by Peers. Reverse this order if Wealth exceeds Authority and Output combined. For a strong result try Output followed by Wealth. Reverse this order if Resources exceeds Peers.

The weights and thresholds are project conventions. A percentage describes the model's allocation of weight. It says nothing about the probability of success. A missing phase does not imply a need to add it. The model leaves detailed seasonal timing, climate adjustments, transformations and special chart patterns open.

## Ten-year periods and annual cycles

- **Direction.** Begin one step after or before the birth month pillar in the 60-pair sequence. With the traditional gender option, a yang birth year stem (甲丙戊庚壬) with `male`, or a yin stem (乙丁己辛癸) with `female`, gives forward order. The other pairings give reverse order. Users can specify `forward` or `backward` directly. Without either input, present two separate scenarios.
- **Estimated first period.** Count to the next *jie* for forward order or back to the previous one for reverse order, including an exact boundary in the latter case. The library's `getYun(...,2)` drops seconds at each end before subtracting. Convert the gap in whole minutes by taking 4,320 per year, then 360 per month, then 12 per day. Each leftover minute adds two hours. Add these units to birth in that order. A supplied `startAt` overrides this estimate without inferring an age. With two scenarios, the supplied start applies to both.
- **Period boundaries.** Every ten Gregorian years from the first start, a new period begins. Each period includes its start and excludes its end. February 29 falls back to February 28 in ordinary years. Without a birth time or first start, only the order is known (`unknown`). Before the first period the status is `pending`, then `active`.
- **Annual boundaries.** The full table starts with the *Lichun* year containing the question and lists up to ten years, ending no later than the year beginning at *Lichun* 2100. If a period changes during a year, read the two intervals separately. Compare branches for repetition, pairs (子丑, 寅亥, 卯戌, 辰酉, 巳申, 午未) and oppositions six steps apart. A pair or opposition alone cannot predict an event.

Connecting a birth chart, a changing line and a [room layout](space.en.md) is a modern interpretation. Use the comparison to suggest one practical check. Avoid counting repeated symbols as independent evidence.

## Sources and conventions

- The Hong Kong Observatory provides [calendar conversion tables](https://www.hko.gov.hk/sc/gts/time/conversion.htm), [stems and branches](https://www.hko.gov.hk/sc/gts/time/stemsandbranches.htm) and a [note on the year boundary](https://www.hko.gov.hk/sc/education/astronomy-and-time/time-service/00506-what-year-is-it-today.html).
- *Plum Blossom Numerology* covers time casting and inner trigrams in [volume one](https://zh.wikisource.org/wiki/梅花易數/卷一) and body and use in [volume two](https://zh.wikisource.org/wiki/梅花易數/卷二).
- [San Ming Tong Hui, volume two](https://zh.wikisource.org/wiki/三命通會_%28四庫全書本%29/卷02) describes cycle direction and the three-days-to-one-year convention. [Yuan Hai Zi Ping](https://zh.wikisource.org/wiki/淵海子平) discusses hidden stems and the day stem. Compare [Zi Ping Zhen Quan with commentary](https://ncc.com.tw/fate/paleo/bg/bg_032.htm) and [Di Tian Sui Chan Wei](https://zh.wikisource.org/zh-hant/滴天髓闡微) for other approaches to balancing a chart.
- The Chinese passages come from the [public-domain I Ching](https://www.gutenberg.org/ebooks/25501), cross-checked against a [received text](https://zh.wikisource.org/wiki/周易). Punctuation and some characters vary. The fields `theme` and `cue` contain modern prompts.
- Calendar calculations use [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript) 1.7.9. See the [bundled MIT license](../scripts/vendor/LICENSE).
