/**
 * The same checks tests/content.test.ts and tests/grader.test.ts run on the
 * core course, applied to every question in the other categories: schema,
 * ids, templates, answer keys under random inputs, and that every listed
 * mistake is graded wrong and named. New category questions are covered
 * automatically.
 */
import { describe, expect, it } from 'vitest';
import { ALL_ITEMS, CATEGORY_ITEMS, EVERY_ITEM } from '../src/content';
import { CATEGORY_RAW_ITEMS } from '../src/content/categories';
import { categoryBySlug, categoryTopic, CORE_CATEGORY } from '../src/content/categories/registry';
import {
  ItemSchema,
  SHEET_GRADED_TYPES,
  WORKBOOK_TYPES,
  type CaseQItem,
  type DocReviewItem,
  type ErrorHuntItem,
  type EstimateItem,
  type GoNoGoItem,
  type Item,
  type JudgmentItem,
  type LeaseSimItem,
  type McqItem,
  type NumericItem,
  type OrderItem,
  type PlanGridItem,
  type PlanQItem,
  type PredictItem,
  type SheetGradedItem,
} from '../src/content/schema';
import { formatValue, isCellError } from '../src/engine/format';
import { seededRng } from '../src/engine/rng';
import { isValidVarName, renderTemplate, sampleVars } from '../src/engine/variables';
import { evalFormula } from '../src/engine/workbook';
import { buggyAttempt, caseSheets, goNoGoTruth, gradeErrorHunt, gradeEstimate, gradeGoNoGo, gradePredict, orderScore, predictTruth } from '../src/grading/advanced';
import {
  gradeDocReview,
  gradeLocate,
  gradeLocateMany,
  gradeMeasure,
  identifyOptions,
  JUDGMENT_SCORE,
  judgmentOptions,
  locateTargets,
  matchingElements,
  matchingPlaced,
  navigateOptions,
  placedElements,
  renderDocument,
} from '../src/grading/category';
import { baseKeyValues, checkAnswerKey, collectTargets, gradeGrid, solutionAttempt, type GridAttempt } from '../src/grading/gridGrader';
import { gradePlanGrid, keyItem, keySheets, modelAttempt, planGridProblems, takeoffSheet, takeoffValue } from '../src/grading/plangrid';
import { applyPaths, configureKey, getPath, gradeLeaseConfigure, gradeLeaseRead, gradeLeaseShock, leaseItemProblems, runScenario, scenarioFor, shockTruth } from '../src/grading/leases';
import { buildMcqOptions, gradeNumeric, numericAnswer } from '../src/grading/simple';
import { buildPlanSet } from '../src/plans/sets';

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);
const GRID_SEEDS = [1, 2, 3, 4, 5];
const LEFTOVER = /\{[^}]*\}/;
const COMPUTED = /\{(=[^}|]+)(?:\|[a-z0-9]+)?\}/g;

const of = <T extends Item>(type: T['type']) => CATEGORY_ITEMS.filter((i): i is T => i.type === type);
const varsOf = (item: Item) => ('vars' in item ? item.vars : []);

function templatedTexts(item: Item): string[] {
  const out = [item.prompt];
  if (item.type === 'flashcard') out.push(item.answer, ...item.hints);
  if (item.type === 'mcq' || item.type === 'numeric') out.push(item.explanation, ...item.hints, ...('mistakes' in item ? item.mistakes.map((m) => m.label) : []));
  if (item.type === 'estimate') out.push(item.explanation, item.shortcut);
  if (item.type === 'gonogo') out.push(item.explanation, ...item.criteria.map((c) => c.note));
  if (item.type === 'judgment') out.push(item.explanation, ...item.options.flatMap((o) => [o.text, o.why]));
  if (item.type === 'docreview') out.push(item.explanation, ...item.document.lines.flatMap((l) => [l.text, ...(l.cells ?? [])]), ...item.issues.map((i) => i.label));
  return out;
}

function withCells(item: SheetGradedItem | ErrorHuntItem, cells: Record<string, string>, sheet?: string): GridAttempt {
  const attempt = solutionAttempt(item.workbook.sheets);
  const name = sheet ?? item.workbook.sheets[0].name;
  attempt[name] = { ...attempt[name], ...cells };
  return attempt;
}

