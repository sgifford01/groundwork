/**
 * Lessons for Construction Cost & Schedule: one per subtopic that has questions (tests/lessons.test.ts requires it).
 * A chunk that adds questions to a new subtopic adds its lesson here, in the same commit.
 */
import { column, fmt, row } from './helpers';
import type { Lesson } from './types';

export const CONSTRUCTION_LESSONS: Lesson[] = [
  {
    id: 'construction-changes',
    title: 'Change orders and contingency',
    minutes: 3,
    topics: ['construction-changes'],
    goal: 'Track the hard cost contingency against change orders and progress, and spot when it is being used too fast.',
    body: [
      'Hard cost contingency is the budget’s cushion for change orders: added scope, unforeseen conditions, design fixes. It is meant to last the whole job, and the last part of a job (finishes, inspections, closeout) usually holds surprises of its own.',
      'Compare the share of contingency used with the share of the work complete. A burn ratio above 1 means the cushion is going faster than the work. Count pending change orders too, then compare what remains with the work still to do, and ask for more equity early rather than at the end.',
    ],
    points: [
      'Share used = approved change orders ÷ contingency.',
      'Burn ratio = share used ÷ share of work complete.',
      'Remaining = contingency − approved − pending.',
    ],
    examples: [
      {
        title: 'A contingency check (illustrative)',
        cells: {
          A3: 'Hard cost contingency',
          B3: 1800000,
          A4: 'Approved change orders',
          B4: 1040000,
          A5: 'Pending change orders',
          B5: 260000,
          A6: 'Work complete',
          B6: 0.45,
          A8: 'Share of contingency used',
          B8: '=B4/B3',
          A9: 'Burn ratio',
          B9: '=B8/B6',
          A10: 'Left after pending',
          B10: '=B3-B4-B5',
        },
        formats: fmt({ usd: 'B3:B5 B10', pct: 'B6', pct1: 'B8', num2: 'B9' }),
        note: 'More than half the cushion is gone with less than half the work done, and the pending changes take more of what is left.',
      },
    ],
    pitfalls: [
      'Ignoring pending change orders until they are approved.',
      'Judging contingency use by the calendar instead of the work complete.',
    ],
  },
  {
    id: 'construction-draws',
    title: 'Pay applications and retainage',
    minutes: 3,
    topics: ['construction-draws'],
    goal: 'Check a contractor’s monthly pay application line by line, and work out the retainage and the amount due.',
    body: [
      'Each month the general contractor bills against the schedule of values: each line’s scheduled value × its percent complete is the work in place to date, and less what was billed before, it is this month’s claim. The owner’s side, often with the lender’s inspector, checks each percentage against what is actually on site.',
      'Retainage is a share of each payment held back, at the rate the contract sets, until the work is complete, so the contractor stays motivated to finish. Check that no line is billed over its scheduled value, that stored materials can be verified, and that retainage is computed as the contract says.',
    ],
    points: [
      'Work in place = scheduled value × percent complete.',
      'This period = work in place − previous billings.',
      'Amount due = this period × (1 − retainage rate).',
    ],
    examples: [
      {
        title: 'Three lines of a pay application (illustrative)',
        cells: {
          A3: 'Retainage (per the contract)',
          B3: 0.05,
          ...row('A5', ['Line', 'Scheduled value', 'Complete', 'Previous billings', 'This period']),
          ...column('A6', ['Sitework', 'Concrete', 'Framing']),
          ...column('B6', [1200000, 2600000, 3100000]),
          ...column('C6', [1, 0.85, 0.3]),
          ...column('D6', [1140000, 1820000, 310000]),
          E6: '=B6*C6-D6',
          E7: '=B7*C7-D7',
          E8: '=B8*C8-D8',
          A9: 'Total this period',
          E9: '=SUM(E6:E8)',
          A10: 'Retainage held',
          E10: '=E9*B3',
          A11: 'Amount due',
          E11: '=E9-E10',
        },
        formats: fmt({ pct: 'B3 C6:C8', usd: 'B6:B8 D6:D8 E6:E11' }),
        note: 'Each line’s claim is its work in place less what was already billed. Retainage comes off the period’s total, and is paid when the job is finished.',
      },
    ],
    pitfalls: [
      'A percent complete that does not match the site walk.',
      'A line billed over its scheduled value.',
      'Retainage computed on the wrong base or at a rate the contract does not say.',
    ],
    functions: ['SUM'],
  },
];
