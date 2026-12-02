/**
 * Every lesson, and which questions each one comes before.
 *
 * A question's lesson is one written for that question (`items`), else its topic's (`topics`). The
 * Learn page lists lessons in this order: the Excel course by level, then the shortcut lessons.
 */
import type { Item } from '../schema';
import { L0_LESSONS } from './core-l0';
import { L1_L2_LESSONS } from './core-l1-l2';
import { L3_L5_LESSONS } from './core-l3-l5';
import { SHORTCUT_LESSONS } from './shortcuts';
import type { Lesson } from './types';

export type { Lesson, LessonExample, LessonShortcut, Practice, PracticeCheck, PracticeTask } from './types';

export const CORE_LESSONS: Lesson[] = [...L0_LESSONS, ...L1_L2_LESSONS, ...L3_L5_LESSONS];
export { SHORTCUT_LESSONS };
export const LESSONS: Lesson[] = [...CORE_LESSONS, ...SHORTCUT_LESSONS];

const BY_ID = new Map(LESSONS.map((l) => [l.id, l]));
const BY_ITEM = new Map<string, Lesson>();
const BY_TOPIC = new Map<string, Lesson>();
for (const l of LESSONS) {
  for (const id of l.items ?? []) if (!BY_ITEM.has(id)) BY_ITEM.set(id, l);
  for (const t of l.topics ?? []) if (!BY_TOPIC.has(t)) BY_TOPIC.set(t, l);
}

export function lessonById(id: string): Lesson | undefined {
  return BY_ID.get(id);
}

/** The lesson to read before this question: one written for the question itself, else its topic's. */
export function lessonFor(item: Pick<Item, 'id' | 'topic'>): Lesson | undefined {
  return BY_ITEM.get(item.id) ?? BY_TOPIC.get(item.topic);
}

/** The questions that come after a lesson, in the order given. */
export function itemsForLesson<T extends Pick<Item, 'id' | 'topic'>>(lesson: Lesson, items: T[]): T[] {
  return items.filter((i) => lessonFor(i) === lesson);
}
