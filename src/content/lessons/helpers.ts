/** Small helpers for writing lesson examples. */
import type { NumFormat } from '../../engine/format';
import { parseA1, shiftFormula, toA1 } from '../../engine/refs';

/** Every cell address in "B4:C6" (or just "B4"), row by row. */
export function cellsIn(range: string): string[] {
  const [a, b = a] = range.split(':');
  const p = parseA1(a);
  const q = parseA1(b);
  const out: string[] = [];
  for (let r = Math.min(p.row, q.row); r <= Math.max(p.row, q.row); r++)
    for (let c = Math.min(p.col, q.col); c <= Math.max(p.col, q.col); c++) out.push(toA1({ col: c, row: r }));
  return out;
}

/** fmt({ usd: 'B4:B9 D4', pct1: 'B3' }) gives a display format for each of those cells. */
export function fmt(spec: Partial<Record<NumFormat, string>>): Record<string, NumFormat> {
  const out: Record<string, NumFormat> = {};
  for (const [format, ranges] of Object.entries(spec) as [NumFormat, string][])
    for (const range of ranges.split(/\s+/).filter(Boolean)) for (const cell of cellsIn(range)) out[cell] = format;
  return out;
}

/** One formula written in `start` and filled `count` cells to the right, references shifting as in Excel. */
export function right(start: string, count: number, formula: string): Record<string, string> {
  const p = parseA1(start);
  const out: Record<string, string> = {};
  for (let i = 0; i < count; i++) out[toA1({ col: p.col + i, row: p.row })] = shiftFormula(formula, i, 0);
  return out;
}

/** One formula written in `start` and filled `count` cells down. */
export function downFrom(start: string, count: number, formula: string): Record<string, string> {
  const p = parseA1(start);
  const out: Record<string, string> = {};
  for (let i = 0; i < count; i++) out[toA1({ col: p.col, row: p.row + i })] = shiftFormula(formula, 0, i);
  return out;
}

/** One formula filled across a block of `cols` x `rows` cells. */
export function blockFrom(start: string, cols: number, rows: number, formula: string): Record<string, string> {
  const p = parseA1(start);
  const out: Record<string, string> = {};
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) out[toA1({ col: p.col + c, row: p.row + r })] = shiftFormula(formula, c, r);
  return out;
}

/** Values down a column: column('A4', ['101', '102']) puts them in A4 and A5. */
export function column<T extends string | number>(start: string, values: T[]): Record<string, T> {
  const p = parseA1(start);
  const out: Record<string, T> = {};
  values.forEach((v, i) => (out[toA1({ col: p.col, row: p.row + i })] = v));
  return out;
}

/** Values along a row. */
export function row<T extends string | number>(start: string, values: T[]): Record<string, T> {
  const p = parseA1(start);
  const out: Record<string, T> = {};
  values.forEach((v, i) => (out[toA1({ col: p.col + i, row: p.row })] = v));
  return out;
}
