/**
 * A shortcut practice sheet: a real sheet with the mouse switched off and a list of small jobs to do with
 * the keyboard, against the clock and a "par" number of key presses (a little like an Excel speedrun).
 *
 * Each step is checked by what it produced (the selection, the cells, formulas shown, editing), so any
 * route that gets there counts; the step also notes whether the intended shortcut was used. The rules
 * are in learn/practice.ts. Best runs are kept in the lessons store, never in the saved progress.
 *
 * The run is kept in a ref and checked the moment the sheet reports a change, not on a later render, so
 * a fast typist can never slip past the end of a step.
 */
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Practice } from '../../content/lessons';
import { matchesCombo, parseCombo } from '../../grading/advanced';
import type { GridAttempt } from '../../grading/gridGrader';
import {
  isSelected,
  passesCheck,
  practiceClock,
  practiceKeyValues,
  skipResult,
  type SheetMode,
  type SheetState,
} from '../../learn/practice';
import { useLessons } from '../../store/lessons';
import { useProgress } from '../../store/progress';
import { Grid, type GridSelection } from '../grid/Grid';
import { Keys } from '../questions/OtherQuestions';

export { practiceClock };

type Os = 'mac' | 'win';

interface StepResult {
  keys: number;
  /** The intended shortcut was pressed during the step. */
  used: boolean;
  skipped: boolean;
}

interface Run {
  phase: 'ready' | 'running' | 'done';
  idx: number;
  steps: StepResult[];
  keys: number;
  stepKeys: number;
  stepUsed: boolean;
  startedAt: number | null;
  endedAt: number | null;
}

const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Fn', 'OS'];
const NO_MODE: SheetMode = { editing: false, formulas: false };

function newRun(): Run {
  return { phase: 'ready', idx: 0, steps: [], keys: 0, stepKeys: 0, stepUsed: false, startedAt: null, endedAt: null };
}

/** The running clock, kept in its own component so its ticks do not redraw the sheet. */
function RunClock({ start, end }: { start: number | null; end: number | null }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (start === null || end !== null) return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [start, end]);
  const ms = start === null ? 0 : (end ?? Math.max(now, start)) - start;
  return <span className="timer">{practiceClock(ms)}</span>;
}

