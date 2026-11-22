/**
 * Commercial Leases & ARGUS: market leasing assumptions (subtopic argus-mla).
 * Arithmetic and conventions on illustrative figures; every convention is stated in the question.
 * Worked examples: argus-ex-mla, argus-ex-rollover and argus-ex-renewal-rent in spec-data.ts.
 * The timing conventions match the lease engine (src/leases/engine.ts): downtime and free rent fall
 * inside the rollover year, and the commission is a % of first-year rent x term.
 */
import { across, header, input, label, note, sheet, solved, target, title, total } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ blended MLA table

const BLEND = (row: number, format: Parameters<typeof target>[1]) => target(`=$B$3*C${row}+(1-$B$3)*B${row}`, format);
const BACKWARDS = (row: number) => `=$B$3*B${row}+(1-$B$3)*C${row}`;

const MLA_TABLE = {
  sheets: [
    sheet(
      'MLA',
      {
        A1: title('Market leasing assumptions: renewal vs. new tenant (illustrative)'),
        A3: label('Renewal probability'),
        B3: input(0.65, 'pct', [0.4, 0.85, 0.05]),
        A4: label('Market rent when the lease rolls ($/SF/yr)'),
        B4: input(46, 'usd2', [40, 52, 0.5]),
        B6: header('New tenant'),
        C6: header('Renewal'),
        D6: header('Blended'),
        A7: label('Downtime (months)'),
        B7: input(9, 'num1', [6, 12, 1]),
        C7: input(0, 'num1', false),
        D7: BLEND(7, 'num2'),
        A8: label('Free rent (months)'),
        B8: input(6, 'num1', [3, 8, 1]),
        C8: input(2, 'num1', [0, 3, 1]),
        D8: BLEND(8, 'num2'),
        A9: label('TI allowance ($/SF)'),
        B9: input(45, 'usd2', [30, 60, 1]),
        C9: input(15, 'usd2', [5, 25, 1]),
        D9: BLEND(9, 'usd2'),
        A10: label('Leasing commission (% of rent)'),
        B10: input(0.06, 'pct1', [0.045, 0.065, 0.005]),
        C10: input(0.03, 'pct1', [0.02, 0.035, 0.005]),
        D10: BLEND(10, 'pct2'),
        A11: label('Rent as a share of market'),
        B11: input(1, 'pct', false),
        C11: input(0.95, 'pct', [0.9, 1, 0.01]),
        D11: BLEND(11, 'pct1'),
        A13: total('Blended rent at rollover ($/SF/yr)'),
        B13: target('=B4*D11', 'usd2', { bold: true, border: 'top' }),
        A15: note('Illustrative figures. A renewing tenant has no downtime.'),
      },
      { A: 320, B: 110, C: 110, D: 110 },
    ),
  ],
};
const MLA_EDGES = [{ B3: 0 }, { B3: 1 }];

// ------------------------------------------------------------------ one suite through expiry

const YEAR_COLS = ['C', 'D', 'E', 'F', 'G', 'H'];
const ROLL_COLS = ['E', 'F', 'G', 'H']; // the columns that are the rollover year in some tested scenario
const rowCells = (cols: string[], make: (c: string, prev: string) => string) =>
  Object.fromEntries(cols.map((c) => [`${c}`, make(c, String.fromCharCode(c.charCodeAt(0) - 1))]));
const rentFormula = (c: string, prev: string, wrong: { noGrowth?: boolean; earlyBump?: boolean } = {}) =>
  `=IF(${c}18<=$B$6,$B$4*(1+$B$5)^${wrong.earlyBump ? `${c}18` : `(${c}18-1)`},IF(${c}18=$B$6+1,$B$10*${wrong.noGrowth ? '$B$8' : `${c}19`},${prev}20*(1+$B$16)))`;
const cellsFor = (row: number, cols: string[], make: (c: string, prev: string) => string) =>
  Object.fromEntries(Object.entries(rowCells(cols, make)).map(([c, f]) => [`${c}${row}`, f]));

