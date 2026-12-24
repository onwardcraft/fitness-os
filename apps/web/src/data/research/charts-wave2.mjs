// Chart specs and image copy for the research studies added from 2026-12-24.
// Same rules as charts.mjs: every number is read from the study JSON built from results.csv.
import { C } from '../../lib/research-charts.mjs';

const p1 = (x) => `${x.toFixed(1)}%`;
const int = (x) => Math.round(x).toLocaleString('en-US');
const usd = (x) => `$${x.toFixed(2)}`;
const norm = (arr) => { const m = Math.max(...arr); return arr.map((v) => v / m); };

// ------------------------------------------------ 01 whey protein imports, India
const SRC01 = 'UN Comtrade, India-reported imports, HS 3502.20 (and HS 0404.10 where stated), annual, retrieved 13 and 24 Dec 2026. Analysis: Nishaana.';
export function charts01(d) {
  const r = d.r;
  const y = d.years;
  const last = y[y.length - 1];
  const price = y.map((a) => ({ x: a.year, y: a.usdKg }));
  const p19 = price.find((p) => p.x === 2019); p19.label = `2019: ${usd(p19.y)}`; p19.ly = 28;
  const p25 = price.find((p) => p.x === 2025); p25.label = `2025: ${usd(p25.y)}`; p25.big = true; p25.anchor = 'end'; p25.lx = -10;
  const sh = (key, name, color, width) => ({ name, color, width, points: d.shares[key].map((s) => ({ x: s.year, y: s.pct })) });
  return [
    {
      id: 'wp-tonnes', type: 'columns',
      title: `India imported ${int(last.tonnes)} tonnes of whey protein in 2025, ${r.R107.num} times the 2017 volume`,
      subtitle: 'Imports of whey protein concentrate and isolate (HS 3502.20), tonnes per calendar year',
      alt: `Column chart of India's whey protein imports in tonnes: ${y.map((a) => `${a.year} ${int(a.tonnes)}`).join(', ')}.`,
      source: SRC01, max: 24000, ticks: [0, 5000, 10000, 15000, 20000], tickFmt: (t) => (t === 0 ? '0' : `${t / 1000}k`),
      items: y.map((a) => ({ label: String(a.year), value: a.tonnes, hl: a.year === 2025, top: a.year === 2025 || a.year === 2017 ? int(a.tonnes) : null })),
      fmt: int, valW: 70,
      note: `Imports dipped to ${int(r.R05.num)} tonnes in 2020 and ${int(r.R13.num)} in 2022. The year-to-year path is uneven, so compare several years, not one.`,
    },
    {
      id: 'wp-bill', type: 'columns',
      title: `The import bill reached US$${r.R26.num} million in 2025, ${r.R30.num} times 2019`,
      subtitle: 'CIF value of whey protein concentrate and isolate imports (HS 3502.20), US$ million',
      alt: `Column chart of the value of India's whey protein imports in US$ million: ${y.map((a) => `${a.year} ${a.usdM}`).join(', ')}.`,
      source: SRC01, max: 300, ticks: [0, 100, 200, 300], tickFmt: (t) => `$${t}M`,
      items: y.map((a) => ({ label: String(a.year), value: a.usdM, hl: a.year === 2025, top: a.year === 2025 || a.year === 2019 ? `$${a.usdM}M` : null })),
      fmt: (v) => `$${v.toFixed(1)}M`, valW: 82,
      note: `From 2024 to 2025 the value rose ${r.R33.num}% while tonnes rose ${r.R34.num}%: most of the jump was price.`,
    },
    {
      id: 'wp-price', type: 'line',
      title: `Each kilo landed at ${usd(r.R27.num)} in 2025, up from ${usd(r.R03.num)} in 2019`,
      subtitle: 'Average border price of imported whey protein (HS 3502.20), CIF US$ per kg, before duty and GST',
      alt: `Line chart of the average landed price per kg: ${y.map((a) => `${a.year} ${usd(a.usdKg)}`).join(', ')}.`,
      source: SRC01, series: [{ name: 'US$ per kg', color: C.accent, points: price, width: 3.5 }],
      xmin: 2017, xmax: 2025, ymin: 0, ymax: 15, yTicks: [0, 5, 10, 15], yFmt: (t) => `$${t}`,
      xTicks: [2017, 2019, 2021, 2023, 2025], xTicksNarrow: [2017, 2021, 2025],
      note: `The 2022 spike (${usd(r.R15.num)}) and 2023 dip (${usd(r.R19.num)}) show how much this price moves. It is a customs value, not a shop price.`,
    },
    {
      id: 'wp-sources', type: 'line',
      title: `The US share of India's whey protein fell from ${p1(r.R45.num)} to ${p1(r.R51.num)}; Poland rose to ${p1(r.R58.num)}`,
      subtitle: 'Share of import tonnes by source country (HS 3502.20), 2019–2025',
      alt: `Line chart of source-country shares of tonnes. USA: ${d.shares.usa.map((s) => `${s.year} ${p1(s.pct)}`).join(', ')}. Poland: ${d.shares.poland.map((s) => `${s.year} ${p1(s.pct)}`).join(', ')}. New Zealand: ${d.shares.nz.map((s) => `${s.year} ${p1(s.pct)}`).join(', ')}.`,
      source: SRC01,
      series: [sh('usa', 'USA', C.accent, 4), sh('poland', 'Poland', C.ink, 3), sh('nz', 'New Zealand', C.neutral2, 3)],
      xmin: 2019, xmax: 2025, ymin: 0, ymax: 60, yTicks: [0, 20, 40, 60], yFmt: (t) => `${t}%`,
      xTicks: [2019, 2021, 2023, 2025], xTicksNarrow: [2019, 2022, 2025],
      endLabels: true, endFmt: (sr, l) => `${sr.name === 'New Zealand' ? 'NZ' : sr.name} ${p1(l.y)}`,
      note: `EU countries together supplied ${p1(r.R67.num)} of tonnes in 2025, up from ${p1(r.R66.num)} in 2019.`,
    },
    {
      id: 'wp-codes', type: 'hbar',
      title: `Whey protein lands at ${usd(r.R27.num)} a kilo; plain whey powder at ${usd(r.R83.num)}`,
      subtitle: 'Average border price by customs code, CIF US$ per kg, 2025',
      alt: `Bar chart: whey protein concentrate and isolate (HS 3502.20) ${usd(r.R27.num)} per kg; whey and modified whey (HS 0404.10) ${usd(r.R83.num)} per kg.`,
      source: SRC01, max: 16, fmt: usd, labelW: 350,
      items: [
        { label: 'Whey protein concentrate and isolate (3502.20)', short: 'Whey protein, WPC80+ and isolate', value: r.R27.num, hl: true },
        { label: 'Whey and modified whey (0404.10)', short: 'Whey powder and modified whey', value: r.R83.num },
      ],
      note: `The two codes are different products. Whey protein was ${p1(r.R93.num)} of their combined import value in 2025.`,
    },
  ];
}

