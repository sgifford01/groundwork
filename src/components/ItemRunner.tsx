/**
 * Runs one question from start to finish: shows it, records the graded result
 * (spaced-repetition card + attempt log), then offers "Next". An optional
 * second action (for example "Try again") sits to the left of it.
 *
 * Learn first: the first time a question comes up whose lesson has not been read, the lesson is shown
 * instead, with a "Start the question" button. After that the lesson sits in a "Review the lesson"
 * panel above the question. Whether a lesson has been read is kept in the lessons store
 * (src/store/lessons.ts), never in the saved progress.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_TYPE_LABELS, type Item, type ItemType } from '../content/schema';
import { CATEGORY_LEVELS, categoryBySlug, CORE_CATEGORY } from '../content/categories/registry';
import { lessonFor } from '../content/lessons';
import { LEVELS } from '../content/topics';
import { topicLabel } from '../learn/category';
import { describeInterval, type CardState } from '../learn/sm2';
import { useLessons } from '../store/lessons';
import { useProgress } from '../store/progress';
import { LessonView } from './lessons/LessonView';
import type { Outcome } from './questions/common';
import { DocReviewQuestion, JudgmentQuestion, PlanQuestion } from './questions/CategoryQuestions';
import { GridQuestion } from './questions/GridQuestion';
import { LeaseSimQuestion } from './questions/LeaseQuestion';
import { PlanGridQuestion } from './questions/PlanGridQuestion';
import {
  EstimateQuestion,
  ExplainQuestion,
  GoNoGoQuestion,
  OrderQuestion,
  PredictQuestion,
  ShortcutQuestion,
} from './questions/OtherQuestions';
import { CaseQuestion, ErrorHuntQuestion, FormulaQuestion } from './questions/SheetQuestions';
import { FlashcardQuestion, McqQuestion, NumericQuestion } from './questions/SimpleQuestions';

/** Types where the keyboard should stay with the sheet or text box after grading. */
const KEEP_FOCUS: ItemType[] = ['grid', 'timed', 'errorhunt', 'case', 'formula', 'plan', 'docreview', 'leasesim', 'plangrid'];

export interface RunnerResult {
  itemId: string;
  score: number;
  credit: number;
  ms: number;
  nextDue: string;
}

