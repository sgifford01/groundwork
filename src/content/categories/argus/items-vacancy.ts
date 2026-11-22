/**
 * Commercial Leases & ARGUS: vacancy and credit loss (subtopic argus-vacancy).
 * Arithmetic and conventions on illustrative figures; every convention is stated in the question.
 * Worked examples: argus-ex-vacancy and argus-ex-economic-vacancy in spec-data.ts.
 * Convention throughout (as in the lease engine): general vacancy is an allowance NET of the
 * turnover vacancy the model already projects, and never below zero.
 */
import { input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const REVENUE_ROWS = {
  A3: label('Scheduled base rent (all space, as if leased)'),
  B3: input(2150000, 'usd', [1800000, 2600000, 10000]),
  A4: label('Expense recoveries'),
  B4: input(410000, 'usd', [300000, 520000, 10000]),
  A5: label('Parking and other income'),
  B5: input(90000, 'usd', [50000, 130000, 5000]),
  A6: label('Turnover vacancy already in the cash flow (downtime)'),
  B6: input(96000, 'usd', [40000, 140000, 2000]),
  A7: label('General vacancy allowance (% of rent and recoveries)'),
  B7: input(0.05, 'pct', [0.04, 0.08, 0.005]),
  A8: label('Credit loss (% of rent and recoveries)'),
  B8: input(0.01, 'pct1', [0.005, 0.02, 0.0025]),
};

const CASH_FLOW = {
  sheets: [
    sheet(
      'CashFlow',
      {
        A1: title('Revenue to cash flow before debt (illustrative)'),
        ...REVENUE_ROWS,
        A9: label('Operating expenses'),
        B9: input(980000, 'usd', [850000, 1100000, 10000]),
        A10: label('Tenant improvements'),
        B10: input(240000, 'usd', [120000, 360000, 10000]),
        A11: label('Leasing commissions'),
        B11: input(85000, 'usd', [40000, 130000, 5000]),
        A12: label('Capital reserves'),
        B12: input(30000, 'usd', [20000, 45000, 1000]),
        A14: label('Revenue subject to vacancy (rent and recoveries)'),
        B14: target('=B3+B4', 'usd'),
        A15: label('General vacancy (net of turnover)'),
        B15: target('=MAX(0,B7*B14-B6)', 'usd'),
        A16: label('Credit loss'),
        B16: target('=B8*B14', 'usd'),
        A17: label('Effective gross revenue'),
        B17: target('=B3+B4+B5-B6-B15-B16', 'usd'),
        A18: label('Net operating income'),
        B18: target('=B17-B9', 'usd'),
        A19: total('Cash flow before debt'),
        B19: target('=B18-B10-B11-B12', 'usd', { bold: true, border: 'top' }),
        A21: note('Illustrative figures. General vacancy is an allowance net of turnover vacancy, never below zero.'),
      },
      { A: 380, B: 130 },
    ),
  ],
};

export const ITEMS = categoryItems('argus', [
  {
    id: 'argus-vacancy-grid-general-vacancy',
    type: 'grid',
    level: 2,
    topic: 'argus-vacancy',
    title: 'General vacancy, turnover vacancy and credit loss',
    prompt:
      'Take this office building’s revenue in Kearny Mesa (illustrative figures) down to effective gross revenue. The model already deducts turnover vacancy (the downtime it projects lease by lease). Conventions for this model: the general vacancy allowance and the credit loss are percentages of base rent plus recoveries (not parking and other income); the general vacancy LINE is the allowance minus the turnover vacancy already deducted, never below zero.',
    tags: ['vacancy', 'turnover vacancy', 'general vacancy', 'credit loss', 'effective gross revenue', 'MAX'],
    estMinutes: 5,
    hints: [
      'Turnover vacancy is already in the cash flow. The general allowance only tops it up to the target.',
      'General vacancy line = MAX(0, allowance % x (rent + recoveries) - turnover vacancy).',
      'EGR = rent + recoveries + other income - turnover vacancy - general vacancy - credit loss.',
    ],
    workbook: {
      sheets: [
        sheet(
          'Vacancy',
          {
            A1: title('Vacancy and credit loss (illustrative)'),
            ...REVENUE_ROWS,
            A10: label('Revenue subject to vacancy (rent and recoveries)'),
            B10: target('=B3+B4', 'usd'),
            A11: label('General vacancy target (the allowance)'),
            B11: target('=B7*B10', 'usd'),
            A12: label('General vacancy line (net of turnover)'),
            B12: target('=MAX(0,B11-B6)', 'usd'),
            A13: label('Credit loss'),
            B13: target('=B8*B10', 'usd'),
            A14: total('Effective gross revenue'),
            B14: target('=B3+B4+B5-B6-B12-B13', 'usd', { bold: true, border: 'top' }),
            A16: note('Illustrative figures. Vacancy and credit loss apply to rent and recoveries in this model.'),
          },
          { A: 380, B: 130 },
        ),
      ],
    },
    edgeCases: [{ B6: 160000 }, { B6: 40000, B7: 0.08 }],
    mistakes: [
      {
        label: 'That charges the full allowance on top of the turnover vacancy already deducted: vacancy counted twice. Take the turnover off the allowance: MAX(0, allowance - turnover).',
        category: 'double-count',
        cells: { B12: '=B11' },
      },
      { label: 'When turnover vacancy is above the allowance, the general line is zero, not negative: a negative vacancy line would ADD revenue. Use MAX(0, ...).', category: 'function', cells: { B12: '=B11-B6' } },
      { label: 'In this model vacancy applies to rent and recoveries only, not to parking and other income.', category: 'wrong-base', cells: { B10: '=B3+B4+B5' } },
      { label: 'Effective gross revenue must also come down by the turnover vacancy already projected.', category: 'omitted', cells: { B14: '=B3+B4+B5-B12-B13' } },
    ],
    explanation:
      'A lease-by-lease model already projects vacancy suite by suite (downtime at each rollover). The general allowance is a floor on total vacancy for the market, so the model only adds the difference, and nothing when the projected downtime already exceeds it. Credit loss is separate: those tenants occupy the space but do not pay.',
  },
  {
    id: 'argus-vacancy-errorhunt-double-count',
    type: 'errorhunt',
    level: 2,
    topic: 'argus-vacancy',
    title: 'Fix the vacancy and NOI lines',
    prompt:
      'A colleague took this Kearny Mesa office building from revenue to cash flow before debt (illustrative figures). Conventions: general vacancy and credit loss are percentages of rent and recoveries; the general vacancy line is net of the turnover vacancy already deducted, never below zero; TI, leasing commissions and capital reserves sit below NOI. Three cells are wrong. Find them and fix them.',
    tags: ['vacancy', 'double count', 'NOI', 'cash flow before debt', 'error hunt'],
    estMinutes: 5,
    hints: ['Is any vacancy counted twice?', 'Check the sign of every deduction.', 'Which costs belong above NOI, and which below?'],
    workbook: CASH_FLOW,
    edgeCases: [{ B6: 160000 }],
    bugs: [
      {
        label: 'General vacancy is charged in full on top of the turnover vacancy already deducted. Net it: MAX(0, B7 x B14 - B6).',
        category: 'double-count',
        cells: { B15: '=B7*B14' },
      },
      { label: 'Credit loss is ADDED to revenue. It is a deduction: subtract it like the vacancy lines.', category: 'sign', cells: { B17: '=B3+B4+B5-B6-B15+B16' } },
      {
        label: 'TI is deducted as an operating expense, so NOI is understated (and TI is then deducted again below NOI). TI belongs below NOI only: NOI = EGR - operating expenses.',
        category: 'double-count',
        cells: { B18: '=B17-B9-B10' },
      },
    ],
    explanation:
      'Two of the three errors are double counts, the most common way a lease-by-lease cash flow goes wrong: vacancy taken twice, and TI taken both as an operating expense and below NOI. The third flips a deduction into income. NOI drives value, so putting TI above the line understates value by TI divided by the cap rate, a large number.',
  },
  {
    id: 'argus-vacancy-numeric-economic-vacancy',
    type: 'numeric',
    level: 2,
    topic: 'argus-vacancy',
    title: 'Economic vacancy',
    prompt:
      'A UTC office building would earn {potential|usd} of base rent a year if fully leased (illustrative figures). This year it lost {=vac*potential|usd} to empty space, gave {free|usd} of free rent to new tenants, and billed {bad|usd} that a tenant never paid. What is the economic vacancy rate?',
    tags: ['vacancy', 'economic vacancy', 'physical vacancy', 'credit loss'],
    estMinutes: 2,
    hints: ['Economic vacancy counts every dollar of potential rent not collected, whatever the reason.', 'Economic vacancy = (empty space + free rent + unpaid rent) / potential rent.'],
    vars: [
      { name: 'potential', choices: [2200000, 2600000, 3000000], format: 'usd' },
      { name: 'vac', choices: [0.05, 0.07, 0.09], format: 'pct' },
      { name: 'free', choices: [45000, 70000, 95000], format: 'usd' },
      { name: 'bad', choices: [15000, 30000], format: 'usd' },
    ],
    answer: '=(vac*potential+free+bad)/potential',
    format: 'pct2',
    mistakes: [
      { formula: '=vac', label: 'That is PHYSICAL vacancy: empty space only. Economic vacancy also counts free rent and rent that was not collected.', category: 'incomplete' },
      { formula: '=(vac*potential+bad)/potential', label: 'Free rent is potential rent that was not collected too. Include it.', category: 'omitted' },
      { formula: '=(vac*potential+free)/potential', label: 'Rent billed but never paid (credit loss) is also lost income. Include it.', category: 'omitted' },
    ],
    explanation:
      'Economic vacancy = ({=vac*potential|usd} + {free|usd} + {bad|usd}) / {potential|usd} = {=(vac*potential+free+bad)/potential|pct2}, against physical vacancy of {vac|pct}. Investors care about the economic figure: a building can be full and still collect well below its potential.',
  },
  {
    id: 'argus-vacancy-numeric-turnover-above-allowance',
    type: 'numeric',
    level: 2,
    topic: 'argus-vacancy',
    title: 'Turnover vacancy above the allowance',
    prompt:
      'In a lease-by-lease model of a Mission Valley office building (illustrative figures), potential gross revenue is {pgr|usd}. A large rollover this year produces {turn|usd} of turnover vacancy. The general vacancy allowance is {allowance|pct} of potential gross revenue, applied net of turnover vacancy and never below zero; credit loss is {credit|pct1} of potential gross revenue. What is effective gross revenue?',
    tags: ['vacancy', 'turnover vacancy', 'general vacancy', 'effective gross revenue'],
    estMinutes: 2.5,
    hints: ['Compare the allowance in dollars with the turnover vacancy already projected.', 'If turnover is bigger, the general vacancy line is zero. EGR = PGR - turnover - general - credit loss.'],
    vars: [
      { name: 'pgr', choices: [2400000, 2800000, 3200000], format: 'usd' },
      { name: 'allowance', choices: [0.05, 0.06], format: 'pct' },
      { name: 'turn', choices: [230000, 260000], format: 'usd' },
      { name: 'credit', choices: [0.01, 0.015], format: 'pct1' },
    ],
    answer: '=pgr-turn-MAX(0,allowance*pgr-turn)-credit*pgr',
    format: 'usd',
    mistakes: [
      { formula: '=pgr-turn-allowance*pgr-credit*pgr', label: 'That charges the full allowance on top of the turnover vacancy: vacancy counted twice. The general line is the allowance NET of turnover.', category: 'double-count' },
      {
        formula: '=pgr-allowance*pgr-credit*pgr',
        label: 'The general line cannot go negative. Here turnover ({turn|usd}) is above the allowance ({=allowance*pgr|usd}), so the general line is zero and the full turnover stays deducted.',
        category: 'function',
      },
    ],
    explanation:
      'Allowance = {allowance|pct} x {pgr|usd} = {=allowance*pgr|usd}, less than the {turn|usd} of turnover vacancy, so the general vacancy line is zero. EGR = {pgr|usd} - {turn|usd} - {=credit*pgr|usd} credit loss = {=pgr-turn-credit*pgr|usd}. In a heavy rollover year the projected downtime, not the allowance, sets the vacancy.',
  },
  {
    id: 'argus-vacancy-mcq-credit-loss',
    type: 'mcq',
    level: 2,
    topic: 'argus-vacancy',
    title: 'Which line is it?',
    prompt: 'A retail tenant in Mission Valley still occupies its space and keeps trading, but it has stopped paying rent and the landlord expects to write the arrears off. In a lease-by-lease cash flow, which line captures that lost income?',
    tags: ['vacancy', 'credit loss', 'turnover vacancy'],
    estMinutes: 1,
    hints: ['Is the space empty?'],
    correct: { text: 'Credit loss' },
    distractors: [
      { text: 'Turnover vacancy', why: 'Turnover vacancy is downtime between leases, when the space is empty. This space is occupied.', category: 'concept' },
      { text: 'General vacancy', why: 'General vacancy is an allowance for empty space beyond the projected downtime. An occupied tenant that does not pay is credit loss.', category: 'concept' },
      { text: 'Free rent', why: 'Free rent is a concession agreed in the lease. Rent that is owed and not paid is credit loss.', category: 'concept' },
    ],
    explanation: 'Credit loss is income from tenants in occupancy that is never collected. It is modelled as its own deduction (usually a small percentage of revenue) because it behaves differently from vacancy: the space is not available to re-let.',
  },
  {
    id: 'argus-vacancy-flashcard-physical-vs-economic',
    type: 'flashcard',
    level: 2,
    topic: 'argus-vacancy',
    title: 'Physical vs. economic vacancy',
    prompt: 'What is the difference between physical vacancy and economic vacancy?',
    tags: ['vacancy', 'physical vacancy', 'economic vacancy'],
    estMinutes: 0.5,
    answer:
      'Physical vacancy is space that is empty: vacant SF / total SF (or the rent that space would earn). Economic vacancy is all potential rent that is not collected: empty space plus free rent, below-market concessions and rent billed but not paid. Economic vacancy is always at least as high as physical vacancy, and it is the one that hits NOI.',
    explanation: 'A building can be 100% leased and still have meaningful economic vacancy, for example right after a leasing push with generous free rent.',
  },
  {
    id: 'argus-vacancy-flashcard-three-deductions',
    type: 'flashcard',
    level: 2,
    topic: 'argus-vacancy',
    title: 'Turnover vacancy, general vacancy, credit loss',
    prompt: 'In a lease-by-lease cash flow, what do turnover vacancy, general vacancy and credit loss each represent, and how are they kept from overlapping?',
    tags: ['vacancy', 'turnover vacancy', 'general vacancy', 'credit loss'],
    estMinutes: 0.5,
    answer:
      'Turnover (absorption and turnover) vacancy: the downtime the model projects suite by suite when leases roll or vacant space is leased up. General vacancy: an extra allowance so total vacancy is at least a market-level percentage; it is usually reduced by the turnover vacancy already projected (and floored at zero) so vacancy is not counted twice. Credit loss: income from tenants who occupy but do not pay. Each is a separate deduction from potential gross revenue on the way to effective gross revenue.',
    explanation: 'Whether general vacancy is net of turnover is a model setting. Always check which convention a report uses before comparing two valuations.',
  },
]);