// ------------------------------------------------ 02 powerlifting in India
const SRC02 = 'OpenPowerlifting opl-data (public domain), meet results of four India federations, 78 meets, Aug 2017 to Nov 2026, downloaded 13 Dec 2026. Analysis: Nishaana.';
export function charts02(d) {
  const r = d.r;
  const yrs = d.noTotal;
  const pt = (k) => yrs.map((y) => ({ x: y.year, y: y[k] }));
  return [
    {
      id: 'pl-nototal', type: 'grouped',
      title: `Equipped lifters end a meet without a total ${r.R94.num} times as often as raw lifters`,
      subtitle: `% of full-power entries recorded as disqualified (no total), Indian meets 2017–2026, n = ${int(r.R75.n)}`,
      alt: `Grouped bars of the no-total share. All lifters: raw ${p1(r.R92.num)}, equipped ${p1(r.R93.num)}. Men: raw ${p1(r.R95.num)}, equipped ${p1(r.R96.num)}. Women: raw ${p1(r.R97.num)}, equipped ${p1(r.R98.num)}.`,
      source: SRC02, max: 24, fmt: p1,
      legend: [{ name: 'Raw or classic', color: C.neutral }, { name: 'Equipped (single-ply)', color: C.accent }],
      groups: [
        { label: 'All lifters', bars: [{ name: 'Raw', value: r.R92.num, color: C.neutral }, { name: 'Equipped', value: r.R93.num, color: C.accent }] },
        { label: 'Men', bars: [{ name: 'Raw', value: r.R95.num, color: C.neutral }, { name: 'Equipped', value: r.R96.num, color: C.accent }] },
        { label: 'Women', bars: [{ name: 'Raw', value: r.R97.num, color: C.neutral }, { name: 'Equipped', value: r.R98.num, color: C.accent }] },
      ],
      note: `Entries: raw ${int(r.R92.n)}, equipped ${int(r.R93.n)}. "Disqualified" covers missing all three attempts at a lift (a bomb-out) and other disqualifications.`,
    },
    {
      id: 'pl-nototal-year', type: 'line',
      title: 'The equipped no-total rate was higher than the raw rate in every year',
      subtitle: '% of full-power entries with no total, by year and equipment',
      alt: `Line chart by year. Equipped: ${yrs.map((y) => `${y.year} ${p1(y.eq)}`).join(', ')}. Raw: ${yrs.map((y) => `${y.year} ${p1(y.raw)}`).join(', ')}.`,
      source: SRC02,
      series: [{ name: 'Equipped', color: C.accent, width: 4, points: pt('eq') }, { name: 'Raw or classic', color: C.neutral2, width: 3, points: pt('raw') }],
      xmin: 2017, xmax: 2026, ymin: 0, ymax: 30, yTicks: [0, 10, 20, 30], yFmt: (t) => `${t}%`,
      xTicks: [2017, 2019, 2021, 2023, 2025], xTicksNarrow: [2017, 2021, 2025],
      note: `No meets were recorded in 2020. The 2021 raw point rests on ${int(r.R108.n)} entries and the 2025 equipped point on ${int(r.R117.n)}, so read single years loosely.`,
    },
    {
      id: 'pl-events', type: 'hbar',
      title: `Bench-only lifting is ${p1(r.R121.num)} of all entries at Indian meets`,
      subtitle: `Share of ${int(r.R01.num)} entries by event, 2017–2026`,
      alt: `Bar chart of entries by event: ${d.events.map((e) => `${e.name} ${p1(e.pct)}`).join(', ')}.`,
      source: SRC02, max: 75, fmt: p1, labelW: 270,
      items: d.events.map((e) => ({ label: e.name, short: e.name.replace(' (squat, bench, deadlift)', '').replace(' (push-pull)', ''), value: e.pct, hl: e.name === 'Bench press only' })),
      note: `The three largest meets in the data are national bench press championships, the biggest with ${int(d.largest[0].entries)} entries.`,
    },
    {
      id: 'pl-women', type: 'columns',
      title: `Women were between ${p1(r.R131.num)} and ${p1(r.R132.num)} of lifters in every year`,
      subtitle: 'Women as a share of distinct lifters at recorded India-federation meets, by year',
      alt: `Column chart of the women's share of lifters by year: ${d.years.map((y) => `${y.year} ${p1(y.women)}`).join(', ')}.`,
      source: SRC02, max: 50, ticks: [0, 10, 20, 30, 40, 50], tickFmt: (t) => `${t}%`,
      items: d.years.map((y) => ({ label: String(y.year), value: y.women, hl: y.year === 2026, top: p1(y.women) })),
      fmt: p1, valW: 64,
      note: `Across all years women were ${p1(r.R133.num)} of the ${int(r.R03.num)} lifters. Yearly figures depend on which championships were entered, so this is a range, not a trend.`,
    },
    {
      id: 'pl-return', type: 'stacked',
      title: `${p1(r.R67.num)} of lifters appear at one meet and never again in the data`,
      subtitle: `Number of recorded meets per lifter, ${int(r.R03.num)} lifters, 2017–2026`,
      alt: `Stacked bar: one meet ${p1(r.R67.num)}, two meets ${p1(r.R141.num)}, three or more meets ${p1(r.R142.num)}.`,
      source: SRC02, fmt: p1,
      parts: [
        { label: `one meet (${int(r.R140.num)} lifters)`, value: r.R67.num, color: C.accent },
        { label: `two meets (${int(r.R141.n)} lifters)`, value: r.R141.num, color: C.neutral2 },
        { label: `three or more meets (${int(r.R142.n)} lifters)`, value: r.R142.num, color: C.neutral },
      ],
      note: `Among lifters first seen in 2017–2019, who had at least seven years to return, ${p1(r.R127.num)} still have only one meet. State and district meets are not in the data.`,
    },
  ];
}

