/**
 * The Learn page: every lesson (/learn), each lesson on its own page (/learn/:id), and the switch
 * between the lessons and the Functions guide.
 */
import { useEffect, useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { LessonView } from '../components/lessons/LessonView';
import { practiceClock } from '../components/lessons/ShortcutPractice';
import { EVERY_ITEM } from '../content';
import { CATEGORIES, categoryBySlug, categoryTopic } from '../content/categories/registry';
import { CORE_LESSONS, itemsForLesson, lessonById, LESSONS, SHORTCUT_LESSONS, type Lesson } from '../content/lessons';
import { ALL_TYPE_LABELS } from '../content/schema';
import { LEVELS, topicById } from '../content/topics';
import { useLessons } from '../store/lessons';
import { useProgress } from '../store/progress';
import { ItemState } from './Library';

/** Lessons | Functions guide, at the top of both pages. */
export function LearnTabs() {
  const { pathname } = useLocation();
  const onFunctions = pathname.startsWith('/functions');
  return (
    <nav className="learn-tabs" aria-label="Learn">
      <Link to="/learn" className={onFunctions ? '' : 'on'} aria-current={onFunctions ? undefined : 'page'}>
        Lessons
      </Link>
      <Link to="/functions" className={onFunctions ? 'on' : ''} aria-current={onFunctions ? 'page' : undefined}>
        Functions guide
      </Link>
    </nav>
  );
}

function levelOf(lesson: Lesson): number | undefined {
  const topic = lesson.topics?.[0];
  return topic ? topicById(topic)?.level : undefined;
}

/** The category a lesson belongs to, when it is written for a category's subtopic. */
function categoryOf(lesson: Lesson): string | undefined {
  const topic = lesson.topics?.[0];
  const sub = topic ? categoryTopic(topic) : undefined;
  return sub ? (categoryBySlug(sub.category)?.title ?? sub.category) : undefined;
}

function groupsOfLessons(): { title: string; lessons: Lesson[] }[] {
  const groups = LEVELS.filter((l) => l.level <= 5)
    .map((l) => ({ title: `Level ${l.level}: ${l.name}`, lessons: CORE_LESSONS.filter((x) => levelOf(x) === l.level) }))
    .filter((g) => g.lessons.length > 0);
  // category lessons, grouped and ordered as the categories are in the registry
  const byCategory = CATEGORIES.map((c) => ({ title: c.title, lessons: LESSONS.filter((l) => categoryOf(l) === c.title) })).filter(
    (g) => g.lessons.length > 0,
  );
  return [...groups, { title: 'Keyboard shortcuts', lessons: SHORTCUT_LESSONS }, ...byCategory];
}

export function Learn() {
  const read = useLessons((s) => s.read);
  const best = useLessons((s) => s.best);
  const autoShow = useLessons((s) => s.autoShow);
  const setAutoShow = useLessons((s) => s.setAutoShow);
  const groups = useMemo(groupsOfLessons, []);
  const counts = useMemo(() => new Map(LESSONS.map((l) => [l.id, itemsForLesson(l, EVERY_ITEM).length])), []);
  const readCount = LESSONS.filter((l) => read[l.id]).length;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Learn</h1>
          <p>
            Short lessons with worked examples on live sheets: a few minutes of reading before the questions. {readCount} of{' '}
            {LESSONS.length} read.
          </p>
        </div>
      </div>
      <LearnTabs />
      <div className="stack">
        <div className="card learn-intro">
          <p>
            A lesson comes up on its own the first time you reach a question it covers, and after that it stays one click away
            above the question. Read any of them here, in any order. The shortcut lessons include practice sheets: small jobs on a
            real sheet, keyboard only, against the clock.
          </p>
          <label className="check small">
            <input type="checkbox" checked={autoShow} onChange={(e) => setAutoShow(e.target.checked)} />
            <span>Show each lesson before its first question</span>
          </label>
        </div>

        {groups.map((g) => (
          <section key={g.title} className="card">
            <h2>{g.title}</h2>
            <div className="item-list">
              {g.lessons.map((l) => {
                const run = l.practice ? best[l.practice.id] : undefined;
                return (
                  <Link key={l.id} className="item-row" to={`/learn/${l.id}`}>
                    <span className={`chip${read[l.id] ? ' status-built' : ''}`}>{read[l.id] ? 'Read' : `${l.minutes} min`}</span>
                    <span>{l.title}</span>
                    <span className="state">
                      {l.practice && (run ? `Practice best ${practiceClock(run.ms)} · ` : 'Practice sheet · ')}
                      {counts.get(l.id) === 1 ? '1 question' : `${counts.get(l.id)} questions`}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function LessonPage() {
  const { id } = useParams();
  const lesson = lessonById(id ?? '');
  const markRead = useLessons((s) => s.markRead);
  const cards = useProgress((s) => s.cards);
  const now = Date.now();

  useEffect(() => {
    if (lesson) markRead(lesson.id);
  }, [lesson, markRead]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!lesson) {
    return (
      <div className="page">
        <div className="card">
          <p>There is no lesson here.</p>
          <Link to="/learn">See all lessons</Link>
        </div>
      </div>
    );
  }

  const items = itemsForLesson(lesson, EVERY_ITEM);
  const at = LESSONS.indexOf(lesson);
  const prev = LESSONS[at - 1];
  const next = LESSONS[at + 1];
  const level = levelOf(lesson);
  const category = categoryOf(lesson);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <Link to="/learn" className="small">
            ← All lessons
          </Link>
          <h1>{lesson.title}</h1>
          <p>
            {level !== undefined ? `Level ${level} · ` : category ? `${category} · ` : 'Keyboard shortcuts · '}
            {lesson.minutes} min read
          </p>
        </div>
      </div>
      <div className="stack">
        <div className="card lesson-page">
          <LessonView key={lesson.id} lesson={lesson} practice="inline" />
        </div>

        {items.length > 0 && (
          <div className="card">
            <h2>Questions on this</h2>
            <div className="item-list">
              {items.map((item) => (
                <Link key={item.id} className="item-row" to={`/item/${item.id}`}>
                  <span className="chip">{ALL_TYPE_LABELS[item.type]}</span>
                  <span>{item.title}</span>
                  <ItemState card={cards[item.id]} now={now} />
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="spread lesson-nav">
          {prev ? (
            <Link className="btn" to={`/learn/${prev.id}`}>
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link className="btn primary" to={`/learn/${next.id}`}>
              {next.title} →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
