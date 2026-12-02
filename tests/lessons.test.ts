/**
 * Lessons (src/content/lessons): the short reads shown before questions, their worked examples and the
 * shortcut practice sheets. They must cover every core question, teach exactly what the shortcut drills
 * ask, compute every number with the engine, and keep their own storage away from the saved progress.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Tests run in Node, which has no browser storage: give the lessons store an in-memory localStorage (zustand
// reads window.localStorage) before the store loads.
vi.hoisted(() => {
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: (i: number) => [...data.keys()][i] ?? null,
    get length() {
      return data.size;
    },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
  if (typeof (globalThis as { window?: unknown }).window === 'undefined')
    Object.defineProperty(globalThis, 'window', { value: { localStorage: storage }, configurable: true, writable: true });
});
import { ALL_ITEMS, EVERY_ITEM } from '../src/content';
import { CATEGORIES, CATEGORY_TOPICS, categoryTopic } from '../src/content/categories/registry';
import { fnByName } from '../src/content/functions';
import { cellsIn } from '../src/content/lessons/helpers';
import { evaluateExample, isFormulaCell } from '../src/content/lessons/evaluate';
import { gridUnderstands } from '../src/content/lessons/gridKeys';
import { CORE_LESSONS, itemsForLesson, lessonById, lessonFor, LESSONS, SHORTCUT_LESSONS } from '../src/content/lessons';
import type { Lesson } from '../src/content/lessons';
import { SheetSchema } from '../src/content/schema';
import { TOPICS } from '../src/content/topics';
import { isCellError } from '../src/engine/format';
import { isA1 } from '../src/engine/refs';
import { isCapturable } from '../src/grading/advanced';
import { isSelected, passesCheck, practiceClock, practiceKeyValues, rectOfRange, skipResult, type SheetState } from '../src/learn/practice';
import { LESSONS_STORAGE_KEY, useLessons } from '../src/store/lessons';

const OS = ['mac', 'win'] as const;

/** Every piece of text a reader sees in a lesson. */
function textsOf(l: Lesson): string[] {
  return [
    l.title,
    l.goal,
    ...l.body,
    ...(l.points ?? []),
    ...(l.pitfalls ?? []),
    ...(l.examples ?? []).flatMap((e) => [e.title, e.note, ...Object.values(e.cells).filter((v): v is string => typeof v === 'string')]),
    ...(l.shortcuts ?? []).map((s) => s.action),
    ...(l.practice ? [l.practice.title, l.practice.intro, ...l.practice.tasks.flatMap((t) => [t.say, t.tip ?? ''])] : []),
  ];
}

