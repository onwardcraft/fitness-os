// Chart specs for the three research pages. Each spec reads its numbers from the study JSON
// (built from results.csv by scripts/research/build-data.mjs). The page renders them inline;
// scripts/research/export-images.mjs renders the same specs to the downloadable PNGs.
import { C } from '../../lib/research-charts.mjs';

const p1 = (x) => `${x.toFixed(1)}%`;
const p2 = (x) => `${x.toFixed(2)}%`;
const int = (x) => Math.round(x).toLocaleString('en-US');
const k = (x) => (x === 0 ? '0' : `${Math.round(x / 1000)}k`);

const SRC03 = 'CDC Behavioral Risk Factor Surveillance System, via data.cdc.gov dataset hn4x-zwk7 (question Q046), accessed 13 Dec 2026. Analysis: Nishaana.';
const SRC04 = 'CPSC National Electronic Injury Surveillance System (NEISS) case files 2014–2025, product code 3265, captured 13 Dec 2026. Weighted national estimates. Analysis: Nishaana.';
const SRC05 = 'BLS American Time Use Survey 2003–2025 microdata (atussum-0325), weighted, captured 13 Dec 2026. Analysis: Nishaana.';
const SRC05P = 'BLS, The Economics Daily, 4 Aug 2016 (ATUS 2011–15) and 26 Jul 2024 (ATUS 2021–23).';