// ------------------------------------------------ 09 gym jobs and pay, US
const SRC09 = 'US Bureau of Labor Statistics, Quarterly Census of Employment and Wages, NAICS 71394 (fitness and recreational sports centers), private ownership, annual averages, retrieved 24 Dec 2026. Analysis: Nishaana.';
export function charts09(d) {
  const r = d.r;
  const u = d.us;
  const a = u[0], b = u[u.length - 1];
  const low = u.find((x) => x.year === 2020);
  const k = (x) => `${(x / 1000).toFixed(0)}k`;
  const sign = (x) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toFixed(1)}%`;
  const losses = d.states.filter((x) => x.chg < 0).slice(0, 10);
  const gains = [...d.states].reverse().slice(0, 10);
  const byWage = [...d.states].sort((x, y) => y.wage25 - x.wage25);
  const pay = [...byWage.slice(0, 5).map((x) => ({ label: x.name, value: x.wage25 })), { label: 'United States', value: b.wage, hl: true }, ...byWage.slice(-5).map((x) => ({ label: x.name, value: x.wage25, muted: true }))];
  return [
    {
      id: 'ge-jobs', type: 'columns',
      title: `US gyms had ${int(b.jobs)} jobs in 2025, the first year above the ${int(a.jobs)} of 2019`,
      subtitle: 'Jobs at fitness and recreational sports centers, annual average, private employers',
      alt: `Column chart of US gym jobs by year: ${u.map((x) => `${x.year} ${int(x.jobs)}`).join(', ')}.`,
      source: SRC09, max: 800000, ticks: [0, 200000, 400000, 600000, 800000], tickFmt: (t) => (t === 0 ? '0' : k(t)),
      items: u.map((x) => ({ label: String(x.year), value: x.jobs, hl: x.year === 2025, top: [2019, 2020, 2025].includes(x.year) ? k(x.jobs) : null })),
      fmt: int, valW: 84,
      note: `Jobs fell ${Math.abs(r.R051.num)}% in 2020, to ${int(low.jobs)}. In 2024 they were still ${Math.abs(r.R053.num)}% below 2019.`,
    },
    {
      id: 'ge-gyms', type: 'columns',
      title: `The number of gym locations grew every year, to ${int(b.estabs)} in 2025`,
      subtitle: 'Fitness and recreational sports center establishments, annual average, private employers',
      alt: `Column chart of US gym establishments by year: ${u.map((x) => `${x.year} ${int(x.estabs)}`).join(', ')}.`,
      source: SRC09, max: 50000, ticks: [0, 10000, 20000, 30000, 40000, 50000], tickFmt: (t) => (t === 0 ? '0' : k(t)),
      items: u.map((x) => ({ label: String(x.year), value: x.estabs, hl: x.year === 2025, top: [2019, 2025].includes(x.year) ? int(x.estabs) : null })),
      fmt: int, valW: 76,
      note: `Locations rose ${r.R055.num}% from 2019 to 2025 while jobs rose ${r.R050.num}%. An establishment is one location that reports payroll.`,
    },
    {
      id: 'ge-staff', type: 'columns',
      title: `The average gym location had ${a.perGym} jobs in 2019 and ${b.perGym} in 2025`,
      subtitle: 'Jobs per establishment, fitness and recreational sports centers, annual average',
      alt: `Column chart of jobs per gym establishment by year: ${u.map((x) => `${x.year} ${x.perGym}`).join(', ')}.`,
      source: SRC09, max: 20, ticks: [0, 5, 10, 15, 20], tickFmt: (t) => String(t),
      items: u.map((x) => ({ label: String(x.year), value: x.perGym, hl: x.year === 2025, top: x.perGym.toFixed(1) })),
      fmt: (v) => v.toFixed(1), valW: 56,
      note: `That is ${Math.abs(r.R056.num)}% fewer jobs per location than in 2019. Jobs are counted, not hours, so a part-time job counts the same as a full-time one.`,
    },
    {
      id: 'ge-pay', type: 'line',
      title: `Gym pay rose from $${a.wage} to $${b.wage} a week, but only ${r.R058.num}% after inflation`,
      subtitle: 'Average weekly wage per job at fitness and recreational sports centers, 2019–2025',
      alt: `Line chart of the average weekly wage. As paid: ${u.map((x) => `${x.year} $${x.wage}`).join(', ')}. In 2025 dollars: ${u.map((x) => `${x.year} $${x.real}`).join(', ')}.`,
      source: `${SRC09} Inflation: BLS CPI-U, US city average, annual averages.`,
      series: [
        { name: 'In 2025 dollars', color: C.neutral2, width: 3, points: u.map((x) => ({ x: x.year, y: x.real })) },
        { name: 'As paid', color: C.accent, width: 4, points: u.map((x) => ({ x: x.year, y: x.wage })) },
      ],
      xmin: 2019, xmax: 2025, ymin: 0, ymax: 600, yTicks: [0, 200, 400, 600], yFmt: (t) => `$${t}`,
      xTicks: [2019, 2021, 2023, 2025], xTicksNarrow: [2019, 2022, 2025],
      note: `In 2025 dollars the 2019 wage was $${a.real}. The 2020 and 2021 averages are higher. An average rises when lower-paid jobs are the ones cut, and this data cannot separate that from pay rises.`,
    },
    {
      id: 'ge-states-down', type: 'hbar',
      title: `${r.R061.num} states still have fewer gym jobs than in 2019; ${losses[0].name} is furthest behind`,
      subtitle: 'Fall in gym jobs from 2019 to 2025, the ten largest falls, % of 2019 jobs',
      alt: `Bar chart of the ten largest falls in gym jobs from 2019 to 2025: ${losses.map((x) => `${x.name} ${sign(x.chg)}`).join(', ')}.`,
      source: SRC09, max: 20, fmt: (v) => `−${v.toFixed(1)}%`, labelW: 200,
      items: losses.map((x, i) => ({ label: x.name, value: Math.abs(x.chg), hl: i === 0 })),
      note: `The count of ${r.R061.num} includes the District of Columbia. The median state gained ${r.R064.num.toFixed(1)}%.`,
    },
    {
      id: 'ge-states-up', type: 'hbar',
      title: `${gains[0].name} has ${gains[0].chg}% more gym jobs than in 2019, the largest gain of any state`,
      subtitle: 'Rise in gym jobs from 2019 to 2025, the ten largest rises, % of 2019 jobs',
      alt: `Bar chart of the ten largest rises in gym jobs from 2019 to 2025: ${gains.map((x) => `${x.name} ${sign(x.chg)}`).join(', ')}.`,
      source: SRC09, max: 45, fmt: (v) => `+${v.toFixed(1)}%`, labelW: 200,
      items: gains.map((x, i) => ({ label: x.name, value: x.chg, hl: i === 0 })),
      note: `${r.R062.num} of 51 states (with DC) have more gym jobs than in 2019. A large employer changing how it reports can move one state's count.`,
    },
    {
      id: 'ge-pay-states', type: 'hbar',
      title: `Gym jobs pay $${byWage[0].wage25} a week in ${byWage[0].name} and $${byWage[byWage.length - 1].wage25} in ${byWage[byWage.length - 1].name}`,
      subtitle: 'Average weekly wage per gym job in 2025: five highest states, the US, five lowest states',
      alt: `Bar chart of the average weekly wage per gym job in 2025: ${pay.map((x) => `${x.label} $${x.value}`).join(', ')}.`,
      source: SRC09, max: 700, fmt: (v) => `$${int(v)}`, labelW: 210,
      items: pay.map((x) => ({ ...x, short: x.label === 'District of Columbia' ? 'Washington, DC' : x.label })),
      note: 'Weekly wage is total pay divided by jobs and by 52. It reflects hours as well as hourly rates, so states with more part-time jobs show lower figures.',
    },
  ];
}