export function ShortcutPractice({ practice }: { practice: Practice }) {
  const profileOs = useProgress((s) => s.settings.os);
  const [os, setOs] = useState<Os>(profileOs);
  const osRef = useRef(os);
  osRef.current = os;
  const best = useLessons((s) => s.best[practice.id]);
  const recordPractice = useLessons((s) => s.recordPractice);

  const sheets = useMemo(() => [practice.sheet], [practice]);
  const key = useMemo(() => practiceKeyValues(practice), [practice]);
  const readOnly = !Object.values(practice.sheet.cells).some((c) => c.kind === 'target');
  const firstCell = practice.tasks[0]?.from ?? practice.start;
  const par = practice.tasks.reduce((sum, t) => sum + t.par, 0);

  const run = useRef<Run>(newRun());
  const live = useRef<SheetState>({ sel: null, mode: NO_MODE, attempt: {} });
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const [attempt, setAttempt] = useState<GridAttempt>({});
  const [request, setRequest] = useState<{ range: string; nonce: number } | undefined>(undefined);
  const [gridKey, setGridKey] = useState(0);

  const select = (range: string) => setRequest((q) => ({ range, nonce: (q?.nonce ?? 0) + 1 }));

  function setCells(cells: Record<string, string>) {
    const name = practice.sheet.name;
    const prev = live.current.attempt;
    const next = { ...prev, [name]: { ...(prev[name] ?? {}), ...cells } };
    live.current.attempt = next;
    setAttempt(next);
  }

  /** `cells`: the step ended with an edit (Enter, a fill), after which the sheet may still move the selection. */
  function finishStep(skipped: boolean, cells = false) {
    const r = run.current;
    const task = practice.tasks[r.idx];
    if (!task || r.phase === 'done') return;
    r.steps = [...r.steps, { keys: r.stepKeys, used: !skipped && r.stepUsed, skipped }];
    r.stepKeys = 0;
    r.stepUsed = false;
    if (skipped) {
      const left = skipResult(task.check, practice, live.current.sel);
      if (left.select) select(left.select);
      if (left.cells) setCells(left.cells);
    }
    r.idx += 1;
    if (r.idx >= practice.tasks.length) {
      r.phase = 'done';
      r.endedAt = Date.now();
      if (r.steps.every((s) => !s.skipped))
        recordPractice(practice.id, {
          ms: r.endedAt - (r.startedAt ?? r.endedAt),
          keys: r.keys,
          shortcuts: r.steps.filter((s) => s.used).length,
          steps: r.steps.length,
        });
    } else {
      // Move to the next step's starting cell when the sheet is (or is about to be) somewhere else. Moving it
      // when it is already there would land a moment later and could undo a fast next key press.
      const from = practice.tasks[r.idx].from;
      if (from && (skipped || cells || !isSelected(live.current.sel, from))) select(from);
    }
    redraw();
  }

  /** Called whenever the sheet reports a change. A step only counts after a key press within it. */
  function check(source: 'selection' | 'mode' | 'cells') {
    const r = run.current;
    if (r.phase !== 'running' || r.stepKeys === 0) return;
    const task = practice.tasks[r.idx];
    if (task && passesCheck(task.check, practice, live.current, key)) finishStep(false, source === 'cells');
  }

  function begin() {
    const r = run.current;
    if (r.phase !== 'ready') return;
    r.phase = 'running';
    r.startedAt = Date.now();
  }

  function onKeyDownCapture(e: React.KeyboardEvent) {
    const r = run.current;
    if (r.phase === 'done' || e.repeat || MODIFIER_KEYS.includes(e.key)) return;
    begin();
    r.keys += 1;
    r.stepKeys += 1;
    const task = practice.tasks[r.idx];
    if (
      task?.keys[osRef.current].some((k) => {
        const combo = parseCombo(k);
        return combo !== null && matchesCombo(e.nativeEvent, combo);
      })
    )
      r.stepUsed = true;
    redraw();
  }

  function skip() {
    begin();
    finishStep(true);
  }

  function reset() {
    run.current = newRun();
    live.current = { sel: null, mode: NO_MODE, attempt: {} };
    setAttempt({});
    setGridKey((n) => n + 1);
    select(firstCell);
    redraw();
  }

  const r = run.current;
  const task = r.phase === 'done' ? undefined : practice.tasks[r.idx];
  const usedCount = r.steps.filter((s) => s.used).length;
  const skippedCount = r.steps.filter((s) => s.skipped).length;
  const elapsed = r.startedAt !== null && r.endedAt !== null ? r.endedAt - r.startedAt : 0;

  return (
    <div className="practice">
      <div className="practice-head">
        <h3>{practice.title}</h3>
        <div className="seg" role="group" aria-label="Keyboard">
          <button type="button" className={os === 'mac' ? 'on' : ''} onClick={() => setOs('mac')} disabled={r.phase === 'running'}>
            Mac
          </button>
          <button type="button" className={os === 'win' ? 'on' : ''} onClick={() => setOs('win')} disabled={r.phase === 'running'}>
            Windows
          </button>
        </div>
      </div>
      <p className="muted small">{practice.intro}</p>

      <div className="practice-status" role="status">
        <span>{r.phase === 'done' ? 'Finished' : `Step ${r.idx + 1} of ${practice.tasks.length}`}</span>
        <RunClock start={r.startedAt} end={r.endedAt} />
        <span>
          {r.keys} key{r.keys === 1 ? '' : 's'} · par {par}
        </span>
        {best && (
          <span className="muted">
            Best {practiceClock(best.ms)}, {best.keys} keys
          </span>
        )}
      </div>

      {task && (
        <div className="practice-task">
          <div className="practice-say">{task.say}</div>
          <div className="practice-keys">
            <span className="muted small">{os === 'mac' ? 'Mac' : 'Windows'}:</span>
            {task.keys[os].map((k, i) => (
              <span key={k}>
                {i > 0 && <span className="muted small"> and </span>}
                <Keys combo={k} />
              </span>
            ))}
          </div>
          {task.tip && <div className="muted small">{task.tip}</div>}
          <div className="practice-task-foot">
            <span className="muted small">
              {r.phase === 'ready' ? 'Click the sheet, then use the keys. The clock starts at your first key.' : ''}
            </span>
            <button type="button" className="btn ghost small" onClick={skip}>
              Skip this step
            </button>
          </div>
        </div>
      )}

      {r.phase === 'done' && (
        <div className="practice-done">
          <strong>
            Done in {practiceClock(elapsed)} with {r.keys} key presses (par {par}).
          </strong>
          <span>
            {usedCount} of {practice.tasks.length} steps used the shortcut
            {skippedCount > 0 ? `; ${skippedCount} skipped, so this run is not saved as a best` : ''}.
          </span>
          <div className="row">
            <button type="button" className="btn primary" onClick={reset}>
              Run it again
            </button>
          </div>
        </div>
      )}

      <div className="practice-sheet" onKeyDownCapture={onKeyDownCapture}>
        <Grid
          key={gridKey}
          sheets={sheets}
          value={attempt}
          onChange={(a) => {
            live.current.attempt = a;
            setAttempt(a);
            check('cells');
          }}
          readOnly={readOnly}
          keyboardOnly
          initialCell={firstCell}
          selectRequest={request}
          onSelectionChange={(s: GridSelection) => {
            live.current.sel = s;
            check('selection');
          }}
          onModeChange={(m) => {
            live.current.mode = m;
            check('mode');
          }}
        />
      </div>

      <ol className="practice-steps">
        {practice.tasks.map((t, i) => {
          const res = r.steps[i];
          const state = res
            ? res.skipped
              ? 'skipped'
              : res.used
                ? 'shortcut'
                : 'done'
            : i === r.idx && r.phase !== 'done'
              ? 'now'
              : 'todo';
          return (
            <li key={i} className={state}>
              <span className="practice-mark" aria-hidden="true">
                {state === 'shortcut' || state === 'done' ? '✓' : state === 'skipped' ? '–' : state === 'now' ? '›' : ''}
              </span>
              <span>{t.say}</span>
              {res && (
                <span className="muted small">
                  {res.skipped
                    ? 'skipped'
                    : `${res.keys} key${res.keys === 1 ? '' : 's'}${res.used ? '' : ', another route'}`}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
