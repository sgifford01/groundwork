/**
 * Asset & Portfolio Management: budgets and variance (subtopic asset-management-budgets).
 * One sign convention throughout: a POSITIVE variance is favourable (revenue actual - budget,
 * expense budget - actual), and variance % is measured against the budget. Every prompt says so.
 * Illustrative figures only; materiality thresholds and peer benchmarks are illustrative inputs.
 * Worked examples: am-ex-variance, -reforecast, -occupancy, -materiality, -timing-variance and
 * -per-unit in spec-data.ts. The seed variance grid is in items.ts (reused by the first error hunt).
 */
import { across, down, fill, given, header, input, label, note, sheet, target, title, total, workbookOf } from '../../build';
import { categoryItems } from '../define';
import { ITEMS as SEEDS } from './items';

const CONVENTION = 'Sign convention: a POSITIVE variance is favourable (revenue: actual - budget; expenses: budget - actual), and variance % is measured against the budget.';

// ------------------------------------------------------------------ G2: material variances

type Line = [string, number, [number, number, number], number, [number, number, number]];
const MAT_REVENUE: Line[] = [
  ['Rental income', 4150000, [3900000, 4400000, 10000], 4061000, [3900000, 4400000, 1000]],
  ['Other income', 186000, [160000, 210000, 1000], 201500, [160000, 220000, 500]],
];
const MAT_EXPENSES: Line[] = [
  ['Payroll', 412000, [380000, 440000, 1000], 405800, [370000, 450000, 200]],
  ['Repairs and maintenance', 268000, [240000, 300000, 1000], 301400, [240000, 330000, 200]],
  ['Utilities', 231000, [210000, 250000, 1000], 236500, [205000, 260000, 500]],
  ['Marketing', 48000, [40000, 56000, 500], 61200, [38000, 70000, 200]],
  ['Insurance', 198000, [180000, 215000, 1000], 214900, [180000, 235000, 100]],
  ['Property taxes', 512000, [495000, 530000, 1000], 511200, [495000, 530000, 200]],
];
const matCells: Record<string, ReturnType<typeof input>> = {};
const putLines = (lines: Line[], first: number) =>
  lines.forEach(([name, b, br, a, ar], i) => {
    const r = first + i;
    matCells[`A${r}`] = label(name);
    matCells[`B${r}`] = input(b, 'usd', br);
    matCells[`C${r}`] = input(a, 'usd', ar);
  });
putLines(MAT_REVENUE, 8);
putLines(MAT_EXPENSES, 11);
const flag = (r: number) => `=IF(AND(ABS(D${r})>$B$4,ABS(E${r})>$B$3),1,0)`;

const MATERIALITY = {
  sheets: [
    sheet(
      'Variance',
      {
        A1: title('Annual budget vs. actual: 160 apartments, Mission Valley (illustrative)'),
        A3: label('Materiality threshold: % of budget'),
        B3: input(0.05, 'pct1', [0.04, 0.1, 0.01]),
        A4: label('Materiality threshold: dollars'),
        B4: input(10000, 'usd', [5000, 25000, 1000]),
        B6: header('Budget'),
        C6: header('Actual'),
        D6: header('Variance ($)'),
        E6: header('Variance (%)'),
        F6: header('Explain? (1 = yes)'),
        A7: header('Revenue', 'left'),
        A10: header('Operating expenses (positive numbers)', 'left'),
        ...matCells,
        ...down('D8', 2, target('=C8-B8', 'usd')),
        ...down('E8', 2, target('=D8/B8', 'pct1')),
        ...down('F8', 2, target(flag(8), 'int')),
        ...down('D11', 6, target('=B11-C11', 'usd')),
        ...down('E11', 6, target('=D11/B11', 'pct1')),
        ...down('F11', 6, target(flag(11), 'int')),
        A18: total('Lines to explain'),
        F18: target('=SUM(F8:F16)', 'int', { bold: true, border: 'top' }),
        A20: note('Positive variance = favourable. Explain a line only when BOTH thresholds are exceeded. Illustrative figures.'),
      },
      { A: 290, B: 115, C: 115, D: 115, E: 105, F: 120 },
    ),
  ],
};
const MAT_EDGES: Record<string, number>[] = [
  { B3: 0.001, B4: 100 },
  { B3: 0.001, B4: 100, C9: 170000, C11: 430000, C16: 530000 },
  { B3: 0.9, B4: 100 },
];
const bothBlocks = (f8: string, f11: string, col: string) => ({ ...fill(`${col}8`, 2, f8, 'down'), ...fill(`${col}11`, 6, f11, 'down') });

// ------------------------------------------------------------------ G3: mid-year reforecast

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLS = ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'];
const REV_ACT = [261800, 263400, 262100, 264900, 266200, 267500];
const EXP_ACT = [108400, 111900, 109600, 114200, 116800, 118300];
const rfCells: Record<string, ReturnType<typeof input>> = {};
COLS.forEach((c, i) => {
  rfCells[`${c}6`] = header(MONTHS[i]);
  rfCells[`${c}7`] = header(i < 6 ? 'Actual' : 'Forecast');
  if (i < 6) {
    rfCells[`${c}8`] = input(REV_ACT[i], 'usd', [REV_ACT[i] - 6000, REV_ACT[i] + 6000, 100]);
    rfCells[`${c}9`] = input(EXP_ACT[i], 'usd', [EXP_ACT[i] - 5000, EXP_ACT[i] + 5000, 100]);
  }
});