describe('category content: schema and bookkeeping', () => {
  it('every question matches the schema', () => {
    for (const raw of CATEGORY_RAW_ITEMS) {
      const result = ItemSchema.safeParse(raw);
      expect(result.success, `${(raw as { id?: string }).id}: ${result.success ? '' : JSON.stringify(result.error.issues)}`).toBe(true);
    }
  });

  it('ids are unique across the whole app, and none collides with the core course', () => {
    expect(new Set(EVERY_ITEM.map((i) => i.id)).size).toBe(EVERY_ITEM.length);
    const core = new Set(ALL_ITEMS.map((i) => i.id));
    for (const item of CATEGORY_ITEMS) expect(core.has(item.id), item.id).toBe(false);
  });

  it('each question sits in a subtopic of its own category and level, and its id starts with the category', () => {
    for (const item of CATEGORY_ITEMS) {
      expect(item.category, item.id).not.toBe(CORE_CATEGORY);
      expect(categoryBySlug(item.category), `${item.id}: unknown category`).toBeDefined();
      const topic = categoryTopic(item.topic);
      expect(topic?.category, `${item.id}: topic ${item.topic}`).toBe(item.category);
      expect(topic?.level, `${item.id} level`).toBe(item.level);
      expect(item.id.startsWith(`${item.category}-`), `${item.id} should start with ${item.category}-`).toBe(true);
    }
  });

  it('the core course is untouched by the category system', () => {
    for (const item of ALL_ITEMS) expect(item.category, item.id).toBe(CORE_CATEGORY);
    expect(ALL_ITEMS.some((i) => ['judgment', 'docreview', 'plan'].includes(i.type))).toBe(false);
  });

  it('categories that need legal verification carry a date and a source, or declare no legal claim', () => {
    for (const item of CATEGORY_ITEMS) {
      if (!categoryBySlug(item.category)!.needsLegalVerification) continue;
      const verified = Boolean(item.verifiedAsOf && item.sourceUrl);
      expect(verified || item.noLegalClaim === true, `${item.id}: needs verifiedAsOf + sourceUrl, or noLegalClaim`).toBe(true);
      expect(verified && item.noLegalClaim === true, `${item.id}: cannot be both verified and noLegalClaim`).toBe(false);
    }
  });

  it('a source and a verification date always come together', () => {
    for (const item of CATEGORY_ITEMS) expect(Boolean(item.verifiedAsOf), item.id).toBe(Boolean(item.sourceUrl));
  });

  it('variable names are safe, and every question has tags, a time estimate and no em dashes', () => {
    for (const item of CATEGORY_ITEMS) {
      for (const v of varsOf(item)) expect(isValidVarName(v.name), `${item.id}: bad variable name "${v.name}"`).toBe(true);
      expect(item.tags.length, item.id).toBeGreaterThan(0);
      expect(item.estMinutes, item.id).toBeGreaterThan(0);
      expect(JSON.stringify(item).includes('—'), `${item.id} contains an em dash`).toBe(false);
    }
  });

  it('hints contain no {placeholders}: every question screen shows hints exactly as written', () => {
    for (const item of CATEGORY_ITEMS) {
      for (const h of item.hints) expect(/[{}]/.test(h), `${item.id}: hint "${h}"`).toBe(false);
    }
  });

  it('document review titles contain no {placeholders}: only the lines are filled in', () => {
    for (const item of CATEGORY_ITEMS) {
      if (item.type !== 'docreview') continue;
      expect(/[{}]/.test(item.document.title), `${item.id}: document title "${item.document.title}"`).toBe(false);
    }
  });

  it('titles are not duplicated within a category', () => {
    const seen = new Set<string>();
    for (const item of CATEGORY_ITEMS) {
      const key = `${item.category}|${item.title.toLowerCase()}`;
      expect(seen.has(key), `duplicate title "${item.title}"`).toBe(false);
      seen.add(key);
    }
  });

  it('sheet tasks have unique sheet names and the right number of answer cells', () => {
    for (const item of CATEGORY_ITEMS) {
      if (!WORKBOOK_TYPES.includes(item.type) || !('workbook' in item)) continue;
      const names = item.workbook.sheets.map((s) => s.name);
      expect(new Set(names).size, `${item.id}: duplicate sheet names`).toBe(names.length);
      if (item.type === 'formula') expect(collectTargets(item.workbook.sheets).length, item.id).toBe(1);
      if (item.type === 'predict') expect(collectTargets(item.workbook.sheets).length, item.id).toBe(0);
    }
  });
});

describe('category content: text renders cleanly', () => {
  for (const item of CATEGORY_ITEMS) {
    if (item.type === 'plan' || item.type === 'plangrid') continue; // these use the plan's facts; checked below
    it(item.id, () => {
      for (const seed of SEEDS.slice(0, 8)) {
        // a document review with a drawing can also use the drawing's facts
        const values = item.type === 'docreview' && item.figure ? renderDocument(item, seed).values : sampleVars(varsOf(item), seededRng(item.id, seed));
        for (const text of templatedTexts(item)) {
          for (const m of text.matchAll(COMPUTED)) {
            const v = evalFormula(m[1], values);
            expect(isCellError(v), `${item.id} seed ${seed}: ${m[1]} is an error`).toBe(false);
          }
          expect(LEFTOVER.test(renderTemplate(text, values, varsOf(item))), `${item.id} seed ${seed}: "${text}"`).toBe(false);
        }
      }
    });
  }
});