export function charts03(d) {
  const r = d.r;
  const tiles = Object.fromEntries(d.rank2023.map((x) => [x.loc, x.value]));
  const ranked = [...d.rank2023].sort((a, b) => b.value - a.value);
  const topBottom = [...ranked.slice(0, 5), ...ranked.slice(-5)].map((x) => ({ label: x.name, value: x.value, hl: x.loc === 'WV' || x.loc === 'DC' }));
  const change = [...d.change].sort((a, b) => b.change - a.change);
  const sex23 = d.sex.filter((x) => x.year === 2023 && x.loc !== 'US' && x.female != null && x.male != null).sort((a, b) => b.gap - a.gap);
  const us = ['R001', 'R002', 'R003', 'R004', 'R005', 'R006'].map((id, i) => ({ x: [2011, 2013, 2015, 2017, 2019, 2023][i], y: r[id].num }));
  us[0].label = p1(us[0].y); us[0].ly = 26;
  us[5].label = p1(us[5].y); us[5].anchor = 'end'; us[5].lx = -8;
  const ages = [
    ['18–24', ['R127', 'R133', 'R139', 'R145']], ['25–34', ['R128', 'R134', 'R140', 'R146']], ['35–44', ['R129', 'R135', 'R141', 'R147']],
    ['45–54', ['R130', 'R136', 'R142', 'R148']], ['55–64', ['R131', 'R137', 'R143', 'R149']], ['65+', ['R132', 'R138', 'R144', 'R150']],
  ];
  const ageColors = ['#CFC6BA', '#B8AEA1', '#A19688', '#8A7F72', '#6F655A', C.accent];
  return [
    {
      id: 'st-map', type: 'tilemap',
      title: `${r.R043.name} is last for strength training; ${r.R042.name} is first`,
      subtitle: '% of adults who report muscle-strengthening activity on 2+ days a week, 2023',
      alt: `US tile map of the 2023 share of adults meeting the twice-weekly muscle-strengthening guideline. ${r.R042.name} is highest at ${p1(r.R042.num)} and ${r.R043.name} lowest at ${p1(r.R043.num)}. Kentucky and Pennsylvania have no 2023 estimate.`,
      source: SRC03, tiles, min: r.R043.num, max: r.R042.num, fmt: p1, hl: ['WV', 'DC'],
      naLabel: 'No 2023 estimate (KY, PA)', note: 'Neighbouring states often differ by tenths of a point, inside survey error. The table below lists every state.',
      fallbackSubtitle: 'Top 5 and bottom 5 states, % of adults meeting the twice-weekly guideline, 2023. The table below lists every state.', fallbackNote: 'Kentucky and Pennsylvania have no 2023 estimate.',
      fallback: topBottom, fallbackMax: 50,
    },
    {
      id: 'st-change', type: 'dumbbell',
      title: `All ${r.R100.num} states with data reported more strength training in 2023 than in 2011`,
      subtitle: '% of adults, 2011 vs 2023, sorted by change in percentage points',
      alt: `Dumbbell chart of each state's reported rate in 2011 and 2023. ${r.R102.name} rose most (+${r.R102.num} points); ${r.R105.name} least (+${r.R105.num}). Median state change +${r.R101.num} points.`,
      source: SRC03, aName: '2011', bName: '2023', min: 15, max: 50, ticks: [20, 30, 40, 50], tickFmt: (t) => `${t}%`,
      items: change.map((x) => ({ label: x.name, short: x.loc, a: x.v2011, b: x.v2023, c: x.change, hl: x.loc === 'TN' || x.loc === 'DE' })),
      valFmt: (x) => `+${x.c.toFixed(1)}`,
      note: 'CDC has not confirmed that the 2019 and 2023 waves compare cleanly with 2011–2017. Treat the size of the rise with caution.',
    },
    {
      id: 'st-us', type: 'line',
      title: 'Most of the reported national rise came after 2017',
      subtitle: '% of US adults reporting muscle-strengthening activity on 2+ days a week',
      alt: `Line chart of the US rate: ${us.map((p) => `${p.x} ${p1(p.y)}`).join(', ')}. The line is dashed after 2017.`,
      source: SRC03, series: [{ name: 'US adults', color: C.accent, points: us, dashFrom: 2017, width: 3.5 }],
      xmin: 2011, xmax: 2023, ymin: 25, ymax: 45, yTicks: [25, 30, 35, 40, 45], yFmt: (t) => `${t}%`,
      xTicks: [2011, 2013, 2015, 2017, 2019, 2023], xTicksNarrow: [2011, 2015, 2019, 2023],
      annotations: [{ x: 2021, text: 'Not asked in 2021', side: 'left', dy: 0 }],
      note: 'Dashed segment: the 2019 and 2023 waves, whose comparability with earlier years CDC has not confirmed.',
    },
    {
      id: 'st-sex', type: 'dumbbell',
      title: `Men report more strength training than women in every state, by ${r.R118.num} to ${r.R116.num} points`,
      subtitle: '% of women and men meeting the twice-weekly guideline, 2023, sorted by gap',
      alt: `Dumbbell chart of women's and men's rates by state in 2023. Widest gap ${r.R116.name} (${r.R116.num} points), narrowest ${r.R118.name} (${r.R118.num}).`,
      source: SRC03, aName: 'Women', bName: 'Men', min: 20, max: 55, ticks: [20, 30, 40, 50], tickFmt: (t) => `${t}%`,
      items: sex23.map((x) => ({ label: x.name, short: x.loc, a: x.female, b: x.male, c: x.gap, hl: x.loc === 'HI' || x.loc === 'MT' })),
      valFmt: (x) => `${x.c.toFixed(1)}`, note: 'Right-hand number: gap in percentage points (men minus women).',
    },
    {
      id: 'st-age', type: 'line',
      title: 'Adults 65+ reported the biggest rise of any age group',
      subtitle: '% of US adults meeting the twice-weekly guideline, by age',
      alt: `Line chart by age group, 2011 to 2023. Adults 65+ rose from ${p1(r.R132.num)} to ${p1(r.R150.num)}; 18–24 from ${p1(r.R127.num)} to ${p1(r.R145.num)}.`,
      source: SRC03,
      series: ages.map(([name, ids], i) => ({ name, color: ageColors[i], width: i === 5 ? 4 : 2.5, points: ids.map((id, j) => ({ x: [2011, 2017, 2019, 2023][j], y: r[id].num })) })),
      xmin: 2011, xmax: 2023, ymin: 15, ymax: 55, yTicks: [20, 30, 40, 50], yFmt: (t) => `${t}%`, xTicks: [2011, 2017, 2019, 2023], xTicksNarrow: [2011, 2017, 2023],
      endLabels: true, endFmt: (sr, last) => `${sr.name} ${p1(last.y)}`,
      note: 'Years shown are the waves with age data in this analysis. 2017→2019 jumps may partly reflect survey changes.',
    },
  ];
}