const REFORECAST = {
  sheets: [
    sheet(
      'Reforecast',
      {
        A1: title('Mid-year reforecast: 120 apartments, Clairemont (illustrative)'),
        A3: label('Monthly budget: revenue'),
        B3: input(268000, 'usd', [255000, 280000, 1000]),
        A4: label('Monthly budget: operating expenses'),
        B4: input(112000, 'usd', [104000, 120000, 1000]),
        ...rfCells,
        N6: header('Full year'),
        O6: header('Budget'),
        P6: header('Variance ($)'),
        Q6: header('Variance (%)'),
        A8: label('Revenue'),
        A9: label('Operating expenses'),
        A10: total('Net operating income'),
        ...across('H8', 6, target('=$G8', 'usd')),
        ...across('H9', 6, target('=AVERAGE($E9:$G9)', 'usd')),
        ...across('B10', 12, target('=B8-B9', 'usd', { bold: true })),
        ...down('N8', 3, target('=SUM(B8:M8)', 'usd')),
        O8: target('=B3*12', 'usd'),
        O9: target('=B4*12', 'usd'),
        O10: target('=O8-O9', 'usd'),
        P8: target('=N8-O8', 'usd'),
        P9: target('=O9-N9', 'usd'),
        P10: target('=N10-O10', 'usd'),
        ...down('Q8', 3, target('=P8/O8', 'pct1')),
        A12: note('Forecast rules: revenue stays at June’s actual; expenses run at the April to June average. Positive variance = favourable. Illustrative figures.'),
      },
      { A: 210, N: 125, O: 125, P: 115, Q: 100 },
    ),
  ],
};

// ------------------------------------------------------------------ G4: per-unit benchmarks

const PU_EXPENSES: [string, number, [number, number, number], number][] = [
  ['Payroll', 486000, [430000, 540000, 1000], 3100],
  ['Repairs and maintenance', 192000, [160000, 230000, 1000], 1150],
  ['Utilities', 251000, [215000, 285000, 1000], 1600],
  ['Insurance', 128000, [105000, 150000, 1000], 950],
  ['Property taxes', 497000, [460000, 530000, 1000], 3300],
  ['Management fee', 131000, [115000, 145000, 1000], 900],
];
const puCells: Record<string, ReturnType<typeof input>> = {};
PU_EXPENSES.forEach(([name, v, r, peer], i) => {
  const row = 11 + i;
  puCells[`A${row}`] = label(name);
  puCells[`B${row}`] = input(v, 'usd', r);
  puCells[`E${row}`] = input(peer, 'usd', [peer - 200, peer + 200, 10]);
});

const PER_UNIT = {
  sheets: [
    sheet(
      'Benchmarks',
      {
        A1: title('Per-unit benchmarks: 148 apartments, Linda Vista (illustrative)'),
        A3: label('Units'),
        B3: input(148, 'int', [120, 200, 4]),
        B5: header('Annual'),
        C5: header('Per unit (a year)'),
        D5: header('% of EGI'),
        E5: header('Peers per unit (illustrative)'),
        F5: header('vs. peers (+ = favourable)'),
        A6: label('Gross potential rent'),
        B6: input(4440000, 'usd', [4000000, 5000000, 10000]),
        A7: label('Vacancy and concessions (negative)'),
        B7: input(-244000, 'usd', [-320000, -160000, 2000]),
        A8: label('Other income'),
        B8: input(168000, 'usd', [120000, 220000, 1000]),
        A9: total('Effective gross income'),
        B9: given('=SUM(B6:B8)', 'usd', { border: 'top' }),
        A10: header('Operating expenses (positive numbers)', 'left'),
        ...puCells,
        A17: total('Total operating expenses'),
        B17: given('=SUM(B11:B16)', 'usd', { border: 'top' }),
        A18: total('Net operating income'),
        B18: given('=B9-B17', 'usd', { border: 'double' }),
        ...down('C6', 4, target('=B6/$B$3', 'usd')),
        ...down('C11', 8, target('=B11/$B$3', 'usd')),
        ...down('D11', 8, target('=B11/$B$9', 'pct1')),
        ...down('F11', 6, target('=E11-C11', 'usd')),
        A20: note('Per unit = annual amount / units. Against peers, positive = cheaper than peers. Peer figures are illustrative.'),
      },
      { A: 290, B: 115, C: 120, D: 95, E: 130, F: 130 },
    ),
  ],
};