const SUITE = {
  sheets: [
    sheet(
      'Suite',
      {
        A1: title('One suite through expiry and re-leasing (illustrative)'),
        A3: label('Suite area (SF)'),
        B3: input(10000, 'int', [6000, 15000, 500]),
        A4: label('In-place rent, year 1 ($/SF/yr)'),
        B4: input(40, 'usd2', [34, 46, 0.5]),
        A5: label('In-place annual escalation'),
        B5: input(0.03, 'pct1', [0.025, 0.04, 0.005]),
        A6: label('In-place lease expires at the end of year'),
        B6: input(3, 'general', false),
        A8: label('Market rent, year 1 ($/SF/yr)'),
        B8: input(44, 'usd2', [38, 50, 0.5]),
        A9: label('Market rent growth'),
        B9: input(0.03, 'pct1', [0.02, 0.04, 0.005]),
        A10: label('Blended rent as a share of market'),
        B10: input(0.9675, 'pct2', [0.94, 1, 0.0025]),
        A11: label('Blended downtime (months)'),
        B11: input(3.15, 'num2', [2, 5, 0.05]),
        A12: label('Blended free rent (months)'),
        B12: input(3.4, 'num2', [2, 5, 0.1]),
        A13: label('Blended TI ($/SF)'),
        B13: input(25.5, 'usd2', [15, 35, 0.5]),
        A14: label('Blended commission (% of first-year rent x term)'),
        B14: input(0.0405, 'pct2', [0.03, 0.05, 0.0025]),
        A15: label('New lease term (years)'),
        B15: input(5, 'int', false),
        A16: label('New lease annual escalation'),
        B16: input(0.03, 'pct1', [0.025, 0.04, 0.005]),
        A18: label('Year'),
        ...Object.fromEntries(YEAR_COLS.map((c, i) => [`${c}18`, input(i + 1, 'general', false)])),
        A19: label('Market rent ($/SF/yr)'),
        ...across('C19', 6, target('=$B$8*(1+$B$9)^(C18-1)', 'usd2')),
        A20: label('Rent ($/SF/yr)'),
        ...Object.fromEntries(YEAR_COLS.map((c) => [`${c}20`, target(rentFormula(c, String.fromCharCode(c.charCodeAt(0) - 1)), 'usd2')])),
        A21: label('Months of rent collected'),
        ...across('C21', 6, target('=IF(C18=$B$6+1,12-$B$11-$B$12,12)', 'num2')),
        A22: label('Base rent collected'),
        ...across('C22', 6, target('=C20*C21/12*$B$3', 'usd')),
        A23: label('Tenant improvements'),
        ...across('C23', 6, target('=IF(C18=$B$6+1,$B$13*$B$3,0)', 'usd')),
        A24: label('Leasing commission'),
        ...across('C24', 6, target('=IF(C18=$B$6+1,$B$14*C20*$B$3*$B$15,0)', 'usd')),
        // years 1 and 2 are never the rollover year in any tested scenario, so these cells are always 12 or 0
        ...Object.fromEntries(['C', 'D'].map((c) => [`${c}21`, target(`=IF(${c}18=$B$6+1,12-$B$11-$B$12,12)`, 'num2', { allowConstant: true })])),
        ...Object.fromEntries(['C', 'D'].map((c) => [`${c}23`, target(`=IF(${c}18=$B$6+1,$B$13*$B$3,0)`, 'usd', { allowConstant: true })])),
        ...Object.fromEntries(['C', 'D'].map((c) => [`${c}24`, target(`=IF(${c}18=$B$6+1,$B$14*${c}20*$B$3*$B$15,0)`, 'usd', { allowConstant: true })])),
        A25: total('Cash flow from the suite'),
        ...across('C25', 6, target('=C22-C23-C24', 'usd', { bold: true, border: 'top' })),
        A27: total('Total cash flow, six years'),
        B27: target('=SUM(C25:H25)', 'usd', { bold: true }),
        A29: note('Illustrative figures. Downtime and free rent fall in the rollover year; TI and the commission are paid then too.'),
      },
      { A: 330, B: 110, C: 105, D: 105, E: 105, F: 105, G: 105, H: 105 },
    ),
  ],
};