export function charts04(d) {
  const r = d.r;
  return [
    {
      id: 'wi-annual', type: 'columns',
      title: `Weightlifting ER visits: an estimated ${int(r.R44.num)} in 2025, the highest of the 12 years analysed`,
      subtitle: 'Estimated US emergency-department visits involving weight lifting, with 95% confidence intervals',
      alt: `Column chart of estimated weightlifting ER visits per year: ${d.annual.map((a) => `${a.year} ${int(a.est)}`).join(', ')}.`,
      source: SRC04, max: 170000, ticks: [0, 50000, 100000, 150000], tickFmt: k,
      items: d.annual.map((a) => ({ label: String(a.year), value: a.est, lo: a.lo, hi: a.hi, hl: a.year === 2025, top: a.year === 2025 ? int(a.est) : null })),
      fmt: int, valW: 74,
      note: `2025 is within sampling error of 2024 (+${r.R46.num}%). The 2020 low (${int(r.R39.num)}) coincides with the pandemic.`,
    },
    {
      id: 'wi-place', type: 'hbar',
      title: 'Most injuries with a recorded place happened at a sports or recreation venue',
      subtitle: 'Share of weightlifting ER injuries with a recorded location, 2021–2025',
      alt: `Bar chart: place of recreation or sports ${p1(r.R59.num)}, home ${p1(r.R58.num)}, school ${p1(r.R63.num)}.`,
      source: SRC04, max: 80, fmt: p1, labelW: 230,
      items: [
        { label: 'Place of recreation or sports', short: 'Recreation or sports place', value: r.R59.num, hl: true },
        { label: 'Home', value: r.R58.num },
        { label: 'School or daycare', value: r.R63.num },
      ],
      note: `${p1(r.R55.num)} of cases had no location recorded, so the home count is a floor. "Recreation or sports place" includes gyms but is not a gym-only code.`,
    },
    {
      id: 'wi-lifts', type: 'hbar',
      title: 'Bench press and dumbbells top the lifts named in ER records',
      subtitle: `Share of the ${p1(r.R96.num)} of injury narratives that name a lift or equipment, 2021–2025 (keyword screen)`,
      alt: `Bar chart of named lifts: bench ${p1(r.R97.num)}, dumbbell ${p1(r.R98.num)}, squat ${p1(r.R99.num)}, deadlift ${p1(r.R100.num)}, barbell ${p1(r.R101.num)}, machine or cable ${p1(r.R102.num)}, plate ${p1(r.R103.num)}, kettlebell ${p1(r.R104.num)}.`,
      source: SRC04, max: 30, fmt: p1, labelW: 160,
      items: [['Bench', 'R97'], ['Dumbbell', 'R98'], ['Squat', 'R99'], ['Deadlift', 'R100'], ['Barbell', 'R101'], ['Machine or cable', 'R102'], ['Plate', 'R103'], ['Kettlebell', 'R104']].map(([label, id], i) => ({ label, value: r[id].num, hl: i < 2 })),
      note: 'Counts of mentions, not risk per lift: there is no data on how often each lift is done.',
    },
    {
      id: 'wi-body', type: 'hbar',
      title: 'The lower and upper trunk are the most injured areas',
      subtitle: 'Share of weightlifting ER injuries by body part, 2021–2025',
      alt: `Bar chart of body parts: lower trunk ${p1(r.R79.num)}, upper trunk ${p1(r.R78.num)}, shoulder ${p1(r.R77.num)}, finger ${p1(r.R80.num)}, toe ${p1(r.R81.num)}, foot ${p1(r.R82.num)}, head ${p1(r.R83.num)}, neck ${p1(r.R84.num)}, knee ${p1(r.R85.num)}, hand ${p1(r.R86.num)}.`,
      source: SRC04, max: 25, fmt: p1, labelW: 130,
      items: [['Lower trunk', 'R79'], ['Upper trunk', 'R78'], ['Shoulder', 'R77'], ['Finger', 'R80'], ['Toe', 'R81'], ['Foot', 'R82'], ['Head', 'R83'], ['Neck', 'R84'], ['Knee', 'R85'], ['Hand', 'R86']].map(([label, id], i) => ({ label, value: r[id].num, hl: i < 2 })),
    },
    {
      id: 'wi-how', type: 'stacked',
      title: 'How it happens: about half overexertion, 1 in 7 a dropped or falling weight',
      subtitle: 'Mechanism of weightlifting ER injuries, 2021–2025 (keyword screen of case narratives)',
      alt: `Stacked bar: overexertion or pain while lifting ${p1(r.R105.num)}, weight dropped or fell on the body ${p1(r.R106.num)}, other ${p1(r.R107.num)}.`,
      source: SRC04, fmt: p1,
      parts: [
        { label: 'overexertion or pain while lifting', value: r.R105.num, color: C.accent },
        { label: `weight dropped or fell on the body (est. ${int(r.R108.num)})`, value: r.R106.num, color: C.deep },
        { label: 'other or not classified', value: r.R107.num, color: C.neutral },
      ],
      note: 'Regular-expression screen of the first narrative field, not hand-coded; a double-coded reliability check has not been run.',
    },
  ];
}

