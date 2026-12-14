/** Construction Cost & Schedule: schedule and delay. Every duration and cost is illustrative. */
import { across, fill, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const TOPIC = 'construction-schedule';

/** Cost of a delay, one scenario: interest, time-related costs, deferred NOI. */
const DELAY = {
  sheets: [
    sheet(
      'Delay',
      {
        A1: title('Cost of a delay (illustrative)'),
        A3: label('Construction loan balance'),
        B3: input(28000000, 'usd', [22000000, 34000000, 500000]),
        A4: label('Interest rate (annual)'),
        B4: input(0.08, 'pct2', [0.07, 0.09, 0.0025]),
        A5: label('General conditions and owner costs per month'),
        B5: input(85000, 'usd', [60000, 110000, 5000]),
        A6: label('NOI deferred per month'),
        B6: input(190000, 'usd', [140000, 240000, 10000]),
        A7: label('Months of delay'),
        B7: input(3, 'int', [2, 9, 1]),
        B9: header('Cost'),
        A10: label('Extra interest'),
        B10: target('=B3*B4/12*B7', 'usd'),
        A11: label('Time-related costs'),
        B11: target('=B5*B7', 'usd'),
        A12: label('NOI deferred'),
        B12: target('=B6*B7', 'usd'),
        A13: total('Total cost of the delay'),
        B13: target('=SUM(B10:B12)', 'usd'),
        A14: label('Total per month of delay'),
        B14: target('=B13/B7', 'usd'),
        A16: note('The rate is annual. A month of delay costs one twelfth of a year’s interest. Illustrative figures.'),
      },
      { A: 330, B: 140 },
    ),
  ],
};

/** The same costs for three possible delays, side by side (a colleague’s memo). */
const SCENARIOS = {
  sheets: [
    sheet(
      'Scenarios',
      {
        A1: title('Delay scenarios (illustrative)'),
        A3: label('Construction loan balance'),
        B3: input(30000000, 'usd', [24000000, 36000000, 500000]),
        A4: label('Interest rate (annual)'),
        B4: input(0.075, 'pct2', [0.07, 0.09, 0.0025]),
        A5: label('General conditions and owner costs per month'),
        B5: input(90000, 'usd', [60000, 120000, 5000]),
        A6: label('NOI deferred per month'),
        B6: input(210000, 'usd', [150000, 260000, 10000]),
        B8: header('Short'),
        C8: header('Medium'),
        D8: header('Long'),
        A9: label('Months of delay'),
        B9: input(2, 'int', [1, 3, 1]),
        C9: input(4, 'int', [4, 6, 1]),
        D9: input(7, 'int', [7, 10, 1]),
        A10: label('Extra interest'),
        ...across('B10', 3, target('=$B$3*$B$4/12*B9', 'usd')),
        A11: label('Time-related costs'),
        ...across('B11', 3, target('=$B$5*B9', 'usd')),
        A12: label('NOI deferred'),
        ...across('B12', 3, target('=$B$6*B9', 'usd')),
        A13: total('Total cost of the delay'),
        ...across('B13', 3, target('=SUM(B10:B12)', 'usd')),
        A14: label('Cost per month of delay'),
        ...across('B14', 3, target('=B13/B9', 'usd')),
        A16: note('Loan interest is quoted per year. Deferred NOI is income the building would have earned. Illustrative figures.'),
      },
      { A: 330, B: 120, C: 120, D: 120 },
    ),
  ],
};

export const ITEMS = categoryItems('construction', [
  {
    id: 'construction-schedule-numeric-float',
    type: 'numeric',
    level: 1,
    topic: TOPIC,
    title: 'How much float does the utility work have?',
    prompt:
      'A building in Otay Mesa has five tasks (illustrative durations, in months). A: foundations, {task_a} months. B: structure, {task_b} months, after A. C: envelope, {task_c} months, after B. D: site utilities, {task_d} months, after A. E: interiors, {task_e} months, after both C and D are finished. How many months can D slip without delaying the end of the project?',
    tags: ['critical path', 'float', 'schedule'],
    estMinutes: 2.5,
    hints: [
      'List the chains of tasks that lead to E. The longest one sets the project length.',
      'D runs in parallel with B and C. Float is the time D can slip before it becomes the longest chain.',
      'Float on D = (B + C) - D.',
    ],
    vars: [
      { name: 'task_a', choices: [2, 3, 4], format: 'int' },
      { name: 'task_b', choices: [4, 5, 6], format: 'int' },
      { name: 'task_c', choices: [3, 4, 5], format: 'int' },
      { name: 'task_d', choices: [3, 4, 5, 6], format: 'int' },
      { name: 'task_e', choices: [3, 4, 5], format: 'int' },
    ],
    answer: '=task_b+task_c-task_d',
    format: 'int',
    unit: 'months',
    tolerance: { abs: 0.01 },
    mistakes: [
      { formula: '=task_a+task_b+task_c+task_e-task_d', label: 'A and E come before and after both routes, so they are not part of the comparison. Compare only the parallel chains: B and C together against D.', category: 'concept' },
      { formula: '=task_b-task_d', label: 'The parallel chain is B and C together, not B alone.', category: 'incomplete' },
      { formula: '=task_a+task_b+task_c+task_e', label: 'That is the project length, not the float on D.', category: 'concept' },
    ],
    explanation:
      'D and the chain B then C both start after A and both must finish before E can begin. The B and C chain is {=task_b+task_c|int} months and D is {task_d|int}, so the longest chain, the critical path, is A, B, C, E at {=task_a+task_b+task_c+task_e|int} months. D has {=task_b+task_c-task_d|int} months of float. Using it up makes D critical; slipping past it delays the project.',
  },
  {
    id: 'construction-schedule-grid-cost-of-delay',
    type: 'grid',
    level: 1,
    topic: TOPIC,
    title: 'What does a delay cost?',
    prompt:
      'The contractor on a Barrio Logan apartment project reports a delay (illustrative figures). The construction loan stays outstanding, the contractor’s and owner’s time-related costs keep running, and the building’s rent starts later. Work out what the delay costs: extra interest, time-related costs, NOI deferred, the total and the total per month of delay. The interest rate is annual.',
    tags: ['cost of delay', 'construction interest', 'NOI', 'general conditions'],
    estMinutes: 5,
    hints: [
      'Three costs add up: interest on the loan, running costs, and income not yet earned.',
      'The rate is annual. One month of interest is the balance × rate ÷ 12.',
      'Each cost is a monthly amount × months. The total per month divides the total by the months of delay.',
    ],
    workbook: DELAY,
    mistakes: [
      { label: 'The rate is annual. Divide by 12 to get a month of interest before multiplying by the months.', category: 'units', cells: { B10: '=B3*B4*B7' } },
      { label: 'Interest runs for every month of the delay. Multiply by the months.', category: 'omitted', cells: { B10: '=B3*B4/12' } },
      { label: 'The delay costs the NOI that is not earned. Include the deferred NOI in the total.', category: 'omitted', cells: { B13: '=B10+B11' } },
      { label: 'The total per month divides by the months of delay, not by 12.', category: 'units', cells: { B14: '=B13/12' } },
    ],
    explanation:
      'A month of delay costs interest, running costs and income that arrives later. Deferred NOI is income delayed rather than cash spent, but together the three are what the delay costs the project: a figure to compare with the contractor’s liquidated damages, or with the price of paying to speed the work up.',
  },
  {
    id: 'construction-schedule-errorhunt-delay-memo',
    type: 'errorhunt',
    level: 1,
    topic: TOPIC,
    title: 'Fix the delay memo',
    prompt:
      'A colleague priced three possible delays on a project in Mission Hills (illustrative figures). The cost of even a short delay looks very high and the memo says deferred income does not matter. Three rows are wrong. Find them and fix them.',
    tags: ['cost of delay', 'interest', 'NOI', 'error hunt'],
    estMinutes: 5,
    hints: [
      'Check what the interest figure divides by, then look at what the total adds together.',
      'Each cost should scale with the months of delay in its own column.',
      'One bug is a rate that was never turned into a monthly amount, one is a row left out of the total, one is a cost that ignores the number of months.',
    ],
    workbook: SCENARIOS,
    bugs: [
      { label: 'The annual rate is used as if it were monthly. Divide by 12 to get the interest for one month.', category: 'units', cells: fill('B10', 3, '=$B$3*$B$4*B9') },
      { label: 'The total leaves out the deferred NOI, which is a real cost of delay. Sum all three rows.', category: 'omitted', cells: fill('B13', 3, '=B10+B11') },
      { label: 'The time-related costs are for one month only. Multiply by the months of delay in each column.', category: 'omitted', cells: fill('B11', 3, '=$B$5') },
    ],
    explanation:
      'The first bug inflates interest twelve-fold, which is why the memo looked alarming. The second removes the income the building would have earned, which makes the delay look cheaper than it is. The third is a missing multiplication, which understates the longer delays most. Both a unit error and an omission can sit in the same table, and they push in opposite directions.',
  },
  {
    id: 'construction-schedule-order-milestones',
    type: 'order',
    level: 1,
    topic: TOPIC,
    title: 'Milestones of a construction project',
    prompt: 'Put these construction milestones in the order they happen on a typical ground-up apartment project.',
    tags: ['milestones', 'notice to proceed', 'topping out', 'substantial completion'],
    estMinutes: 1.5,
    hints: ['Think of the building from the ground up, and of the contract from its start to its close.'],
    lines: [
      'Notice to proceed: the owner tells the contractor to start work',
      'Foundations and the podium slab are complete',
      'Topping out: the structure reaches its full height',
      'The building is dried in: roof and windows close it from the weather',
      'Substantial completion: the owner can use the building for its purpose',
      'Final completion: the punch list is done and retainage is released as the contract provides',
    ],
    trap: 'Treating substantial completion as the end of the job. The owner can use the building, but the punch list, final paperwork and any release of retainage the contract ties to final completion still come after it.',
    explanation:
      'Milestones are the dates the schedule, the contract and the loan are all tied to. The notice to proceed starts the contract clock and substantial completion usually stops it, which is when liquidated damages (a daily sum the contractor pays for lateness) end. A certificate of occupancy from the city is normally a condition of occupying the building, and contracts often define substantial completion so that it depends on it.',
  },
]);