// ------------------------------------------------ 10 exercise-equipment imports, US and India
const SRC10 = 'UN Comtrade, imports reported by the United States and India, HS 9506.91 (athletics and gymnastics equipment, which includes general exercise equipment), annual, retrieved 24 Dec 2026. Analysis: Nishaana.';
const place = (n) => ({ 'Other Asia, nes': 'Other Asia, not elsewhere specified', 'Viet Nam': 'Vietnam', USA: 'United States', 'Rep. of Korea': 'South Korea' }[n] || n);
const placeShort = (n) => ({ 'Other Asia, nes': 'Other Asia n.e.s.', 'Viet Nam': 'Vietnam', USA: 'United States', 'Rep. of Korea': 'South Korea' }[n] || n);
export function charts10(d) {
  const L = d.L;
  const u = d.us, n = d.india;
  const bn = (m) => `$${(m / 1000).toFixed(2)}B`;
  const mm = (m) => `$${m.toFixed(1)}M`;
  const peak = u.find((x) => x.year === L['US peak year'].num);
  const u19 = u.find((x) => x.year === 2019), u25 = u[u.length - 1], n25 = n[n.length - 1], n19 = n.find((x) => x.year === 2019);
  const g = (tag, name) => [L[`${tag} ${name} share 2019`].num, L[`${tag} ${name} share 2025`].num];
  const grp = (label, a, b) => ({ label, bars: [{ name: '2019', value: a, color: C.neutral }, { name: '2025', value: b, color: C.accent }] });
  return [
    {
      id: 'fe-us', type: 'columns',
      title: `US exercise-equipment imports peaked at ${bn(peak.usdM)} in ${peak.year} and were ${bn(u25.usdM)} in 2025`,
      subtitle: 'US imports of athletics, gymnastics and general exercise equipment (HS 9506.91), US$ billion per year',
      alt: `Column chart of US exercise-equipment imports in US$ million: ${u.map((x) => `${x.year} ${x.usdM}`).join(', ')}.`,
      source: SRC10, max: 7000, ticks: [0, 2000, 4000, 6000], tickFmt: (t) => `$${t / 1000}B`,
      items: u.map((x) => ({ label: String(x.year), value: x.usdM, hl: x.year === peak.year, top: [2019, peak.year, 2025].includes(x.year) ? bn(x.usdM) : null })),
      fmt: bn, valW: 78,
      note: `The ${peak.year} value was ${L['US peak vs 2019'].num} times the 2019 value. Imports in 2025 were ${Math.abs(L['US 2025 vs 2019'].num)}% below 2019. Values are customs values in current dollars, not adjusted for inflation.`,
    },
    {
      id: 'fe-boom', type: 'hbar',
      title: `In 2020 and 2021 the US imported $${L['US total imports 2020-2021'].num} billion of exercise equipment, ${L['US imports 2020-2021 vs 2018-2019'].num} times the two years before`,
      subtitle: 'US imports of exercise equipment (HS 9506.91) by two-year period, US$ billion',
      alt: `Bar chart of US exercise-equipment imports by two-year period: 2018 and 2019 $${L['US total imports 2018-2019'].num} billion, 2020 and 2021 $${L['US total imports 2020-2021'].num} billion, 2024 and 2025 $${L['US total imports 2024-2025'].num} billion.`,
      source: SRC10, max: 13, fmt: (v) => `$${v.toFixed(2)}B`, labelW: 170, valW: 84,
      items: [
        { label: '2018 and 2019', value: L['US total imports 2018-2019'].num },
        { label: '2020 and 2021', value: L['US total imports 2020-2021'].num, hl: true },
        { label: '2024 and 2025', value: L['US total imports 2024-2025'].num },
      ],
      note: `The 2020 and 2021 total is $${L['US imports 2020-2021 vs 2018-2019'].n} billion more than 2018 and 2019. The 2024 and 2025 total is ${Math.abs(L['US imports 2024-2025 vs 2018-2019'].num)}% below it.`,
    },
    {
      id: 'fe-us-sources', type: 'hbar',
      title: `China supplied ${p1(d.usSources[0].pct)} of US exercise-equipment imports in 2025`,
      subtitle: 'Share of US import value by source, 2025, six largest sources',
      alt: `Bar chart of US exercise-equipment import sources in 2025: ${d.usSources.map((x) => `${place(x.name)} ${p1(x.pct)}`).join(', ')}.`,
      source: SRC10, max: 80, fmt: p1, labelW: 300,
      items: d.usSources.map((x, i) => ({ label: place(x.name), short: placeShort(x.name), value: x.pct, hl: i === 0 })),
      note: `China's share was between ${p1(Math.min(...u.map((x) => x.china)))} and ${p1(Math.max(...u.map((x) => x.china)))} in every year from 2017 to 2025. "Other Asia, not elsewhere specified" is UN Comtrade's own label.`,
    },
    {
      id: 'fe-shift', type: 'grouped',
      title: `Vietnam's share of US exercise-equipment imports rose from ${p1(g('US', 'Viet Nam')[0])} to ${p1(g('US', 'Viet Nam')[1])}`,
      subtitle: 'Share of US import value by source, 2019 and 2025',
      alt: `Grouped bars of source shares in 2019 and 2025. China ${p1(u19.china)} and ${p1(u25.china)}. Other Asia not elsewhere specified ${p1(g('US', 'Other Asia, nes')[0])} and ${p1(g('US', 'Other Asia, nes')[1])}. Vietnam ${p1(g('US', 'Viet Nam')[0])} and ${p1(g('US', 'Viet Nam')[1])}. Mexico ${p1(g('US', 'Mexico')[0])} and ${p1(g('US', 'Mexico')[1])}.`,
      source: SRC10, max: 80, fmt: p1,
      legend: [{ name: '2019', color: C.neutral }, { name: '2025', color: C.accent }],
      groups: [grp('China', u19.china, u25.china), grp('Other Asia n.e.s.', ...g('US', 'Other Asia, nes')), grp('Vietnam', ...g('US', 'Viet Nam')), grp('Mexico', ...g('US', 'Mexico'))],
      note: `In dollars, imports from Vietnam went from $${L['US Viet Nam share 2019'].n.toFixed(1)} million to $${L['US Viet Nam share 2025'].n.toFixed(1)} million.`,
    },
    {
      id: 'fe-india', type: 'columns',
      title: `India imported ${mm(n25.usdM)} of exercise equipment in 2025, a record and ${L['India 2025 vs 2019'].num}% above 2019`,
      subtitle: 'India imports of athletics, gymnastics and general exercise equipment (HS 9506.91), US$ million per year',
      alt: `Column chart of India's exercise-equipment imports in US$ million: ${n.map((x) => `${x.year} ${x.usdM}`).join(', ')}.`,
      source: SRC10, max: 250, ticks: [0, 50, 100, 150, 200, 250], tickFmt: (t) => `$${t}M`,
      items: n.map((x) => ({ label: String(x.year), value: x.usdM, hl: x.year === 2025, top: [2017, 2019, 2025].includes(x.year) ? mm(x.usdM) : null })),
      fmt: mm, valW: 84,
      note: `The data do not show why imports rose ${L['India 2018 vs 2017'].num}% from 2017 to 2018, so growth here is measured from 2019.`,
    },
    {
      id: 'fe-india-sources', type: 'hbar',
      title: `China supplied ${p1(d.indiaSources[0].pct)} of India's exercise-equipment imports in 2025, up from ${p1(n19.china)} in 2019`,
      subtitle: 'Share of India import value by source, 2025, six largest sources',
      alt: `Bar chart of India's exercise-equipment import sources in 2025: ${d.indiaSources.map((x) => `${place(x.name)} ${p1(x.pct)}`).join(', ')}.`,
      source: SRC10, max: 95, fmt: p1, labelW: 300,
      items: d.indiaSources.map((x, i) => ({ label: place(x.name), short: placeShort(x.name), value: x.pct, hl: i === 0 })),
      note: `The United States was India's second-largest source at ${p1(d.indiaSources[1].pct)}, down from ${p1(d.indiaSources19[1].pct)} in 2019.`,
    },
  ];
}

