/**
 * Commercial Leases & ARGUS: rent rolls and lease abstracts (subtopic argus-rentroll).
 * Arithmetic and conventions on illustrative figures; every convention is stated in the question.
 * Worked example: argus-ex-rent-roll in spec-data.ts.
 */
import { across, down, fill, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

/** The eight suites of the rent roll: suite, tenant, SF, rent ($/SF/yr), expiry year (null = vacant). */
const SUITES: [string, string, number, number, number | null][] = [
  ['100', 'Pacific Biotech', 12400, 42, 2029],
  ['110', 'Harbor Legal', 3200, 45, 2027],
  ['200', 'Torrey Analytics', 8600, 43.5, 2031],
  ['210', 'Vacant', 4100, 40, null],
  ['220', 'Mesa Engineering', 5800, 41, 2028],
  ['300', 'Coastline Capital', 9900, 46, 2030],
  ['310', 'Kearny Insurance', 2700, 44, 2027],
  ['320', 'Sorrento Labs', 6300, 42.5, 2029],
];
const YEARS = [2027, 2028, 2029, 2030, 2031];

function rollCells() {
  const cells: Record<string, ReturnType<typeof input>> = {};
  SUITES.forEach(([suite, tenant, sf, rent, expiry], i) => {
    const r = 4 + i;
    cells[`A${r}`] = label(suite);
    cells[`B${r}`] = input(tenant);
    cells[`C${r}`] = input(sf, 'int', [Math.round(sf * 0.7), Math.round(sf * 1.3), 100]);
    cells[`D${r}`] = input(rent, 'usd2', [rent - 4, rent + 4, 0.5]);
    cells[`E${r}`] = expiry === null ? label('none') : input(expiry, 'general', { choices: YEARS });
  });
  YEARS.forEach((y, i) => {
    cells[`${'BCDEF'[i]}24`] = input(y, 'general', false);
  });
  return cells;
}

/** Fill a formula down rows 4 to 11, leaving out the vacant suite's row 7, where the wrong formula can never differ. */
function fillExceptVacant(start: string, formula: string) {
  const cells = fill(start, 8, formula, 'down');
  delete cells[`${start[0]}7`];
  return cells;
}

const ROLL = {
  sheets: [
    sheet(
      'RentRoll',
      {
        A1: title('Rent roll: office building, Sorrento Mesa (illustrative)'),
        A3: header('Suite', 'left'),
        B3: header('Tenant', 'left'),
        C3: header('SF'),
        D3: header('Rent $/SF/yr'),
        E3: header('Expires'),
        F3: header('Annual rent'),
        G3: header('Years left'),
        ...rollCells(),
        ...down('F4', 8, target('=IF(B4="Vacant",0,C4*D4)', 'usd')),
        ...down('G4', 8, target('=IF(B4="Vacant",0,E4-$B$14+1)', 'int')),
        // suite 210 stays vacant in every tested scenario, so its two cells are always 0
        F7: target('=IF(B7="Vacant",0,C7*D7)', 'usd', { allowConstant: true }),
        G7: target('=IF(B7="Vacant",0,E7-$B$14+1)', 'int', { allowConstant: true }),
        A13: header('Summary', 'left'),
        A14: label('Current year'),
        B14: input(2027, 'general', false),
        A15: label('Total rentable area (SF)'),
        B15: target('=SUM(C4:C11)', 'int'),
        A16: label('Leased area (SF)'),
        B16: target('=SUMIFS(C4:C11,B4:B11,"<>Vacant")', 'int'),
        A17: label('Occupancy by area'),
        B17: target('=B16/B15', 'pct1'),
        A18: label('Total annual rent'),
        B18: target('=SUM(F4:F11)', 'usd'),
        A19: label('Weighted average rent ($/SF/yr, leased area)'),
        B19: target('=B18/B16', 'usd2'),
        A20: label('WALT by area (years)'),
        B20: target('=SUMPRODUCT(C4:C11,G4:G11)/B16', 'num2'),
        A21: total('WALT by rent (years)'),
        B21: target('=SUMPRODUCT(F4:F11,G4:G11)/B18', 'num2', { bold: true, border: 'top' }),
        A23: header('Leased area expiring, by year', 'left'),
        A24: label('Year'),
        A25: label('SF expiring'),
        ...across('B25', 5, target('=SUMIFS($C$4:$C$11,$E$4:$E$11,B24,$B$4:$B$11,"<>Vacant")', 'int')),
        A27: note('Illustrative figures. A vacant suite may show an asking rent; it is not rent being paid.'),
      },
      { A: 300, B: 150, C: 80, D: 100, E: 80, F: 110, G: 90 },
    ),
  ],
};
const ROLL_EDGES: Record<string, string | number | boolean>[] = [{ B6: 'Vacant' }, { B5: 'Vacant', B10: 'Vacant' }, { B4: 'Vacant', B8: 'Vacant', B9: 'Vacant', B11: 'Vacant' }];

// Suite 300 is row 9; its annual rent typed in as a number is one of the error-hunt bugs.
const [, , SF_300, RENT_300] = SUITES[5];

export const ITEMS = categoryItems('argus', [
  {
    id: 'argus-rentroll-grid-rent-roll-summary',
    type: 'grid',
    level: 1,
    topic: 'argus-rentroll',
    title: 'Summarise a rent roll',
    prompt:
      'This is the rent roll of an office building in Sorrento Mesa (illustrative figures). Summarise it the way an analyst would: annual rent and years remaining for each suite, occupancy, the weighted average rent, the weighted average lease term (WALT) by area and by rent, and the leased area expiring in each of the next five years. Conventions for this sheet: a suite marked "Vacant" pays nothing, even if an asking rent is shown; leases run to the END of their expiry year; count remaining years from the start of the current year, so a lease expiring this year has 1 year left.',
    tags: ['rent roll', 'occupancy', 'weighted average rent', 'WALT', 'rollover', 'SUMIFS', 'SUMPRODUCT'],
    estMinutes: 10,
    hints: [
      'Test the tenant column first: IF(tenant = "Vacant", 0, ...) keeps the empty suite out of rent and lease term.',
      'Weighted averages divide by the LEASED area. SUMPRODUCT(area, years) / leased area is the WALT by area; use the annual rents as weights for the WALT by rent.',
      'Area expiring in a year: SUMIFS(area, expiry year, that year, tenant, "<>Vacant").',
    ],
    workbook: ROLL,
    edgeCases: ROLL_EDGES,
    mistakes: [
      {
        label: 'A vacant suite pays no rent: the figure shown for it is an asking rent. Use IF(tenant = "Vacant", 0, SF x rent).',
        category: 'concept',
        cells: fill('F4', 8, '=C4*D4', 'down'),
      },
      {
        label: 'A lease that expires at the end of this year still has this whole year to run: years left = expiry year - current year + 1.',
        category: 'timing',
        cells: fillExceptVacant('G4', '=IF(B4="Vacant",0,E4-$B$14)'),
      },
      { label: 'Occupancy is measured by area, not by the number of suites. A small vacant suite and a large one are not the same.', category: 'concept', cells: { B17: '=COUNTIF(B4:B11,"<>Vacant")/COUNTA(B4:B11)' } },
      {
        label: 'A simple average treats a small suite like a large one and counts the vacant suite’s asking rent. Divide total rent by the leased area.',
        category: 'concept',
        cells: { B19: '=AVERAGE(D4:D11)' },
      },
      { label: 'Divide by the LEASED area. Spreading the rent over the vacant suite too understates what tenants actually pay.', category: 'wrong-base', cells: { B19: '=B18/B15' } },
      {
        label: 'WALT weights each lease by its area (or rent). A plain average treats every suite alike and counts the vacant suite as a lease with no time left.',
        category: 'concept',
        cells: { B20: '=AVERAGE(G4:G11)' },
      },
      {
        label: 'Weight by each lease’s total annual rent, not its rent per SF: a big tenant at a lower rate still brings in more money.',
        category: 'wrong-base',
        cells: { B21: '=SUMPRODUCT(D4:D11,G4:G11)/SUM(D4:D11)' },
      },
      {
        label: 'A vacant suite has no lease to expire. Add the condition that leaves vacant suites out.',
        category: 'concept',
        cells: fill('B25', 5, '=SUMIFS($C$4:$C$11,$E$4:$E$11,B24)', 'right'),
      },
    ],
    explanation:
      'A rent roll summary answers the questions a buyer or lender asks first. How full is it? (leased area / total area). What do tenants pay? (total rent / leased area, never a simple average of rates). How long is the income locked in? (WALT, by area or by rent). The expiry row then shows when that income is at risk: a year with a large share of the area expiring is a rollover year, and it is where a lease-by-lease cash flow will dip.',
  },
  {
    id: 'argus-rentroll-errorhunt-rent-roll-summary',
    type: 'errorhunt',
    level: 1,
    topic: 'argus-rentroll',
    title: 'Fix the rent roll summary',
    prompt:
      'A colleague summarised this Sorrento Mesa rent roll (illustrative figures). The conventions: a suite marked "Vacant" pays nothing; leases run to the END of their expiry year, so a lease expiring this year has 1 year left; weighted averages use the leased area. Three things are wrong. Find them and fix them.',
    tags: ['rent roll', 'WALT', 'weighted average rent', 'error hunt'],
    estMinutes: 5,
    hints: ['Check one suite’s years left by hand.', 'Check what each average is divided by.', 'Look for a cell that is typed in rather than calculated.'],
    workbook: ROLL,
    edgeCases: ROLL_EDGES,
    bugs: [
      {
        label: 'Years left are one short: a lease expiring at the end of this year still has this year to run. Use expiry year - current year + 1.',
        category: 'timing',
        cells: fillExceptVacant('G4', '=IF(B4="Vacant",0,E4-$B$14)'),
      },
      { label: 'The weighted average rent divides by the total area, vacant suite included. Divide total rent by the LEASED area: B18/B16.', category: 'wrong-base', cells: { B19: '=B18/B15' } },
      {
        label: 'Suite 300’s annual rent is typed in, so it will not change when its area or rent changes. Use the same formula as the other suites.',
        category: 'hardcode',
        cells: { F9: String(SF_300 * RENT_300) },
      },
    ],
    explanation:
      'Each error shortens or blurs what the rent roll says about the income. One year missing from every lease understates WALT, the number lenders and buyers read as how long the income is secure. Dividing by total area makes tenants look cheaper than they are. A typed-in rent is correct today and wrong the moment anyone updates the roll: the most common way a rent roll goes stale.',
  },

  // ---------------------------------------------------------------- document reviews
  {
    id: 'argus-rentroll-docreview-rent-roll',
    type: 'docreview',
    level: 1,
    topic: 'argus-rentroll',
    title: 'Check a seller’s rent roll',
    prompt:
      'A seller sent this rent roll for a small office building in Kearny Mesa (fictional tenants, illustrative figures). Before anyone models it, check it line by line. Flag every line that contains an error.',
    tags: ['rent roll', 'due diligence', 'annual rent'],
    estMinutes: 4,
    hints: ['Recompute each annual rent from its area and rate.', 'Check that every lease ends after it starts, and that every suite appears once.'],
    vars: [
      { name: 'sf_a', choices: [6200, 7400, 8100], format: 'int' },
      { name: 'rent_a', choices: [38.5, 40, 41.5], format: 'usd2' },
      { name: 'sf_b', choices: [2400, 2900, 3300], format: 'int' },
      { name: 'rent_b', choices: [42, 43.5], format: 'usd2' },
      { name: 'sf_c', choices: [5200, 5600, 6100], format: 'int' },
      { name: 'rent_c', choices: [39, 40.5, 42], format: 'usd2' },
      // the seller's figure for suite 200 is $9,000 too high: close enough to pass a glance, wrong on a recompute
      { name: 'wrong_c', formula: '=sf_c*rent_c+9000', format: 'usd' },
      { name: 'sf_d', choices: [3600, 4200], format: 'int' },
      { name: 'rent_d', choices: [41, 42.5], format: 'usd2' },
      { name: 'sf_e', choices: [1800, 2100], format: 'int' },
      { name: 'rent_e', choices: [44, 45.5], format: 'usd2' },
      { name: 'sf_f', choices: [2600, 3000], format: 'int' },
      { name: 'rent_f', choices: [40, 41], format: 'usd2' },
      { name: 'sf_g', choices: [4400, 4900], format: 'int' },
      { name: 'rent_g', choices: [38, 39.5], format: 'usd2' },
      { name: 'total_sf', formula: '=sf_a+sf_b+sf_c+sf_d+sf_e+sf_f+sf_g', format: 'int' },
      { name: 'total_rent', formula: '=sf_a*rent_a+sf_b*rent_b+wrong_c+sf_d*rent_d+sf_e*rent_e+sf_f*rent_f+sf_g*rent_g', format: 'usd' },
    ],
    document: {
      kind: 'Rent roll',
      title: 'Rent roll as provided by the seller (fictional)',
      columns: ['Suite', 'Tenant', 'SF', 'Start', 'Expiry', 'Rent $/SF/yr', 'Annual rent'],
      lines: [
        { id: 's100', text: '100', cells: ['Balboa Dental Group', '{sf_a|int}', 'Feb 2023', 'Jan 2030', '{rent_a|usd2}', '{=sf_a*rent_a|usd}'] },
        { id: 's110', text: '110', cells: ['Clairemont Tax Services', '{sf_b|int}', 'Jul 2022', 'Jun 2027', '{rent_b|usd2}', '{=sf_b*rent_b|usd}'] },
        { id: 's200', text: '200', cells: ['Convoy Design Studio', '{sf_c|int}', 'Mar 2025', 'Feb 2032', '{rent_c|usd2}', '{wrong_c|usd}'] },
        { id: 's210', text: '210', cells: ['Aero Drive Staffing', '{sf_d|int}', 'Oct 2024', 'Sep 2029', '{rent_d|usd2}', '{=sf_d*rent_d|usd}'] },
        { id: 's220', text: '220', cells: ['Murphy Canyon Physical Therapy', '{sf_e|int}', 'Nov 2026', 'Oct 2025', '{rent_e|usd2}', '{=sf_e*rent_e|usd}'] },
        { id: 's210b', text: '210', cells: ['Ruffin Road Insurance', '{sf_f|int}', 'Jan 2026', 'Dec 2028', '{rent_f|usd2}', '{=sf_f*rent_f|usd}'] },
        { id: 's300', text: '300', cells: ['Mesa Ridge Engineering', '{sf_g|int}', 'Apr 2021', 'Mar 2031', '{rent_g|usd2}', '{=sf_g*rent_g|usd}'] },
        { id: 'total', text: 'Total', cells: ['', '{total_sf|int}', '', '', '', '{total_rent|usd}'] },
      ],
    },
    issues: [
      { lines: ['s200'], label: 'Suite 200: {sf_c|int} SF x {rent_c|usd2} = {=sf_c*rent_c|usd}, not {wrong_c|usd}. The annual rent does not match the area and rate.', category: 'arithmetic' },
      { lines: ['s220'], label: 'Suite 220’s lease expires before it starts. One of the dates is wrong; check the lease before relying on either.', category: 'timing' },
      {
        lines: ['s210', 's210b'],
        label: 'Suite 210 appears twice, under two tenants. Either one line is wrong or a sublease is shown as a second lease; either way its area and rent are counted twice in the total.',
        category: 'double-count',
      },
    ],
    explanation:
      'Three classic rent roll problems: a figure that does not tie to its own inputs, impossible dates, and a suite counted twice. Each one flows straight into a lease-by-lease model if nobody checks, so tie every line back to the leases (and the total back to the lines) before you model anything. The total here adds up the lines as shown, so it carries both the suite 200 error and the duplicate.',
  },
  {
    id: 'argus-rentroll-docreview-abstract',
    type: 'docreview',
    level: 1,
    topic: 'argus-rentroll',
    title: 'Check a lease abstract against the lease',
    prompt:
      'An analyst abstracted this fictional office lease in UTC. The right-hand column quotes the lease itself, which governs. Flag every line where the abstract does not match the lease.',
    tags: ['lease abstract', 'escalations', 'base year', 'renewal option'],
    estMinutes: 4,
    hints: ['Read the clause, then the abstract, line by line. Dates and structures are where abstracts go wrong.'],
    vars: [
      { name: 'sf', choices: [8400, 9600, 11200], format: 'int' },
      { name: 'bldg', choices: [96000, 112000], format: 'int' },
      { name: 'rent', choices: [46.5, 48, 49.5], format: 'usd2' },
      { name: 'bump', choices: [0.03, 0.035], format: 'pct1' },
      { name: 'ti', choices: [55, 60, 65], format: 'usd2' },
    ],
    document: {
      kind: 'Lease abstract',
      title: 'Lease abstract: Suite 400 (fictional lease)',
      columns: ['Field', 'Abstract says', 'Lease clause says'],
      lines: [
        { id: 'premises', text: 'Premises', cells: ['Suite 400, {sf|int} rentable SF', '§1.2: "approximately {sf|int} rentable square feet, known as Suite 400"'] },
        { id: 'term', text: 'Term', cells: ['60 months from 1 March 2026', '§2.1: "sixty (60) months, commencing March 1, 2026"'] },
        { id: 'rent', text: 'Base rent, lease year 1', cells: ['{rent|usd2} per rentable SF per year', '§3.1: "{rent|usd2} per rentable square foot per annum"'] },
        { id: 'escalation', text: 'Escalations', cells: ['{bump|pct1} every 1 January', '§3.2: "increased by {bump|pct1} on each anniversary of the Commencement Date"'] },
        { id: 'free-rent', text: 'Free rent', cells: ['Months 2 to 4 abated', '§3.3: "Base Rent for the second (2nd) through fourth (4th) months of the Term shall be abated"'] },
        { id: 'recovery', text: 'Recovery structure', cells: ['Full-service gross: no expense pass-throughs', '§5.1: "Tenant shall pay its Pro Rata Share of Operating Expenses in excess of Operating Expenses for the Base Year (calendar year 2026)"'] },
        { id: 'share', text: 'Pro rata share', cells: ['{=sf/bldg|pct2}', '§5.2: "{sf|int} / {bldg|int} rentable square feet"'] },
        { id: 'ti', text: 'TI allowance', cells: ['{ti|usd2} per rentable SF', '§4.1: "an allowance of {ti|usd2} per rentable square foot"'] },
        { id: 'renewal', text: 'Renewal option', cells: ['One 5-year option; 3 months’ written notice', '§9.1: "one option to extend for five (5) years, by written notice given not less than nine (9) nor more than twelve (12) months before the Expiration Date"'] },
      ],
    },
    issues: [
      {
        lines: ['escalation'],
        label: 'The lease escalates on each anniversary of the commencement date (1 March), not on 1 January. A calendar-year escalation would raise rent two months too early every year.',
        category: 'timing',
      },
      {
        lines: ['recovery'],
        label: 'The lease is a base-year lease: the tenant pays its share of operating expenses above the 2026 base year. Calling it full-service gross drops those recoveries from the model.',
        category: 'concept',
      },
      {
        lines: ['renewal'],
        label: 'Notice must be given 9 to 12 months before expiry, not 3 months. A wrong notice window means the option could be treated as live when it has lapsed, or missed.',
        category: 'timing',
      },
    ],
    explanation:
      'An abstract is only useful if it matches the lease, and the errors that matter are the ones that change cash flow: when rent steps up, what expenses the tenant pays back, and when an option can be exercised. Here the abstract moves the escalations two months early, drops the base-year recoveries and misstates the renewal notice. The lease governs, so the model must follow the clause, not the summary.',
  },

  // ---------------------------------------------------------------- concepts and calculations
  {
    id: 'argus-rentroll-flashcard-walt',
    type: 'flashcard',
    level: 1,
    topic: 'argus-rentroll',
    title: 'What WALT tells you',
    prompt: 'What is WALT, how is it calculated, and why do buyers and lenders look at it?',
    tags: ['WALT', 'rent roll', 'rollover risk'],
    estMinutes: 0.5,
    answer:
      'Weighted average lease term (remaining): the average time left on the leases in a building, weighted by each lease’s area or by its rent. WALT by area = SUM(area x years left) / leased area; WALT by rent = SUM(annual rent x years left) / total annual rent. A long WALT means the income is contracted for longer; a short one means rollover risk soon (downtime, TI, commissions, and re-leasing at whatever the market is then). Always say which weighting you used: they differ whenever the bigger or better-paying tenants have longer or shorter leases than the rest.',
    explanation: 'Vacant suites are left out: they have no lease and no term. Many reports count remaining years from today, so a lease that ends this year still contributes the part of the year it has left.',
  },
  {
    id: 'argus-rentroll-mcq-in-place-vs-market',
    type: 'mcq',
    level: 1,
    topic: 'argus-rentroll',
    title: 'In-place rent below market',
    prompt:
      'A {sf|int} SF tenant in UTC pays {in_place|usd2} per SF per year under its lease. Similar space leases today at about {market|usd2} (illustrative). The lease expires in {yrs} years and has no market-rent reset. What does the gap mean for the owner?',
    tags: ['in-place rent', 'market rent', 'mark to market', 'rollover'],
    estMinutes: 1.5,
    hints: ['Until the lease ends, which rent does the tenant owe?'],
    vars: [
      { name: 'sf', choices: [6000, 8500, 11000], format: 'int' },
      { name: 'in_place', choices: [36, 37.5, 39], format: 'usd2' },
      { name: 'market', choices: [43, 44.5, 46], format: 'usd2' },
      { name: 'yrs', choices: [2, 3] },
    ],
    correct: {
      text: 'About {=(market-in_place)*sf|usd} a year of extra rent may be available when the lease expires in {yrs} years, if the space renews or re-leases at market; until then the lease rent applies, and any downtime and leasing costs come off the gain.',
    },
    distractors: [
      {
        text: 'The owner can raise the rent to {market|usd2} now, because market rent is what the space is worth.',
        why: 'The lease fixes the rent until it expires (or until a reset it contains). In-place rent is what is actually collected.',
        category: 'concept',
      },
      {
        text: 'The tenant owes the difference, {=(market-in_place)*sf|usd} a year, as additional rent.',
        why: 'A tenant pays the rent its lease sets, nothing more. Market rent only matters at renewal or re-leasing.',
        category: 'concept',
      },
      {
        text: 'The gap does not matter, because value depends only on the rent in place today.',
        why: 'Value depends on the income over the whole hold. The rent after expiry is part of that, which is why lease-by-lease models roll each lease to market.',
        category: 'concept',
      },
    ],
    explanation:
      'In-place rent is contractual; market rent is what the space would lease for today. The gap of {=market-in_place|usd2} per SF ({=(market-in_place)*sf|usd} a year here) is potential upside at expiry, not income today, and it is only captured if the tenant renews at market or the space re-leases, after any downtime, free rent, TI and commissions.',
  },
  {
    id: 'argus-rentroll-numeric-walt-by-rent',
    type: 'numeric',
    level: 1,
    topic: 'argus-rentroll',
    title: 'WALT weighted by rent',
    prompt:
      'A Kearny Mesa office building has three tenants (illustrative figures). Tenant A: {sf_a|int} SF at {rent_a|usd2} per SF, {yrs_a} years left. Tenant B: {sf_b|int} SF at {rent_b|usd2}, {yrs_b} years left. Tenant C: {sf_c|int} SF at {rent_c|usd2}, {yrs_c} years left. What is the weighted average lease term, weighted by annual rent?',
    tags: ['WALT', 'weighted average', 'rent roll'],
    estMinutes: 2.5,
    hints: [
      'Each tenant’s weight is its total annual rent: area x rent per SF.',
      'Multiply each weight by its years left, add them up, and divide by the total weight.',
      'WALT = SUM(annual rent x years left) / SUM(annual rent).',
    ],
    vars: [
      { name: 'sf_a', choices: [8000, 10000, 12000], format: 'int' },
      { name: 'rent_a', choices: [34, 35.5, 37], format: 'usd2' },
      { name: 'yrs_a', choices: [1, 2] },
      { name: 'sf_b', choices: [5000, 6000, 7500], format: 'int' },
      { name: 'rent_b', choices: [40, 41.5, 43], format: 'usd2' },
      { name: 'yrs_b', choices: [3, 4] },
      { name: 'sf_c', choices: [3000, 4000, 4500], format: 'int' },
      { name: 'rent_c', choices: [47, 48.5, 50], format: 'usd2' },
      { name: 'yrs_c', choices: [6, 7, 8] },
    ],
    answer: '=(sf_a*rent_a*yrs_a+sf_b*rent_b*yrs_b+sf_c*rent_c*yrs_c)/(sf_a*rent_a+sf_b*rent_b+sf_c*rent_c)',
    format: 'num2',
    unit: 'years',
    mistakes: [
      { formula: '=(sf_a*yrs_a+sf_b*yrs_b+sf_c*yrs_c)/(sf_a+sf_b+sf_c)', label: 'That is WALT weighted by AREA. Weighted by rent, each tenant counts in proportion to its annual rent.', category: 'wrong-base' },
      { formula: '=(yrs_a+yrs_b+yrs_c)/3', label: 'A plain average treats every tenant alike. Weight each lease by its annual rent.', category: 'concept' },
      {
        formula: '=(rent_a*yrs_a+rent_b*yrs_b+rent_c*yrs_c)/(rent_a+rent_b+rent_c)',
        label: 'That weights by rent per SF, not by each tenant’s total annual rent. Multiply each rate by the tenant’s area first.',
        category: 'wrong-base',
      },
    ],
    explanation:
      'Annual rents: A {=sf_a*rent_a|usd}, B {=sf_b*rent_b|usd}, C {=sf_c*rent_c|usd}. WALT by rent = ({=sf_a*rent_a|usd} x {yrs_a} + {=sf_b*rent_b|usd} x {yrs_b} + {=sf_c*rent_c|usd} x {yrs_c}) / {=sf_a*rent_a+sf_b*rent_b+sf_c*rent_c|usd} = {=(sf_a*rent_a*yrs_a+sf_b*rent_b*yrs_b+sf_c*rent_c*yrs_c)/(sf_a*rent_a+sf_b*rent_b+sf_c*rent_c)|num2} years. By area it would be {=(sf_a*yrs_a+sf_b*yrs_b+sf_c*yrs_c)/(sf_a+sf_b+sf_c)|num2} years: weighting by rent lengthens it here because the long leases pay the most per SF.',
  },
  {
    id: 'argus-rentroll-estimate-weighted-rent',
    type: 'estimate',
    level: 1,
    topic: 'argus-rentroll',
    title: 'Estimate the weighted average rent',
    prompt:
      'A Carlsbad office building has four leased suites and one vacant suite (illustrative figures): {sf_a|int} SF at {rent_a|usd2} per SF per year, {sf_b|int} SF at {rent_b|usd2}, {sf_c|int} SF at {rent_c|usd2}, {sf_d|int} SF at {rent_d|usd2}, and {vacant|int} SF vacant. Estimate the weighted average rent per SF of the LEASED space first, then work it out.',
    tags: ['weighted average rent', 'rent roll', 'mental math'],
    estMinutes: 2.5,
    hints: ['Most of the leased space is in one suite. Where should the average sit?', 'Weighted average rent = total annual rent / leased area.'],
    vars: [
      { name: 'sf_a', choices: [14000, 16000, 18000], format: 'int' },
      { name: 'rent_a', choices: [33, 34, 35], format: 'usd2' },
      { name: 'sf_b', choices: [6000, 7000], format: 'int' },
      { name: 'rent_b', choices: [39, 40.5], format: 'usd2' },
      { name: 'sf_c', choices: [3000, 3500], format: 'int' },
      { name: 'rent_c', choices: [44, 45.5], format: 'usd2' },
      { name: 'sf_d', choices: [1500, 2000], format: 'int' },
      { name: 'rent_d', choices: [49, 51], format: 'usd2' },
      { name: 'vacant', choices: [2500, 3000], format: 'int' },
    ],
    answer: '=(sf_a*rent_a+sf_b*rent_b+sf_c*rent_c+sf_d*rent_d)/(sf_a+sf_b+sf_c+sf_d)',
    format: 'usd2',
    unit: 'per SF per year',
    ballpark: 0.05,
    mistakes: [
      { formula: '=(rent_a+rent_b+rent_c+rent_d)/4', label: 'A simple average of the four rates ignores size: the big suite at the lowest rent should pull the average down.', category: 'concept' },
      {
        formula: '=(sf_a*rent_a+sf_b*rent_b+sf_c*rent_c+sf_d*rent_d)/(sf_a+sf_b+sf_c+sf_d+vacant)',
        label: 'Divide by the LEASED area only. The vacant suite pays no rent, so including it understates what tenants pay.',
        category: 'wrong-base',
      },
    ],
    shortcut:
      'More than half of the leased space is the big suite, so start at its rent and nudge up a few dollars for the smaller, pricier suites. The answer sits well below the simple average of the four rates.',
    explanation:
      'Total rent = {=sf_a*rent_a+sf_b*rent_b+sf_c*rent_c+sf_d*rent_d|usd} over {=sf_a+sf_b+sf_c+sf_d|int} leased SF = {=(sf_a*rent_a+sf_b*rent_b+sf_c*rent_c+sf_d*rent_d)/(sf_a+sf_b+sf_c+sf_d)|usd2} per SF. The simple average of the rates would be {=(rent_a+rent_b+rent_c+rent_d)/4|usd2}, much higher, because the largest suite pays the least.',
  },
]);
