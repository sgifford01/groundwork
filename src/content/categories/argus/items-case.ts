/**
 * Commercial Leases & ARGUS: the capstone (subtopic argus-case), a timed build.
 *
 * A 48,000 SF suburban office building with five tenants and one vacant suite, underwritten lease by
 * lease in the grid. The formulas follow the lease engine's conventions exactly (src/leases/engine.ts),
 * and tests/argus-capstone.test.ts checks the answer key against the engine year by year.
 */
import { across, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

// RentRoll rows 4-9: suite, tenant, SF, year-1 rent, escalation, lease ends (end of year; 0 = vacant), recovery, base year $, stop $/SF
export const CAPSTONE_SUITES: [string, string, number, number, number, number, string, number | null, number | null][] = [
  ['100', 'Pacific Biotech', 12000, 36, 0.03, 8, 'NNN', null, null],
  ['150', 'Harbor Legal', 8000, 39, 0.03, 3, 'Base year', 700000, null],
  ['200', 'Torrey Analytics', 10000, 38, 0.025, 9, 'Stop', null, 14],
  ['250', 'Mesa Engineering', 6000, 41, 0.03, 7, 'Gross', null, null],
  ['300', 'Coastline Capital', 7000, 40, 0.03, 10, 'NNN', null, null],
  ['350', 'Vacant', 5000, 0, 0, 0, 'n/a', null, null],
];

const rentRollCells: Record<string, ReturnType<typeof input>> = {};
CAPSTONE_SUITES.forEach(([suite, tenant, sf, rent, esc, ends, recovery, baseYear, stop], i) => {
  const r = 4 + i;
  rentRollCells[`A${r}`] = label(suite);
  rentRollCells[`B${r}`] = label(tenant);
  rentRollCells[`C${r}`] = input(sf, 'int', false);
  rentRollCells[`D${r}`] = rent === 0 ? input(0, 'usd2', false) : input(rent, 'usd2', [rent - 3, rent + 3, 0.5]);
  rentRollCells[`E${r}`] = esc === 0 ? input(0, 'pct1', false) : input(esc, 'pct1', [0.02, 0.04, 0.005]);
  rentRollCells[`F${r}`] = input(ends, 'general', false);
  rentRollCells[`G${r}`] = recovery === 'n/a' ? label('n/a') : input(recovery);
  if (baseYear !== null) rentRollCells[`H${r}`] = input(baseYear, 'usd', [660000, 740000, 10000]);
  if (stop !== null) rentRollCells[`I${r}`] = input(stop, 'usd2', [13, 15, 0.25]);
});

const YEARS = ['C', 'D', 'E', 'F', 'G', 'H'];
const NO_ROLLOVER = ['D', 'E', 'G', 'H']; // years 2, 3, 5 and 6: no suite rolls, so these leasing lines are always 0

/** Base rent for one suite-year: in place until the lease ends, then rolled to that year's market rent. */
const baseRent = (c: string, row: number, wrong: { earlyBump?: boolean } = {}) => {
  const rr = row - 34; // Model row 38 -> RentRoll row 4
  return `=IF(${c}$33<=RentRoll!$F${rr},RentRoll!$C${rr}*RentRoll!$D${rr}*(1+RentRoll!$E${rr})^${wrong.earlyBump ? `${c}$33` : `(${c}$33-1)`},RentRoll!$C${rr}*$B$11*(1+$B$12)^RentRoll!$F${rr}*(1+$B$20)^(${c}$33-RentRoll!$F${rr}-1))`;
};
/** Recovery for one suite-year: the lease's own structure while in place; NNN after rolling, prorated for downtime in the rollover year. */
const recovery = (c: string, row: number, wrong: { noFloor?: boolean } = {}) => {
  const rr = row - 43; // Model row 47 -> RentRoll row 4
  const floor = (x: string) => (wrong.noFloor ? `(${x})` : `MAX(0,${x})`);
  return `=IF(${c}$33<=RentRoll!$F${rr},IF(RentRoll!$G${rr}="NNN",${c}$35*RentRoll!$C${rr}/$B$3,IF(RentRoll!$G${rr}="Base year",${floor(`${c}$35-RentRoll!$H${rr}`)}*RentRoll!$C${rr}/$B$3,IF(RentRoll!$G${rr}="Stop",${floor(`${c}$35/$B$3-RentRoll!$I${rr}`)}*RentRoll!$C${rr},0))),${c}$35*RentRoll!$C${rr}/$B$3*IF(${c}$33=RentRoll!$F${rr}+1,(12-$B$28)/12,1))`;
};
const cellsOf = (rows: number[], cols: string[], make: (c: string, row: number) => string) => {
  const out: Record<string, string> = {};
  for (const r of rows) for (const c of cols) out[`${c}${r}`] = make(c, r);
  return out;
};
const targetsOf = (rows: number[], cols: string[], make: (c: string, row: number) => string, format: Parameters<typeof target>[1], constantCells: string[] = []) =>
  Object.fromEntries(Object.entries(cellsOf(rows, cols, make)).map(([addr, f]) => [addr, target(f, format, constantCells.includes(addr) ? { allowConstant: true } : {})]));
const rolling = (c: string) => `SUMIF(RentRoll!$F$4:$F$9,${c}$33-1,${c}38:${c}43)`;
const constantIn = (row: number) => NO_ROLLOVER.map((c) => `${c}${row}`);

export const ITEMS = categoryItems('argus', [
  {
    id: 'argus-case-timed-suburban-office',
    type: 'timed',
    level: 3,
    topic: 'argus-case',
    title: 'Capstone: underwrite a suburban office building',
    prompt:
      'Underwrite a 48,000 SF two-storey office building in Carlsbad (illustrative figures) lease by lease, the way lease-by-lease software does. The rent roll is on the RentRoll sheet (type references to it, such as RentRoll!$C4). Rules: rents escalate from year 2; a lease runs to the END of the year shown and the space rolls the next year (the vacant suite, shown as ending in year 0, leases up in year 1); rolled space re-leases at that year’s market rent with the blended free rent and downtime in the rollover year, escalating at the new-lease rate from the year after; new leases are NNN, with recoveries prorated for downtime in the rollover year; the commission is a percentage of the first-year rent x the term; the share is suite area / building area; recoveries never go below zero; general vacancy is net of turnover vacancy and never below zero; deductions are negative and costs positive. The resale uses year 6 NOI.',
    tags: ['capstone', 'lease-by-lease', 'rent roll', 'recoveries', 'market leasing assumptions', 'vacancy', 'present value'],
    estMinutes: 41,
    minutes: 40,
    passMark: 0.8,
    brief: [
      'Blended downtime, free rent, TI and commission from the market leasing assumptions',
      'Market rent and operating expenses for years 1 to 6',
      'Base rent by suite for years 1 to 6: Suite 150 rolls in year 4 and the vacant Suite 350 leases up in year 1',
      'Recoveries by suite: NNN, base year, stop and gross as leased; NNN after rolling, prorated in the rollover year',
      'Free rent, turnover vacancy, general vacancy (net of turnover), credit loss and effective gross revenue',
      'NOI, then TI, commissions and reserves to cash flow before debt',
      'Resale on year 6 NOI and the present value of the five-year hold',
    ],
    workbook: {
      sheets: [
        sheet(
          'Model',
          {
            A1: title('Capstone: suburban office building, Carlsbad (illustrative)'),
            A3: label('Building rentable area (SF)'),
            B3: input(48000, 'int', false),
            A4: label('Operating expenses, year 1'),
            B4: input(720000, 'usd', [640000, 800000, 10000]),
            A5: label('Expense growth'),
            B5: input(0.03, 'pct1', [0.02, 0.04, 0.005]),
            A6: label('General vacancy allowance (% of potential gross revenue)'),
            B6: input(0.05, 'pct1', [0.03, 0.07, 0.005]),
            A7: label('Credit loss (% of potential gross revenue)'),
            B7: input(0.01, 'pct2', [0.005, 0.02, 0.0025]),
            A8: label('Capital reserves ($ per SF of building)'),
            B8: input(0.25, 'usd2', [0.15, 0.35, 0.05]),
            A10: header('Market leasing assumptions', 'left'),
            A11: label('Market rent, year 1 ($/SF/yr)'),
            B11: input(40, 'usd2', [36, 46, 0.5]),
            A12: label('Market rent growth'),
            B12: input(0.03, 'pct1', [0.02, 0.04, 0.005]),
            A13: label('Renewal probability'),
            B13: input(0.65, 'pct', [0.5, 0.8, 0.05]),
            A14: label('Downtime if the tenant leaves (months)'),
            B14: input(9, 'num1', [6, 12, 1]),
            B15: header('New'),
            C15: header('Renewal'),
            A16: label('Free rent (months)'),
            B16: input(6, 'num1', [4, 8, 1]),
            C16: input(2, 'num1', [0, 3, 1]),
            A17: label('TI ($/SF)'),
            B17: input(45, 'usd2', [30, 60, 1]),
            C17: input(15, 'usd2', [5, 25, 1]),
            A18: label('Leasing commission (% of first-year rent x term)'),
            B18: input(0.06, 'pct1', [0.045, 0.065, 0.005]),
            C18: input(0.03, 'pct1', [0.02, 0.035, 0.005]),
            A19: label('New lease term (years)'),
            B19: input(6, 'int', false),
            A20: label('New lease escalation'),
            B20: input(0.03, 'pct1', [0.025, 0.035, 0.005]),
            A22: header('Valuation', 'left'),
            A23: label('Discount rate'),
            B23: input(0.08, 'pct', [0.07, 0.1, 0.005]),
            A24: label('Exit cap rate'),
            B24: input(0.065, 'pct2', [0.055, 0.08, 0.0025]),
            A25: label('Selling costs'),
            B25: input(0.02, 'pct', [0.01, 0.03, 0.005]),
            A27: header('Blended assumptions', 'left'),
            A28: label('Blended downtime (months)'),
            B28: target('=(1-B13)*B14', 'num2'),
            A29: label('Blended free rent (months)'),
            B29: target('=B13*C16+(1-B13)*B16', 'num2'),
            A30: label('Blended TI ($/SF)'),
            B30: target('=B13*C17+(1-B13)*B17', 'usd2'),
            A31: label('Blended commission'),
            B31: target('=B13*C18+(1-B13)*B18', 'pct2'),
            A33: label('Year'),
            ...Object.fromEntries(YEARS.map((c, i) => [`${c}33`, input(i + 1, 'general', false)])),
            A34: label('Market rent ($/SF/yr)'),
            ...across('C34', 6, target('=$B$11*(1+$B$12)^(C$33-1)', 'usd2')),
            A35: label('Operating expenses'),
            ...across('C35', 6, target('=$B$4*(1+$B$5)^(C$33-1)', 'usd')),
            A37: header('Base rent by suite', 'left'),
            ...Object.fromEntries(CAPSTONE_SUITES.map(([suite], i) => [`A${38 + i}`, label(`Suite ${suite}`)])),
            ...targetsOf([38, 39, 40, 41, 42, 43], YEARS, (c, r) => baseRent(c, r), 'usd'),
            A44: total('Base rent'),
            ...across('C44', 6, target('=SUM(C38:C43)', 'usd', { bold: true, border: 'top' })),
            A46: header('Expense recoveries by suite', 'left'),
            ...Object.fromEntries(CAPSTONE_SUITES.map(([suite], i) => [`A${47 + i}`, label(`Suite ${suite}`)])),
            // Suite 250 is on a gross lease for all six years, so its recoveries are always 0
            ...targetsOf([47, 48, 49, 50, 51, 52], YEARS, (c, r) => recovery(c, r), 'usd', YEARS.map((c) => `${c}50`)),
            A53: total('Expense recoveries'),
            ...across('C53', 6, target('=SUM(C47:C52)', 'usd', { bold: true, border: 'top' })),
            A55: label('Potential gross revenue'),
            ...across('C55', 6, target('=C44+C53', 'usd')),
            A56: label('Free rent'),
            ...targetsOf([56], YEARS, (c) => `=-${rolling(c)}*$B$29/12`, 'usd', constantIn(56)),
            A57: label('Turnover vacancy'),
            ...targetsOf([57], YEARS, (c) => `=-${rolling(c)}*$B$28/12`, 'usd', constantIn(57)),
            A58: label('General vacancy (net of turnover)'),
            ...across('C58', 6, target('=-MAX(0,$B$6*C55+C57)', 'usd')),
            A59: label('Credit loss'),
            ...across('C59', 6, target('=-$B$7*C55', 'usd')),
            A60: label('Effective gross revenue'),
            ...across('C60', 6, target('=SUM(C55:C59)', 'usd')),
            A61: total('Net operating income'),
            ...across('C61', 6, target('=C60-C35', 'usd', { bold: true, border: 'top' })),
            A62: label('Tenant improvements'),
            ...targetsOf([62], YEARS, (c) => `=SUMIF(RentRoll!$F$4:$F$9,${c}$33-1,RentRoll!$C$4:$C$9)*$B$30`, 'usd', constantIn(62)),
            A63: label('Leasing commissions'),
            ...targetsOf([63], YEARS, (c) => `=${rolling(c)}*$B$31*$B$19`, 'usd', constantIn(63)),
            A64: label('Capital reserves'),
            ...across('C64', 6, target('=$B$8*$B$3', 'usd')),
            A65: total('Cash flow before debt'),
            ...across('C65', 6, target('=C61-C62-C63-C64', 'usd', { bold: true, border: 'top' })),
            A67: label('Gross resale (year 6 NOI / exit cap)'),
            B67: target('=H61/B24', 'usd'),
            A68: label('Net resale proceeds'),
            B68: target('=B67*(1-B25)', 'usd'),
            A69: total('Present value, five-year hold'),
            B69: target('=NPV(B23,C65:G65)+B68/(1+B23)^5', 'usd', { bold: true, border: 'top' }),
            A71: note('Illustrative figures. Deductions are negative; operating expenses, TI, commissions and reserves are positive and subtracted.'),
          },
          { A: 360, B: 115, C: 115, D: 115, E: 115, F: 115, G: 115, H: 115 },
        ),
        sheet(
          'RentRoll',
          {
            A1: title('Rent roll (illustrative)'),
            A3: header('Suite', 'left'),
            B3: header('Tenant', 'left'),
            C3: header('SF'),
            D3: header('Year 1 rent $/SF'),
            E3: header('Escalation'),
            F3: header('Lease ends'),
            G3: header('Recovery', 'left'),
            H3: header('Base year $'),
            I3: header('Stop $/SF'),
            ...rentRollCells,
            A11: note('Leases end at the END of the year shown. Year 0 = vacant today. Blank cells count as zero.'),
          },
          { A: 70, B: 150, C: 80, D: 110, E: 90, F: 90, G: 100, H: 100, I: 90 },
        ),
      ],
    },
    edgeCases: [{ B4: 560000 }],
    mistakes: [
      {
        label: 'The blend is backwards: the renewal probability goes with the RENEWAL column, and downtime happens only when the tenant leaves (1 - probability).',
        category: 'concept',
        cells: { B28: '=B13*B14', B29: '=B13*B16+(1-B13)*C16', B30: '=B13*B17+(1-B13)*C17', B31: '=B13*B18+(1-B13)*C18' },
      },
      {
        label: 'The in-place rents escalate one year early. Year 1 is the year-1 rent: the exponent is year - 1.',
        category: 'timing',
        cells: { ...cellsOf([38, 40, 41, 42], YEARS, (c, r) => baseRent(c, r, { earlyBump: true })), ...cellsOf([39], ['C', 'D', 'E'], (c, r) => baseRent(c, r, { earlyBump: true })) },
      },
      {
        label: 'A recovery never goes below zero. When expenses are below the base year or the stop, the tenant pays nothing extra: keep MAX(0, ...).',
        category: 'function',
        cells: { ...cellsOf([48], ['C', 'D', 'E'], (c, r) => recovery(c, r, { noFloor: true })), ...cellsOf([49], YEARS, (c, r) => recovery(c, r, { noFloor: true })) },
      },
      {
        label: 'General vacancy is charged in full on top of the turnover vacancy already deducted. Net it: -MAX(0, allowance x PGR + turnover vacancy).',
        category: 'double-count',
        cells: { C58: '=-$B$6*C55', F58: '=-$B$6*F55' },
      },
      { label: 'The resale is priced on the NOI of the year AFTER the hold: year 6, not year 5.', category: 'timing', cells: { B67: '=G61/B24' } },
    ],
    explanation:
      'This is the whole category in one sheet: rent roll to base rent with escalations, each lease’s recovery structure, a rollover and a lease-up under blended market leasing assumptions, vacancy and credit loss without double counting, leasing costs below NOI, and a resale on forward NOI. Years 1 and 4 carry the leasing events (downtime, free rent, TI and commissions), which is why cash flow dips there while NOI holds up better. The formulas follow the same rules as the lease simulator, so the two agree line by line.',
  },
]);