// ------------------------------------------------ 08 cost of protein by food, US
const SRC08 = 'US Bureau of Labor Statistics average retail prices (US city average) and USDA FoodData Central protein values, January 2016 to November 2026, retrieved 24 Dec 2026. Analysis: Nishaana.';
export function charts08(d) {
  const L = d.L;
  const f = d.foods;
  const by26 = [...f].sort((a, b) => a.c2026 - b.c2026);
  const byChg = [...f].sort((a, b) => b.chg - a.chg);
  const get = (n) => f.find((x) => x.name === n);
  const beef = get('Ground beef'), egg = get('Eggs'), chk = get('Chicken breast'), beans = get('Dried beans');
  const ln = (x, color, width) => ({ name: x.name, color, width, points: x.cost.map((c) => ({ x: c.year, y: c.usd })) });
  return [
    {
      id: 'pc-rank', type: 'hbar',
      title: `30 g of protein costs ${usd(by26[0].c2026)} from dried beans and ${usd(by26[by26.length - 1].c2026)} from bacon`,
      subtitle: 'Cost of 30 g of protein by food at US average shelf prices, 2026 (January to November)',
      alt: `Bar chart of the cost of 30 grams of protein by food in 2026: ${by26.map((x) => `${x.name} ${usd(x.c2026)}`).join(', ')}.`,
      source: SRC08, max: 3.8, fmt: usd, labelW: 180,
      items: by26.map((x) => ({ label: x.name, value: x.c2026, hl: x.name === 'Ground beef' })),
      note: 'Raw weight as bought. Cooking loss and protein quality are not counted. Beans are priced as pinto beans and ground beef as 80% lean.',
    },
    {
      id: 'pc-change', type: 'hbar',
      title: `Protein from ground beef costs ${p1(beef.chg)} more than in 2016, the largest rise of ten foods`,
      subtitle: 'Change in the cost of 30 g of protein, 2016 average to 2026 average, not adjusted for inflation',
      alt: `Bar chart of the change in the cost of 30 grams of protein from 2016 to 2026: ${byChg.map((x) => `${x.name} ${p1(x.chg)}`).join(', ')}.`,
      source: SRC08, max: 100, fmt: (v) => `+${v.toFixed(1)}%`, labelW: 180,
      items: byChg.map((x) => ({ label: x.name, value: x.chg, hl: x.name === 'Ground beef' })),
      note: `American cheese rose least, ${p1(byChg[byChg.length - 1].chg)}. The change in protein cost equals the change in shelf price, because protein content is held fixed.`,
    },
    {
      id: 'pc-trend', type: 'line',
      title: `Protein from eggs cost more than protein from chicken breast in 2024 and 2025, then fell back to ${usd(egg.c2026)}`,
      subtitle: 'Cost of 30 g of protein, yearly average, 2016–2026',
      alt: `Line chart of the yearly cost of 30 grams of protein. Ground beef: ${beef.cost.map((c) => `${c.year} ${usd(c.usd)}`).join(', ')}. Chicken breast: ${chk.cost.map((c) => `${c.year} ${usd(c.usd)}`).join(', ')}. Eggs: ${egg.cost.map((c) => `${c.year} ${usd(c.usd)}`).join(', ')}.`,
      source: SRC08,
      series: [ln(beef, C.accent, 4), ln(chk, C.ink, 3), ln(egg, C.neutral2, 3)],
      xmin: 2016, xmax: 2026, ymin: 0, ymax: 3, yTicks: [0, 1, 2, 3], yFmt: (t) => `$${t}`,
      xTicks: [2016, 2018, 2020, 2022, 2024, 2026], xTicksNarrow: [2016, 2021, 2026],
      endLabels: true, endFmt: (sr, l) => `${sr.name === 'Chicken breast' ? 'Chicken' : sr.name === 'Ground beef' ? 'Beef' : sr.name} ${usd(l.y)}`,
      note: `In March 2025, the peak month, with eggs at $${L['Egg price peak month'].n.toFixed(2)} a dozen, 30 g of egg protein cost ${usd(L['Cost of 30 g protein from eggs at the peak'].num)}.`,
    },
    {
      id: 'pc-then-now', type: 'grouped',
      title: `Ground beef cost ${L['Beef vs chicken breast cost ratio 2016'].num} times as much per gram of protein as chicken breast in 2016 and ${L['Beef vs chicken breast cost ratio 2026'].num} times in 2026`,
      subtitle: 'Cost of 30 g of protein, 2016 and 2026 averages',
      alt: `Grouped bars of the cost of 30 grams of protein in 2016 and 2026. Ground beef ${usd(beef.c2016)} and ${usd(beef.c2026)}. Chicken breast ${usd(chk.c2016)} and ${usd(chk.c2026)}. Eggs ${usd(egg.c2016)} and ${usd(egg.c2026)}. Dried beans ${usd(beans.c2016)} and ${usd(beans.c2026)}.`,
      source: SRC08, max: 3.2, fmt: usd,
      legend: [{ name: '2016', color: C.neutral }, { name: '2026', color: C.accent }],
      groups: [beef, chk, egg, beans].map((x) => ({ label: x.name, bars: [{ name: '2016', value: x.c2016, color: C.neutral }, { name: '2026', value: x.c2026, color: C.accent }] })),
      note: '2026 covers January to November. Prices are not adjusted for inflation.',
    },
  ];
}

