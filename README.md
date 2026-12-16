![cyber zhouYI · The yin and yang emblem for lucky-changes](docs/cover.svg)

# cyber zhouYI · 赛博周易

**`lucky-changes`** · An I Ching, BaZi and Feng Shui skill for AI agents. Bring a question, a date or a photo of your workspace. Get a plain-language reading, the reasoning behind it and one practical thing to try. No prior knowledge or birthday required.

English · [简体中文](README.zh-CN.md) · [Worked examples](docs/examples.md) · [How it works](skills/lucky-changes/references/method.en.md) · [Install](#install)

## Install

Run this in a terminal in your project folder with **Node.js 22.20+** and **Git**. Choose your AI agent when prompted.

```sh
npx skills add ct-sugar/lucky-changes --skill lucky-changes
```

For Codex across all your projects, append `-a codex -g` to the command. [Manual installation with Node.js 20+](#manual-installation) · [Skills CLI](https://github.com/vercel-labs/skills)

## Try a question

In Codex, open a new chat in your project. Copy a prompt below and change the details. You can ask in your own language. Other agents may use a different shortcut for skills.

### Love and marriage

```text
$lucky-changes I’m a single man born on May 15, 1992, at 8:15 p.m. in New York (UTC-04:00).
I’d like to meet someone and eventually get married.
What does my birth chart suggest about my love life in 2028?
Please explain in plain English and suggest one thing I can try.
```

**Sample reading** · The same pair of symbols appears in both the ten-year cycle and the reading for mid-2028. One way to read it is as pressure to meet a deadline. Ask yourself whose timeline you’re following. If you like someone, try asking “What would a good ordinary weekend together look like?” Listen for the everyday life you both want.

This birthday is fictional. Use your usual calendar and local time. If you don’t know the UTC offset, give your birth city and ask the agent to check it. [See how the date becomes a birth chart](docs/examples.md#love).

### Office Feng Shui

Attach your own photos to a chat that can read images. Crop out people and screens. A description works too.

```text
$lucky-changes I’ve attached photos of my office. From my chair, the door is on the right,
my monitor is in front, the window is on the left and a coworker sits behind me.
The door is in the northwest part of the room. I don’t know which way I face.
How might the feng shui affect my focus and career luck? What can I change for free?
```

**Sample reading** · Keep the desk for now. In Feng Shui, a steady space behind you symbolizes support. Here, two chairs roll into the same space. Pull them back together. If they touch, stagger them for a week and count how often you’re interrupted. A photo can’t predict a promotion.

If you don’t know where north is, leave that sentence out. [See the layout](#a-room-in-four-photos).

### Choosing a time without a birthday

```text
$lucky-changes I’ve never used the I Ching. Is May 18, 2028 at 10:30 a.m.
Beijing time a good moment to demo our prototype?
Explain the changing line in everyday English.
```

**A small team demo looks promising.** The reading opens with *The Family*. The first line points to agreeing on roles early. Pick a presenter and someone to field questions. Show one reliable feature and ask the team for one specific piece of feedback. *Gradual Progress* suggests trying this with a small audience before a wider launch.

“Lucky” is a wish for good fortune. “Changes” comes from *The Book of Changes*, the English title of the *I Ching*. Readings are a way to reflect on choices. They cannot establish what will happen.

## Three ways to use the skill

| Bring | Explore | What you get |
|---|---|---|
| A question or a proposed time | **I Ching** · 周易 | A figure of six solid or broken lines, a changing line from the text and an interpretation tied to your question |
| Optional birth details | **BaZi** · 八字 | The eight characters of a birth chart, hidden stems, traditional relationships, conditional element preferences and annual and ten-year cycles |
| A photo or a description and directions you know | **Feng Shui** · 风水 | Visible layout, traditional symbolism, personal comparisons if requested and a change you can test |

Ask in your language. Try “Explain this to a beginner,” “Show the original Chinese with an English translation,” or “Walk me through the traditional calculation.” A vision-capable agent reads the images. The included calculator uses structured observations only.

## Which date do I type?

**Use the ordinary Gregorian date and local time with the UTC offset for that date.** The skill does the calendar conversion for you.

| Same instant | Time |
|---|---|
| Local clock at UTC−04:00 | May 17, 2028 at 10:30 p.m. |
| Beijing clock at UTC+08:00 | May 18, 2028 at 10:30 a.m. |
| Chinese lunisolar calendar | Fourth month, day 24, Snake hour (09:00–10:59) |

This particular time-casting method uses the lunar month and day, the year's traditional marker and a two-hour period. The Chinese calendar follows lunar months and uses the Sun's seasonal markers to keep them aligned with the year. For **BaZi**, the year changes at the Start of Spring and months change at designated solar terms. A birthday adds a personal reading without changing the time cast. See the [Hong Kong Observatory’s calendar guide](https://www.hko.gov.hk/en/gts/time/calendarinfo.htm) and the [2028 conversion table](https://www.hko.gov.hk/en/gts/time/calendar/pdf/files/2028e.pdf).

### Add a fictional birthday

> $lucky-changes Keep the same event time. Add a fictional birthday of June 18, 1988 at 13:20 UTC+08:00, use forward cycles and explain what changes.

The birthday converts to day 5 of lunar month 5. The original reading, **37 → 53**, stays the same. The additional chart suggests a question about outside feedback and resources. Could a teammate independently run the prototype? How much time would a requested feature add? This chart falls outside the model’s ordinary range, so the skill leaves its preferred elements undecided. [Follow the calculation in both languages](docs/examples.md).

## A room in four photos

> $lucky-changes The lab door is on my right, in the northwest of the room. My monitor is ahead, the window is on the left and a colleague sits behind me. Is this a good place to write?

![An anonymous layout reconstructed from four viewpoints. The numbered door is on the right, a computer is in front, the window is on the left and another chair is behind the yellow one.](docs/workspace.svg)

**Keep the desk for now. Test the space behind it first.** The entrance is to the side. The two chair backs share space. Try rolling both chairs back at once. If they touch, try offsetting them. Check window glare at two times of day and clear enough room for a paper beside the keyboard.

The four views were redrawn as one diagram. No source photos or screen contents are distributed. The northwest sector tells us the door’s **location**, leaving its outward facing and the chair’s heading unknown. [Read the four observations](docs/examples.md#workspace) or see [how to describe a room](skills/lucky-changes/references/space.en.md).

## Manual installation

Requires **Node.js 20+**. No npm dependencies or calculator API key. For Codex, unzip the standalone skill into your workspace’s `.agents/skills/` directory. From the source package, copy the [lucky-changes folder](skills/lucky-changes/) there. Check for `.agents/skills/lucky-changes/SKILL.md`. Open a new conversation and use `$lucky-changes`. Upgrading from Zhouyi Cast v1? Use the new skill name and folder for v2.

### Test the calculator

From the repository root, run

```sh
node skills/lucky-changes/scripts/cast.js --at "2028-05-18T10:30:00+08:00" --json
```

Use `--stdin --json` for a UTF-8 JSON request, and add `--brief` to omit long cycle tables. Examples use fictional birth data. The CLI returns structured data and Chinese text. The agent provides translation and interpretation. [Open the illustrated release page locally](docs/index.html) after downloading the repository, or open [the offline calculator](index.html) in Chinese. The calculator lets you label photos manually.

## Privacy and limits

- The local calculator needs no network connection. Messages and photos shared with an AI host follow that host’s data policy. Crop out faces, addresses and screen contents before sharing.
- Leave out birth data unless you want a personal reading. Birth charts, cycle dates and exported readings can be identifying. Keep them out of shell history, public issues and commits.
- Fixed UTC+08:00 calendar convention, supported Gregorian years 1901–2100 after conversion. Missing offsets default to Beijing time. No automatic historical timezone or true solar time correction.
- Use your judgment for real decisions. The element weights are a disclosed project heuristic. No reading promises income, academic results or other outcomes.

## Development

```sh
node --test
node tools/build.js
```

The build writes the single-file Chinese calculator to `dist/lucky-changes.html`. Serve `docs/` as a static site for the bilingual showcase. See [the skill instructions](skills/lucky-changes/SKILL.md), [MIT license](LICENSE) and [source notes](NOTICE.md).