export const ITEMS = categoryItems('asset-management', [
  // ---------------------------------------------------------------- sheets
  {
    id: 'asset-management-budgets-grid-materiality',
    type: 'grid',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Which variances need an explanation?',
    prompt: `The owners of a 160-unit Mission Valley apartment community (illustrative) ask for an explanation of every line whose variance exceeds BOTH the % threshold and the dollar threshold, whether the variance is good news or bad. ${CONVENTION} Build the variance in dollars and percent, a 1/0 flag for each line that needs explaining, and the number of lines flagged.`,
    tags: ['variance', 'materiality', 'budget', 'IF', 'AND', 'ABS'],
    estMinutes: 8,
    hints: [
      'A large unfavourable variance is a negative number. How do you compare its size with a positive threshold?',
      'ABS gives the size of a number without its sign. AND is TRUE only when every test is TRUE.',
      'F8: =IF(AND(ABS(D8)>$B$4,ABS(E8)>$B$3),1,0). The count is a SUM of the flags.',
    ],
    workbook: MATERIALITY,
    edgeCases: MAT_EDGES,
    mistakes: [
      { label: 'For an expense, spending more than budget is UNFAVOURABLE. With positive meaning favourable, an expense variance is budget minus actual.', category: 'sign', cells: fill('D11', 6, '=C11-B11', 'down') },
      { label: 'A variance percentage is measured against the budget, not against the actual.', category: 'wrong-base', cells: bothBlocks('=D8/C8', '=D11/C11', 'E') },
      {
        label: 'The policy needs BOTH thresholds exceeded. OR flags a big line with a tiny % change, or a small line with a large % change.',
        category: 'function',
        cells: bothBlocks('=IF(OR(ABS(D8)>$B$4,ABS(E8)>$B$3),1,0)', '=IF(OR(ABS(D11)>$B$4,ABS(E11)>$B$3),1,0)', 'F'),
      },
      {
        label: 'Compare the SIZE of the variance with the thresholds (ABS). Without it an unfavourable variance, which is negative, is never flagged, and those are the lines owners most want explained.',
        category: 'sign',
        cells: bothBlocks('=IF(AND(D8>$B$4,E8>$B$3),1,0)', '=IF(AND(D11>$B$4,E11>$B$3),1,0)', 'F'),
      },
    ],
    explanation:
      'Materiality keeps a variance report readable: small lines and small percentages are noise, and explaining all of them buries the two or three that matter. Testing the size (ABS) catches both directions, because a favourable surprise can also mean something is wrong (a skipped repair, a delayed campaign). Requiring both thresholds stops a large line with a trivial percentage, such as rent a little below budget, from being flagged on dollars alone.',
  },
  {
    id: 'asset-management-budgets-grid-reforecast',
    type: 'grid',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Reforecast the year at mid-year',
    prompt: `It is early July at a 120-unit Clairemont apartment community (illustrative). January to June are actual. Reforecast July to December with these rules: revenue stays at June’s actual each month; operating expenses run at the average of April to June actual. Then build monthly NOI, the full-year forecast for each line, the full-year budget (the monthly budget x 12), and the variance of the forecast against budget. ${CONVENTION}`,
    tags: ['reforecast', 'budget', 'run rate', 'variance', 'AVERAGE'],
    estMinutes: 8,
    hints: [
      'A reforecast keeps the months that have happened and replaces the rest with the new run rate. It never adds the budget on top.',
      'July onward needs a reference to June that stays put when copied across. Expenses use the AVERAGE function over April to June, anchored the same way.',
      'Revenue July: =$G8 (anchor the column). Expenses July: =AVERAGE($D9:$F9) style. N8: =SUM(B8:M8). P9 (expenses): =O9-N9. Q8: =P8/O8.',
    ],
    workbook: REFORECAST,
    mistakes: [
      { label: 'The full-year forecast is actual to date plus the forecast months. Adding the full-year budget to the actuals counts half the year twice.', category: 'double-count', cells: fill('N8', 3, '=SUM(B8:G8)+O8', 'down') },
      { label: 'The point of a reforecast is to replace the budget with the latest run rate. The rule is June’s actual revenue, not the monthly budget.', category: 'concept', cells: fill('H8', 6, '=$B$3', 'right') },
      { label: 'The expense run rate is the average of the last three months (April to June). Older months describe a cost level the property has moved past.', category: 'timing', cells: fill('H9', 6, '=AVERAGE($B9:$G9)', 'right') },
      { label: 'For expenses, a forecast above budget is UNFAVOURABLE: variance = budget - forecast.', category: 'sign', cells: { P9: '=N9-O9' } },
      { label: 'NOI is income, so its variance is forecast minus budget, which equals the revenue variance PLUS the (already signed) expense variance.', category: 'sign', cells: { P10: '=P8-P9' } },
      { label: 'Measure the variance % against the budget, not against the forecast.', category: 'wrong-base', cells: fill('Q8', 3, '=P8/N8', 'down') },
    ],
    explanation:
      'A reforecast answers the owners’ real question at mid-year: where will the year end? Actual months are facts, so they stay; the remaining months move from the budget to the current run rate. Here costs have been climbing, so the April to June average is a better guide than the half-year average, and the NOI variance tells the asset manager how far the year will miss (or beat) the plan before anyone acts.',
  },
  {
    id: 'asset-management-budgets-grid-per-unit',
    type: 'grid',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Per-unit and % of EGI benchmarks',
    prompt:
      'Benchmark the budget of a 148-unit Linda Vista apartment community (illustrative). Show each income line and each expense line per unit per year, each expense (and the totals) as a % of effective gross income, and each expense line per unit against the peer figure, using the convention that POSITIVE means favourable (cheaper than peers). Vacancy is entered as a negative number.',
    tags: ['benchmarks', 'per unit', 'expense ratio', 'budget'],
    estMinutes: 6,
    hints: [
      'Per unit puts buildings of different sizes on the same footing. Is the figure per year or per month? Which cell must stay fixed when you fill down?',
      'Each per-unit figure divides by the number of units, and each ratio divides by effective gross income. Against peers, favourable means you spend less.',
      'Per unit = annual amount / units (anchor the units). % of EGI = line / effective gross income (anchor EGI). Peers: F11: =E11-C11.',
    ],
    workbook: PER_UNIT,
    mistakes: [
      { label: 'The annual amounts are per year, and so are the peer figures. Divide by the units only, not by 12 as well.', category: 'units', cells: { ...fill('C6', 4, '=B6/$B$3/12', 'down'), ...fill('C11', 8, '=B11/$B$3/12', 'down') } },
      { label: 'Expense ratios are measured against effective gross income, what the property actually collects, not gross potential rent.', category: 'wrong-base', cells: fill('D11', 8, '=B11/$B$6', 'down') },
      { label: 'Keep positive = favourable: for a cost, being BELOW peers is good, so the comparison is peers minus yours.', category: 'sign', cells: fill('F11', 6, '=C11-E11', 'down') },
    ],
    explanation:
      'Per-unit and %-of-EGI figures are how an asset manager reads a budget against other properties and against last year. Here a line well above peers per unit is the question to ask the property manager about; a line far below peers can be just as telling (deferred maintenance, an under-insured building). Peer figures are only a guide: age, unit size and who pays utilities all move them.',
  },
  {
    id: 'asset-management-budgets-errorhunt-variance-report',
    type: 'errorhunt',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Fix the property manager’s variance report',
    prompt: `The property manager sent this first-half variance report for a Mira Mesa apartment community (illustrative). ${CONVENTION} Three things are wrong. Find them and fix them before the report goes to the owners.`,
    tags: ['variance', 'budget', 'error hunt', 'favourable'],
    estMinutes: 5,
    hints: ['Check that every positive number really is good news.', 'Check what each percentage is divided by, and the NOI line on its own.'],
    workbook: workbookOf(SEEDS, 'asset-management-budgets-grid-variance'),
    bugs: [
      { label: 'The expense variances are actual minus budget, so an overspend shows as positive (favourable). For expenses use budget minus actual.', category: 'sign', cells: fill('D9', 5, '=C9-B9', 'down') },
      { label: 'The revenue percentages are divided by the ACTUAL. Variance % is measured against the budget: D5 / B5.', category: 'wrong-base', cells: fill('E5', 3, '=D5/C5', 'down') },
      { label: 'The NOI variance is budget minus actual, as if NOI were a cost. NOI is income: actual minus budget.', category: 'sign', cells: { D15: '=B15-C15' } },
    ],
    explanation:
      'All three errors are about the convention, and the first and third would reverse the story the report tells: an overspend reported as good news and an NOI miss reported as a beat. The check that catches them: revenue variance plus expense variance must equal the NOI variance, and every positive number must be good news for the owner.',
  },
  {
    id: 'asset-management-budgets-errorhunt-reforecast',
    type: 'errorhunt',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Fix the mid-year reforecast',
    prompt: `An analyst reforecast this Clairemont apartment community at mid-year (illustrative). The rules: revenue stays at June’s actual; expenses run at the April to June average; full year = actual to date + forecast months. ${CONVENTION} Three things are wrong. Find them and fix them.`,
    tags: ['reforecast', 'error hunt', 'double count', 'run rate'],
    estMinutes: 5,
    hints: ['Read the July to December expense row against the rule in the prompt.', 'Look at what the full-year column adds up, and at the sign of the expense variance.'],
    workbook: REFORECAST,
    bugs: [
      { label: 'The full year adds the full-year budget to the actuals, counting six months twice. Full year = SUM of all twelve months, actual and forecast.', category: 'double-count', cells: fill('N8', 3, '=SUM(B8:G8)+O8', 'down') },
      { label: 'The forecast expenses are the monthly budget, not the run rate the rules ask for: AVERAGE($E9:$G9).', category: 'concept', cells: fill('H9', 6, '=$B$4', 'right') },
      { label: 'The expense variance is forecast minus budget, so higher costs show as favourable. Use budget minus forecast.', category: 'sign', cells: { P9: '=N9-O9' } },
    ],
    explanation:
      'The double count is the classic reforecast error: it produces a "full year" of eighteen months and a large, cheerful variance. Leaving the budget in the forecast months hides exactly the cost trend the reforecast exists to show. Reforecast = what has happened + what you now expect, nothing else.',
  },

  // ---------------------------------------------------------------- document reviews
  {
    id: 'asset-management-budgets-docreview-variance-commentary',
    type: 'docreview',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Read the property manager’s commentary',
    prompt: `You are the asset manager. The property manager has sent the first-quarter variance report for a {units}-unit Otay Ranch apartment community (illustrative figures), with a comment on each line. ${CONVENTION} Flag every line where the figures or the comment are wrong or contradict each other.`,
    tags: ['variance', 'commentary', 'property management', 'asset management'],
    estMinutes: 5,
    hints: ['Recompute each variance and percentage with the convention, then read each comment against the numbers.', 'Read the summary against the totals.'],
    vars: [
      { name: 'units', choices: [180, 200, 240] },
      { name: 'short', choices: [0.02, 0.03, 0.04] },
      { name: 'over', choices: [0.18, 0.22, 0.26] },
      { name: 'rent_b', formula: '=units*2650*3', format: 'usd' },
      { name: 'rent_a', formula: '=ROUND(rent_b*(1-short),-2)', format: 'usd' },
      { name: 'other_b', formula: '=units*60*3', format: 'usd' },
      { name: 'other_a', formula: '=ROUND(other_b*1.06,-2)', format: 'usd' },
      { name: 'pay_b', formula: '=ROUND(units*560,-2)', format: 'usd' },
      { name: 'pay_a', formula: '=ROUND(pay_b*0.97,-2)', format: 'usd' },
      { name: 'rm_b', formula: '=ROUND(units*400,-2)', format: 'usd' },
      { name: 'rm_a', formula: '=ROUND(rm_b*(1+over),-2)', format: 'usd' },
      { name: 'util_b', formula: '=ROUND(units*340,-2)', format: 'usd' },
      { name: 'util_a', formula: '=ROUND(util_b*1.08,-2)', format: 'usd' },
      { name: 'ins_b', formula: '=ROUND(units*240,-2)', format: 'usd' },
      { name: 'tax_b', formula: '=ROUND(units*1000,-2)', format: 'usd' },
      { name: 'mgmt_b', formula: '=ROUND(rent_b*0.03,-2)', format: 'usd' },
      { name: 'mgmt_a', formula: '=ROUND(rent_a*0.03,-2)', format: 'usd' },
      { name: 'adm_b', formula: '=ROUND(units*350,-2)', format: 'usd' },
      { name: 'adm_a', formula: '=ROUND(adm_b*0.98,-2)', format: 'usd' },
      { name: 'exp_b', formula: '=pay_b+rm_b+util_b+ins_b+tax_b+mgmt_b+adm_b', format: 'usd' },
      { name: 'exp_a', formula: '=pay_a+rm_a+util_a+ins_b+tax_b+mgmt_a+adm_a', format: 'usd' },
      { name: 'noi_b', formula: '=rent_b+other_b-exp_b', format: 'usd' },
      { name: 'noi_a', formula: '=rent_a+other_a-exp_a', format: 'usd' },
    ],
    document: {
      kind: 'Variance report',
      title: 'First quarter: budget vs. actual with commentary (fictional)',
      columns: ['Line', 'Budget', 'Actual', 'Variance (+ = favourable)', 'Variance %', 'Property manager’s comment'],
      lines: [
        { id: 'rev-heading', text: 'Revenue', heading: true, cells: ['', '', '', '', ''] },
        { id: 'rent', text: 'Rental income', cells: ['{rent_b|usd}', '{rent_a|usd}', '{=rent_a-rent_b|usd}', '{=(rent_a-rent_b)/rent_b|pct1}', 'Two move-outs in February; both units re-leased in March.'] },
        { id: 'other', text: 'Other income', cells: ['{other_b|usd}', '{other_a|usd}', '{=other_a-other_b|usd}', '{=(other_a-other_b)/other_b|pct1}', 'Parking permit fees raised in January.'] },
        { id: 'exp-heading', text: 'Operating expenses', heading: true, cells: ['', '', '', '', ''] },
        { id: 'payroll', text: 'Payroll', cells: ['{pay_b|usd}', '{pay_a|usd}', '{=pay_b-pay_a|usd}', '{=(pay_b-pay_a)/pay_b|pct1}', 'A maintenance position was vacant for three weeks.'] },
        { id: 'repairs', text: 'Repairs and maintenance', cells: ['{rm_b|usd}', '{rm_a|usd}', '{=rm_a-rm_b|usd}', '{=(rm_a-rm_b)/rm_b|pct1}', 'Favourable: the team closed more work orders than planned.'] },
        { id: 'utilities', text: 'Utilities', cells: ['{util_b|usd}', '{util_a|usd}', '{=util_b-util_a|usd}', '{=(util_b-util_a)/util_a|pct1}', 'Water and sewer charges rose in January.'] },
        { id: 'insurance', text: 'Insurance', cells: ['{ins_b|usd}', '{ins_b|usd}', '{=0|usd}', '{=0|pct1}', 'On budget.'] },
        { id: 'taxes', text: 'Property taxes', cells: ['{tax_b|usd}', '{tax_b|usd}', '{=0|usd}', '{=0|pct1}', 'Billed as budgeted.'] },
        { id: 'mgmt', text: 'Management fee', cells: ['{mgmt_b|usd}', '{mgmt_a|usd}', '{=mgmt_b-mgmt_a|usd}', '{=(mgmt_b-mgmt_a)/mgmt_b|pct1}', 'Fee is a percentage of collected rent, so it moved with rent.'] },
        { id: 'admin', text: 'General and administrative', cells: ['{adm_b|usd}', '{adm_a|usd}', '{=adm_b-adm_a|usd}', '{=(adm_b-adm_a)/adm_b|pct1}', 'Fewer courier and printing charges.'] },
        { id: 'total-exp', text: 'Total operating expenses', cells: ['{exp_b|usd}', '{exp_a|usd}', '{=exp_b-exp_a|usd}', '{=(exp_b-exp_a)/exp_b|pct1}', 'See the lines above.'] },
        { id: 'noi', text: 'Net operating income', cells: ['{noi_b|usd}', '{noi_a|usd}', '{=noi_a-noi_b|usd}', '{=(noi_a-noi_b)/noi_b|pct1}', 'Below budget for the quarter.'] },
        { id: 'summary', text: 'Summary', cells: ['', '', '', '', 'Expenses were well controlled this quarter, and NOI is close to budget.'] },
      ],
    },
    issues: [
      {
        lines: ['repairs'],
        label: 'Repairs are {=rm_a-rm_b|usd} OVER budget, which is unfavourable: the variance should be {=rm_b-rm_a|usd} and the percentage {=(rm_b-rm_a)/rm_b|pct1}, so both carry the wrong sign. More work orders is a reason for the overspend, not good news.',
        category: 'sign',
      },
      {
        lines: ['utilities'],
        label: 'The utilities % is divided by the actual. Against the budget it is {=(util_b-util_a)/util_b|pct1}.',
        category: 'wrong-base',
      },
      {
        lines: ['summary'],
        label: 'Expenses are {=(exp_a-exp_b)/exp_b|pct1} over budget and NOI is {=noi_b-noi_a|usd} short. “Well controlled” and “close to budget” contradict the report’s own numbers.',
        category: 'concept',
      },
    ],
    explanation:
      'The asset manager’s job with a property manager’s report is to test it, not forward it. Recompute each variance with the convention, then read each comment against its number: here repairs ({=rm_a-rm_b|usd} over) is called favourable, one percentage uses the wrong base, and the summary describes the quarter as better than the table shows. Repairs has the wrong sign on both its dollar variance and its percentage. The other lines are fine.',
  },
  {
    id: 'asset-management-budgets-docreview-quarterly-update',
    type: 'docreview',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Review an analyst’s budget update to the owners',
    prompt: `An analyst on your asset management team drafted this mid-year budget update for the owners of a {units}-unit Escondido apartment community (illustrative figures). ${CONVENTION} Flag every statement that is wrong or misleading.`,
    tags: ['variance', 'reforecast', 'economic occupancy', 'timing variance', 'investor reporting'],
    estMinutes: 5,
    hints: ['For each variance ask: will it reverse later in the year, or is it here to stay?', 'Check what occupancy measure supports a claim about revenue, and what the reforecast adds together.'],
    vars: [
      { name: 'units', choices: [150, 176, 210] },
      { name: 'phys', choices: [0.95, 0.96, 0.97], format: 'pct1' },
      { name: 'gap', choices: [0.05, 0.06, 0.07] },
      { name: 'econ', formula: '=phys-gap', format: 'pct1' },
      { name: 'ytd_noi', min: 900000, max: 1100000, step: 10000, format: 'usd' },
      { name: 'ytd_budget', formula: '=ROUND(ytd_noi*1.04,-3)', format: 'usd' },
      { name: 'budget_full', formula: '=ROUND(ytd_budget*2.03,-3)', format: 'usd' },
      { name: 'ins_over', choices: [38000, 46000, 54000], format: 'usd' },
      { name: 'paint', choices: [60000, 75000, 90000], format: 'usd' },
      { name: 'mkt_under', choices: [12000, 15000, 18000], format: 'usd' },
    ],
    document: {
      kind: 'Budget update',
      title: 'Mid-year budget update to the owners (draft, fictional)',
      columns: ['Item', 'The draft says'],
      lines: [
        { id: 'noi', text: 'NOI, January to June', cells: ['{ytd_noi|usd} against a budget of {ytd_budget|usd}: a variance of {=ytd_noi-ytd_budget|usd}, or {=(ytd_noi-ytd_budget)/ytd_budget|pct1}.'] },
        { id: 'occupancy', text: 'Occupancy', cells: ['{phys|pct1} of units are leased, so rental revenue is tracking the budget.'] },
        { id: 'collections', text: 'Rent collected as % of potential rent at market', cells: ['{econ|pct1} for the half-year.'] },
        { id: 'insurance', text: 'Insurance: {ins_over|usd} unfavourable', cells: ['The renewal premium in March came in above budget. This is a timing difference and will reverse in the second half.'] },
        { id: 'repairs', text: 'Repairs: {paint|usd} unfavourable', cells: ['Exterior painting budgeted for September was done in May. The full-year cost is unchanged, so this is timing only.'] },
        { id: 'marketing', text: 'Marketing: {mkt_under|usd} favourable', cells: ['A leasing campaign moved from the second quarter to the third. Expect this to reverse.'] },
        { id: 'reforecast', text: 'Full-year NOI reforecast', cells: ['{ytd_noi|usd} actual to date + {budget_full|usd} full-year budget = {=ytd_noi+budget_full|usd}.'] },
        { id: 'next', text: 'Next steps', cells: ['Ask the property manager for concessions and bad debt by unit, and rebid the insurance before the next renewal.'] },
      ],
    },
    issues: [
      {
        lines: ['occupancy'],
        label: 'Physical occupancy counts units, not money. Rent collected is only {econ|pct1} of potential, so concessions, loss-to-lease or bad debt are eating revenue despite {phys|pct1} leased.',
        category: 'concept',
      },
      {
        lines: ['insurance'],
        label: 'A higher renewal premium does not reverse: the policy costs more for the rest of its year. That is a permanent variance, and it will grow, not shrink.',
        category: 'timing',
      },
      {
        lines: ['reforecast'],
        label: 'Adding the FULL-year budget to six months of actuals counts the first half twice. Reforecast = actual to date + a forecast of July to December only.',
        category: 'double-count',
      },
    ],
    explanation:
      'Owners read a budget update for two things: is the variance going to stay, and where will the year end? The painting and the marketing campaign are genuine timing differences; the insurance premium is not. Physical occupancy cannot support a claim about revenue when economic occupancy is {=(phys-econ)*100|num1} percentage points lower. And a reforecast built on the full-year budget overstates the year by roughly half the budget.',
  },

  // ---------------------------------------------------------------- calculations
  {
    id: 'asset-management-budgets-numeric-economic-occupancy',
    type: 'numeric',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Economic occupancy for the month',
    prompt:
      'A {units}-unit apartment community in Rancho Bernardo has {occupied} units leased this month (illustrative). Market rent is {market|usd} a month; leased units pay an average of {lease_rent|usd}. This month the property gave {concessions|usd} of concessions and wrote off {bad_debt|usd} of bad debt. What is economic occupancy: rent actually collected as a share of potential rent with every unit leased at market?',
    tags: ['economic occupancy', 'physical occupancy', 'concessions', 'bad debt'],
    estMinutes: 2,
    hints: ['Start from what the leased units pay, then take off what was given away or never collected.', 'Divide by potential rent: every unit, at market rent.'],
    vars: [
      { name: 'units', choices: [120, 150, 180, 210] },
      { name: 'vacant', choices: [5, 8, 11] },
      { name: 'occupied', formula: '=units-vacant' },
      { name: 'market', choices: [2600, 2750, 2900], format: 'usd' },
      { name: 'ltl', choices: [40, 50, 60] },
      { name: 'lease_rent', formula: '=market-ltl', format: 'usd' },
      { name: 'concessions', min: 12000, max: 24000, step: 500, format: 'usd' },
      { name: 'bad_debt', min: 6000, max: 12000, step: 500, format: 'usd' },
    ],
    answer: '=(occupied*lease_rent-concessions-bad_debt)/(units*market)',
    format: 'pct1',
    mistakes: [
      { formula: '=occupied/units', label: 'That is physical occupancy: it counts units, not money. Economic occupancy compares rent collected with potential rent.', category: 'concept' },
      { formula: '=(occupied*lease_rent-concessions-bad_debt)/(units*lease_rent)', label: 'Potential rent is every unit at MARKET rent. Using the lower lease rent hides the loss-to-lease.', category: 'wrong-base' },
      { formula: '=occupied*lease_rent/(units*market)', label: 'Concessions and bad debt are rent that was never collected. Take them off before dividing.', category: 'omitted' },
    ],
    explanation:
      'Collected = {occupied} x {lease_rent|usd} - {concessions|usd} - {bad_debt|usd} = {=occupied*lease_rent-concessions-bad_debt|usd}. Potential = {units} x {market|usd} = {=units*market|usd}. Economic occupancy = {=(occupied*lease_rent-concessions-bad_debt)/(units*market)|pct1}, against physical occupancy of {=occupied/units|pct1}. The gap is what vacancy statistics do not show the owner: rent below market, free months and tenants who did not pay.',
  },
  {
    id: 'asset-management-budgets-numeric-year-end-variance',
    type: 'numeric',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Timing or permanent: the year-end variance',
    prompt:
      'After {months} months, repairs at a Point Loma apartment community are {ytd_over|usd} over budget (illustrative). Of that, {timing|usd} is exterior painting that was budgeted for November but done early, so it will reverse by year end. The rest is a higher monthly run rate that you expect to continue for the rest of the year. Using the convention that a POSITIVE variance is favourable, what full-year repairs variance do you expect?',
    tags: ['timing variance', 'permanent variance', 'reforecast', 'variance'],
    estMinutes: 2,
    hints: ['Separate the part that reverses from the part that keeps happening.', 'The part that keeps happening has only run for the months so far, so it needs scaling to a full year.', 'Run-rate overspend = over to date less the timing part; scale it by 12 / months so far. An overspend is a negative variance.'],
    vars: [
      { name: 'months', choices: [8, 9] },
      { name: 'ytd_over', min: 30000, max: 60000, step: 1000, format: 'usd' },
      { name: 'share', choices: [0.4, 0.5, 0.6] },
      { name: 'timing', formula: '=ROUND(ytd_over*share,-3)', format: 'usd' },
    ],
    answer: '=-(ytd_over-timing)*12/months',
    format: 'usd',
    mistakes: [
      { formula: '=-ytd_over*12/months', label: 'The painting is a timing difference: the November budget will catch up with it. Annualise only the run-rate part.', category: 'timing' },
      { formula: '=-(ytd_over-timing)', label: 'The run-rate overspend keeps going for the rest of the year. Scale it to twelve months: x 12 / months so far.', category: 'omitted' },
      { formula: '=-ytd_over', label: 'That is today’s variance. The question is the year end: remove the timing part, then annualise the rest.', category: 'concept' },
      { formula: '=(ytd_over-timing)*12/months', label: 'Spending more than budget is unfavourable, so the variance is negative.', category: 'sign' },
    ],
    explanation:
      'Run-rate overspend to date = {ytd_over|usd} - {timing|usd} = {=ytd_over-timing|usd} over {months} months. Over twelve months that is {=(ytd_over-timing)*12/months|usd}, so the expected full-year variance is {=-(ytd_over-timing)*12/months|usd}. The headline year-to-date figure overstates the problem in one way (the painting reverses) and understates it in another (the run rate keeps going).',
  },
  {
    id: 'asset-management-budgets-estimate-variance-pct',
    type: 'estimate',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Estimate a variance percentage',
    prompt:
      'Repairs and maintenance at a Kearny Mesa apartment community, January to September: budget {budget|usd}, actual {actual|usd} (illustrative). Using the convention that a POSITIVE variance is favourable and % is measured against budget, estimate the variance %, then work it out.',
    tags: ['variance', 'mental math', 'budget'],
    estMinutes: 1.5,
    hints: ['Is spending more than budget good or bad news? That gives the sign.'],
    vars: [
      { name: 'budget', min: 180000, max: 260000, step: 1000, format: 'usd' },
      { name: 'inc', choices: [0.06, 0.09, 0.12, 0.15] },
      { name: 'actual', formula: '=ROUND(budget*(1+inc),-2)', format: 'usd' },
    ],
    answer: '=(budget-actual)/budget',
    format: 'pct1',
    ballpark: 0.1,
    mistakes: [
      { formula: '=(budget-actual)/actual', label: 'Measure the percentage against the budget, not against the actual.', category: 'wrong-base' },
    ],
    shortcut: 'Round both to the nearest ten thousand, take the difference, and divide by the budget: an overspend of about 20 on a budget of about 200 is about 10%. Then put the minus sign on, because it is an overspend.',
    explanation:
      'Variance = {budget|usd} - {actual|usd} = {=budget-actual|usd}. As a % of budget: {=(budget-actual)/budget|pct1}. Negative, because spending more than planned is bad news for the owner.',
  },
  {
    id: 'asset-management-budgets-formula-next-year-budget',
    type: 'formula',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Next year’s budget line in one formula',
    prompt:
      'Build next year’s repairs budget for a 96-unit Pacific Beach apartment community in one formula (illustrative figures). Start from this year’s reforecast, take out this year’s one-time items, grow the rest by the expected cost growth, and add the known new item, which is already priced in next year’s dollars.',
    tags: ['budget', 'annual budget', 'normalising'],
    estMinutes: 2,
    hints: ['Which parts of this year’s cost will happen again next year?', 'Recurring cost = reforecast - one-time items. Grow that, then add the new item as it is.'],
    workbook: {
      sheets: [
        sheet(
          'Budget',
          {
            A1: title('Next year’s repairs budget: 96 apartments, Pacific Beach (illustrative)'),
            A3: label('This year’s repairs, reforecast'),
            B3: input(184000, 'usd', [150000, 220000, 1000]),
            A4: label('Of which: one-time items this year (storm damage)'),
            B4: input(23000, 'usd', [10000, 35000, 1000]),
            A5: label('Expected cost growth next year (illustrative)'),
            B5: input(0.04, 'pct1', [0.03, 0.06, 0.005]),
            A6: label('New pest-control contract next year (next year’s dollars)'),
            B6: input(18000, 'usd', [14000, 30000, 1000]),
            A8: label('Next year’s repairs budget'),
            B8: target('=(B3-B4)*(1+B5)+B6', 'usd'),
          },
          { A: 400, B: 130 },
        ),
      ],
    },
    mistakes: [
      { label: 'The storm damage will not recur. Take one-time items out before growing the base.', category: 'concept', cells: { B8: '=B3*(1+B5)+B6' } },
      { label: 'Add the new pest-control contract: it is a known cost next year that this year’s figures do not include.', category: 'omitted', cells: { B8: '=(B3-B4)*(1+B5)' } },
      { label: 'The new contract is already priced in next year’s dollars. Growing it again overstates it.', category: 'double-count', cells: { B8: '=(B3-B4+B6)*(1+B5)' } },
      { label: 'Multiplying by the growth rate gives only the increase. Multiply by (1 + growth) to get next year’s cost.', category: 'arithmetic', cells: { B8: '=(B3-B4)*B5+B6' } },
    ],
    explanation:
      'A budget line is built from what will recur, adjusted for what will change. This year’s actual is the starting point only after one-time items come out; growth applies to the recurring base; known new items go in at their own price. Each step is a line the property manager should be able to explain when the asset manager reviews the budget.',
  },
  {
    id: 'asset-management-budgets-mcq-timing-variance',
    type: 'mcq',
    level: 1,
    topic: 'asset-management-budgets',
    title: 'Which variance is only timing?',
    prompt: 'At the end of June, four expense lines at a Hillcrest apartment community are over budget. Which overspend is most likely a timing difference that will reverse by year end?',
    tags: ['timing variance', 'permanent variance', 'budget'],
    estMinutes: 1,
    hints: ['A timing difference is money spent earlier (or later) than budgeted, with the same total for the year.'],
    correct: { text: 'Roof repairs budgeted for October were done in April to get ahead of the rainy season, at the budgeted cost.' },
    distractors: [
      { text: 'The insurance renewal in March came in higher than the budgeted premium.', why: 'The higher premium applies for the whole policy year. It does not reverse; it is a permanent variance.', category: 'timing' },
      { text: 'A new water rate took effect in January.', why: 'A higher rate applies every month from now on. The variance will grow, not reverse.', category: 'timing' },
      { text: 'Turnover was higher than planned, so more units needed paint and cleaning.', why: 'Those turns have happened and will not be undone. Unless turnover drops below plan later, the overspend stays.', category: 'timing' },
    ],
    explanation:
      'Separating timing from permanent variances is what turns a variance report into a forecast. Timing differences need a note, not action. Permanent ones change the year-end number, and run-rate ones (rates, premiums, wages) keep growing every month until something is done about them.',
  },
]);