// ------------------------------------------------ 12 whey protein world trade
const SRC12 = 'UN Comtrade, HS 3502.20, trade with World as reported by each country, annual 2017–2025, retrieved 24 Dec 2026. Analysis: Nishaana.';
export function charts12(d) {
  const L = d.L;
  const bn = (m) => `$${(m / 1000).toFixed(2)}B`;
  const mm = (m) => `$${m.toFixed(1)}M`;
  const ex = d.exports, e25 = ex[ex.length - 1], e19 = ex.find((x) => x.year === 2019);
  const E = d.exporters, I = d.importers;
  const nE = L['Exports: countries reporting in all nine years'].num, nI = L['Imports: countries reporting in all nine years'].num;
  const jp = I.find((x) => x.name === 'Japan'), kr = d.L['Imports unit value 2025: Rep. of Korea'];
  const krSeries = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025].map((y) => ({ x: y, y: L[`Korea import unit value ${y}`].num }));
  const pl = E.find((x) => x.name === 'Poland');
  const g = E.slice(0, 5);
  return [
    {
      id: 'wx-world', type: 'columns',
      title: `Whey protein exports reached ${bn(e25.usdM)} in 2025, ${L['Exports: panel 2025 vs 2019'].num} times the 2019 value`,
      subtitle: `Exports of whey protein (HS 3502.20) by the ${nE} countries that reported every year, US$ billion`,
      alt: `Column chart of whey protein exports by ${nE} countries in US$ million: ${ex.map((x) => `${x.year} ${x.usdM}`).join(', ')}.`,
      source: SRC12, max: 4000, ticks: [0, 1000, 2000, 3000, 4000], tickFmt: (t) => `$${t / 1000}B`,
      items: ex.map((x) => ({ label: String(x.year), value: x.usdM, hl: x.year === 2025, top: [2019, 2022, 2025].includes(x.year) ? bn(x.usdM) : null })),
      fmt: bn, valW: 78,
      note: `Exports fell ${Math.abs(L['Exports: panel change 2022 to 2023'].num)}% in 2023 and rose ${L['Exports: panel change 2024 to 2025'].num}% in 2025. Customs values in current US dollars, not adjusted for inflation.`,
    },
    {
      id: 'wx-exporters', type: 'hbar',
      title: `The United States exported ${mm(E[0].usdM)} of whey protein in 2025, ${p1(E[0].share)} of the total`,
      subtitle: 'Ten largest whey protein exporters (HS 3502.20), 2025, US$ million',
      alt: `Bar chart of whey protein exports in 2025 in US$ million: ${E.map((x) => `${place(x.name)} ${x.usdM}`).join(', ')}.`,
      source: SRC12, max: 1250, fmt: mm, labelW: 180, valW: 96,
      items: E.map((x, i) => ({ label: place(x.name), short: placeShort(x.name), value: x.usdM, hl: i === 0 })),
      note: `The top three exporters supplied ${p1(L['Exports: top three share of panel 2025'].num)} and the top ten ${p1(L['Exports: top ten share of panel 2025'].num)} of the ${nE}-country total.`,
    },
    {
      id: 'wx-shift', type: 'grouped',
      title: `Poland's whey protein exports grew from ${mm(pl.usdM19)} in 2019 to ${mm(pl.usdM)} in 2025`,
      subtitle: 'Whey protein exports of the five largest exporters, 2019 and 2025, US$ million',
      alt: `Grouped bars of whey protein exports in 2019 and 2025 in US$ million: ${g.map((x) => `${place(x.name)} ${x.usdM19} and ${x.usdM}`).join('; ')}.`,
      source: SRC12, max: 1200, fmt: mm,
      legend: [{ name: '2019', color: C.neutral }, { name: '2025', color: C.accent }],
      groups: g.map((x) => ({ label: placeShort(x.name), bars: [{ name: '2019', value: x.usdM19, color: C.neutral }, { name: '2025', value: x.usdM, color: C.accent }] })),
      note: `Poland ranked ${pl.rank19}th among exporters in 2019 and ${pl.rank}th in 2025.`,
    },
    {
      id: 'wx-importers', type: 'hbar',
      title: `China imported ${mm(I[0].usdM)} of whey protein in 2025, more than any other country`,
      subtitle: 'Ten largest whey protein importers (HS 3502.20), 2025, US$ million',
      alt: `Bar chart of whey protein imports in 2025 in US$ million: ${I.map((x) => `${place(x.name)} ${x.usdM}`).join(', ')}.`,
      source: SRC12, max: 800, fmt: mm, labelW: 180, valW: 96,
      items: I.map((x, i) => ({ label: place(x.name), short: placeShort(x.name), value: x.usdM, hl: i === 0 })),
      note: `China took ${p1(I[0].share)} of the imports reported by ${nI} countries. Most countries value imports with freight and insurance and exports without, so the two totals differ.`,
    },
    {
      id: 'wx-price', type: 'line',
      title: `Japan paid ${usd(jp.unit[jp.unit.length - 1].usdKg)} per kg for imported whey protein in 2025, ${p1(L['Unit value change 2019-2025: Japan imports'].num)} more than in 2019`,
      subtitle: 'Average import value per kg of whey protein (HS 3502.20), Japan and South Korea, US$',
      alt: `Line chart of average import value per kg of whey protein. Japan: ${jp.unit.map((u) => `${u.year} ${usd(u.usdKg)}`).join(', ')}. South Korea: ${krSeries.map((u) => `${u.x} ${usd(u.y)}`).join(', ')}.`,
      source: SRC12,
      series: [{ name: 'South Korea', color: C.ink, width: 3, points: krSeries }, { name: 'Japan', color: C.accent, width: 4, points: jp.unit.map((u) => ({ x: u.year, y: u.usdKg })) }],
      xmin: 2017, xmax: 2025, ymin: 0, ymax: 18, yTicks: [0, 6, 12, 18], yFmt: (t) => `$${t}`,
      xTicks: [2017, 2019, 2021, 2023, 2025], xTicksNarrow: [2017, 2021, 2025],
      endLabels: true, endFmt: (sr, l) => `${sr.name === 'South Korea' ? 'Korea' : sr.name} ${usd(l.y)}`,
      note: `Both countries reported net weight in every year, so these are not estimated weights. South Korea paid ${usd(kr.num)} per kg in 2025.`,
    },
  ];
}

