/**
 * Commercial Leases & ARGUS: base rent and escalations (subtopic argus-baserent).
 * Arithmetic and conventions on illustrative figures; every convention is stated in the question.
 * Worked examples: argus-ex-escalation, argus-ex-cpi and argus-ex-calendar-year in spec-data.ts.
 * The seed question argus-baserent-numeric-escalated-year lives in items.ts.
 */
import { across, fill, header, input, label, note, sheet, solved, target, title, total } from '../../build';
import { categoryItems } from '../define';

/** A ten-year schedule with fixed annual escalations. Shared by the error hunt and the predict question. */
const BUMPS = {
  sheets: [
    sheet(
      'Schedule',
      {
        A1: title('Ten-year base rent schedule, fixed annual escalations (illustrative)'),
        A3: label('Tenant area (SF)'),
        B3: input(11500, 'int', [6000, 20000, 500]),
        A4: label('Lease year 1 rent ($/SF/yr)'),
        B4: input(39, 'usd2', [32, 50, 0.5]),
        A5: label('Annual escalation (from lease year 2)'),
        B5: input(0.03, 'pct1', [0.025, 0.04, 0.005]),
        A7: label('Lease year'),
        ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((y, i) => [`${'BCDEFGHIJK'[i]}7`, input(y, 'int', false)])),
        A8: label('Rent ($/SF/yr)'),
        ...across('B8', 10, target('=$B$4*(1+$B$5)^(B7-1)', 'usd2')),
        A9: label('Annual base rent'),
        ...across('B9', 10, target('=B8*$B$3', 'usd')),
        A11: total('Total base rent, ten years'),
        B11: target('=SUM(B9:K9)', 'usd', { bold: true, border: 'top' }),
        A12: label('Rent increase, year 1 to year 10'),
        B12: target('=K8/B8-1', 'pct1'),
      },
      { A: 280, B: 100, C: 100, D: 100, E: 100, F: 100, G: 100, H: 100, I: 100, J: 100, K: 100 },
    ),
  ],
};