describe('category content: numeric answer keys', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  for (const item of of<NumericItem>('numeric')) {
    it(item.id, () => {
      for (const seed of SEEDS) {
        const values = sampleVars(item.vars, seededRng(item.id, seed));
        const answer = numericAnswer(item, values);
        expect(Number.isFinite(answer), `${item.id} seed ${seed}`).toBe(true);
        const typed = gradeNumeric(item, values, formatValue(answer, item.format));
        const exact = gradeNumeric(item, values, String(answer));
        expect(exact.correct, `${item.id} seed ${seed}: exact answer rejected`).toBe(true);
        expect(typed.correct, `${item.id} seed ${seed}: the answer as displayed is rejected`).toBe(true);
        for (const m of item.mistakes) {
          const v = evalFormula(m.formula, values);
          expect(typeof v, `${item.id}: mistake ${m.formula}`).toBe('number');
          const res = gradeNumeric(item, values, String(v));
          expect(res.correct, `${item.id} seed ${seed}: mistake ${m.formula} is graded correct`).toBe(false);
          expect(res.category, `${item.id} seed ${seed}: mistake ${m.formula} not recognised`).toBe(m.category);
        }
        expect(gradeNumeric(item, values, '').correct).toBe(false);
        expect(gradeNumeric(item, values, String(answer * 2.5)).correct).toBe(false);
      }
    });
  }
});

describe('category content: multiple choice', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  for (const item of of<McqItem>('mcq')) {
    it(item.id, () => {
      for (const seed of SEEDS) {
        const rng = seededRng(item.id, seed);
        const values = sampleVars(item.vars, rng);
        const options = buildMcqOptions(item, values, rng);
        expect(options.filter((o) => o.correct).length).toBe(1);
        expect(options.length, `${item.id} seed ${seed}: options collapsed`).toBe(item.distractors.length + 1);
        expect(new Set(options.map((o) => o.text)).size).toBe(options.length);
        for (const o of options) expect(LEFTOVER.test(o.text), `${item.id}: "${o.text}"`).toBe(false);
      }
    });
  }
});

describe('category content: estimate, predict, go/no-go, ordering', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  for (const item of of<EstimateItem>('estimate')) {
    it(item.id, () => {
      for (const seed of SEEDS) {
        const values = sampleVars(item.vars, seededRng(item.id, seed));
        const exact = gradeEstimate(item, values, '0', '0').expected;
        expect(Number.isFinite(exact) && exact !== 0, `${item.id} seed ${seed}`).toBe(true);
        expect(gradeEstimate(item, values, String(exact * (1 + item.ballpark * 0.8)), String(exact)).score).toBe(1);
        for (const m of item.mistakes) {
          const v = evalFormula(m.formula, values);
          const res = gradeEstimate(item, values, String(exact), String(v));
          expect(res.exactRight, `${item.id} seed ${seed}: mistake ${m.formula} is graded correct`).toBe(false);
          expect(res.category, `${item.id} seed ${seed}: mistake ${m.formula}`).toBe(m.category);
        }
      }
    });
  }
  for (const item of of<PredictItem>('predict')) {
    it(item.id, () => {
      const directions = new Set<string>();
      for (const seed of SEEDS.slice(0, 20)) {
        const t = predictTruth(item, seed);
        expect(Number.isFinite(t.base) && Number.isFinite(t.shocked), `${item.id} seed ${seed}`).toBe(true);
        directions.add(t.direction);
        expect(gradePredict(item, t, t.direction, Math.abs(t.change)).score).toBe(1);
      }
      expect([...directions], `${item.id}: direction depends on the inputs`).toHaveLength(1);
    });
  }
  for (const item of of<GoNoGoItem>('gonogo')) {
    it(item.id, () => {
      const calls = new Set<boolean>();
      for (const seed of Array.from({ length: 60 }, (_, i) => i + 1)) {
        const t = goNoGoTruth(item, sampleVars(item.vars, seededRng(item.id, seed)));
        calls.add(t.go);
        expect(gradeGoNoGo(t, t.go, t.criteria.map((c) => c.pass))).toBe(1);
      }
      expect(calls.size, `${item.id}: every random draw gives the same call`).toBe(2);
    });
  }
  for (const item of of<OrderItem>('order')) {
    it(item.id, () => {
      expect(new Set(item.lines).size).toBe(item.lines.length);
      expect(orderScore(item.lines, item.lines)).toBe(1);
    });
  }
});