export const ITEMS = categoryItems('argus', [
  // ---------------------------------------------------------------- sheet builds
  {
    id: 'argus-mla-grid-blended-table',
    type: 'grid',
    level: 2,
    topic: 'argus-mla',
    title: 'Blend the market leasing assumptions',
    prompt:
      'When a lease expires, lease-by-lease software does not know whether the tenant will stay, so it blends the two outcomes by the renewal probability. Fill in the blended column for this Sorrento Mesa office suite (illustrative figures), then the blended rent at rollover. Blended value = renewal probability x renewal value + (1 - renewal probability) x new-tenant value.',
    tags: ['market leasing assumptions', 'renewal probability', 'blended assumptions', 'expected value'],
    estMinutes: 5,
    hints: [
      'Each blended figure is a weighted average of the two columns. Which column gets the renewal probability?',
      'Blended = probability x renewal + (1 - probability) x new tenant. Anchor the probability with $ and fill down.',
      'Blended rent = market rent x the blended share of market.',
    ],
    workbook: MLA_TABLE,
    edgeCases: MLA_EDGES,
    mistakes: [
      {
        label: 'The weights are the wrong way round. The renewal probability belongs on the RENEWAL column; the new-tenant column gets 1 - probability.',
        category: 'concept',
        cells: Object.fromEntries([7, 8, 9, 10, 11].map((r) => [`D${r}`, BACKWARDS(r)])),
      },
      { label: 'Downtime happens only if the tenant leaves. Weight the new-tenant downtime by 1 - renewal probability.', category: 'concept', cells: { D7: '=B7' } },
      {
        label: 'A plain average assumes a 50% chance of renewal. Weight each column by its probability.',
        category: 'concept',
        cells: Object.fromEntries([7, 8, 9, 10, 11].map((r) => [`D${r}`, `=(B${r}+C${r})/2`])),
      },
      { label: 'A renewing tenant pays a share of market. Use the BLENDED share: market rent x D11.', category: 'omitted', cells: { B13: '=B4' } },
    ],
    explanation:
      'Blending turns two possible futures into one set of expected assumptions: if the tenant renews there is no downtime and smaller concessions; if it leaves there are months without rent and a bigger package for the new tenant. Weighting by the renewal probability gives the expected cost of the expiry. At a probability of 0 the blend is the new-tenant column; at 1 it is the renewal column.',
  },
  {
    id: 'argus-mla-errorhunt-blended-table',
    type: 'errorhunt',
    level: 2,
    topic: 'argus-mla',
    title: 'Fix the blended assumptions',
    prompt:
      'A colleague blended the market leasing assumptions for this Sorrento Mesa suite (illustrative figures): blended value = renewal probability x renewal value + (1 - renewal probability) x new-tenant value. Three things are wrong. Find them and fix them.',
    tags: ['market leasing assumptions', 'renewal probability', 'error hunt'],
    estMinutes: 5,
    hints: ['Set the renewal probability to 100% in your head: which column should the blend equal?', 'Check every blended row the same way, and then the rent at rollover.'],
    workbook: MLA_TABLE,
    edgeCases: MLA_EDGES,
    bugs: [
      {
        label: 'The probability is applied backwards: the renewal probability is on the new-tenant column. Blended = $B$3 x renewal + (1 - $B$3) x new tenant.',
        category: 'concept',
        cells: Object.fromEntries([7, 9, 10, 11].map((r) => [`D${r}`, BACKWARDS(r)])),
      },
      { label: 'Free rent is a plain average of the two columns, as if renewal were a coin toss. Weight it by the probability like the other rows.', category: 'concept', cells: { D8: '=(B8+C8)/2' } },
      { label: 'The rent at rollover uses the new-tenant share (100% of market). Use the blended share: B4 x D11.', category: 'wrong-base', cells: { B13: '=B4*B11' } },
    ],
    explanation:
      'Backwards weighting is the classic MLA error, and it is easy to miss because the blended numbers still sit between the two columns. Here it makes a likely renewal look like a likely departure: more downtime, bigger TI and commissions, and a lower value. Testing the extremes (probability 0 and 1) is the quickest check.',
  },
  {
    id: 'argus-mla-grid-suite-rollover',
    type: 'grid',
    level: 2,
    topic: 'argus-mla',
    title: 'One suite through expiry and re-leasing',
    prompt:
      'Project six years of cash flow for one Kearny Mesa office suite (illustrative figures). The in-place lease runs to the end of the year shown, escalating each year from year 2. In the next year the space rolls: it re-leases at the blended share of that year’s market rent, and the blended downtime and free rent both fall in that rollover year, as do the blended TI and the commission (% of the new lease’s first-year rent x its term). The new rent escalates from the year after the rollover. Market rent grows from year 1.',
    tags: ['market leasing assumptions', 'rollover', 'downtime', 'lease-by-lease', 'IF'],
    estMinutes: 10,
    hints: [
      'Each row needs one formula that tests the year: in place (year <= expiry), the rollover year (expiry + 1), or after.',
      'Rent in the rollover year = blended share x that year’s market rent; after it, last year’s rent x (1 + new escalation). Months collected = 12 - downtime - free rent in the rollover year only.',
      'TI = blended TI x area, and commission = rate x rollover-year rent x area x term, both only in the rollover year. Cash flow = rent collected - TI - commission.',
    ],
    workbook: SUITE,
    tolerance: { abs: 1 },
    edgeCases: [{ B6: 2 }, { B6: 4 }, { B6: 5 }],
    mistakes: [
      {
        label: 'The new lease starts at the market rent of the ROLLOVER year, not today’s: market rent grows until then.',
        category: 'timing',
        cells: cellsFor(20, ROLL_COLS, (c, p) => rentFormula(c, p, { noGrowth: true })),
      },
      {
        label: 'The in-place rent escalates one year too early. Year 1 is the starting rent: the exponent is year - 1.',
        category: 'timing',
        cells: cellsFor(20, ['C', 'D', 'E', 'F', 'G'], (c, p) => rentFormula(c, p, { earlyBump: true })),
      },
      { label: 'Free rent also falls in the rollover year: months collected = 12 - downtime - free rent.', category: 'omitted', cells: cellsFor(21, ROLL_COLS, (c) => `=IF(${c}18=$B$6+1,12-$B$11,12)`) },
      {
        label: 'The commission is a percentage of first-year rent times the whole term, not one year’s rent.',
        category: 'incomplete',
        cells: cellsFor(24, ROLL_COLS, (c) => `=IF(${c}18=$B$6+1,$B$14*${c}20*$B$3,0)`),
      },
      { label: 'TI and commissions are costs: subtract them from the rent collected.', category: 'sign', cells: cellsFor(25, ROLL_COLS, (c) => `=${c}22+${c}23+${c}24`) },
    ],
    explanation:
      'This is what lease-by-lease software does for every suite: in-place rent until expiry, then the blended rollover. The rollover year carries the downtime, free rent, TI and commission all at once, which is why a cash flow dips when a large lease expires even if the new rent is higher. Change the expiry year and the dip moves with it.',
  },
  {
    id: 'argus-mla-predict-longer-downtime',
    type: 'predict',
    level: 2,
    topic: 'argus-mla',
    title: 'Downtime lengthens three months',
    prompt: 'Here is a finished six-year cash flow for one suite that rolls in year 4. Look at the rollover year and the six-year total.',
    tags: ['market leasing assumptions', 'downtime', 'sensitivity'],
    estMinutes: 2,
    hints: ['What does one month of downtime cost at the new rent?', 'Only the rollover year changes; compare that cost with the six-year total.'],
    workbook: solved(SUITE),
    output: { cell: 'B27', label: 'Total cash flow, six years', format: 'usd' },
    shock: { cell: 'B11', label: 'Blended downtime rises by 3 months (a softer leasing market)', add: 3 },
    measure: 'pct',
    explanation:
      'Three more months of downtime cost three months of the new rent on the whole suite, all in the rollover year: here a little over a quarter of a year’s rent. Against six years of cash flow that is a fall of roughly 5%, a little more or less depending on how the new rent compares with the in-place rents. TI and commissions do not change, so nothing offsets it.',
    trap: 'It is not 3 months out of 72, spread thin. All three months are lost at once, in the rollover year, at the new rent: about a quarter of a year’s rent, which is a bigger share of the six-year total than it sounds.',
  },

  // ---------------------------------------------------------------- formula, calculations, multiple choice
  {
    id: 'argus-mla-formula-blended-downtime',
    type: 'formula',
    level: 2,
    topic: 'argus-mla',
    title: 'Blended downtime',
    prompt: 'Write one formula for the blended downtime of an expiring office lease: the expected months of vacancy, weighting each outcome by its probability. (Illustrative figures.)',
    tags: ['market leasing assumptions', 'downtime', 'renewal probability'],
    estMinutes: 1.5,
    hints: ['If the tenant renews, how long is the space empty? If it leaves?', 'Blended = probability x renewal downtime + (1 - probability) x new-tenant downtime.'],
    workbook: {
      sheets: [
        sheet(
          'Downtime',
          {
            A1: title('Blended downtime (illustrative)'),
            A3: label('Renewal probability'),
            B3: input(0.7, 'pct', [0.5, 0.85, 0.05]),
            A4: label('Downtime if the tenant leaves (months)'),
            B4: input(9, 'num1', [6, 12, 1]),
            A5: label('Downtime if the tenant renews (months)'),
            B5: input(0, 'num1', false),
            A7: label('Blended downtime (months)'),
            B7: target('=B3*B5+(1-B3)*B4', 'num2'),
          },
          { A: 280, B: 110 },
        ),
      ],
    },
    mistakes: [
      { label: 'The weights are backwards: the long downtime happens only when the tenant LEAVES, which has probability 1 - renewal probability.', category: 'concept', cells: { B7: '=B3*B4+(1-B3)*B5' } },
      { label: 'That assumes the tenant always leaves. Weight the downtime by the chance it does: 1 - renewal probability.', category: 'concept', cells: { B7: '=B4' } },
      { label: 'A plain average assumes a 50% chance of renewal. Weight by the actual probability.', category: 'concept', cells: { B7: '=(B4+B5)/2' } },
    ],
    explanation: 'Blended downtime = p x renewal downtime + (1 - p) x new-tenant downtime. With a high renewal probability the model expects only a fraction of the months the space would sit empty if the tenant left: not a forecast of what will happen, but the expected cost of the uncertainty.',
  },
  {
    id: 'argus-mla-numeric-blended-renewal-rent',
    type: 'numeric',
    level: 2,
    topic: 'argus-mla',
    title: 'Blended rent at rollover',
    prompt:
      'A tenant’s lease in UTC expires next year, when market rent will be {market|usd2} per SF per year (illustrative). If the tenant renews ({prob|pct} likely), it pays {renew|pct} of market; a new tenant would pay market. What blended rent should the model use at rollover?',
    tags: ['market leasing assumptions', 'renewal probability', 'blended rent'],
    estMinutes: 2,
    hints: ['Two outcomes, two rents. Weight each by its probability.', 'Blended = probability x renewal rent + (1 - probability) x market rent.'],
    vars: [
      { name: 'prob', choices: [0.6, 0.7, 0.8], format: 'pct' },
      { name: 'renew', choices: [0.9, 0.92], format: 'pct' },
      { name: 'market', choices: [42, 45, 48], format: 'usd2' },
    ],
    answer: '=prob*renew*market+(1-prob)*market',
    format: 'usd2',
    unit: 'per SF per year',
    mistakes: [
      { formula: '=prob*market+(1-prob)*renew*market', label: 'The weights are backwards: the renewal discount applies with the RENEWAL probability, {prob|pct}.', category: 'concept' },
      { formula: '=market', label: 'That ignores the renewal discount, which applies {prob|pct} of the time.', category: 'omitted' },
      { formula: '=renew*market', label: 'That assumes the tenant certainly renews. A new tenant ({=1-prob|pct} likely) pays full market.', category: 'concept' },
    ],
    explanation:
      'Renewal rent = {renew|pct} x {market|usd2} = {=renew*market|usd2}. Blended = {prob|pct} x {=renew*market|usd2} + {=1-prob|pct} x {market|usd2} = {=prob*renew*market+(1-prob)*market|usd2}, or {=prob*renew+(1-prob)|pct1} of market.',
  },
  {
    id: 'argus-mla-numeric-rollover-cost',
    type: 'numeric',
    level: 2,
    topic: 'argus-mla',
    title: 'What one lease rolling costs',
    prompt:
      'A {sf|int} SF lease in Carlsbad expires; market rent at rollover is {market|usd2} per SF per year and the next lease is 5 years (illustrative figures). If the tenant leaves: {down} months of downtime, TI of {ti_new|usd2} per SF, a 6% commission. If it renews: no downtime, TI of {ti_renew|usd2}, a 3% commission. The renewal probability is {prob|pct}. Commissions are a percentage of market rent x area x term. Using blended assumptions, what does the rollover cost: rent lost to downtime, plus TI, plus commission?',
    tags: ['market leasing assumptions', 'rollover', 'downtime', 'TI', 'leasing commissions'],
    estMinutes: 3,
    hints: [
      'Blend each assumption first: downtime (1 - p) x months; TI and commission p x renewal + (1 - p) x new.',
      'Lost rent = area x market rent x blended downtime / 12.',
      'Cost = lost rent + area x blended TI + blended commission x area x market rent x 5.',
    ],
    vars: [
      { name: 'sf', choices: [8000, 10000, 12500], format: 'int' },
      { name: 'market', choices: [42, 45, 48], format: 'usd2' },
      { name: 'prob', choices: [0.6, 0.7], format: 'pct' },
      { name: 'down', choices: [6, 9, 12] },
      { name: 'ti_new', choices: [40, 50], format: 'usd2' },
      { name: 'ti_renew', choices: [10, 15], format: 'usd2' },
      { name: 'blend_down', formula: '=(1-prob)*down', format: 'num2' },
      { name: 'blend_ti', formula: '=prob*ti_renew+(1-prob)*ti_new', format: 'usd2' },
      { name: 'blend_lc', formula: '=prob*0.03+(1-prob)*0.06', format: 'pct2' },
    ],
    answer: '=sf*market*blend_down/12+sf*blend_ti+blend_lc*sf*market*5',
    format: 'usd',
    mistakes: [
      { formula: '=sf*market*down/12+sf*ti_new+0.06*sf*market*5', label: 'Those are the costs if the tenant LEAVES. Blend each one with the renewal outcome by the {prob|pct} renewal probability.', category: 'concept' },
      {
        formula: '=sf*market*prob*down/12+sf*(prob*ti_new+(1-prob)*ti_renew)+(prob*0.06+(1-prob)*0.03)*sf*market*5',
        label: 'The probabilities are backwards: the renewal probability goes with the RENEWAL assumptions.',
        category: 'concept',
      },
      { formula: '=sf*blend_ti+blend_lc*sf*market*5', label: 'Downtime is part of the cost: the months without rent while the space is re-let.', category: 'omitted' },
    ],
    explanation:
      'Blended: downtime {blend_down|num2} months, TI {blend_ti|usd2}, commission {blend_lc|pct2}. Lost rent {=sf*market*blend_down/12|usd} + TI {=sf*blend_ti|usd} + commission {=blend_lc*sf*market*5|usd} = {=sf*market*blend_down/12+sf*blend_ti+blend_lc*sf*market*5|usd}. That is the expected cost; if the tenant actually leaves it is {=sf*market*down/12+sf*ti_new+0.06*sf*market*5|usd}.',
  },
  {
    id: 'argus-mla-mcq-market-rent-at-expiry',
    type: 'mcq',
    level: 2,
    topic: 'argus-mla',
    title: 'Market rent when the lease rolls',
    prompt:
      'Market rent for a Kearny Mesa suite is {market|usd2} per SF per year today, in year 1, and grows {growth|pct1} a year (illustrative). The in-place lease expires at the end of year {expiry}, and the space re-leases at the start of year {=expiry+1}. Which market rent applies to the new lease?',
    tags: ['market leasing assumptions', 'market rent growth', 'compounding'],
    estMinutes: 1.5,
    hints: ['How many years of growth happen between year 1 and the rollover year? Count them.'],
    vars: [
      { name: 'market', choices: [40, 44, 48], format: 'usd2' },
      { name: 'growth', choices: [0.025, 0.03, 0.035], format: 'pct1' },
      { name: 'expiry', choices: [3, 4, 5] },
    ],
    format: 'usd2',
    correct: { formula: '=market*(1+growth)^expiry' },
    distractors: [
      { formula: '=market*(1+growth)^(expiry-1)', why: 'One year of growth short: from year 1 to year {=expiry+1} there are {expiry} years of growth.', category: 'timing' },
      { formula: '=market', why: 'Market rent keeps growing until the lease rolls. Today’s rent is not the rollover rent.', category: 'timing' },
      { formula: '=market*(1+growth*expiry)', why: 'Growth compounds: (1 + growth)^years, not 1 + growth x years.', category: 'concept' },
    ],
    explanation:
      'From year 1 to year {=expiry+1} market rent grows {expiry} times: {market|usd2} x (1 + {growth|pct1})^{expiry} = {=market*(1+growth)^expiry|usd2}. Lease-by-lease models grow market rent to each lease’s rollover date, which is why later expiries re-lease at higher rents.',
  },
  {
    id: 'argus-mla-mcq-rollover-dip',
    type: 'mcq',
    level: 2,
    topic: 'argus-mla',
    title: 'Why the cash flow dips in a rollover year',
    prompt: 'A lease-by-lease cash flow for an office building shows a sharp dip in year 3, then a recovery in year 4 to a higher level than year 2. The largest tenant’s lease expires at the end of year 2. What explains the pattern?',
    tags: ['market leasing assumptions', 'rollover', 'cash flow'],
    estMinutes: 1,
    hints: ['List everything that happens to that suite in the year after its lease ends.'],
    correct: { text: 'In year 3 the suite carries blended downtime and free rent (less rent), plus TI and commissions (costs); from year 4 it collects a full year at the new, higher market-based rent.' },
    distractors: [
      { text: 'Market rent falls in year 3 and recovers in year 4.', why: 'Market rent usually grows steadily in these models. The dip comes from the rollover itself, not from the market.', category: 'concept' },
      { text: 'General vacancy is charged twice in year 3.', why: 'That would be a modelling error. A dip in the year after a large expiry is the normal rollover effect.', category: 'concept' },
      { text: 'Expense recoveries stop permanently when the lease expires.', why: 'Recoveries pause during downtime and restart with the new lease; they do not stop for good.', category: 'concept' },
    ],
    explanation:
      'The rollover year is where a lease-by-lease model concentrates the cost of an expiry: lost rent during downtime and free rent, and the TI and commission for the next lease. Recognising that pattern is one of the first things an analyst checks when reading a cash flow report.',
  },

  // ---------------------------------------------------------------- concepts
  {
    id: 'argus-mla-flashcard-what-is-mla',
    type: 'flashcard',
    level: 2,
    topic: 'argus-mla',
    title: 'What a market leasing assumption is',
    prompt: 'In lease-by-lease software, what is a market leasing assumption (MLA), and what does it contain?',
    tags: ['market leasing assumptions'],
    estMinutes: 0.5,
    answer:
      'The package of assumptions applied when a lease expires (or to space that is vacant): market rent and how it grows, the term of the next lease and its escalations, the renewal probability, downtime if the tenant leaves, free rent, TI and leasing commissions for new and renewal leases, and the recovery structure of the next lease. The software blends the renewal and new-tenant outcomes by the renewal probability and applies the result at each expiry.',
    explanation: 'Small changes to an MLA move every rollover in the model at once, so it is the first place to look when two valuations of the same building disagree.',
  },
  {
    id: 'argus-mla-flashcard-second-generation',
    type: 'flashcard',
    level: 2,
    topic: 'argus-mla',
    title: 'Speculative and second-generation leases',
    prompt: 'What is a speculative (second-generation) lease in a lease-by-lease model, and why does its term matter?',
    tags: ['market leasing assumptions', 'speculative lease', 'lease term'],
    estMinutes: 0.5,
    answer:
      'It is the assumed next lease after an existing one expires: not signed, but generated by the model from the market leasing assumptions (market rent, term, concessions). Its term decides when that space rolls AGAIN: a 5-year speculative lease on a suite expiring in year 2 creates another rollover in year 7, with its own downtime, TI and commissions. In a long hold, the speculative leases can drive more of the value than the leases in place today.',
    explanation: 'Second-generation space has already been built out, so the TI for the next tenant is often lower than for first-generation (new, unfinished) space. Models usually reflect that in the MLA.',
  },
]);
