/**
 * Every lesson, and which questions each one comes before.
 *
 * A question's lesson is one written for that question (`items`), else its topic's (`topics`). The
 * Learn page lists lessons in this order: the Excel course by level, then the shortcut lessons.
 */
import type { Item } from '../schema';
import { ACQUISITIONS_LESSONS } from './acquisitions';
import { ARGUS_LESSONS } from './argus';
import { L0_LESSONS } from './core-l0';
import { ENTITLEMENTS_LESSONS } from './entitlements';
import { L1_L2_LESSONS } from './core-l1-l2';
import { ASSET_MANAGEMENT_LESSONS } from './asset-management';
import { CAPITAL_MARKETS_LESSONS } from './capital-markets';
import { CONSTRUCTION_LESSONS } from './construction';
import { L3_L5_LESSONS } from './core-l3-l5';
import { MARKET_ANALYSIS_LESSONS } from './market-analysis';
import { PLAN_READING_LESSONS } from './plan-reading';
import { SHORTCUT_LESSONS } from './shortcuts';
import type { Lesson } from './types';

export type { Lesson, LessonExample, LessonShortcut, LessonSource, Practice, PracticeCheck, PracticeTask } from './types';

export const CORE_LESSONS: Lesson[] = [...L0_LESSONS, ...L1_L2_LESSONS, ...L3_L5_LESSONS];
export { SHORTCUT_LESSONS };
/** Lessons for category subtopics, one file per category; the Learn page groups them by category. */
export const CATEGORY_LESSONS: Lesson[] = [
  ...ARGUS_LESSONS,
  ...PLAN_READING_LESSONS,
  ...ENTITLEMENTS_LESSONS,
  ...MARKET_ANALYSIS_LESSONS,
  ...ACQUISITIONS_LESSONS,
  ...CAPITAL_MARKETS_LESSONS,
  ...ASSET_MANAGEMENT_LESSONS,
  ...CONSTRUCTION_LESSONS,
];
export const LESSONS: Lesson[] = [...CORE_LESSONS, ...SHORTCUT_LESSONS, ...CATEGORY_LESSONS];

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