describe('category content: scenario judgment', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  for (const item of of<JudgmentItem>('judgment')) {
    it(item.id, () => {
      expect(item.options.filter((o) => o.rating === 'best').length, 'exactly one best option').toBe(1);
      expect(item.options.some((o) => o.rating === 'poor'), 'at least one poor option').toBe(true);
      for (const seed of SEEDS) {
        const rng = seededRng(item.id, seed);
        const values = sampleVars(item.vars, rng);
        const options = judgmentOptions(item, values, rng);
        expect(new Set(options.map((o) => o.text)).size, 'options must read differently').toBe(options.length);
        for (const o of options) {
          expect(LEFTOVER.test(o.text + o.why), `${item.id}: "${o.text}"`).toBe(false);
          expect(JUDGMENT_SCORE[o.rating]).toBe(o.rating === 'best' ? 1 : o.rating === 'acceptable' ? 0.5 : 0);
        }
      }
    });
  }
});

describe('category content: document review', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  for (const item of of<DocReviewItem>('docreview')) {
    it(item.id, () => {
      const flaggable = item.document.lines.filter((l) => !l.heading).map((l) => l.id);
      const issueLines = item.issues.flatMap((i) => i.lines);
      expect(flaggable.length - issueLines.length, 'needs clean lines as well as problems').toBeGreaterThanOrEqual(item.issues.length);

      expect(gradeDocReview(item, item.issues.map((i) => i.lines[0])).score).toBe(1);
      expect(gradeDocReview(item, []).score).toBe(0);
      // flagging everything must not pay
      expect(gradeDocReview(item, flaggable).score).toBeLessThan(0.5);
      const one = gradeDocReview(item, [item.issues[0].lines[0]]);
      expect(one.score).toBeCloseTo(1 / item.issues.length);
      const clean = flaggable.find((id) => !issueLines.includes(id))!;
      expect(gradeDocReview(item, [...item.issues.map((i) => i.lines[0]), clean]).score).toBeLessThan(1);

      for (const seed of SEEDS.slice(0, 10)) {
        const doc = renderDocument(item, seed);
        for (const l of doc.lines) expect(LEFTOVER.test([l.text, ...l.cells].join(' ')), `${item.id} line ${l.id}`).toBe(false);
        for (const i of doc.issues) expect(LEFTOVER.test(i.label), `${item.id}: "${i.label}"`).toBe(false);
      }
    });
  }
});