export const ITEMS = categoryItems('argus', [
  // ---------------------------------------------------------------- sheet builds
  {
    id: 'argus-baserent-grid-step-schedule',
    type: 'grid',
    level: 1,
    topic: 'argus-baserent',
    title: 'Ten-year rent schedule from a step table',
    prompt:
      'A ten-year office lease in Downtown San Diego (illustrative figures) has fixed rent steps: the step table shows the rent per SF that starts in each listed lease year and lasts until the next step. Build the rent per SF and the annual base rent for every lease year, then the ten-year total and the average rent per SF over the term.',
    tags: ['base rent', 'rent steps', 'VLOOKUP', 'lease year'],
    estMinutes: 6,
    hints: [
      'In year 5, which step applies? The latest step that started on or before year 5.',
      'An approximate-match lookup finds exactly that: VLOOKUP(year, step table, 2, TRUE), with the table sorted by year.',
      'Annual rent = rent per SF x area. Average rent per SF = the average of the ten yearly rates.',
    ],
    workbook: {
      sheets: [
        sheet(
          'Steps',
          {
            A1: title('Base rent schedule with fixed steps (illustrative)'),
            A3: label('Tenant area (SF)'),
            B3: input(15000, 'int', [8000, 25000, 500]),
            A5: header('From lease year', 'left'),
            B5: header('Rent $/SF/yr'),
            A6: input(1, 'int', false),
            B6: input(38, 'usd2', [34, 42, 0.25]),
            A7: input(4, 'int', false),
            B7: input(41, 'usd2', [37, 45, 0.25]),
            A8: input(7, 'int', false),
            B8: input(44.25, 'usd2', [40, 48, 0.25]),
            A9: input(9, 'int', false),
            B9: input(46, 'usd2', [42, 50, 0.25]),
            A11: label('Lease year'),
            ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((y, i) => [`${'BCDEFGHIJK'[i]}11`, input(y, 'int', false)])),
            A12: label('Rent ($/SF/yr)'),
            ...across('B12', 10, target('=VLOOKUP(B11,$A$6:$B$9,2,TRUE)', 'usd2')),
            A13: label('Annual base rent'),
            ...across('B13', 10, target('=B12*$B$3', 'usd')),
            A15: total('Total base rent, ten years'),
            B15: target('=SUM(B13:K13)', 'usd', { bold: true, border: 'top' }),
            A16: label('Average rent over the term ($/SF/yr)'),
            B16: target('=AVERAGE(B12:K12)', 'usd2'),
            A18: note('Illustrative figures. Each step lasts until the next one starts.'),
          },
          { A: 260, B: 100, C: 100, D: 100, E: 100, F: 100, G: 100, H: 100, I: 100, J: 100, K: 100 },
        ),
      ],
    },
    edgeCases: [{ B7: 45, B8: 41 }],
    mistakes: [
      { label: 'That is a monthly figure. The rent is per SF per YEAR, so annual rent = rent per SF x area.', category: 'units', cells: fill('B13', 10, '=B12*$B$3/12', 'right') },
      {
        label: 'Averaging the step table treats every step as lasting equally long. The steps last 3, 3, 2 and 2 years: average the ten yearly rates.',
        category: 'concept',
        cells: { B16: '=AVERAGE(B6:B9)' },
      },
      { label: 'The lease runs ten years. The total must include year 10.', category: 'incomplete', cells: { B15: '=SUM(B13:J13)' } },
    ],
    explanation:
      'A step table only lists the years when rent changes; every year in between carries the last step. An approximate-match lookup (or INDEX/MATCH with match type 1) returns exactly that, so one formula fills the whole row. The average rent over the term is time-weighted: longer steps count for more, which is why averaging the table itself gets it wrong.',
  },
  {
    id: 'argus-baserent-grid-cpi-floor-cap',
    type: 'grid',
    level: 1,
    topic: 'argus-baserent',
    title: 'CPI escalations with a floor and a cap',
    prompt:
      'A retail lease in Mission Valley (illustrative figures) escalates each year from lease year 2 by the change in CPI, but never by less than the floor or more than the cap. The CPI figures are invented. Work out the escalation applied each year, the rent per SF and the annual base rent for six years, and the six-year total. Each year escalates the previous year’s rent.',
    tags: ['base rent', 'CPI', 'floor', 'cap', 'MIN', 'MAX', 'escalations'],
    estMinutes: 6,
    hints: [
      'The escalation is CPI, pushed up to the floor if it is lower and down to the cap if it is higher.',
      'MAX(floor, CPI) applies the floor; wrapping that in MIN(cap, ...) applies the cap.',
      'Rent in a year = last year’s rent x (1 + that year’s escalation). Year 1 is the starting rent.',
    ],
    workbook: {
      sheets: [
        sheet(
          'CPI',
          {
            A1: title('CPI escalations with a floor and a cap (illustrative)'),
            A3: label('Tenant area (SF)'),
            B3: input(9500, 'int', [5000, 15000, 500]),
            A4: label('Lease year 1 rent ($/SF/yr)'),
            B4: input(40, 'usd2', [34, 48, 0.5]),
            A5: label('Floor'),
            B5: input(0.025, 'pct1', [0.02, 0.03, 0.005]),
            A6: label('Cap'),
            B6: input(0.05, 'pct1', [0.045, 0.06, 0.005]),
            A8: label('Lease year'),
            ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((y, i) => [`${'BCDEFG'[i]}8`, input(y, 'int', false)])),
            A9: label('CPI change before the year (illustrative)'),
            C9: input(0.014, 'pct1', [0, 0.08, 0.001]),
            D9: input(0.031, 'pct1', [0, 0.08, 0.001]),
            E9: input(0.062, 'pct1', [0, 0.08, 0.001]),
            F9: input(0.027, 'pct1', [0, 0.08, 0.001]),
            G9: input(0.045, 'pct1', [0, 0.08, 0.001]),
            A10: label('Escalation applied'),
            ...across('C10', 5, target('=MIN($B$6,MAX($B$5,C9))', 'pct1')),
            A11: label('Rent ($/SF/yr)'),
            B11: target('=B4', 'usd2'),
            ...across('C11', 5, target('=B11*(1+C10)', 'usd2')),
            A12: label('Annual base rent'),
            ...across('B12', 6, target('=B11*$B$3', 'usd')),
            A14: total('Total base rent, six years'),
            B14: target('=SUM(B12:G12)', 'usd', { bold: true, border: 'top' }),
            A16: note('Illustrative CPI figures. Year 1 has no escalation.'),
          },
          { A: 290, B: 100, C: 100, D: 100, E: 100, F: 100, G: 100 },
        ),
      ],
    },
    edgeCases: [{ C9: 0.005 }, { D9: 0.002, F9: 0.09, G9: 0.075 }, { E9: 0.04 }],
    mistakes: [
      { label: 'That passes CPI straight through. The lease limits it: never below the floor, never above the cap.', category: 'omitted', cells: fill('C10', 5, '=C9', 'right') },
      {
        label: 'The floor and cap are the wrong way round: MAX(cap, MIN(floor, CPI)) always returns the cap. Apply the floor with MAX, then the cap with MIN.',
        category: 'function',
        cells: fill('C10', 5, '=MAX($B$6,MIN($B$5,C9))', 'right'),
      },
      {
        label: 'Each escalation applies to the PREVIOUS year’s rent, not to year 1’s. Escalations compound.',
        category: 'concept',
        cells: fill('D11', 4, '=$B$4*(1+D10)', 'right'),
      },
    ],
    explanation:
      'A CPI clause with a floor and a cap is a bounded escalation: the landlord is protected when inflation is low, the tenant when it is high. MIN(cap, MAX(floor, CPI)) applies both bounds in one formula. The escalations then compound year on year, exactly like fixed bumps, so a model must carry each year’s rent forward rather than escalating year 1 again.',
  },
  {
    id: 'argus-baserent-errorhunt-escalation-timing',
    type: 'errorhunt',
    level: 1,
    topic: 'argus-baserent',
    title: 'Fix the escalation schedule',
    prompt:
      'A colleague built this ten-year rent schedule for an office tenant in Sorrento Mesa (illustrative figures). Rent escalates by a fixed percentage each year, starting in lease year 2. Three things are wrong. Find them and fix them.',
    tags: ['base rent', 'escalations', 'error hunt', 'timing'],
    estMinutes: 5,
    hints: ['Check lease year 1 first: has the rent been escalated already?', 'Check the range each total adds up, and what each percentage is measured against.'],
    workbook: BUMPS,
    bugs: [
      {
        label: 'The first escalation is applied in year 1. Year 1 is the starting rent, so the exponent is lease year - 1.',
        category: 'timing',
        cells: fill('B8', 10, '=$B$4*(1+$B$5)^B7', 'right'),
      },
      { label: 'The total leaves out year 10. Add all ten years: SUM(B9:K9).', category: 'incomplete', cells: { B11: '=SUM(B9:J9)' } },
      {
        label: 'The increase is measured against year 10’s rent. A percentage increase is measured against where you started: K8 / B8 - 1.',
        category: 'wrong-base',
        cells: { B12: '=(K8-B8)/K8' },
      },
    ],
    explanation:
      'The escalation-timing error is the classic one: it raises every year’s rent by one extra step, and on a ten-year lease that adds up. Then the total quietly drops a year, and the summary percentage uses the wrong base. All three are easy to miss because the sheet still looks plausible; checking year 1 against the lease and one total by hand catches them.',
  },
  {
    id: 'argus-baserent-formula-monthly-rent',
    type: 'formula',
    level: 1,
    topic: 'argus-baserent',
    title: 'Monthly rent in a given lease year',
    prompt:
      'Write one formula for the MONTHLY base rent in the lease year shown. Rent is quoted per SF per year and escalates by a fixed percentage each year from lease year 2. (Illustrative figures.)',
    tags: ['base rent', 'escalations', 'monthly rent'],
    estMinutes: 2,
    hints: ['How many escalations have happened by the start of that lease year?', 'Annual rent = area x rate x (1 + escalation)^(year - 1). Then convert to a month.'],
    workbook: {
      sheets: [
        sheet(
          'Rent',
          {
            A1: title('Monthly base rent (illustrative)'),
            A3: label('Tenant area (SF)'),
            B3: input(7200, 'int', [3000, 20000, 100]),
            A4: label('Lease year 1 rent ($/SF/yr)'),
            B4: input(44, 'usd2', [30, 56, 0.5]),
            A5: label('Annual escalation'),
            B5: input(0.035, 'pct1', [0.025, 0.04, 0.005]),
            A6: label('Lease year'),
            B6: input(7, 'int', { choices: [2, 3, 4, 5, 6, 7, 8, 9, 10] }),
            A8: label('Monthly base rent'),
            B8: target('=B3*B4*(1+B5)^(B6-1)/12', 'usd'),
          },
          { A: 230, B: 120 },
        ),
      ],
    },
    mistakes: [
      { label: 'That is the ANNUAL rent. Divide by 12 for a month.', category: 'units', cells: { B8: '=B3*B4*(1+B5)^(B6-1)' } },
      { label: 'One escalation too many: year 1 has none, so the exponent is lease year - 1.', category: 'timing', cells: { B8: '=B3*B4*(1+B5)^B6/12' } },
      { label: 'Escalations compound. Use (1 + rate)^(years), not 1 + rate x years.', category: 'concept', cells: { B8: '=B3*B4*(1+B5*(B6-1))/12' } },
    ],
    explanation:
      'Monthly rent = area x year-1 rate x (1 + escalation)^(lease year - 1) / 12. Office rents are usually quoted per SF per year, while invoices and lease-by-lease cash flows often run monthly, so the conversion is where errors creep in.',
  },

  // ---------------------------------------------------------------- calculations and concepts
  {
    id: 'argus-baserent-numeric-calendar-year',
    type: 'numeric',
    level: 1,
    topic: 'argus-baserent',
    title: 'Calendar-year rent when a lease starts mid-year',
    prompt:
      'A {sf|int} SF office lease in UTC commenced on 1 {month} 2026 at {rent|usd2} per SF per year, with {bump|pct1} escalations on each anniversary of the commencement date (illustrative figures). The owner reports by calendar year. What is the base rent for calendar year 2027?',
    tags: ['base rent', 'lease year', 'calendar year', 'escalations'],
    estMinutes: 2.5,
    hints: [
      'The first escalation happens on the first anniversary, partway through 2027.',
      'Count the months of 2027 before the anniversary (old rent) and from it (new rent).',
      'Rent = area x rate x (months at the old rent + months at the new rent x (1 + escalation)) / 12.',
    ],
    vars: [
      { name: 'month', choices: ['April', 'May', 'September', 'October'] },
      { name: 'start', formula: '=CHOOSE(MATCH(month,{"April","May","September","October"},0),4,5,9,10)' },
      { name: 'sf', choices: [6000, 8400, 10500], format: 'int' },
      { name: 'rent', choices: [42, 45, 48], format: 'usd2' },
      { name: 'bump', choices: [0.03, 0.035, 0.04], format: 'pct1' },
    ],
    answer: '=sf*rent*((start-1)+(13-start)*(1+bump))/12',
    format: 'usd',
    mistakes: [
      { formula: '=sf*rent', label: 'The rent steps up on 1 {month} 2027, so only the months before that are at the year-1 rate.', category: 'timing' },
      { formula: '=sf*rent*(1+bump)', label: 'The escalation starts on 1 {month} 2027, not on 1 January. The months before it are still at the year-1 rate.', category: 'timing' },
      {
        formula: '=sf*rent*((13-start)+(start-1)*(1+bump))/12',
        label: 'The months are the wrong way round: January to the month before the anniversary are at the OLD rate ({=start-1} months), the rest at the new rate.',
        category: 'timing',
      },
    ],
    explanation:
      'Lease years run from 1 {month}; calendar years from 1 January. In 2027 the first {=start-1} months are still lease year 1 ({rent|usd2}) and the last {=13-start} are lease year 2 ({=rent*(1+bump)|usd2}). Rent = {sf|int} x ({=start-1} x {rent|usd2} + {=13-start} x {=rent*(1+bump)|usd2}) / 12 = {=sf*rent*((start-1)+(13-start)*(1+bump))/12|usd}.',
  },
  {
    id: 'argus-baserent-flashcard-lease-vs-calendar-year',
    type: 'flashcard',
    level: 1,
    topic: 'argus-baserent',
    title: 'Lease years and calendar years',
    prompt: 'What is the difference between a lease year and a calendar year, and why does it matter when you model rent?',
    tags: ['lease year', 'calendar year', 'escalations'],
    estMinutes: 0.5,
    answer:
      'A lease year is counted from the commencement date (a lease starting 1 April has lease years running April to March); a calendar year runs January to December. Escalations usually happen on the lease anniversary, so when a model or report runs by calendar year, one calendar year can contain two rent levels: the months before the anniversary at the old rent and the months after it at the new one. Year 1 of a lease has no escalation.',
    explanation:
      'Lease-by-lease software tracks each lease on its own dates and then adds everything up by reporting period. Rebuilding a calendar year by hand means splitting it at each tenant’s anniversary.',
  },
  {
    id: 'argus-baserent-mcq-monthly-quote',
    type: 'mcq',
    level: 1,
    topic: 'argus-baserent',
    title: 'From a monthly quote to annual rent',
    prompt:
      'A broker’s flyer for a {sf|int} SF suite in Kearny Mesa quotes {quote|usd2} per SF per MONTH, full service (illustrative). What is the annual rent for the suite?',
    tags: ['base rent', 'rent per SF', 'monthly rent'],
    estMinutes: 1,
    hints: ['Check the units: per SF, per month. You want the whole suite, per year.'],
    vars: [
      { name: 'sf', choices: [3200, 4800, 6500], format: 'int' },
      { name: 'quote', choices: [3.25, 3.6, 3.95], format: 'usd2' },
    ],
    format: 'usd',
    correct: { formula: '=quote*12*sf' },
    distractors: [
      { formula: '=quote*sf', why: 'That is the MONTHLY rent for the suite. Multiply by 12 for the year.', category: 'units' },
      { formula: '=quote*12', why: 'That is the annual rent per SF. Multiply by the suite’s area for the whole suite.', category: 'units' },
      { formula: '=quote*sf/12', why: 'Converting a monthly figure to a year means multiplying by 12, not dividing.', category: 'units' },
    ],
    explanation:
      '{quote|usd2} per SF per month x 12 = {=quote*12|usd2} per SF per year; x {sf|int} SF = {=quote*12*sf|usd} a year. Always check whether a quote is per month or per year, and per SF or for the whole space, before comparing it with anything.',
  },
  {
    id: 'argus-baserent-predict-higher-bumps',
    type: 'predict',
    level: 1,
    topic: 'argus-baserent',
    title: 'Escalations rise one point',
    prompt: 'Here is a finished ten-year rent schedule with fixed annual escalations. Look at the escalation rate and the ten-year total.',
    tags: ['escalations', 'base rent', 'sensitivity'],
    estMinutes: 2,
    hints: ['Year 1 does not change at all. Which years change the most?', 'Year 10 has nine escalations; the average year has about four or five.'],
    workbook: solved(BUMPS),
    output: { cell: 'B11', label: 'Total base rent, ten years', format: 'usd' },
    shock: { cell: 'B5', label: 'The annual escalation rises from 3% to 4%', add: 0.01 },
    measure: 'pct',
    explanation:
      'A higher escalation adds nothing in year 1 and more every year after: by year 10, nine extra points have compounded, close to 9% more rent. The ten-year total is the average of those effects, so it rises by roughly 5%, about half the year-10 change.',
    trap: 'The total does not rise by 1%, or by 10%. The extra point only starts in year 2 and builds up year by year, so the total moves by roughly half of the year-10 change.',
  },
]);
