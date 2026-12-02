/**
 * Which lessons have been read, and the best runs on the shortcut practice sheets.
 *
 * Kept in its own localStorage key so the saved progress (pro-forma-gym/v1) is never touched.
 * Losing this store only means a lesson is offered again before its questions.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PracticeBest {
  ms: number;
  keys: number;
  /** Steps done with the intended shortcut. */
  shortcuts: number;
  steps: number;
}

interface LessonState {
  /** lesson id -> when it was first read (or skipped). */
  read: Record<string, number>;
  best: Record<string, PracticeBest>;
  /** Show a topic's lesson before its first question (on by default). */
  autoShow: boolean;
  markRead: (lessonId: string) => void;
  setAutoShow: (on: boolean) => void;
  /** Keeps the faster run (ties go to fewer key presses). */
  recordPractice: (practiceId: string, run: PracticeBest) => void;
}

export const LESSONS_STORAGE_KEY = 'groundwork/lessons/v1';

export const useLessons = create<LessonState>()(
  persist(
    (set) => ({
      read: {},
      best: {},
      autoShow: true,
      markRead: (lessonId) => set((s) => (s.read[lessonId] ? s : { read: { ...s.read, [lessonId]: Date.now() } })),
      setAutoShow: (on) => set({ autoShow: on }),
      recordPractice: (practiceId, run) =>
        set((s) => {
          const old = s.best[practiceId];
          if (old && (old.ms < run.ms || (old.ms === run.ms && old.keys <= run.keys))) return s;
          return { best: { ...s.best, [practiceId]: run } };
        }),
    }),
    { name: LESSONS_STORAGE_KEY, version: 1 },
  ),
);