describe('category content: plan reading', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  for (const item of of<PlanQItem>('plan')) {
    describe(item.id, () => {
      const sets = item.plan.variants.map((v) => buildPlanSet(item.plan.set, v));

      it('prompt and explanation render from the plan facts for every variant', () => {
        for (const set of sets) {
          for (const text of [item.prompt, item.explanation, ...item.hints]) {
            for (const m of text.matchAll(COMPUTED)) expect(isCellError(evalFormula(m[1], set.facts)), `${m[1]}`).toBe(false);
            expect(LEFTOVER.test(renderTemplate(text, set.facts, [])), text).toBe(false);
          }
        }
      });

      if (item.task.kind === 'locate') {
        const task = item.task;
        it('has clickable targets where it says they are, and wrong clicks are graded wrong', () => {
          for (const set of sets) {
            const targets = locateTargets(item, set);
            expect(targets.length, 'no clickable element matches the targets').toBeGreaterThanOrEqual(task.pick);
            const home = targets[0].sheet;
            if (task.onSheet) {
              expect(home).toBe(task.onSheet);
              expect(task.onSheet, 'onSheet is for tasks that start on a different sheet').not.toBe(item.plan.sheet);
            } else {
              expect(targets.some((t) => t.sheet === item.plan.sheet), 'a target must be on the starting sheet').toBe(true);
            }
            for (const t of targets) expect(gradeLocate(item, set, t.key).correct).toBe(true);
            expect(gradeLocate(item, set, null).correct).toBe(false);
            const targetKeys = new Set(targets.map((t) => t.key));
            const others = placedElements(set).filter((p) => (p.sheet === item.plan.sheet || p.sheet === home) && !targetKeys.has(p.key));
            expect(others.length, 'needs clickable wrong answers').toBeGreaterThan(3);
            for (const o of others) expect(gradeLocate(item, set, o.key).correct, o.key).toBe(false);
            for (const d of task.decoys) {
              const hit = matchingPlaced(set, [d.match]).filter((p) => !targetKeys.has(p.key));
              expect(hit.length, `decoy "${d.match}" matches nothing clickable`).toBeGreaterThan(0);
              const res = gradeLocate(item, set, hit[0].key);
              expect(res.correct).toBe(false);
              // an earlier decoy may claim the same element; what matters is that it gets specific feedback
              expect(task.decoys.map((x) => x.why)).toContain(res.message);
            }
            // scoring: all the picks needed, and nothing else, is full marks; a wrong pick cancels a right one
            const need = targets.slice(0, task.pick).map((t) => t.key);
            expect(gradeLocateMany(item, set, need).score).toBe(1);
            expect(gradeLocateMany(item, set, []).score).toBe(0);
            expect(gradeLocateMany(item, set, [others[0].key]).score).toBe(0);
            if (task.pick > 1) {
              expect(gradeLocateMany(item, set, need.slice(0, 1)).score).toBeCloseTo(1 / task.pick);
              expect(gradeLocateMany(item, set, [...need.slice(0, task.pick - 1), others[0].key]).score).toBeCloseTo((task.pick - 2) / task.pick);
            }
          }
        });
      }

      if (item.task.kind === 'navigate') {
        const task = item.task;
        it('offers every sheet of the set once, with exactly one right answer', () => {
          for (const set of sets) {
            const options = navigateOptions(item, set, seededRng(item.id, 1));
            expect(options.filter((o) => o.correct).map((o) => o.sheet)).toEqual([task.correctSheet]);
            expect(new Set(options.map((o) => o.sheet)).size).toBe(options.length);
            for (const sheet of set.sheets) expect(options.some((o) => o.sheet === sheet.id), sheet.id).toBe(true);
            for (const d of task.distractorSheets) expect(set.sheets.some((sh) => sh.id === d), `${d} is a real sheet, not a distractor`).toBe(false);
            expect(options.length).toBeGreaterThanOrEqual(4);
            if (task.highlight) expect(matchingElements(set, [task.highlight]).length).toBeGreaterThan(0);
          }
        });
      }

      if (item.task.kind === 'measure') {
        const task = item.task;
        it('answer key is finite, accepted as displayed, and every mistake is caught by name', () => {
          for (const set of sets) {
            const answer = evalFormula(task.answer, set.facts);
            expect(typeof answer === 'number' && Number.isFinite(answer), `answer for ${JSON.stringify(set.params)}`).toBe(true);
            expect(gradeMeasure(item, set, String(answer)).correct).toBe(true);
            expect(gradeMeasure(item, set, formatValue(answer as number, task.format)).correct, 'the answer as displayed').toBe(true);
            expect(gradeMeasure(item, set, '').correct).toBe(false);
            for (const m of task.mistakes) {
              const v = evalFormula(m.formula, set.facts);
              expect(typeof v, `mistake ${m.formula}`).toBe('number');
              const res = gradeMeasure(item, set, String(v));
              expect(res.correct, `mistake ${m.formula} is graded correct`).toBe(false);
              expect(res.category, `mistake ${m.formula} not recognised`).toBe(m.category);
            }
          }
        });
      }

      if (item.task.kind === 'identify') {
        const task = item.task;
        it('highlights something real and offers distinct options', () => {
          for (const set of sets) expect(matchingElements(set, [task.highlight]).length).toBeGreaterThan(0);
          const options = identifyOptions(item, seededRng(item.id, 1));
          expect(options.filter((o) => o.correct).length).toBe(1);
          expect(new Set(options.map((o) => o.text)).size).toBe(options.length);
        });
      }
    });
  }
});

