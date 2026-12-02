/**
 * The rules of a shortcut practice sheet, apart from the screen: when a step is done, and what a skipped
 * step leaves behind. Used by components/lessons/ShortcutPractice.tsx and tested in tests/lessons.test.ts.
 */
import { cellsIn } from '../content/lessons/helpers';
import type { Practice, PracticeCheck } from '../content/lessons/types';
import type { CellValue } from '../engine/format';
import { colToLetter, letterToCol } from '../engine/refs';
import { Workbook } from '../engine/workbook';
import { buildSheetData, type GridAttempt } from '../grading/gridGrader';

/** The selection as the sheet reports it: 0-based rows and columns, plus the size of the visible sheet. */
export interface SheetSelection {
  r0: number;
  r1: number;
  c0: number;
  c1: number;
  rows: number;
  cols: number;
}

export interface SheetMode {
  editing: boolean;
  formulas: boolean;
}

export interface SheetState {
  sel: SheetSelection | null;
  mode: SheetMode;
  attempt: GridAttempt;
}

/** "B4:D4" -> 0-based rows and columns. */
export function rectOfRange(range: string): { r0: number; r1: number; c0: number; c1: number } {
  const cells = cellsIn(range);
  const col = (a: string) => letterToCol(a.replace(/[0-9]/g, ''));
  const row = (a: string) => Number(a.replace(/[A-Z]/g, '')) - 1;
  const first = cells[0];
  const last = cells[cells.length - 1];
  return { r0: row(first), r1: row(last), c0: col(first), c1: col(last) };
}

/** The selection is exactly this cell or range. */
export function isSelected(sel: SheetSelection | null, range: string): boolean {
  if (!sel) return false;
  const r = rectOfRange(range);
  return sel.r0 === r.r0 && sel.r1 === r.r1 && sel.c0 === r.c0 && sel.c1 === r.c1;
}

/** m:ss.s */
export function practiceClock(ms: number): string {
  const tenths = Math.floor(Math.max(0, ms) / 100);
  const m = Math.floor(tenths / 600);
  const s = (tenths % 600) / 10;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`;
}

/** The answer key's value of every yellow cell on the practice sheet. */
export function practiceKeyValues(practice: Practice): Record<string, CellValue> {
  const wb = new Workbook(buildSheetData([practice.sheet], 'key'));
  try {
    const out: Record<string, CellValue> = {};
    for (const [addr, c] of Object.entries(practice.sheet.cells)) if (c.kind === 'target') out[addr] = wb.get(practice.sheet.name, addr);
    return out;
  } finally {
    wb.destroy();
  }
}

function sameValue(a: CellValue, b: CellValue): boolean {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  return a === b;
}

/** Does the sheet show what this step asks for? */
export function passesCheck(check: PracticeCheck, practice: Practice, state: SheetState, key: Record<string, CellValue>): boolean {
  const { sel, mode, attempt } = state;
  const typed = attempt[practice.sheet.name] ?? {};
  switch (check.kind) {
    case 'select':
      return isSelected(sel, check.range);
    case 'rows':
      return !!sel && sel.c0 === 0 && sel.c1 === sel.cols - 1 && sel.r0 === check.from - 1 && sel.r1 === check.to - 1;
    case 'columns':
      return !!sel && sel.r0 === 0 && sel.r1 === sel.rows - 1 && sel.c0 === letterToCol(check.from) && sel.c1 === letterToCol(check.to);
    case 'all':
      return !!sel && sel.r0 === 0 && sel.c0 === 0 && sel.r1 === sel.rows - 1 && sel.c1 === sel.cols - 1;
    case 'values': {
      const cells = check.cells.flatMap(cellsIn);
      if (cells.some((a) => !(typed[a] ?? '').trim())) return false;
      const wb = new Workbook(buildSheetData([practice.sheet], 'student', attempt));
      try {
        return cells.every((a) => sameValue(wb.get(practice.sheet.name, a), key[a] ?? null));
      } finally {
        wb.destroy();
      }
    }
    case 'empty':
      return check.cells.flatMap(cellsIn).every((a) => !(typed[a] ?? '').trim());
    case 'formulas':
      return mode.formulas === check.on;
    case 'editing':
      return mode.editing === check.on;
  }
}

/**
 * What a skipped step leaves behind, so the next step can still be done: a range to select, or cells to
 * set (a filled step gets the answer key's formulas; an emptied one gets blanks). Showing formulas and
 * editing cannot be done for the student, so those leave nothing.
 */
export function skipResult(check: PracticeCheck, practice: Practice, sel: SheetSelection | null): { select?: string; cells?: Record<string, string> } {
  const rows = sel?.rows ?? 1;
  const cols = sel?.cols ?? 1;
  switch (check.kind) {
    case 'select':
      return { select: check.range };
    case 'rows':
      return { select: `A${check.from}:${colToLetter(cols - 1)}${check.to}` };
    case 'columns':
      return { select: `${check.from}1:${check.to}${rows}` };
    case 'all':
      return { select: `A1:${colToLetter(cols - 1)}${rows}` };
    case 'values':
    case 'empty': {
      const cells: Record<string, string> = {};
      for (const a of check.cells.flatMap(cellsIn)) {
        const c = practice.sheet.cells[a];
        if (c?.kind === 'target') cells[a] = check.kind === 'values' ? c.solution : '';
      }
      return { cells };
    }
    default:
      return {};
  }
}