// ------------------------------------------------ 13 physical inactivity by state
const SRC13 = 'CDC Behavioral Risk Factor Surveillance System, adults who engage in no leisure-time physical activity (data.cdc.gov dataset hn4x-zwk7), retrieved 24 Dec 2026. Analysis: Nishaana.';
export function charts13(d) {
  const L = d.L;
  const u = d.us.filter((x) => x.year <= 2024), u24 = u[u.length - 1];
  const S = d.states, top = S.slice(0, 10), bottom = [...S].reverse().slice(0, 10);
  const chg = S.filter((x) => x.chg !== null).sort((a, b) => a.chg - b.chg);
  const movers = [...chg.slice(0, 5), ...chg.slice(-5)];
  const edu = ['Less than high school', 'High school graduate', 'Some college or technical school', 'College graduate'].map((g) => d.groups.education.find((x) => x.group === g));
  const eduShort = { 'Some college or technical school': 'Some college' };
  const pts = (v) => `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}`;
  const who = [
    ...d.groups.sex.map((x) => ({ label: x.group === 'Female' ? 'Women' : 'Men', value: x.pct })),
    ...d.groups.age.map((x) => ({ label: `Age ${x.group.replace(' - ', '–')}`, value: x.pct })),
  ];
  return [
    {
      id: 'pi-us', type: 'columns',
      title: `${p1(u24.pct)} of US adults did no leisure-time physical activity in 2024, the lowest share since 2011`,
      subtitle: 'Share of US adults reporting no leisure-time physical activity, by survey year',
      alt: `Column chart of the share of US adults with no leisure-time physical activity: ${u.map((x) => `${x.year} ${x.pct}%`).join(', ')}.`,
      source: SRC13, max: 30, ticks: [0, 10, 20, 30], tickFmt: (t) => `${t}%`,
      items: u.map((x) => ({ label: String(x.year).slice(2), value: x.pct, hl: x.year === 2024, top: [2012, 2017, 2024].includes(x.year) ? p1(x.pct) : null })),
      fmt: p1, valW: 70,
      note: `Years are 2011 to 2024. From 2011 to 2019 odd years ran higher (average ${p1(L['Odd-year mean 2011-2019'].num)}) than even years (${p1(L['Even-year mean 2012-2018'].num)}); the dataset does not say why, so compare like with like.`,
    },
    {
      id: 'pi-least-active', type: 'hbar',
      title: `${top[0].name} is the least active state: ${p1(top[0].pct)} of adults did no leisure-time physical activity`,
      subtitle: 'Ten states with the highest share of adults reporting no leisure-time physical activity, 2024',
      alt: `Bar chart of the ten least active states in 2024: ${top.map((x) => `${x.name} ${x.pct}%`).join(', ')}.`,
      source: SRC13, max: 36, fmt: p1, labelW: 170,
      items: top.map((x, i) => ({ label: x.name, value: x.pct, hl: i === 0 })),
      note: `National figure: ${p1(u24.pct)}. Tennessee has no 2024 value. State estimates have a 95% margin of up to ${Math.max(...S.map((x) => { const [a, b] = x.ci.split('-').map(Number); return (b - a) / 2; })).toFixed(1)} points either way.`,
    },
    {
      id: 'pi-most-active', type: 'hbar',
      title: `In ${bottom[0].name === 'District of Columbia' ? 'Washington, DC' : bottom[0].name}, ${p1(bottom[0].pct)} of adults were inactive, the lowest share in the country`,
      subtitle: 'Ten states with the lowest share of adults reporting no leisure-time physical activity, 2024',
      alt: `Bar chart of the ten most active states in 2024: ${bottom.map((x) => `${x.name} ${x.pct}%`).join(', ')}.`,
      source: SRC13, max: 36, fmt: p1, labelW: 170,
      items: bottom.map((x, i) => ({ label: x.name, short: x.name === 'District of Columbia' ? 'Washington, DC' : x.name, value: x.pct, hl: i === 0 })),
      note: `The gap between ${top[0].name} and the District of Columbia is ${L['Gap between most and least inactive state 2024'].num} points.`,
    },
    {
      id: 'pi-change', type: 'hbar',
      title: `Inactivity fell in ${L['States where inactivity fell 2012-2024'].num} of ${L['States where inactivity fell 2012-2024'].n} states between 2012 and 2024, most in ${chg[0].name}`,
      subtitle: 'Change in the share of inactive adults, 2012 to 2024, percentage points: five largest falls and five largest rises',
      alt: `Bar chart of the change in inactivity from 2012 to 2024 in percentage points: ${movers.map((x) => `${x.name} ${pts(x.chg)}`).join(', ')}.`,
      source: SRC13, max: 6, fmt: (v) => `${v.toFixed(1)} pts`, labelW: 190,
      items: movers.map((x) => ({ label: `${x.name} ${x.chg > 0 ? 'rose' : 'fell'}`, short: `${x.name} ${x.chg > 0 ? 'rose' : 'fell'}`, value: Math.abs(x.chg), hl: x.chg > 0 })),
      note: 'Grey bars are falls and orange bars are rises, in percentage points. State estimates have a margin of error, so small changes may not be real.',
    },
    {
      id: 'pi-who', type: 'hbar',
      title: `${p1(who.find((x) => x.label === 'Women').value)} of women and ${p1(who.find((x) => x.label === 'Men').value)} of men did no leisure-time physical activity in 2024`,
      subtitle: 'Share of US adults reporting no leisure-time physical activity, by sex and age, 2024',
      alt: `Bar chart of inactivity by group in 2024: ${who.map((x) => `${x.label} ${x.value}%`).join(', ')}.`,
      source: SRC13, max: 36, fmt: p1, labelW: 150,
      items: who.map((x) => ({ label: x.label, value: x.value, hl: x.label === 'Women' })),
      note: `Inactivity rises with each age group, from ${p1(d.groups.age[0].pct)} at 18 to 24 to ${p1(d.groups.age[d.groups.age.length - 1].pct)} at 65 or older.`,
    },
    {
      id: 'pi-education', type: 'hbar',
      title: `Adults who did not finish high school are ${L['Education gap 2024: less than high school vs college graduate'].num} times as likely to be inactive as college graduates`,
      subtitle: 'Share of US adults reporting no leisure-time physical activity, by education, 2024',
      alt: `Bar chart of inactivity by education in 2024: ${edu.map((x) => `${x.group} ${x.pct}%`).join(', ')}.`,
      source: SRC13, max: 48, fmt: p1, labelW: 200,
      items: edu.map((x, i) => ({ label: eduShort[x.group] || x.group, value: x.pct, hl: i === 0 })),
      note: 'Leisure-time activity does not count physical work done as part of a job.',
    },
  ];
}

