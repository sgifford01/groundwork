/**
 * Lessons for Asset & Portfolio Management: one per subtopic that has questions (tests/lessons.test.ts requires it).
 * A chunk that adds questions to a new subtopic adds its lesson here, in the same commit.
 */
import { fmt, row } from './helpers';
import type { Lesson } from './types';

export const ASSET_MANAGEMENT_LESSONS: Lesson[] = [
  {
    id: 'asset-management-roles',
    title: 'Who does what',
    minutes: 2,
    topics: ['asset-management-roles'],
    goal: 'Tell the property manager’s job from the asset manager’s and the owners’, and know who decides what.',
    body: [
      'The property manager runs the building day to day: collecting rent, maintenance, vendors, tenant requests, the on-site staff, all within the approved budget. The asset manager owns the business plan for the property on the owner’s behalf: the budget, leasing strategy, capital projects, financing, and when to hold or sell. A portfolio manager does the same across many properties.',
      'The owners approve what their agreement reserves for them. In a joint venture, major decisions such as unbudgeted capital above a threshold, a sale or a refinancing usually go to the partners, with the asset manager bringing a recommendation.',
    ],
    points: [
      'Property manager: operations, within the budget.',
      'Asset manager: the business plan and the recommendation.',
      'Owners or partners: the decisions their agreement reserves.',
    ],
    pitfalls: [
      'A property manager committing unbudgeted capital beyond its authority.',
      'An asset manager deciding a reserved matter without the partners.',
    ],
  },
  {
    id: 'asset-management-budgets',
    title: 'Budgets and variance reports',
    minutes: 3,
    topics: ['asset-management-budgets'],
    goal: 'Build a budget-versus-actual report with one sign convention, check that it ties, and read it for causes.',
    body: [
      'An annual budget sets the plan; each month or quarter the actual results are compared with it. A variance report is only readable if the sign means the same thing on every line. A common convention: positive is good news for the owner. Revenue variance = actual − budget; expense variance = budget − actual; NOI variance = actual − budget.',
      'With that convention the report checks itself: the revenue variance plus the expense variance equals the NOI variance. Then read it for causes. A line running well over budget, such as repairs, is the one to ask about, and a reforecast updates the year’s expectations.',
    ],
    points: [
      'Positive = good for the owner, on every line.',
      'Revenue: actual − budget. Expenses: budget − actual.',
      'Revenue variance + expense variance = NOI variance.',
    ],
    examples: [
      {
        title: 'Half a year against budget (illustrative)',
        cells: {
          ...row('B3', ['Budget', 'Actual', 'Variance']),
          A4: 'Revenue',
          ...row('B4', [1680000, 1652000]),
          D4: '=C4-B4',
          A5: 'Operating expenses',
          ...row('B5', [690000, 735000]),
          D5: '=B5-C5',
          A6: 'NOI',
          B6: '=B4-B5',
          C6: '=C4-C5',
          D6: '=C6-B6',
          A8: 'Check: revenue + expense variance − NOI variance',
          D8: '=D4+D5-D6',
        },
        formats: fmt({ usd: 'B4:D6 D8' }),
        note: 'Both variances are negative, so both are bad news, and together they explain the NOI shortfall exactly, which is what the check line proves.',
      },
    ],
    pitfalls: [
      'Mixing conventions (actual − budget on expenses too) makes an overspend look like good news.',
      'Reporting variances without causes: the number is the start of the question.',
    ],
  },
];