describe('lessons: structure', () => {
  it('has unique, well-formed ids', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    for (const l of LESSONS) expect(lessonById(l.id)).toBe(l);
  });

  it('every lesson is short, with a goal and one to four paragraphs', () => {
    for (const l of LESSONS) {
      expect(l.goal.length, l.id).toBeGreaterThan(20);
      expect(l.body.length, l.id).toBeGreaterThanOrEqual(1);
      expect(l.body.length, l.id).toBeLessThanOrEqual(4);
      expect(l.minutes, l.id).toBeGreaterThanOrEqual(1);
      expect(l.minutes, l.id).toBeLessThanOrEqual(6);
      expect((l.topics?.length ?? 0) + (l.items?.length ?? 0), `${l.id} covers no questions`).toBeGreaterThan(0);
    }
  });

  it('points only at topics and questions that exist (core topics or category subtopics)', () => {
    const topicIds = new Set<string>([...TOPICS.map((t) => t.id), ...CATEGORY_TOPICS.map((t) => t.id)]);
    const itemIds = new Set(EVERY_ITEM.map((i) => i.id));
    for (const l of LESSONS) {
      for (const t of l.topics ?? []) expect(topicIds.has(t), `${l.id}: topic ${t}`).toBe(true);
      for (const i of l.items ?? []) expect(itemIds.has(i), `${l.id}: question ${i}`).toBe(true);
    }
  });

  it('gives every core question except the capstones a lesson', () => {
    for (const item of ALL_ITEMS) {
      if (item.topic === 'cap-cases') continue;
      expect(lessonFor(item), item.id).toBeDefined();
    }
    for (const t of TOPICS) {
      if (t.id === 'cap-cases') continue;
      expect(CORE_LESSONS.some((l) => l.topics?.includes(t.id)), `topic ${t.id} has no lesson`).toBe(true);
    }
  });

  it('gives every category question a lesson, except the capstone cases', () => {
    for (const item of EVERY_ITEM) {
      if (item.category === 'excel-proforma' || item.topic.endsWith('-case')) continue;
      expect(lessonFor(item), `${item.id} (${item.topic})`).toBeDefined();
    }
  });

  it('lessons in categories that need legal verification cite dated sources, or state no real-world rule', () => {
    const legal = new Set(CATEGORIES.filter((c) => c.needsLegalVerification).map((c) => c.slug));
    for (const l of LESSONS) {
      for (const src of l.sources ?? []) {
        expect(src.url, `${l.id}: ${src.label}`).toMatch(/^https:\/\//);
        expect(src.verifiedAsOf, `${l.id}: ${src.label}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(src.label.length, l.id).toBeGreaterThan(5);
      }
      const slug = l.topics?.map((t) => categoryTopic(t)?.category).find(Boolean);
      if (slug && legal.has(slug)) expect((l.sources?.length ?? 0) > 0 || l.noLegalClaim === true, l.id).toBe(true);
    }
  });

  it('every lesson comes before at least one question', () => {
    for (const l of LESSONS) expect(itemsForLesson(l, EVERY_ITEM).length, l.id).toBeGreaterThan(0);
  });

  it('a lesson written for one question wins over its topic lesson', () => {
    const drill = ALL_ITEMS.find((i) => i.id === 'l0-refs-shortcut-navigate')!;
    expect(lessonFor(drill)?.id).toBe('shortcuts-moving');
    const other = ALL_ITEMS.find((i) => i.topic === 'l0-refs' && i.type !== 'shortcut')!;
    expect(lessonFor(other)?.id).toBe('l0-refs');
  });

  it('uses no em dashes and no {placeholders}', () => {
    for (const l of LESSONS)
      for (const t of textsOf(l)) {
        expect(t, l.id).not.toMatch(/—/);
        expect(t, l.id).not.toMatch(/[{}]/);
      }
  });

  it('links only to functions in the Functions guide', () => {
    for (const l of LESSONS) for (const f of l.functions ?? []) expect(fnByName(f), `${l.id}: ${f}`).toBeDefined();
  });
});

describe('lessons: worked examples', () => {
  const examples = LESSONS.flatMap((l) => (l.examples ?? []).map((e) => ({ lesson: l.id, e })));

  it('has examples to check', () => {
    expect(examples.length).toBeGreaterThan(20);
  });

  it('every formula evaluates without an error', () => {
    for (const { lesson, e } of examples) {
      const values = evaluateExample(e);
      for (const [addr, v] of Object.entries(values)) {
        expect(isCellError(v), `${lesson} / ${e.title} / ${addr}: ${JSON.stringify(v)}`).toBe(false);
        expect(v === null || v === '', `${lesson} / ${e.title} / ${addr} is empty`).toBe(false);
      }
    }
  });

  it('uses real cell addresses, and formats only cells that exist', () => {
    for (const { lesson, e } of examples) {
      for (const addr of Object.keys(e.cells)) expect(isA1(addr), `${lesson}: ${addr}`).toBe(true);
      for (const key of Object.keys(e.formats ?? {})) {
        const ok = isA1(key) ? key in e.cells : Object.keys(e.cells).some((a) => a.replace(/[0-9]/g, '') === key);
        expect(ok, `${lesson} / ${e.title}: format for ${key}, which is empty`).toBe(true);
      }
    }
  });

  it('every example has at least one formula, so there is something to work out', () => {
    for (const { lesson, e } of examples) expect(Object.values(e.cells).some(isFormulaCell), `${lesson} / ${e.title}`).toBe(true);
  });

  it('notes never type a result: every number in a note also appears in the sheet', () => {
    for (const { lesson, e } of examples) {
      const sheetText = Object.values(e.cells).map(String).join(' ');
      const withoutRefs = e.note.replace(/\$?[A-Z]{1,2}\$?[0-9]+/g, ' ');
      for (const n of withoutRefs.match(/[0-9][0-9,.]*/g) ?? []) {
        const plain = n.replace(/[,.]$/, '').replace(/,/g, '');
        expect(sheetText.includes(plain), `${lesson} / ${e.title}: "${n}" is not in the sheet`).toBe(true);
      }
    }
  });
});

describe('lessons: shortcuts', () => {
  const drills = ALL_ITEMS.filter((i) => i.type === 'shortcut');

  it('every shortcut drill has its own lesson that lists all its keys exactly', () => {
    expect(drills.length).toBeGreaterThan(0);
    for (const item of drills) {
      if (item.type !== 'shortcut') continue;
      const lesson = SHORTCUT_LESSONS.find((l) => l.items?.includes(item.id));
      expect(lesson, item.id).toBeDefined();
      for (const d of item.drills) {
        const row = lesson!.shortcuts?.find((s) => s.action === d.action);
        expect(row, `${lesson!.id}: ${d.action}`).toBeDefined();
        expect(row!.mac, `${lesson!.id}: ${d.action}`).toBe(d.mac);
        expect(row!.win, `${lesson!.id}: ${d.action}`).toBe(d.win);
      }
    }
  });

  it('"works here" is only claimed for keys the app’s sheet understands', () => {
    for (const l of LESSONS)
      for (const s of l.shortcuts ?? []) {
        if (s.here === undefined) continue;
        for (const os of OS) {
          const combo = s.here === true ? s[os] : s.here;
          expect(gridUnderstands(combo, os), `${l.id}: ${s.action} (${os}: ${combo})`).toBe(true);
          expect(isCapturable(combo, os), `${l.id}: ${s.action} (${os}: ${combo}) cannot reach a web page`).toBe(true);
        }
      }
  });
});

describe('lessons: practice sheets', () => {
  const practices = LESSONS.flatMap((l) => (l.practice ? [{ lesson: l.id, p: l.practice }] : []));

  it('has the two practice sheets, with unique ids', () => {
    expect(practices.length).toBeGreaterThanOrEqual(2);
    const ids = practices.map((x) => x.p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('each sheet is a valid sheet, and every starting cell is real', () => {
    for (const { lesson, p } of practices) {
      expect(() => SheetSchema.parse(p.sheet), lesson).not.toThrow();
      expect(isA1(p.start), lesson).toBe(true);
      for (const t of p.tasks) if (t.from) expect(isA1(t.from), `${lesson}: ${t.say}`).toBe(true);
    }
  });

  it('asks only for keys that a web page receives and the sheet understands', () => {
    for (const { lesson, p } of practices)
      for (const t of p.tasks)
        for (const os of OS) {
          expect(t.keys[os].length, `${lesson}: ${t.say}`).toBeGreaterThan(0);
          for (const k of t.keys[os]) {
            expect(gridUnderstands(k, os), `${lesson}: ${t.say} (${os}: ${k})`).toBe(true);
            expect(isCapturable(k, os), `${lesson}: ${t.say} (${os}: ${k})`).toBe(true);
          }
        }
  });

  it('checks only cells that can be filled, and has a sensible par', () => {
    for (const { lesson, p } of practices)
      for (const t of p.tasks) {
        expect(t.par, `${lesson}: ${t.say}`).toBeGreaterThanOrEqual(1);
        if (t.check.kind === 'values' || t.check.kind === 'empty')
          for (const a of t.check.cells.flatMap(cellsIn))
            expect(p.sheet.cells[a]?.kind, `${lesson}: ${t.say} checks ${a}`).toBe('target');
        if (t.check.kind === 'select') for (const a of t.check.range.split(':')) expect(isA1(a), `${lesson}: ${t.say}`).toBe(true);
      }
  });

  it('the first task can begin where the sheet starts', () => {
    for (const { p } of practices) expect(p.tasks[0].from ?? p.start).toBe(p.start);
  });
});

describe('practice sheet rules', () => {
  const practices = LESSONS.flatMap((l) => (l.practice ? [l.practice] : []));
  // the sheet reports its visible size with every selection; any size works as long as it is consistent
  const ROWS = 30;
  const COLS = 12;
  const selOf = (range: string) => ({ ...rectOfRange(range), rows: ROWS, cols: COLS });

  it('reads ranges and selections', () => {
    expect(rectOfRange('B4:D15')).toEqual({ r0: 3, r1: 14, c0: 1, c1: 3 });
    expect(isSelected(selOf('C19:F19'), 'C19:F19')).toBe(true);
    expect(isSelected(selOf('C19:F19'), 'C19')).toBe(false);
    expect(isSelected(null, 'A1')).toBe(false);
  });

  it('a skipped step always leaves the sheet in a state that passes it, so the next step can go on', () => {
    for (const p of practices) {
      const key = practiceKeyValues(p);
      let state: SheetState = { sel: selOf(p.start), mode: { editing: false, formulas: false }, attempt: {} };
      for (const t of p.tasks) {
        const left = skipResult(t.check, p, state.sel);
        if (left.select) state = { ...state, sel: selOf(left.select) };
        if (left.cells) state = { ...state, attempt: { ...state.attempt, [p.sheet.name]: { ...(state.attempt[p.sheet.name] ?? {}), ...left.cells } } };
        // showing formulas and editing cannot be done for the student: stand in for the key press
        if (t.check.kind === 'formulas') state = { ...state, mode: { ...state.mode, formulas: t.check.on } };
        if (t.check.kind === 'editing') state = { ...state, mode: { ...state.mode, editing: t.check.on } };
        expect(passesCheck(t.check, p, state, key), `${p.id}: ${t.say}`).toBe(true);
      }
    }
  });

  it('a step that fills cells passes only when they hold the right values', () => {
    const filling = practices.find((p) => p.id === 'practice-filling')!;
    const key = practiceKeyValues(filling);
    const first = filling.tasks[0].check;
    const state = (d4: string): SheetState => ({ sel: null, mode: { editing: false, formulas: false }, attempt: { Rents: { D4: d4 } } });
    expect(passesCheck(first, filling, state(''), key)).toBe(false);
    expect(passesCheck(first, filling, state('=C4*11'), key)).toBe(false);
    expect(passesCheck(first, filling, state('=C4*12'), key)).toBe(true);
    expect(passesCheck(first, filling, state('=12*C4'), key)).toBe(true);
  });

  it('formats the clock as minutes, seconds and tenths', () => {
    expect(practiceClock(0)).toBe('0:00.0');
    expect(practiceClock(65400)).toBe('1:05.4');
  });
});

describe('lessons store', () => {
  beforeEach(() => {
    localStorage.clear();
    useLessons.setState({ read: {}, best: {}, autoShow: true });
  });

  it('remembers what was read under its own key, never the saved progress', () => {
    useLessons.getState().markRead('l0-refs');
    expect(useLessons.getState().read['l0-refs']).toBeGreaterThan(0);
    expect(LESSONS_STORAGE_KEY).not.toBe('pro-forma-gym/v1');
    expect(localStorage.getItem(LESSONS_STORAGE_KEY)).toContain('l0-refs');
    expect(localStorage.getItem('pro-forma-gym/v1')).toBeNull();
  });

  it('keeps the first time a lesson was read', () => {
    useLessons.getState().markRead('l0-core');
    const first = useLessons.getState().read['l0-core'];
    useLessons.getState().markRead('l0-core');
    expect(useLessons.getState().read['l0-core']).toBe(first);
  });

  it('keeps the faster practice run, and on a tie the one with fewer keys', () => {
    const { recordPractice } = useLessons.getState();
    recordPractice('practice-moving', { ms: 20000, keys: 14, shortcuts: 9, steps: 9 });
    recordPractice('practice-moving', { ms: 25000, keys: 11, shortcuts: 9, steps: 9 });
    expect(useLessons.getState().best['practice-moving'].ms).toBe(20000);
    recordPractice('practice-moving', { ms: 20000, keys: 12, shortcuts: 9, steps: 9 });
    expect(useLessons.getState().best['practice-moving'].keys).toBe(12);
    recordPractice('practice-moving', { ms: 18000, keys: 16, shortcuts: 8, steps: 9 });
    expect(useLessons.getState().best['practice-moving'].ms).toBe(18000);
  });
});