describe('category content: lease simulator', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  for (const item of of<LeaseSimItem>('leasesim')) {
    describe(item.id, () => {
      const starts = (item.variants.length ? item.variants : [{}]).map((v) => applyPaths(item.scenario, v));

      it('the scenario is sound, and every text renders from the report for every variant', () => {
        expect(leaseItemProblems(item)).toEqual([]);
        const texts = [item.prompt, item.explanation, ...item.hints];
        if (item.task.kind === 'read') texts.push(...item.task.mistakes.map((m) => m.label));
        for (const start of starts) {
          const run = runScenario(start);
          expect(run.cf.length).toBe(start.years + 1);
          for (const [name, value] of Object.entries(run.facts)) expect(Number.isFinite(value), name).toBe(true);
          for (const text of texts) {
            for (const m of text.matchAll(COMPUTED)) expect(isCellError(evalFormula(m[1], run.facts)), m[1]).toBe(false);
            expect(LEFTOVER.test(renderTemplate(text, run.facts, [])), text).toBe(false);
          }
        }
        // every seed lands on one of the variants
        for (let seed = 1; seed <= 12; seed++) expect(starts.some((s) => JSON.stringify(s) === JSON.stringify(scenarioFor(item, seed)))).toBe(true);
      });

      if (item.task.kind === 'read') {
        const task = item.task;
        it('answer key is finite, accepted as displayed, and every mistake is caught by name', () => {
          for (const start of starts) {
            const run = runScenario(start);
            const answer = evalFormula(task.answer, run.facts);
            expect(typeof answer === 'number' && Number.isFinite(answer)).toBe(true);
            expect(gradeLeaseRead(item, run, String(answer)).correct).toBe(true);
            expect(gradeLeaseRead(item, run, formatValue(answer as number, task.format)).correct, 'the answer as displayed').toBe(true);
            expect(gradeLeaseRead(item, run, '').correct).toBe(false);
            expect(gradeLeaseRead(item, run, String((answer as number) * 2.5)).correct).toBe(false);
            for (const m of task.mistakes) {
              const v = evalFormula(m.formula, run.facts);
              expect(typeof v, `mistake ${m.formula}`).toBe('number');
              const res = gradeLeaseRead(item, run, String(v));
              expect(res.correct, `mistake ${m.formula} is graded correct`).toBe(false);
              expect(res.category, `mistake ${m.formula} not recognised`).toBe(m.category);
            }
          }
        });
      }

      if (item.task.kind === 'configure') {
        const task = item.task;
        it('starts wrong, the correct inputs score 100%, and every input to be corrected is actually tested', () => {
          for (const start of starts) {
            const before = gradeLeaseConfigure(item, start, start);
            expect(before.score, 'the starting inputs must not already pass').toBeLessThan(1);
            const key = configureKey(item, start);
            expect(gradeLeaseConfigure(item, start, key).score).toBe(1);
            for (const [path, value] of Object.entries(task.target)) {
              expect(getPath(start, path), `${path} already has its target value`).not.toBe(value);
              // fix everything except this one input: at least one check must still fail
              const allButOne = applyPaths(start, Object.fromEntries(Object.entries(task.target).filter(([p]) => p !== path)));
              expect(gradeLeaseConfigure(item, start, allButOne).score, `no check notices a wrong ${path}`).toBeLessThan(1);
            }
            // editing an input that should be left alone must cost credit
            for (const path of item.editable.filter((p) => !(p in task.target))) {
              const was = getPath(key, path) ?? 0;
              const nudged = applyPaths(key, { [path]: was + Math.max(1, Math.abs(was) * 0.1) });
              const res = gradeLeaseConfigure(item, start, nudged);
              expect(res.score, `${path} can be changed freely without any check noticing`).toBeLessThan(1);
            }
          }
          expect(new Set(task.checks.map((c) => c.fact)).size).toBe(task.checks.length);
        });
      }

      if (item.task.kind === 'shock') {
        const task = item.task;
        it('moves the output the same way for every variant, by a visible amount, and is scored in halves', () => {
          const directions = new Set<string>();
          for (const start of starts) {
            expect(getPath(start, task.change.path), 'the change must change something').not.toBe(task.change.set);
            const t = shockTruth(item, start);
            directions.add(t.direction);
            expect(t.direction).not.toBe('none');
            expect(Math.abs(t.change), 'the change is too small to see').toBeGreaterThan(0.005);
            const pct = Math.abs(t.change) * 100;
            expect(gradeLeaseShock(item, t, t.direction, pct).score).toBe(1);
            expect(gradeLeaseShock(item, t, t.direction, null).score).toBe(0.5);
            expect(gradeLeaseShock(item, t, t.direction, pct * (1 + task.band * 2.5)).score).toBe(0.5);
            expect(gradeLeaseShock(item, t, t.direction === 'up' ? 'down' : 'up', pct).score).toBe(0);
            expect(gradeLeaseShock(item, t, 'none', pct).score).toBe(0);
          }
          expect([...directions], 'the direction depends on the variant').toHaveLength(1);
        });
      }
    });
  }
});

