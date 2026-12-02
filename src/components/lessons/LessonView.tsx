/**
 * One lesson: a short read, the key ideas, worked examples on live sheets, the shortcut table, the
 * practice sheet and the usual mistakes. Used before a question ("Learn first"), in the "Review the
 * lesson" panel above a question, and on the lesson's own page.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Lesson } from '../../content/lessons';
import { useProgress } from '../../store/progress';
import { Keys } from '../questions/OtherQuestions';
import { LessonSheet } from './LessonSheet';
import { ShortcutPractice } from './ShortcutPractice';

function ShortcutTable({ lesson }: { lesson: Lesson }) {
  const os = useProgress((s) => s.settings.os);
  if (!lesson.shortcuts?.length) return null;
  return (
    <div className="lesson-keys-wrap">
      <table className="plain lesson-keys">
        <thead>
          <tr>
            <th>What it does</th>
            <th className={os === 'mac' ? 'mine' : ''}>Mac</th>
            <th className={os === 'win' ? 'mine' : ''}>Windows</th>
            <th>In this app</th>
          </tr>
        </thead>
        <tbody>
          {lesson.shortcuts.map((s) => (
            <tr key={s.action}>
              <td>{s.action}</td>
              <td className={os === 'mac' ? 'mine' : ''}>
                <Keys combo={s.mac} />
              </td>
              <td className={os === 'win' ? 'mine' : ''}>
                <Keys combo={s.win} />
              </td>
              <td className="muted small">
                {s.here === true ? (
                  'Works here'
                ) : s.here ? (
                  <>
                    Here: <Keys combo={s.here} />
                  </>
                ) : (
                  'Excel only'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LessonView({
  lesson,
  practice = 'inline',
}: {
  lesson: Lesson;
  /** inline: show the practice sheet; button: behind an "Open" button; none: a link to the lesson page. */
  practice?: 'inline' | 'button' | 'none';
}) {
  const [practiceOpen, setPracticeOpen] = useState(false);

  return (
    <div className="lesson">
      <p className="lesson-goal">{lesson.goal}</p>
      {lesson.body.map((p, i) => (
        <p key={i}>{p}</p>
      ))}

      {lesson.points && lesson.points.length > 0 && (
        <div className="lesson-points">
          <h3>Key ideas</h3>
          <ul>
            {lesson.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {lesson.examples && lesson.examples.length > 0 && (
        <>
          <h3>{lesson.examples.length === 1 ? 'Worked example' : 'Worked examples'}</h3>
          <p className="muted small">
            Blue numbers are typed inputs and black ones are formulas. Click a cell to see what it holds.
          </p>
          {lesson.examples.map((ex) => (
            <LessonSheet key={ex.title} example={ex} />
          ))}
        </>
      )}

      {lesson.shortcuts && lesson.shortcuts.length > 0 && (
        <>
          <h3>The keys</h3>
          <ShortcutTable lesson={lesson} />
        </>
      )}

      {lesson.practice && practice !== 'none' && (
        <>
          <h3>Try them in a sheet</h3>
          {practice === 'inline' || practiceOpen ? (
            <ShortcutPractice practice={lesson.practice} />
          ) : (
            <div className="lesson-practice-offer">
              <p className="muted small">
                A short run on a real sheet, keyboard only: {lesson.practice.tasks.length} steps against the clock. It needs a
                keyboard.
              </p>
              <button type="button" className="btn" onClick={() => setPracticeOpen(true)}>
                Open the practice sheet
              </button>
            </div>
          )}
        </>
      )}
      {lesson.practice && practice === 'none' && (
        <p className="muted small">
          This lesson has a practice sheet: <Link to={`/learn/${lesson.id}`}>open the lesson page</Link> to try it.
        </p>
      )}

      {lesson.pitfalls && lesson.pitfalls.length > 0 && (
        <div className="lesson-pitfalls">
          <h3>Watch out</h3>
          <ul>
            {lesson.pitfalls.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {lesson.sources && lesson.sources.length > 0 && (
        <div className="lesson-sources">
          <h3>Sources</h3>
          <ul>
            {lesson.sources.map((src) => (
              <li key={src.url + src.label}>
                <a href={src.url} target="_blank" rel="noreferrer">
                  {src.label}
                </a>{' '}
                <span className="muted small">(checked {src.verifiedAsOf})</span>
              </li>
            ))}
          </ul>
          <p className="muted small">Rules and fees change, so confirm them before relying on them. Nothing here is legal advice.</p>
        </div>
      )}

      {lesson.functions && lesson.functions.length > 0 && (
        <div className="row lesson-fns">
          <span className="muted small">In the Functions guide:</span>
          {lesson.functions.map((f) => (
            <Link key={f} className="chip" to={`/functions/${f}`}>
              {f}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
