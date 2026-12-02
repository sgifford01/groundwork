/** Works out the formula cells of a lesson example with the app's formula engine. */
import type { CellValue } from '../../engine/format';
import { Workbook } from '../../engine/workbook';
import type { LessonExample } from './types';

export function isFormulaCell(v: string | number | undefined): v is string {
  return typeof v === 'string' && v.startsWith('=');
}

/** cell -> computed value, for every formula cell of the example. */
export function evaluateExample(example: LessonExample): Record<string, CellValue> {
  const cells: Record<string, string | number> = {};
  // labels are stored as text, so "101" or "2027" stay words
  for (const [addr, v] of Object.entries(example.cells)) cells[addr] = typeof v === 'string' && !isFormulaCell(v) ? `'${v}` : v;
  const wb = new Workbook([{ name: 'S', cells }]);
  try {
    const out: Record<string, CellValue> = {};
    for (const [addr, v] of Object.entries(example.cells)) if (isFormulaCell(v)) out[addr] = wb.get('S', addr);
    return out;
  } finally {
    wb.destroy();
  }
}