describe('category content: plan to spreadsheet', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  for (const item of of<PlanGridItem>('plangrid')) {
    describe(item.id, () => {
      const sets = item.figure.variants.map((v) => buildPlanSet(item.figure.set, v));
      const first = item.workbook.sheets[0].name;
      const model = (set: (typeof sets)[number]) => modelAttempt(item, set, solutionAttempt(keySheets(item, set)));
      const setCells = (attempt: GridAttempt, sheet: string, cells: Record<string, string>): GridAttempt => ({ ...attempt, [sheet]: { ...(attempt[sheet] ?? {}), ...cells } });
      // a cell reference to `addr` (with or without $), not part of a longer address
      const refTo = (addr: string) => {
        const m = /^([A-Z]+)(\d+)$/.exec(addr)!;
        return new RegExp(`(?<![A-Z$!])\\$?${m[1]}\\$?${m[2]}(?![0-9])`, 'g');
      };

      it('is sound, and its text renders from the drawing for every variant', () => {
        expect(planGridProblems(item)).toEqual([]);
        const names = item.workbook.sheets.map((sh) => sh.name);
        expect(new Set(names).size).toBe(names.length);
        for (const set of sets) {
          for (const text of [item.prompt, item.explanation]) {
            for (const m of text.matchAll(COMPUTED)) expect(isCellError(evalFormula(m[1], set.facts)), m[1]).toBe(false);
            expect(LEFTOVER.test(renderTemplate(text, set.facts, [])), text).toBe(false);
          }
          for (const t of item.takeoffs) expect(Number.isFinite(takeoffValue(t, set))).toBe(true);
        }
      });

      it('every takeoff feeds at least one formula cell', () => {
        const solutions = keySheets(item, sets[0]).flatMap((sh) => Object.values(sh.cells).flatMap((c) => (c.kind === 'target' ? [c.solution] : [])));
        for (const t of item.takeoffs) expect(solutions.some((f) => refTo(t.cell).test(f)), `${t.cell} (${t.label}) is used by no formula`).toBe(true);
      });

      it('answer key is clean under random inputs, for every drawing', () => {
        for (const set of sets) for (const seed of GRID_SEEDS) expect(checkAnswerKey(keyItem(item, set), seed), `seed ${seed}`).toEqual([]);
      });

      it('the model answer scores 100%, and a blank sheet scores 0', () => {
        for (const set of sets) {
          for (const seed of GRID_SEEDS) {
            const res = gradePlanGrid(item, set, model(set), { seed });
            const bad = [...res.grid.targets.filter((t) => t.status !== 'correct').map((t) => `${t.id}: ${t.message}`), ...res.takeoffs.filter((t) => !t.correct).map((t) => `${t.id}: ${t.message}`)];
            expect(bad, `seed ${seed}`).toEqual([]);
            expect(res.score).toBe(1);
          }
          const blank = gradePlanGrid(item, set, {});
          expect(blank.score).toBe(0);
          expect(blank.takeoffs.every((t) => t.status === 'empty')).toBe(true);
        }
      });

      it('takeoffs: accepted as displayed and as a formula; each listed mistake is caught by name and costs only its own cell', () => {
        for (const set of sets) {
          for (const t of item.takeoffs) {
            const sheet = takeoffSheet(item, t);
            const v = takeoffValue(t, set);
            const grade = (raw: string) => gradePlanGrid(item, set, setCells(model(set), sheet, { [t.cell]: raw }), { seed: 1 });
            const row = (res: ReturnType<typeof grade>) => res.takeoffs.find((x) => x.sheet === sheet && x.addr === t.cell)!;
            expect(row(grade(formatValue(v, t.format))).correct, `${t.cell} as displayed`).toBe(true);
            expect(row(grade(`=${v}`)).correct, `${t.cell} as a formula`).toBe(true);
            expect(row(grade(String(v * 2.5 + 7))).correct, `${t.cell}: a wild number`).toBe(false);
            for (const m of t.mistakes) {
              const mv = evalFormula(m.formula, set.facts);
              expect(typeof mv, `${t.cell}: mistake ${m.formula}`).toBe('number');
              const res = grade(String(mv));
              expect(row(res).correct, `${t.cell}: mistake ${m.formula} is graded correct`).toBe(false);
              expect(row(res).category, `${t.cell}: mistake ${m.formula} not recognised`).toBe(m.category);
              expect(res.grid.targets.filter((c) => c.credit !== 1).map((c) => c.id), 'a wrong takeoff must not cost the formula cells').toEqual([]);
            }
          }
        }
      });

      it('a number typed into a formula instead of a reference to the takeoff cell fails the stress test', () => {
        const set = sets[0];
        const key = keySheets(item, set);
        for (const t of item.takeoffs) {
          const sheet = takeoffSheet(item, t);
          const v = takeoffValue(t, set);
          const users = Object.entries(key.find((sh) => sh.name === sheet)!.cells).filter(([, c]) => c.kind === 'target' && refTo(t.cell).test(c.solution));
          for (const [addr, c] of users) {
            if (c.kind !== 'target') continue;
            const pasted = c.solution.replace(refTo(t.cell), String(v));
            const res = gradePlanGrid(item, set, setCells(model(set), sheet, { [addr]: pasted }), { seed: 1 });
            const r = res.grid.targets.find((x) => x.sheet === sheet && x.addr === addr)!;
            expect(r.status, `${addr}: ${pasted} should fail once ${t.cell} changes`).toBe('wrong');
          }
        }
      });

      it('typing the right numbers into the formula cells is caught as hardcoding', () => {
        const set = sets[0];
        const values = baseKeyValues(keySheets(item, set));
        let attempt = model(set);
        for (const [sheet, cells] of Object.entries(values)) attempt = setCells(attempt, sheet, Object.fromEntries(Object.entries(cells).map(([a, v]) => [a, String(v)])));
        const res = gradePlanGrid(item, set, attempt);
        for (const r of res.grid.targets) {
          expect(r.status, r.id).toBe('wrong');
          expect(r.category, r.id).toBe('hardcode');
        }
        expect(res.takeoffs.every((t) => t.correct)).toBe(true);
      });

      item.mistakes.forEach((m, mi) => {
        it(`mistake ${mi + 1} is caught and named: ${m.label.slice(0, 50)}`, () => {
          for (const set of sets) {
            for (const seed of GRID_SEEDS) {
              const res = gradePlanGrid(item, set, setCells(model(set), m.sheet ?? first, m.cells), { seed });
              for (const addr of Object.keys(m.cells)) {
                const r = res.grid.targets.find((t) => t.addr === addr && t.sheet === (m.sheet ?? first));
                expect(r, `${addr} is not a formula cell`).toBeDefined();
                expect(r!.status, `seed ${seed} ${addr} (${m.cells[addr]})`).toBe('wrong');
                expect(r!.message, `seed ${seed} ${addr}`).toBe(m.label);
                expect(r!.category).toBe(m.category);
              }
              for (const r of res.grid.targets) if (!(r.addr in m.cells)) expect(['correct', 'upstream'], `seed ${seed} ${r.id}`).toContain(r.status);
              expect(res.takeoffs.every((t) => t.correct)).toBe(true);
            }
          }
        });
      });
    });
  }
});

