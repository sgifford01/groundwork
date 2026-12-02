/**
 * The ARGUS capstone (argus-case-timed-suburban-office) is a grid build of what the lease engine does.
 * This test rebuilds the same building in the engine from the sheet's own base inputs and checks that
 * the answer key agrees with the engine's cash flow line by line, year by year, and on the valuation.
 */
import { describe, expect, it } from 'vitest';
import { CATEGORY_ITEMS } from '../src/content';
import { baseKeyValues } from '../src/grading/gridGrader';
import { projectCashFlow, valuation, type RecoveryType, type Tenant } from '../src/leases/engine';

const item = CATEGORY_ITEMS.find((i) => i.id === 'argus-case-timed-suburban-office');
if (!item || item.type !== 'timed') throw new Error('capstone not found');
const [model, rentRoll] = item.workbook.sheets;

function inputOf(sheet: typeof model, addr: string): number | string {
  const cell = sheet.cells[addr];
  if (!cell) return 0;
  if (cell.kind === 'input') return cell.value as number | string;
  if (cell.kind === 'label') return cell.text;
  throw new Error(`${addr} is not an input`);
}
const num = (sheet: typeof model, addr: string) => Number(inputOf(sheet, addr) || 0);

const RECOVERY: Record<string, RecoveryType> = { NNN: 'nnn', 'Base year': 'base-year', Stop: 'stop', Gross: 'gross', 'n/a': 'gross' };

const building = {
  sf: num(model, 'B3'),
  expensesYear1: num(model, 'B4'),
  expenseGrowth: num(model, 'B5'),
  generalVacancy: num(model, 'B6'),
  creditLoss: num(model, 'B7'),
  reserves: num(model, 'B8'),
};
const mla = {
  marketRent: num(model, 'B11'),
  marketGrowth: num(model, 'B12'),
  renewalProbability: num(model, 'B13'),
  downtimeMonths: num(model, 'B14'),
  freeNew: num(model, 'B16'),
  freeRenew: num(model, 'C16'),
  tiNew: num(model, 'B17'),
  tiRenew: num(model, 'C17'),
  lcNew: num(model, 'B18'),
  lcRenew: num(model, 'C18'),
  termYears: num(model, 'B19'),
  escalation: num(model, 'B20'),
  recovery: 'nnn' as RecoveryType,
};
const tenants: Tenant[] = [4, 5, 6, 7, 8, 9].map((r) => ({
  id: `suite-${inputOf(rentRoll, `A${r}`)}`,
  name: String(inputOf(rentRoll, `B${r}`)),
  sf: num(rentRoll, `C${r}`),
  startYear: 1,
  endYear: num(rentRoll, `F${r}`),
  baseRent: num(rentRoll, `D${r}`),
  escalation: num(rentRoll, `E${r}`),
  recovery: RECOVERY[String(inputOf(rentRoll, `G${r}`))],
  baseYearExpenses: num(rentRoll, `H${r}`) || undefined,
  stopPsf: num(rentRoll, `I${r}`) || undefined,
}));

const cf = projectCashFlow(building, tenants, mla, 6);
const key = baseKeyValues(item.workbook.sheets).Model;
const at = (addr: string) => Number(key[addr]);
const COLS = ['C', 'D', 'E', 'F', 'G', 'H'];

describe('ARGUS capstone reconciles with the lease engine', () => {
  const lines: [number, keyof (typeof cf)[number]][] = [
    [44, 'baseRent'],
    [53, 'recoveries'],
    [55, 'potentialGrossRevenue'],
    [56, 'freeRent'],
    [57, 'turnoverVacancy'],
    [58, 'generalVacancy'],
    [59, 'creditLoss'],
    [60, 'effectiveGrossRevenue'],
    [35, 'operatingExpenses'],
    [61, 'noi'],
    [62, 'tenantImprovements'],
    [63, 'leasingCommissions'],
    [64, 'reserves'],
    [65, 'cashFlowBeforeDebt'],
  ];
  for (const [row, line] of lines) {
    it(`row ${row} (${line}) matches the engine in every year`, () => {
      COLS.forEach((c, i) => expect(at(`${c}${row}`), `${c}${row}`).toBeCloseTo(cf[i][line] as number, 2));
    });
  }

  it('each suite’s base rent matches the engine', () => {
    tenants.forEach((t, s) => COLS.forEach((c, i) => expect(at(`${c}${38 + s}`), `${t.id} year ${i + 1}`).toBeCloseTo(cf[i].byTenant[t.id].baseRent, 2)));
  });

  it('each suite’s recovery matches the engine', () => {
    tenants.forEach((t, s) => COLS.forEach((c, i) => expect(at(`${c}${47 + s}`), `${t.id} year ${i + 1}`).toBeCloseTo(cf[i].byTenant[t.id].recovery, 2)));
  });

  it('the resale and present value match the engine', () => {
    const v = valuation(cf, 5, { discount: num(model, 'B23'), exitCap: num(model, 'B24'), saleCost: num(model, 'B25') });
    expect(at('B68')).toBeCloseTo(v.resale, 2);
    expect(at('B69')).toBeCloseTo(v.pv, 2);
  });

  it('the building is fully let or vacant as the rent roll says (areas add up)', () => {
    expect(tenants.reduce((n, t) => n + t.sf, 0)).toBe(building.sf);
  });
});