export const wave2 = [
  {
    slug: 'whey-protein-statistics-india', charts: charts01,
    og: (d) => ({ kick: 'Nishaana data study · customs data 2017–2025', title: 'Whey protein statistics India', sub: `${int(d.r.R25.num)} tonnes imported in 2025, worth US$${d.r.R26.num} million.` }),
    stat: (d) => ({ big: int(d.r.R25.num), line: `tonnes of whey protein concentrate and isolate imported by India in 2025, ${d.r.R107.num} times the ${int(d.r.R97.num)} tonnes of 2017.`, src: 'Source: Nishaana analysis of India-reported customs data (UN Comtrade, HS 3502.20).' }),
    hero: (d) => ({ kick: 'Data study · India customs data', big: int(d.r.R25.num), line: 'tonnes of whey protein imported by India in 2025', cap: `Tonnes per year, ${d.years[0].year}–${d.years[d.years.length - 1].year}`, bars: norm(d.years.map((a) => a.tonnes)), hl: d.years.length - 1 }),
  },
  {
    slug: 'powerlifting-statistics-india', charts: charts02,
    og: (d) => ({ kick: 'Nishaana data study · 78 meets, 2017–2026', title: 'Powerlifting statistics India', sub: `${int(d.r.R01.num)} meet entries: who posts a total, who comes back.` }),
    stat: (d) => ({ big: p1(d.r.R93.num), line: `of equipped full-power entries at Indian powerlifting meets ended without a total, against ${p1(d.r.R92.num)} of raw entries.`, src: `Source: Nishaana analysis of OpenPowerlifting data, ${int(d.r.R75.n)} full-power entries, 2017–2026.` }),
    hero: (d) => ({ kick: 'Data study · Indian powerlifting meets', big: p1(d.r.R93.num), line: `of equipped entries end with no total. Raw: ${p1(d.r.R92.num)}`, cap: 'No-total rate of equipped entries by year, 2017–2026', bars: norm(d.noTotal.map((y) => y.eq)), hl: d.noTotal.length - 1, bigSize: 190 }),
  },
  {
    slug: 'gym-employment-statistics', charts: charts09,
    og: (d) => ({ kick: 'Nishaana data study · federal payroll records 2019–2025', title: 'Gym employment statistics', sub: `${int(d.us[6].jobs)} gym jobs in 2025, ${d.r.R050.num}% above 2019. Locations: up ${d.r.R055.num}%.` }),
    stat: (d) => ({ big: int(d.us[6].jobs), line: `jobs at US gyms and fitness centers in 2025, ${d.r.R050.num}% more than in 2019. The number of locations grew ${d.r.R055.num}%.`, src: 'Source: Nishaana analysis of BLS Quarterly Census of Employment and Wages data, NAICS 71394.' }),
    hero: (d) => ({ kick: 'Data study · US gym jobs', big: int(d.us[6].jobs), line: 'gym jobs in the US in 2025, the first year above 2019', cap: 'Jobs at fitness and recreational sports centers, 2019–2025', bars: norm(d.us.map((x) => x.jobs)), hl: d.us.length - 1, bigSize: 190 }),
  },
  {
    slug: 'fitness-equipment-import-statistics', charts: charts10,
    og: (d) => ({ kick: 'Nishaana data study · customs records 2017–2025', title: 'Fitness equipment import statistics', sub: `US imports hit $${(d.L['US imports 2021'].num / 1000).toFixed(2)}B in 2021 and fell ${Math.abs(d.L['US 2025 vs peak'].num)}% by 2025.` }),
    stat: (d) => ({ big: `${Math.abs(d.L['US 2025 vs peak'].num)}%`, line: `fall in US exercise-equipment imports from the 2021 peak of $${(d.L['US imports 2021'].num / 1000).toFixed(2)} billion to $${(d.L['US imports 2025'].num / 1000).toFixed(2)} billion in 2025.`, src: 'Source: Nishaana analysis of US-reported customs data (UN Comtrade, HS 9506.91).' }),
    hero: (d) => ({ kick: 'Data study · US customs records', big: `$${(d.L['US imports 2021'].num / 1000).toFixed(2)}B`, line: `of exercise equipment imported by the US in 2021. In 2025: $${(d.L['US imports 2025'].num / 1000).toFixed(2)}B`, cap: 'US imports of exercise equipment per year, 2017–2025', bars: norm(d.us.map((x) => x.usdM)), hl: 4, bigSize: 190 }),
  },
  {
    slug: 'protein-cost-statistics', charts: charts08,
    og: (d) => ({ kick: 'Nishaana data study · US grocery prices 2016–2026', title: 'Protein cost statistics', sub: `30 g of protein: ${usd(d.L['Cost of 30 g protein 2026: Dried beans'].num)} from beans, ${usd(d.L['Cost of 30 g protein 2026: Ground beef'].num)} from ground beef.` }),
    stat: (d) => ({ big: usd(d.L['Cost of 30 g protein 2026: Ground beef'].num), line: `is what 30 g of protein from ground beef cost in the US in 2026, ${p1(d.L['Change in cost of 30 g protein 2016-2026: Ground beef'].num)} more than in 2016.`, src: 'Source: Nishaana analysis of BLS average retail prices and USDA FoodData Central protein values.' }),
    hero: (d) => ({ kick: 'Data study · US grocery prices', big: usd(d.L['Cost of 30 g protein 2026: Ground beef'].num), line: `for 30 g of protein from ground beef in 2026. In 2016: ${usd(d.L['Cost of 30 g protein 2016: Ground beef'].num)}`, cap: 'Cost of 30 g of protein from ground beef, 2016–2026', bars: norm(d.foods.find((x) => x.name === 'Ground beef').cost.map((c) => c.usd)), hl: 10, bigSize: 200 }),
  },
  {
    slug: 'whey-protein-export-statistics', charts: charts12,
    og: (d) => ({ kick: 'Nishaana data study · customs records 2017–2025', title: 'Whey protein export statistics', sub: `Exports reached $${(d.L['Exports 2025: panel total'].num / 1000).toFixed(2)}B in 2025, ${d.L['Exports: panel 2025 vs 2019'].num} times the 2019 value.` }),
    stat: (d) => ({ big: `$${(d.L['Exports 2025: panel total'].num / 1000).toFixed(2)}B`, line: `of whey protein was exported by ${d.L['Exports: countries reporting in all nine years'].num} countries in 2025, ${d.L['Exports: panel 2025 vs 2019'].num} times the 2019 value.`, src: 'Source: Nishaana analysis of customs data reported to UN Comtrade (HS 3502.20).' }),
    hero: (d) => ({ kick: 'Data study · world customs records', big: `$${(d.L['Exports 2025: panel total'].num / 1000).toFixed(2)}B`, line: `of whey protein exported in 2025. In 2019: $${(d.L['Exports 2019: panel total'].num / 1000).toFixed(2)}B`, cap: 'Whey protein exports of 37 countries per year, 2017–2025', bars: norm(d.exports.map((x) => x.usdM)), hl: 8, bigSize: 190 }),
  },
  {
    slug: 'physical-inactivity-statistics', charts: charts13,
    og: (d) => ({ kick: 'Nishaana data study · CDC survey data 2011–2025', title: 'Physical inactivity statistics', sub: `${p1(d.L['US adults with no leisure-time physical activity 2024'].num)} of US adults did no leisure-time physical activity in 2024.` }),
    stat: (d) => ({ big: p1(d.L['US adults with no leisure-time physical activity 2024'].num), line: `of US adults did no leisure-time physical activity in 2024, the lowest share in CDC data going back to 2011.`, src: 'Source: Nishaana analysis of the CDC Behavioral Risk Factor Surveillance System.' }),
    hero: (d) => ({ kick: 'Data study · CDC survey data', big: p1(d.L['US adults with no leisure-time physical activity 2024'].num), line: `of US adults did no leisure-time physical activity in 2024. In ${d.states[0].name}: ${p1(d.states[0].pct)}`, cap: 'Share of inactive adults, ten least active states, 2024', bars: norm(d.states.slice(0, 10).map((x) => x.pct).reverse()), hl: 9, bigSize: 190 }),
  },
];