describe('category content: every sheet task', () => {
  it('runs once per question of these types (an empty list is fine)', () => expect(true).toBe(true));
  const grids = CATEGORY_ITEMS.filter((i): i is SheetGradedItem => SHEET_GRADED_TYPES.includes(i.type));
  for (const item of grids) {
    describe(item.id, () => {
      it('answer key is clean under random inputs', () => {
        for (const seed of GRID_SEEDS) expect(checkAnswerKey(item, seed), `seed ${seed}`).toEqual([]);
      });

      it('model solution scores 100% and a blank sheet scores 0', () => {
        for (const seed of GRID_SEEDS) {
          const res = gradeGrid(item, solutionAttempt(item.workbook.sheets), { seed });
          expect(res.targets.filter((t) => t.status !== 'correct').map((t) => `${t.id}: ${t.message}`), `seed ${seed}`).toEqual([]);
          expect(res.score).toBe(1);
        }
        expect(gradeGrid(item, {}).score).toBe(0);
      });

      it('typing the right numbers is caught as hardcoding', () => {
        const values = baseKeyValues(item.workbook.sheets);
        const attempt: GridAttempt = {};
        for (const [sheet, cells] of Object.entries(values)) {
          attempt[sheet] = {};
          for (const [addr, v] of Object.entries(cells)) attempt[sheet][addr] = String(v);
        }
        for (const r of gradeGrid(item, attempt).targets) {
          expect(r.status, r.id).toBe('wrong');
          expect(r.category, r.id).toBe('hardcode');
        }
      });

      item.mistakes.forEach((m, mi) => {
        it(`mistake ${mi + 1} is caught and named: ${m.label.slice(0, 50)}`, () => {
          for (const seed of GRID_SEEDS) {
            const res = gradeGrid(item, withCells(item, m.cells, m.sheet), { seed });
            for (const addr of Object.keys(m.cells)) {
              const r = res.targets.find((t) => t.addr === addr && t.sheet === (m.sheet ?? item.workbook.sheets[0].name));
              expect(r, `${addr} is not a target`).toBeDefined();
              expect(r!.status, `seed ${seed} ${addr} (${m.cells[addr]})`).toBe('wrong');
              expect(r!.message, `seed ${seed} ${addr}`).toBe(m.label);
              expect(r!.category).toBe(m.category);
            }
            for (const r of res.targets) {
              if (!(r.addr in m.cells)) expect(['correct', 'upstream'], `seed ${seed} ${r.id}`).toContain(r.status);
            }
          }
        });
      });
    });
  }

  for (const item of of<ErrorHuntItem>('errorhunt')) {
    describe(item.id, () => {
      const first = item.workbook.sheets[0].name;
      it('every planted bug is really wrong, nothing else is, and fixing them scores 100%', () => {
        for (const seed of GRID_SEEDS) {
          expect(checkAnswerKey({ ...item, mistakes: [] }, seed)).toEqual([]);
          const res = gradeErrorHunt(item, buggyAttempt(item), { seed });
          expect(res.score).toBe(0);
          expect(res.broken.map((t) => t.id)).toEqual([]);
          for (const bug of item.bugs) {
            for (const addr of Object.keys(bug.cells)) {
              const t = res.grid.targets.find((x) => x.sheet === (bug.sheet ?? first) && x.addr === addr);
              expect(t?.status, `seed ${seed} ${addr} is not detectably wrong`).toBe('wrong');
            }
          }
        }
        expect(gradeErrorHunt(item, solutionAttempt(item.workbook.sheets)).score).toBe(1);
      });
    });
  }

  for (const item of of<CaseQItem>('case')) {
    it(`${item.id}: steps cover every answer cell exactly once`, () => {
      const first = item.workbook.sheets[0].name;
      const targets = collectTargets(item.workbook.sheets).map((t) => `${t.sheet}!${t.addr}`).sort();
      expect(item.steps.flatMap((s) => s.cells.map((c) => `${s.sheet ?? first}!${c}`)).sort()).toEqual(targets);
      expect(collectTargets(caseSheets(item, 'worked')).length).toBe(0);
    });
  }
});
