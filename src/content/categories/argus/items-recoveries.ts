/**
 * Commercial Leases & ARGUS: expense recoveries (subtopic argus-recoveries).
 * Arithmetic and conventions on illustrative figures; every convention is stated in the question.
 * Worked examples: argus-ex-nnn, -base-year, -expense-stop, -gross-up, -controllable-cap and -admin-fee.
 * The seed question argus-recoveries-grid-three-structures lives in items.ts.
 */
import { across, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ multi-tenant schedule

const COLS = ['F', 'G', 'H'];
const TENANTS: [string, number, string, number | null, number | null][] = [
  ['Pacific Labs', 18000, 'NNN', null, null],
  ['Harbor Advisors', 12000, 'Base year', 760000, null],
  ['Torrey Design', 9000, 'Stop', null, 12.5],
  ['Mesa Partners', 15000, 'Gross', null, null],
];

/** The recovery formula for one tenant row and year column, with optional planted mistakes. */
function recovery(col: string, row: number, wrong: { noFloor?: boolean; shareFirst?: boolean; stopInDollars?: boolean; leasedShare?: boolean } = {}) {
  const share = wrong.leasedShare ? `$B${row}/SUM($B$9:$B$12)` : `$B${row}/$B$3`;
  const floor = (x: string) => (wrong.noFloor ? `(${x})` : `MAX(0,${x})`);
  const baseYear = wrong.shareFirst ? `${floor(`${col}$6*${share}-$D${row}`)}` : `${floor(`${col}$6-$D${row}`)}*${share}`;
  const stopPsf = wrong.leasedShare ? `${col}$6/SUM($B$9:$B$12)` : `${col}$6/$B$3`;
  const stop = wrong.stopInDollars ? `${floor(`${col}$6-$E${row}`)}*$B${row}` : `${floor(`${stopPsf}-$E${row}`)}*$B${row}`;
  return `=IF($C${row}="NNN",${col}$6*${share},IF($C${row}="Base year",${baseYear},IF($C${row}="Stop",${stop},0)))`;
}
function recoveryCells(rows: number[], cols: string[], wrong: Parameters<typeof recovery>[2]) {
  const cells: Record<string, string> = {};
  for (const r of rows) for (const c of cols) cells[`${c}${r}`] = recovery(c, r, wrong);
  return cells;
}

const scheduleCells: Record<string, ReturnType<typeof input>> = {};
TENANTS.forEach(([name, sf, structure, baseYear, stop], i) => {
  const r = 9 + i;
  scheduleCells[`A${r}`] = label(name);
  scheduleCells[`B${r}`] = input(sf, 'int', [Math.round(sf * 0.7), Math.round(sf * 1.3), 500]);
  scheduleCells[`C${r}`] = input(structure);
  if (baseYear !== null) scheduleCells[`D${r}`] = input(baseYear, 'usd', [700000, 800000, 10000]);
  if (stop !== null) scheduleCells[`E${r}`] = input(stop, 'usd2', [11, 14, 0.25]);
  for (const c of COLS) scheduleCells[`${c}${r}`] = target(recovery(c, r), 'usd');
});

// ------------------------------------------------------------------ gross-up

const GROSS_UP = {
  sheets: [
    sheet(
      'GrossUp',
      {
        A1: title('Grossing up variable expenses (illustrative)'),
        A3: label('Building rentable area (SF)'),
        B3: input(80000, 'int', [60000, 100000, 2000]),
        A4: label('Tenant rentable area (SF)'),
        B4: input(10000, 'int', [5000, 16000, 500]),
        A5: label('Actual average occupancy'),
        B5: input(0.78, 'pct', [0.6, 0.9, 0.01]),
        A6: label('Gross-up occupancy in the lease'),
        B6: input(0.95, 'pct', { choices: [0.95, 1] }),
        A8: label('Fixed expenses (taxes, insurance)'),
        B8: input(640000, 'usd', [550000, 750000, 10000]),
        A9: label('Variable expenses at actual occupancy (janitorial, utilities, management)'),
        B9: input(390000, 'usd', [320000, 460000, 10000]),
        A10: label('Base-year expenses, grossed up (for a base-year lease)'),
        B10: input(1050000, 'usd', [950000, 1150000, 10000]),
        A12: label('Variable expenses, grossed up'),
        B12: target('=IF(B5<B6,B9*B6/B5,B9)', 'usd'),
        A13: label('Expenses used for recoveries'),
        B13: target('=B8+B12', 'usd'),
        A14: label('Pro rata share'),
        B14: target('=B4/B3', 'pct1'),
        A15: label('NNN recovery on actual expenses'),
        B15: target('=(B8+B9)*B14', 'usd'),
        A16: label('NNN recovery on grossed-up expenses'),
        B16: target('=B13*B14', 'usd'),
        A17: total('Base-year recovery on grossed-up expenses'),
        B17: target('=MAX(0,B13-B10)*B14', 'usd', { bold: true, border: 'top' }),
        A19: note('Illustrative figures. The lease grosses up variable expenses only when occupancy is below the stated level.'),
      },
      { A: 420, B: 130 },
    ),
  ],
};
const GROSS_UP_EDGES: Record<string, number>[] = [{ B5: 0.97 }, { B9: 250000 }, { B6: 1 }];

export const ITEMS = categoryItems('argus', [
  // ---------------------------------------------------------------- sheet builds
  {
    id: 'argus-recoveries-grid-multi-tenant',
    type: 'grid',
    level: 1,
    topic: 'argus-recoveries',
    title: 'Recovery schedule for four tenants',
    prompt:
      'An office building in UTC has four tenants on four different lease structures (illustrative figures). Work out what each tenant reimburses for operating expenses in each of three years, the total recovered, and what the landlord absorbs. NNN: share of all expenses. Base year: share of the increase over the base-year amount. Stop: expenses per SF above the stop, times the tenant’s area. Gross: nothing. Recoveries never go below zero. The share is tenant area / building rentable area.',
    tags: ['recoveries', 'NNN', 'base year', 'expense stop', 'full-service gross', 'IF', 'MAX'],
    estMinutes: 9,
    hints: [
      'One formula can do every tenant if it tests the structure column first: IF(structure = "NNN", ..., IF(structure = "Base year", ..., ...)).',
      'Base year: MAX(0, expenses - base year) x share. Stop: MAX(0, expenses / building SF - stop) x tenant SF. Anchor the expense row and the tenant columns.',
      'Landlord absorbs = expenses - total recoveries.',
    ],
    workbook: {
      sheets: [
        sheet(
          'Recoveries',
          {
            A1: title('Recovery schedule: office building, UTC (illustrative)'),
            A3: label('Building rentable area (SF)'),
            B3: input(60000, 'int', [50000, 80000, 1000]),
            E5: header('Year'),
            F5: input(1, 'general', false),
            G5: input(2, 'general', false),
            H5: input(3, 'general', false),
            A6: label('Recoverable operating expenses'),
            F6: input(780000, 'usd', [700000, 900000, 10000]),
            G6: input(810000, 'usd', [700000, 900000, 10000]),
            H6: input(770000, 'usd', [700000, 900000, 10000]),
            A8: header('Tenant', 'left'),
            B8: header('SF'),
            C8: header('Structure', 'left'),
            D8: header('Base year $'),
            E8: header('Stop $/SF'),
            F8: header('Year 1'),
            G8: header('Year 2'),
            H8: header('Year 3'),
            ...scheduleCells,
            A13: total('Total recoveries'),
            ...across('F13', 3, target('=SUM(F9:F12)', 'usd', { bold: true, border: 'top' })),
            A14: label('Expenses the landlord absorbs'),
            ...across('F14', 3, target('=F6-F13', 'usd')),
            A16: note('Illustrative figures. Blank cells count as zero.'),
          },
          { A: 250, B: 80, C: 100, D: 110, E: 90, F: 110, G: 110, H: 110 },
        ),
      ],
    },
    edgeCases: [{ H6: 700000 }, { C12: 'NNN' }, { D10: 790000 }],
    mistakes: [
      {
        label: 'The base year belongs to the whole building. Subtract it from building expenses first, then take the tenant’s share.',
        category: 'wrong-base',
        cells: recoveryCells([10], COLS, { shareFirst: true }),
      },
      {
        label: 'A recovery never goes negative. When expenses fall below the base year or the stop, the tenant pays nothing extra: keep MAX(0, ...).',
        category: 'function',
        cells: { ...recoveryCells([10, 11], ['H'], { noFloor: true }), ...recoveryCells([10], ['F'], { noFloor: true }) },
      },
      {
        label: 'The stop is per square foot. Compare expenses PER SF with the stop, then multiply the excess by the tenant’s area.',
        category: 'units',
        cells: recoveryCells([11], COLS, { stopInDollars: true }),
      },
      {
        label: 'This lease measures the share against the building’s rentable area, not the leased area. A leased-area denominator moves the vacant space’s costs onto tenants and needs lease language that says so.',
        category: 'wrong-base',
        cells: recoveryCells([9, 10, 11, 12], COLS, { leasedShare: true }),
      },
      {
        label: 'The landlord absorbs more than the vacant space: also the gross tenant’s share and everything under the base year and the stop. Absorbed = expenses - total recoveries.',
        category: 'concept',
        cells: { F14: '=F6*($B$3-SUM($B$9:$B$12))/$B$3', G14: '=G6*($B$3-SUM($B$9:$B$12))/$B$3', H14: '=H6*($B$3-SUM($B$9:$B$12))/$B$3' },
      },
    ],
    explanation:
      'A recovery schedule applies each lease’s own rule to the same building expenses. NNN tenants pass their full share through; base-year and stop tenants pass through only the excess, and nothing in a year when expenses fall; gross tenants pass through nothing. Everything not recovered (the vacant space, the gross tenant, and the amounts under each base year and stop) stays with the landlord, and that is why two buildings with the same expenses and occupancy can have very different NOI.',
  },
  {
    id: 'argus-recoveries-grid-gross-up',
    type: 'grid',
    level: 1,
    topic: 'argus-recoveries',
    title: 'Gross up variable expenses',
    prompt:
      'An office building in Sorrento Mesa is only partly occupied (illustrative figures). The leases let the landlord gross up VARIABLE expenses to the occupancy stated in the lease, but only when actual occupancy is below that level; fixed expenses are never grossed up. Work out the grossed-up expenses and a tenant’s recovery under a NNN lease (before and after the gross-up) and under a base-year lease whose base year was grossed up too. The share is tenant area / building rentable area; recoveries never go below zero.',
    tags: ['recoveries', 'gross-up', 'variable expenses', 'base year', 'IF', 'MAX'],
    estMinutes: 6,
    hints: [
      'Variable expenses rise with occupancy, so scale them up to the lease’s occupancy: variable x gross-up occupancy / actual occupancy.',
      'Only when actual occupancy is below the lease level: IF(actual < gross-up level, grossed up, as is). Fixed expenses are added unchanged.',
      'Base-year recovery = MAX(0, grossed-up expenses - grossed-up base year) x share.',
    ],
    workbook: GROSS_UP,
    edgeCases: GROSS_UP_EDGES,
    mistakes: [
      { label: 'The ratio is upside down: grossing up raises variable expenses, so multiply by the lease occupancy over the actual occupancy.', category: 'arithmetic', cells: { B12: '=IF(B5<B6,B9*B5/B6,B9)' } },
      { label: 'Gross up only when occupancy is BELOW the lease level. Above it, the variable expenses are used as they are.', category: 'omitted', cells: { B12: '=B9*B6/B5' } },
      { label: 'Fixed expenses (taxes, insurance) do not change with occupancy, so they are not grossed up. Add them unchanged.', category: 'wrong-base', cells: { B13: '=B12+B8*B6/B5' } },
      { label: 'A recovery never goes negative: when grossed-up expenses are below the base year, the tenant pays nothing extra. Use MAX(0, ...).', category: 'function', cells: { B17: '=(B13-B10)*B14' } },
      { label: 'Subtract the base year at building level, then take the share. Taking the share first and subtracting the whole base wipes the recovery out.', category: 'wrong-base', cells: { B17: '=MAX(0,B13*B14-B10)' } },
    ],
    explanation:
      'Grossing up corrects for the empty space: janitorial, utilities and management cost less in a half-empty building, so without a gross-up the occupied tenants would pay a share of an artificially low number, and a base year set in a low-occupancy year would lock in that low number for the life of the lease. Only variable expenses move with occupancy, so only they are grossed up.',
  },
  {
    id: 'argus-recoveries-errorhunt-gross-up',
    type: 'errorhunt',
    level: 1,
    topic: 'argus-recoveries',
    title: 'Fix the gross-up sheet',
    prompt:
      'A colleague built this gross-up and recovery sheet for a partly occupied Sorrento Mesa office building (illustrative figures). The leases gross up VARIABLE expenses only, and only when occupancy is below the lease level; the share is tenant area / building rentable area; recoveries never go below zero. Three cells are wrong. Find them and fix them.',
    tags: ['recoveries', 'gross-up', 'error hunt'],
    estMinutes: 5,
    hints: ['Check which expenses were grossed up.', 'Check the denominator of the share against the prompt.', 'What happens to a recovery in a year when expenses are below the base year?'],
    workbook: GROSS_UP,
    edgeCases: GROSS_UP_EDGES,
    bugs: [
      { label: 'The fixed expenses are grossed up too. Taxes and insurance do not vary with occupancy: add them unchanged, B8 + B12.', category: 'wrong-base', cells: { B13: '=B12+B8*B6/B5' } },
      {
        label: 'The share divides by the OCCUPIED area. This lease uses the building’s rentable area: B4 / B3.',
        category: 'wrong-base',
        cells: { B14: '=B4/(B3*B5)' },
      },
      { label: 'The base-year recovery can go negative. A tenant never gets money back because expenses fell: MAX(0, B13 - B10) x B14.', category: 'function', cells: { B17: '=(B13-B10)*B14' } },
    ],
    explanation:
      'All three errors move money between landlord and tenants in ways the leases do not allow. Grossing up fixed expenses overcharges every tenant; an occupied-area share loads the vacant space onto them; a negative recovery would pay tenants back in a quiet year. Each one is invisible until you ask what the lease actually says.',
  },

  // ---------------------------------------------------------------- reconciliation, formula, calculations
  {
    id: 'argus-recoveries-docreview-reconciliation',
    type: 'docreview',
    level: 1,
    topic: 'argus-recoveries',
    title: 'Check a year-end reconciliation',
    prompt:
      'A property manager prepared this year-end expense reconciliation for a tenant in a Kearny Mesa office building (fictional, illustrative figures). The lease: the tenant pays its share of operating expenses, where the share is tenant area / building rentable area, plus a 10% administrative fee on common area maintenance only; capital expenditures and leasing costs are excluded. The arithmetic on the page is correct. Flag the lines that should not be there or are measured wrongly.',
    tags: ['recoveries', 'reconciliation', 'CAM', 'recoverable expenses', 'pro rata share'],
    estMinutes: 4,
    hints: ['Read the lease terms in the prompt, then check each line against them.', 'Two lines are costs the lease excludes; one line measures the share the wrong way.'],
    vars: [
      { name: 'bldg', choices: [72000, 84000], format: 'int' },
      { name: 'occ', choices: [0.82, 0.86] },
      { name: 'leased', formula: '=ROUND(bldg*occ,-2)', format: 'int' },
      { name: 'sf', choices: [7200, 9600, 12000], format: 'int' },
      { name: 'cam', choices: [512000, 548000, 586000], format: 'usd' },
      { name: 'roof', choices: [185000, 240000], format: 'usd' },
      { name: 'tax', choices: [410000, 455000], format: 'usd' },
      { name: 'ins', choices: [72000, 81000], format: 'usd' },
      { name: 'lc', choices: [64000, 88000], format: 'usd' },
      { name: 'total_wrong', formula: '=cam*1.1+roof+tax+ins+lc', format: 'usd' },
      { name: 'share_wrong', formula: '=sf/leased', format: 'pct2' },
      { name: 'correct', formula: '=sf/bldg*(cam*1.1+tax+ins)', format: 'usd' },
      { name: 'est', formula: '=ROUND(correct*0.95,-2)', format: 'usd' },
    ],
    document: {
      kind: 'Expense reconciliation',
      title: 'Year-end operating expense reconciliation, Suite 210 (fictional)',
      columns: ['Line', 'Amount', 'Note'],
      lines: [
        { id: 'bldg', text: 'Building rentable area', cells: ['{bldg|int} SF', 'Per the lease'] },
        { id: 'tenant', text: 'Tenant rentable area', cells: ['{sf|int} SF', 'Suite 210'] },
        { id: 'share', text: 'Pro rata share', cells: ['{share_wrong|pct2}', '{sf|int} / {leased|int} SF leased this year'] },
        { id: 'cam', text: 'Common area maintenance', cells: ['{cam|usd}', 'Janitorial, landscaping, repairs, management'] },
        { id: 'admin', text: 'Administrative fee', cells: ['{=cam*0.1|usd}', '10% of CAM'] },
        { id: 'roof', text: 'Roof replacement', cells: ['{roof|usd}', 'Capital project completed in May'] },
        { id: 'tax', text: 'Real estate taxes', cells: ['{tax|usd}', ''] },
        { id: 'ins', text: 'Insurance', cells: ['{ins|usd}', ''] },
        { id: 'lc', text: 'Leasing commissions', cells: ['{lc|usd}', 'New lease in suite 300'] },
        { id: 'total', text: 'Total recoverable expenses', cells: ['{total_wrong|usd}', 'Sum of the lines above'] },
        { id: 'tenant-share', text: 'Tenant’s share', cells: ['{=share_wrong*total_wrong|usd}', 'Share x total'] },
        { id: 'est', text: 'Estimated payments made', cells: ['{est|usd}', 'Monthly estimates billed during the year'] },
        { id: 'balance', text: 'Balance due from tenant', cells: ['{=share_wrong*total_wrong-est|usd}', 'Share less estimates'] },
      ],
    },
    issues: [
      {
        lines: ['share'],
        label: 'The lease measures the share against the building’s rentable area: {sf|int} / {bldg|int} = {=sf/bldg|pct2}, not the {share_wrong|pct2} shown. Dividing by leased area loads the vacant space onto this tenant.',
        category: 'wrong-base',
      },
      { lines: ['roof'], label: 'A roof replacement is a capital expenditure, which this lease excludes from operating expenses.', category: 'concept' },
      { lines: ['lc'], label: 'Leasing commissions for another suite are a leasing cost, which this lease excludes. Tenants do not pay for the landlord to lease other space.', category: 'concept' },
    ],
    explanation:
      'Done the lease’s way, the tenant’s share is {=sf/bldg|pct2} of CAM plus the 10% fee, taxes and insurance: {correct|usd}, against estimates of {est|usd}, so the balance due is {=correct-est|usd}, not the {=share_wrong*total_wrong-est|usd} billed. Reconciliations are where recoverable expenses quietly grow: always check the share’s denominator and look for capital and leasing items.',
  },
  {
    id: 'argus-recoveries-formula-admin-fee',
    type: 'formula',
    level: 1,
    topic: 'argus-recoveries',
    title: 'Recovery with an administrative fee',
    prompt:
      'Write one formula for this NNN tenant’s annual recovery. The share is tenant area / building rentable area. The lease adds an administrative fee to common area maintenance (CAM) only, not to taxes or insurance. (Illustrative figures.)',
    tags: ['recoveries', 'administrative fee', 'CAM', 'NNN'],
    estMinutes: 2,
    hints: ['Which expenses carry the fee?', 'Share x (CAM x (1 + fee) + taxes + insurance).'],
    workbook: {
      sheets: [
        sheet(
          'Recovery',
          {
            A1: title('NNN recovery with an administrative fee (illustrative)'),
            A3: label('Building rentable area (SF)'),
            B3: input(75000, 'int', [60000, 90000, 1000]),
            A4: label('Tenant rentable area (SF)'),
            B4: input(11250, 'int', [5000, 20000, 250]),
            A5: label('Common area maintenance (CAM)'),
            B5: input(480000, 'usd', [380000, 560000, 5000]),
            A6: label('Real estate taxes'),
            B6: input(345000, 'usd', [300000, 420000, 5000]),
            A7: label('Insurance'),
            B7: input(66000, 'usd', [50000, 80000, 1000]),
            A8: label('Administrative fee, on CAM only'),
            B8: input(0.1, 'pct', [0.05, 0.15, 0.01]),
            A10: label('Annual recovery from the tenant'),
            B10: target('=B4/B3*(B5*(1+B8)+B6+B7)', 'usd'),
          },
          { A: 260, B: 130 },
        ),
      ],
    },
    mistakes: [
      { label: 'The fee applies to CAM only. Applying it to taxes and insurance overcharges the tenant.', category: 'wrong-base', cells: { B10: '=B4/B3*(B5+B6+B7)*(1+B8)' } },
      { label: 'The lease adds an administrative fee to CAM. Leaving it out undercharges the tenant.', category: 'omitted', cells: { B10: '=B4/B3*(B5+B6+B7)' } },
      { label: 'The fee is added ON TOP of CAM: CAM x (1 + fee), not CAM x fee.', category: 'concept', cells: { B10: '=B4/B3*(B5*B8+B6+B7)' } },
    ],
    explanation:
      'Recovery = share x (CAM x (1 + fee) + taxes + insurance). Which expenses carry the fee is a lease term, so read it every time: some leases charge it on everything, some on CAM only, some not at all.',
  },
  {
    id: 'argus-recoveries-numeric-controllable-cap',
    type: 'numeric',
    level: 1,
    topic: 'argus-recoveries',
    title: 'A cumulative cap on controllable expenses',
    prompt:
      'A lease caps increases in controllable expenses at {cap|pct} a year, CUMULATIVE: in any year the recoverable amount may not exceed the year 1 amount grown at {cap|pct} a year, so increases not used in one year carry forward. (Taxes and insurance are outside the cap.) Controllable expenses were {base|usd} in year 1, {actual_two|usd} in year 2 and {actual_three|usd} in year 3 (illustrative). How much of the year 3 controllable expenses can the landlord include?',
    tags: ['recoveries', 'controllable expenses', 'expense cap', 'MIN'],
    estMinutes: 2.5,
    hints: [
      'A cumulative cap is measured from year 1, not from last year.',
      'The ceiling in year 3 is the year 1 amount after two years of growth at the cap.',
      'Recoverable = MIN(actual, year 1 x (1 + cap)^2).',
    ],
    vars: [
      { name: 'base', choices: [180000, 220000, 260000], format: 'usd' },
      { name: 'cap', choices: [0.04, 0.05], format: 'pct' },
      { name: 'growth_two', choices: [0.01, 0.02] },
      { name: 'growth_three', choices: [0.11, 0.13] },
      { name: 'actual_two', formula: '=base*(1+growth_two)', format: 'usd' },
      { name: 'actual_three', formula: '=actual_two*(1+growth_three)', format: 'usd' },
    ],
    answer: '=MIN(actual_three,base*(1+cap)^2)',
    format: 'usd',
    mistakes: [
      {
        formula: '=MIN(actual_three,MIN(actual_two,base*(1+cap))*(1+cap))',
        label: 'That is a NON-cumulative cap, measured from last year. A cumulative cap is measured from year 1, so the increase not used in year 2 carries into year 3.',
        category: 'concept',
      },
      { formula: '=actual_three', label: 'The cap limits what can be recovered. Year 3’s actual expenses are above the ceiling, so the ceiling applies.', category: 'omitted' },
      { formula: '=base*(1+cap)', label: 'By year 3 the year 1 amount has grown at the cap for TWO years: (1 + cap)^2.', category: 'timing' },
    ],
    explanation:
      'Ceiling in year 3 = {base|usd} x (1 + {cap|pct})^2 = {=base*(1+cap)^2|usd}. Actual is {actual_three|usd}, so the landlord can include {=MIN(actual_three,base*(1+cap)^2)|usd}. A non-cumulative cap would allow only {=MIN(actual_three,MIN(actual_two,base*(1+cap))*(1+cap))|usd}, because year 2 used less than the cap and that headroom would be lost.',
  },
  {
    id: 'argus-recoveries-mcq-share-denominator',
    type: 'mcq',
    level: 1,
    topic: 'argus-recoveries',
    title: 'Which share does the tenant pay?',
    prompt:
      'A {sf|int} SF tenant’s lease defines its pro rata share as its rentable area divided by the rentable area of the building, {bldg|int} SF. This year the building is {occ|pct} leased ({leased|int} SF). What share of operating expenses does the tenant pay?',
    tags: ['recoveries', 'pro rata share'],
    estMinutes: 1,
    hints: ['Use the denominator the lease names.'],
    vars: [
      { name: 'bldg', choices: [64000, 72000, 88000], format: 'int' },
      { name: 'occ', choices: [0.8, 0.85, 0.9], format: 'pct' },
      { name: 'leased', formula: '=bldg*occ', format: 'int' },
      { name: 'sf', choices: [6000, 7500, 9000], format: 'int' },
    ],
    format: 'pct2',
    correct: { formula: '=sf/bldg' },
    distractors: [
      { formula: '=sf/leased', why: 'That uses the leased area as the denominator, which moves the vacant space’s share onto tenants. This lease names the building’s rentable area.', category: 'wrong-base' },
      { formula: '=leased/bldg', why: 'That is the building’s occupancy, not this tenant’s share.', category: 'concept' },
      { formula: '=sf/(bldg*0.95)', why: 'A gross-up adjusts variable EXPENSES to a stated occupancy. It does not change the share’s denominator.', category: 'concept' },
    ],
    explanation:
      'Share = {sf|int} / {bldg|int} = {=sf/bldg|pct2}. The landlord pays the share of the {=bldg-leased|int} vacant SF. Some leases use leased or occupied area instead, which raises every tenant’s share when the building is not full; that is a negotiated term and must be in the lease.',
  },

  // ---------------------------------------------------------------- concepts
  {
    id: 'argus-recoveries-flashcard-recoverable',
    type: 'flashcard',
    level: 1,
    topic: 'argus-recoveries',
    title: 'What is not a recoverable expense',
    prompt: 'Which kinds of building costs are usually NOT recoverable from tenants as operating expenses, and why does it matter for the model?',
    tags: ['recoveries', 'recoverable expenses', 'capital expenditures'],
    estMinutes: 0.5,
    answer:
      'Usually excluded: capital expenditures (a new roof, a replaced chiller, though some leases allow the yearly amortised cost of items that cut operating costs), leasing costs (commissions, tenant improvements, marketing for vacant space), debt service, and costs that benefit only one tenant. Recoverable: the costs of running the building, such as cleaning, repairs and maintenance, utilities for common areas, management, insurance and property taxes, as the lease defines them. The lease’s definition of operating expenses is what counts.',
    explanation:
      'In a lease-by-lease model, TI, commissions and capital reserves sit below NOI and are never passed through. Recovering them by mistake overstates revenue, and a tenant audit will find it.',
  },
  {
    id: 'argus-recoveries-flashcard-lease-structures',
    type: 'flashcard',
    level: 1,
    topic: 'argus-recoveries',
    title: 'NNN, full-service gross and modified gross',
    prompt: 'How do NNN, full-service gross and modified gross leases differ in who pays the operating expenses?',
    tags: ['recoveries', 'NNN', 'full-service gross', 'modified gross', 'base year'],
    estMinutes: 0.5,
    answer:
      'NNN (triple net): the tenant pays base rent plus its share of all recoverable operating expenses, taxes and insurance. Full-service gross: one rent covers everything; the landlord pays the expenses (often with a base year or stop, so the tenant pays only increases above it). Modified gross: in between, with the tenant paying some categories (for example its own utilities and janitorial) and the landlord the rest. The labels vary by market, so the lease text decides.',
    explanation:
      'The same face rent means different income under each structure: a $40 NNN rent is worth more to the landlord than a $40 full-service rent, because the landlord pays the expenses out of the second. Always compare rents on the same basis.',
  },
  {
    id: 'argus-recoveries-explain-gross-up',
    type: 'explain',
    level: 1,
    topic: 'argus-recoveries',
    title: 'Explain: why leases gross up expenses',
    prompt: 'A tenant asks why its lease lets the landlord “gross up” variable operating expenses when the building is not full. Explain what the gross-up does and why it can be fair to both sides.',
    tags: ['recoveries', 'gross-up', 'base year'],
    estMinutes: 3,
    hints: ['Think about a cost like janitorial in a building that is half empty, and a base year set in that year.'],
    rubric: [
      'Variable expenses (janitorial, utilities, management) fall when space is empty, so actual costs understate what a full building costs.',
      'The gross-up restates variable expenses as if the building were at a stated occupancy (often 95%); fixed expenses such as taxes and insurance are not grossed up.',
      'For a base-year or stop lease it stops a low-occupancy base year from being locked in, which would make later recoveries jump just because the building filled up.',
      'Occupied tenants pay a share of what it costs to run the building for them; it does not make them pay for the vacant space.',
    ],
    model:
      'Some costs, like cleaning and utilities, rise and fall with occupancy. In a half-empty building they look artificially low, so the lease restates them as if the building were, say, 95% full; taxes and insurance are fixed and stay as they are. That matters most for base-year leases: without a gross-up, a base year set while the building was half empty would be low, and the tenant’s recoveries would jump as soon as the building filled up, even though nothing about its own space changed. Grossing up both the base year and later years compares like with like.',
    trap: 'Saying the gross-up makes tenants pay for vacant space, or grossing up fixed expenses such as taxes and insurance.',
  },
]);