export function ItemRunner({
  item,
  seed,
  onNext,
  nextLabel = 'Next',
  secondary,
  onSkip,
  onResult,
  lessons = true,
}: {
  item: Item;
  seed: number;
  onNext: () => void;
  nextLabel?: string;
  /** A second button after grading, shown to the left of the main one. */
  secondary?: { label: string; onClick: () => void };
  onSkip?: () => void;
  onResult?: (r: RunnerResult) => void;
  /** Offer the question's lesson (false in the placement quiz, which measures what you already know). */
  lessons?: boolean;
}) {
  const record = useProgress((s) => s.record);
  const [done, setDone] = useState<{ card: CardState; outcome: Outcome } | null>(null);
  const started = useRef(Date.now());
  const nextRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const lesson = lessons ? lessonFor(item) : undefined;
  const markRead = useLessons((s) => s.markRead);
  const [learnFirst, setLearnFirst] = useState(() => {
    const st = useLessons.getState();
    return !!lesson && st.autoShow && !st.read[lesson.id];
  });
  const [peekOpen, setPeekOpen] = useState(false);

  const startQuestion = () => {
    if (lesson) markRead(lesson.id);
    started.current = Date.now(); // reading time is not answer time
    setLearnFirst(false);
    requestAnimationFrame(() => rootRef.current?.scrollIntoView({ block: 'start' }));
  };

  const onGraded = useCallback(
    (outcome: Outcome) => {
      if (done) return;
      const ms = Date.now() - started.current;
      const card = record({
        itemId: item.id,
        topic: item.topic,
        type: item.type,
        level: item.level,
        score: outcome.score,
        confidence: outcome.confidence,
        hints: outcome.hints,
        sawSolution: outcome.sawSolution,
        ms,
        category: outcome.category,
        given: outcome.given,
        expected: outcome.expected,
        detail: outcome.detail,
        quality: outcome.quality,
        credit: outcome.credit,
      });
      setDone({ card, outcome });
      onResult?.({
        itemId: item.id,
        score: outcome.score,
        credit: card.mastery,
        ms,
        nextDue: describeInterval(card, Date.now()),
      });
    },
    [done, item, record, onResult],
  );

  // After grading, Enter moves on (except where Enter belongs to a sheet or a text box).
  useEffect(() => {
    if (!done) return;
    if (!KEEP_FOCUS.includes(item.type)) nextRef.current?.focus({ preventScroll: true });
  }, [done, item.type]);

  const graded = done !== null;
  const isCore = item.category === CORE_CATEGORY;
  const levelName = isCore ? LEVELS.find((l) => l.level === item.level)?.name : CATEGORY_LEVELS[item.level];

  const head = (
    <div className="q-head">
      <span className="chip accent">{isCore ? `L${item.level}` : (categoryBySlug(item.category)?.title ?? item.category)}</span>
      <span className="chip">{topicLabel(item.topic)}</span>
      <span className="chip">{ALL_TYPE_LABELS[item.type]}</span>
      <span className="q-title">{item.title}</span>
      <span className="muted small" style={{ marginLeft: 'auto' }}>
        {levelName}
      </span>
    </div>
  );

  if (lesson && learnFirst) {
    return (
      <div className="q" ref={rootRef}>
        {head}
        <section className="learn-first" aria-label={`Lesson: ${lesson.title}`}>
          <div className="learn-first-head">
            <span className="chip accent">Learn first</span>
            <h2>{lesson.title}</h2>
            <span className="muted small">{lesson.minutes} min read</span>
            <button type="button" className="btn ghost small" onClick={startQuestion}>
              Skip the lesson
            </button>
          </div>
          <LessonView lesson={lesson} practice="button" />
          <div className="learn-first-foot">
            <span className="muted small">The lesson stays one click away above the question, and on the Learn page.</span>
            <button type="button" className="btn primary big" onClick={startQuestion}>
              Start the question
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="q" ref={rootRef}>
      {head}

      {lesson && (
        <details className="lesson-peek" onToggle={(e) => setPeekOpen(e.currentTarget.open)}>
          <summary>
            Review the lesson: <strong>{lesson.title}</strong> <span className="muted small">({lesson.minutes} min)</span>
          </summary>
          {peekOpen && (
            <div className="lesson-peek-body">
              <LessonView lesson={lesson} practice="none" />
              <Link to={`/learn/${lesson.id}`}>Open the full lesson</Link>
            </div>
          )}
        </details>
      )}

      {item.type === 'flashcard' && <FlashcardQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'mcq' && <McqQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'numeric' && <NumericQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {(item.type === 'grid' || item.type === 'timed') && <GridQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'formula' && <FormulaQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'errorhunt' && <ErrorHuntQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'case' && <CaseQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'predict' && <PredictQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'estimate' && <EstimateQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'order' && <OrderQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'explain' && <ExplainQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'gonogo' && <GoNoGoQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'shortcut' && <ShortcutQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'judgment' && <JudgmentQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'docreview' && <DocReviewQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'plan' && <PlanQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'leasesim' && <LeaseSimQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}
      {item.type === 'plangrid' && <PlanGridQuestion item={item} seed={seed} graded={graded} onGraded={onGraded} />}

      {item.verifiedAsOf && item.sourceUrl && (
        <div className="q-source">
          Checked on {item.verifiedAsOf} against{' '}
          <a href={item.sourceUrl} target="_blank" rel="noreferrer">
            this source
          </a>
          . Rules and conventions change, so confirm before relying on it.
        </div>
      )}

      <div className="q-foot">
        <span className="muted small">
          {done ? `Comes back ${describeInterval(done.card, Date.now())}.` : ''}
        </span>
        <div className="row">
          {!graded && onSkip && (
            <button type="button" className="btn ghost" onClick={onSkip}>
              Skip
            </button>
          )}
          {graded && secondary && (
            <button type="button" className="btn" onClick={secondary.onClick}>
              {secondary.label}
            </button>
          )}
          {graded && (
            <button ref={nextRef} type="button" className="btn primary" onClick={onNext}>
              {nextLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
