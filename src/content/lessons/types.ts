/**
 * Lessons: a short read before the questions, with worked examples.
 *
 * A lesson is shown the first time a student reaches a question it covers ("Learn first"), and can be
 * reread from the Learn page. Lessons never change a question or the saved progress: whether a lesson
 * has been read lives in its own store (src/store/lessons.ts).
 *
 * Rules (checked by tests/lessons.test.ts): no em dashes, no {placeholders}, every formula in an example
 * evaluates without an error, every topic and question id exists, and shortcut practice sheets only use
 * keys the app's sheet understands.
 */
import type { NumFormat } from '../../engine/format';
import type { SheetSpec } from '../schema';

/** A worked example on a small sample sheet. Formula cells are computed live, never typed in. */
export interface LessonExample {
  title: string;
  /** cell -> label text, a number (an input, shown in blue), or a formula starting with "=". */
  cells: Record<string, string | number>;
  /** Display formats by cell ("B4") or by whole column ("B"). */
  formats?: Record<string, NumFormat>;
  /** What to notice, in words. Never a typed-in result: the sheet shows the numbers. */
  note: string;
}

export interface LessonShortcut {
  action: string;
  mac: string;
  win: string;
  /**
   * Whether it can be tried in this app's sheets: true, or the keys to use here when Excel's own
   * cannot reach a web page (Excel for Mac's Cmd+T is the browser's new tab, so here it is "F4").
   * Left out: Excel only.
   */
  here?: true | string;
}

export type PracticeCheck =
  /** The selection is exactly this cell or range. */
  | { kind: 'select'; range: string }
  /** Whole rows (1-based, inclusive) are selected. */
  | { kind: 'rows'; from: number; to: number }
  /** Whole columns are selected. */
  | { kind: 'columns'; from: string; to: string }
  /** Every cell of the sheet is selected. */
  | { kind: 'all' }
  /** These cells (ranges allowed) hold the answer key's values. */
  | { kind: 'values'; cells: string[] }
  /** These cells (ranges allowed) are empty. */
  | { kind: 'empty'; cells: string[] }
  /** Formulas are (or are not) shown instead of values. */
  | { kind: 'formulas'; on: boolean }
  /** A cell is (or is not) being edited. */
  | { kind: 'editing'; on: boolean };

export interface PracticeTask {
  /** The instruction, in plain words. */
  say: string;
  /** Put the selection here before the task starts (left out: carry on from the last task). */
  from?: string;
  /** The shortcut(s) that do the job, written like the drills ("Cmd+Down"). */
  keys: { mac: string[]; win: string[] };
  check: PracticeCheck;
  /** The fewest key presses for this step: the "par" for the whole run is the sum. */
  par: number;
  /** An extra line shown with the task (for example a trick worth knowing). */
  tip?: string;
}

export interface Practice {
  id: string;
  title: string;
  intro: string;
  sheet: SheetSpec;
  start: string;
  tasks: PracticeTask[];
}

export interface Lesson {
  /** lowercase-with-dashes; never reused (whether it has been read is stored by id). */
  id: string;
  title: string;
  minutes: number;
  /** The questions this lesson comes before: whole topics, or single question ids (ids win). */
  topics?: string[];
  items?: string[];
  /** One sentence: what you will be able to do after reading. */
  goal: string;
  /** Short paragraphs. */
  body: string[];
  /** The key ideas, as a short list. */
  points?: string[];
  examples?: LessonExample[];
  shortcuts?: LessonShortcut[];
  practice?: Practice;
  /** Mistakes people make, one sentence each with the fix. */
  pitfalls?: string[];
  /** Entries in the Functions guide worth opening next. */
  functions?: string[];
  /**
   * Where the rules stated in the lesson were checked (required for categories that need legal
   * verification). Only state a law, fee or official figure that a source here confirms.
   */
  sources?: LessonSource[];
  /** In a category that needs legal verification: the lesson states no real-world rule (hypothetical standards only). */
  noLegalClaim?: boolean;
}

export interface LessonSource {
  label: string;
  url: string;
  /** YYYY-MM-DD */
  verifiedAsOf: string;
}