export function charts05(d) {
  const r = d.r;
  const pts = d.annual.map((a) => ({ x: a.year, y: a.pct }));
  const lo = pts.find((p) => p.x === r.R41.year); lo.label = `${lo.x}: ${p2(lo.y)}`; lo.big = true; lo.ly = 30;
  const hi = pts.find((p) => p.x === r.R42.year); hi.label = `${hi.x}: ${p2(hi.y)}`; hi.big = true; hi.anchor = 'end'; hi.lx = -10;
  const ted = d.ted2024.slice(0, 10);
  const shortName = { 'Using cardiovascular equipment': 'Cardio equipment', 'Swimming, surfing, water skiing': 'Swimming etc.' };
  return [
    {
      id: 'lw-trend', type: 'line',
      title: 'Daily weightlifting fell for a decade, then nearly tripled',
      subtitle: '% of Americans 15+ who lifted weights on the diary day, by year (bars: multi-year averages)',
      alt: `Line chart of the yearly share of people 15+ who lifted on an average day, 2003 to 2025. Low ${p2(r.R41.num)} in ${r.R41.year}; high ${p2(r.R42.num)} in ${r.R42.year}. 2011–15 average ${p2(r.R31.num)}; 2024–25 average ${p2(r.R36.num)}.`,
      source: SRC05,
      series: [{ name: 'Single year', color: C.accent, points: pts, width: 3 }],
      segLegend: { name: 'Multi-year average', color: C.deep, width: 5 },
      segments: [[2003, 2006, 'R34'], [2007, 2010, 'R65'], [2011, 2015, 'R31'], [2016, 2019, 'R64'], [2021, 2023, 'R27'], [2024, 2025, 'R36']].map(([from, to, id]) => ({ from, to, y: r[id].num })),
      xmin: 2003, xmax: 2025, ymin: 0, ymax: 5.5, yTicks: [0, 1, 2, 3, 4, 5], yFmt: (t) => `${t}%`,
      xTicks: [2003, 2007, 2011, 2015, 2019, 2023], xTicksNarrow: [2003, 2011, 2019, 2025],
      annotations: [{ x: 2020, text: '2020: no diaries mid-March to mid-May', side: 'left', dy: 0, hideNarrow: true }],
      note: 'Dotted line: 2020, when no diaries were collected from mid-March to mid-May. No confidence intervals: replicate weights were not used, so treat single-year moves under about 0.5 points as noise.',
    },
    {
      id: 'lw-slope', type: 'slope',
      title: 'Lifting nearly doubled its share of exercise days; running fell by half',
      subtitle: '% of Americans who exercised on an average day who did each activity (BLS published)',
      alt: `Slope chart, 2011–15 to 2021–23: walking ${r.R13.from}% to ${r.R13.to}%, weightlifting ${r.R02.num}% to ${r.R01.num}%, cardio equipment ${r.R12.from}% to ${r.R12.to}%, running ${r.R11.from}% to ${r.R11.to}%, yoga ${r.R14.from}% to ${r.R14.to}%.`,
      source: SRC05P, aLabel: '2011–15', bLabel: '2021–23', max: 45, fmt: p1,
      items: [
        { label: 'Walking', a: r.R13.from, b: r.R13.to },
        { label: 'Weightlifting', short: 'Lifting', a: r.R02.num, b: r.R01.num, hl: true },
        { label: 'Cardio equipment', short: 'Cardio', a: r.R12.from, b: r.R12.to },
        { label: 'Running', a: r.R11.from, b: r.R11.to, color: C.deep },
        { label: 'Yoga', a: r.R14.from, b: r.R14.to },
      ],
    },
    {
      id: 'lw-top10', type: 'hbar',
      title: 'Weightlifting is the No. 2 activity on Americans’ exercise days',
      subtitle: '% of people who exercised on an average day, top 10 activities, 2021–23 (BLS published)',
      alt: `Bar chart of the top 10 activities among daily exercisers in 2021–23: ${ted.map((t) => `${t.activity} ${p1(t.pct)}`).join(', ')}.`,
      source: SRC05P, max: 45, fmt: p1, labelW: 230,
      items: ted.map((t) => ({ label: t.activity, short: shortName[t.activity] || t.activity, value: t.pct, hl: t.activity === 'Weightlifting' })),
    },
    {
      id: 'lw-sex', type: 'grouped',
      title: 'Women’s daily lifting rate nearly tripled; men still lift at over twice the rate',
      subtitle: '% of women and men 15+ who lifted weights on an average day',
      alt: `Grouped bars: women ${p2(r.R43.num)} in 2011–15 and ${p2(r.R44.num)} in 2024–25; men ${p2(r.R45.num)} and ${p2(r.R46.num)}.`,
      source: SRC05, max: 7, fmt: p2,
      legend: [{ name: '2011–15', color: C.neutral }, { name: '2024–25', color: C.accent }],
      groups: [
        { label: 'Women', bars: [{ name: '2011–15', value: r.R43.num, color: C.neutral }, { name: '2024–25', value: r.R44.num, color: C.accent }] },
        { label: 'Men', bars: [{ name: '2011–15', value: r.R45.num, color: C.neutral }, { name: '2024–25', value: r.R46.num, color: C.accent }] },
      ],
      note: `Lifters in each cell: women ${r.R43.n_lift} and ${r.R44.n_lift}; men ${r.R45.n_lift} and ${r.R46.n_lift}.`,
    },
    {
      id: 'lw-age', type: 'hbar',
      title: 'The young lift most; people 65+ lift at about the 2016–19 all-ages rate',
      subtitle: '% of each age group who lifted weights on an average day, 2024–25',
      alt: `Bar chart by age, 2024–25: ${[['15–24', 'R51'], ['25–34', 'R52'], ['35–44', 'R53'], ['45–54', 'R54'], ['55–64', 'R55'], ['65+', 'R56']].map(([a, id]) => `${a} ${p2(r[id].num)}`).join(', ')}.`,
      source: SRC05, max: 7.5, fmt: p2, labelW: 170,
      items: [['15–24', 'R51'], ['25–34', 'R52'], ['35–44', 'R53'], ['45–54', 'R54'], ['55–64', 'R55'], ['65+', 'R56']].map(([a, id]) => ({ label: `${a} (${r[id].n_lift} lifters)`, value: r[id].num, hl: a === '65+' })),
    },
  ];
}
