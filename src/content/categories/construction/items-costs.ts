/** Construction Cost & Schedule: costs and estimating. Every figure is illustrative. */
import { down, fill, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const TOPIC = 'construction-costs';

/** Development budget summary: land, hard, contingency and soft lines, each per GSF and per unit. */
const BUDGET = {
  sheets: [
    sheet(
      'Budget',
      {
        A1: title('Development budget (illustrative)'),
        A3: label('Gross building area (SF)'),
        B3: input(120000, 'int', [100000, 140000, 5000]),
        A4: label('Units'),
        B4: input(140, 'int', [120, 160, 5]),
        A5: label('Contingency (% of hard costs)'),
        B5: input(0.05, 'pct1', [0.03, 0.08, 0.005]),
        B7: header('Amount'),
        C7: header('$ per GSF'),
        D7: header('$ per unit'),
        A8: label('Land'),
        B8: input(9000000, 'usd', [7000000, 12000000, 500000]),
        A9: label('Site work'),
        B9: input(4200000, 'usd', [3000000, 5500000, 100000]),
        A10: label('Building shell and structure'),
        B10: input(21000000, 'usd', [17000000, 25000000, 500000]),
        A11: label('Interiors, mechanical, electrical and plumbing'),
        B11: input(13500000, 'usd', [11000000, 16000000, 500000]),
        A12: total('Hard cost subtotal'),
        B12: target('=SUM(B9:B11)', 'usd'),
        A13: label('Hard cost contingency'),
        B13: target('=B12*B5', 'usd'),
        A14: label('Design and engineering'),
        B14: input(2800000, 'usd', [2000000, 3600000, 100000]),
        A15: label('Permits and fees'),
        B15: input(1900000, 'usd', [1200000, 2600000, 100000]),
        A16: label('Financing costs and carry'),
        B16: input(3300000, 'usd', [2500000, 4300000, 100000]),
        A17: label('Developer fee'),
        B17: input(1500000, 'usd', [1000000, 2000000, 100000]),
        A18: total('Soft cost subtotal'),
        B18: target('=SUM(B14:B17)', 'usd'),
        A19: total('Total development cost'),
        B19: target('=B8+B12+B13+B18', 'usd'),
        ...down('C8', 12, target('=B8/$B$3', 'usd')),
        ...down('D8', 12, target('=B8/$B$4', 'usd')),
        A21: label('Soft costs as % of hard costs'),
        B21: target('=B18/B12', 'pct1'),
        A23: note('Contingency is a share of hard costs only. Land and soft costs are outside it. Illustrative figures.'),
      },
      { A: 300, B: 130, C: 110, D: 110 },
    ),
  ],
};

export const ITEMS = categoryItems('construction', [
  {
    id: 'construction-costs-flashcard-hard-soft-land',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    title: 'Land, hard costs and soft costs',
    prompt:
      'A development budget has three buckets. Name them, and say which one each of these belongs in: the contractor’s general conditions, the contractor’s fee, the architect’s fee, building permits, the construction loan interest and the developer fee.',
    tags: ['hard costs', 'soft costs', 'development budget', 'general conditions'],
    estMinutes: 0.5,
    answer:
      'The buckets are land, hard costs and soft costs. Hard costs are the physical construction and everything in the construction contract: the work itself, the contractor’s general conditions (its site staff and running costs) and its fee. Soft costs are everything else needed to deliver the building: the architect’s and engineers’ fees, permits and impact fees, legal, insurance, the construction loan interest and fees, and the developer fee.',
    explanation:
      'The test is simple: if the contractor bills it under the construction contract it is hard, and if somebody else bills it it is soft. Getting this right matters because a hard-cost contingency applies to hard costs (many budgets also carry a smaller soft-cost contingency), and because soft costs are quoted as a percentage of hard costs.',
  },
  {
    id: 'construction-costs-flashcard-estimate-stages',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    title: 'Estimate stages and escalation',
    prompt:
      'List the four stages at which a building is usually estimated, from first to last. How does the contingency change as they go, and what does escalation add?',
    tags: ['estimate stages', 'contingency', 'escalation', 'design development'],
    estMinutes: 0.5,
    answer:
      'Concept (a few sketches and a programme), schematic design, design development, then construction documents (the drawings the contractor builds from). Each stage replaces guesses with drawn and priced items, so the estimate narrows and the contingency a developer carries falls: a large allowance early, a small one by construction documents. Escalation is a separate allowance for prices rising between the date of the estimate and the date the work is bought and built.',
    explanation:
      'Contingency is not profit: it covers what the drawings do not yet show. As the drawings firm up, part of it turns into real line items, so a falling percentage does not mean the budget is shrinking. Escalation covers time, contingency covers the unknown, and the two should never be netted off against each other.',
  },
  {
    id: 'construction-costs-mcq-benchmark-comparison',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    title: 'Using a cost per SF from another project',
    prompt:
      'A broker tells you that a similar apartment project nearby “came in at {psf|usd} per gross SF” (illustrative). Before using it to check your own hard cost estimate, what do you need to find out first?',
    tags: ['cost per SF', 'benchmarks', 'estimating'],
    estMinutes: 1.5,
    hints: ['A single number hides what is inside it. What could make two $/SF figures not comparable?'],
    vars: [{ name: 'psf', min: 300, max: 380, step: 10, format: 'usd' }],
    correct: {
      text: 'What the figure includes (hard costs only, or land and soft costs too), what it divides by (gross or net area, with or without parking), when it was priced and how far the design had got.',
    },
    distractors: [
      {
        text: 'Nothing: a cost per SF from a similar building is a market price you can apply directly.',
        why: 'Cost per SF is a ratio, and the top and bottom of it can each change meaning. Scope, area basis and date all move it, so applying it blindly can put the budget off by tens of percent.',
        category: 'concept',
      },
      {
        text: 'Only the builder’s name, because a contractor’s reputation sets the price.',
        why: 'The contractor matters, but a figure that mixes land, soft costs or a different area basis is not comparable whoever built it.',
        category: 'concept',
      },
      {
        text: 'Only the sale price per unit, because cost has to equal value.',
        why: 'Value and cost are different questions. A benchmark is for testing a cost estimate; comparing it with value comes later, in the return on cost.',
        category: 'concept',
      },
    ],
    explanation:
      'A $/SF benchmark is only as good as its definition. Ask what is in the numerator (hard cost, or total cost with land and soft costs), what is in the denominator (gross building area, net rentable area, with or without garages), when it was priced and whether it was a bid or an early estimate. Then adjust, or do not use it.',
  },
  {
    id: 'construction-costs-numeric-cost-per-unit',
    type: 'numeric',
    level: 1,
    topic: TOPIC,
    title: 'Total development cost per unit',
    prompt:
      'A {units}-unit apartment building of {gsf|int} gross SF is planned in Barrio Logan (illustrative figures). Land costs {land|usd}. Hard costs are {hard_psf|usd} per gross SF. Soft costs are {soft_pct|pct} of hard costs. What is the total development cost per unit?',
    tags: ['cost per unit', 'development budget', 'hard costs', 'soft costs'],
    estMinutes: 2.5,
    hints: [
      'Build the budget in three buckets first: land, hard, soft.',
      'Soft costs are a percentage of hard costs, not of land or of the total.',
      'Total cost = land + hard + hard × soft %. Then divide by units.',
    ],
    vars: [
      { name: 'land', min: 6000000, max: 12000000, step: 500000, format: 'usd' },
      { name: 'gsf', choices: [96000, 108000, 120000, 132000], format: 'int' },
      { name: 'units', choices: [110, 120, 140, 150], format: 'int' },
      { name: 'hard_psf', min: 290, max: 380, step: 10, format: 'usd' },
      { name: 'soft_pct', choices: [0.22, 0.25, 0.28], format: 'pct' },
    ],
    answer: '=(land+gsf*hard_psf*(1+soft_pct))/units',
    format: 'usd',
    tolerance: { abs: 1 },
    mistakes: [
      { formula: '=gsf*hard_psf*(1+soft_pct)/units', label: 'Land is part of the development cost. Add it before dividing by units.', category: 'omitted' },
      { formula: '=(land+gsf*hard_psf)*(1+soft_pct)/units', label: 'Soft costs are a percentage of hard costs only. Applying it to land as well overstates them.', category: 'wrong-base' },
      { formula: '=(land+gsf*hard_psf)/units', label: 'The budget needs the soft costs too: hard costs × the soft cost percentage.', category: 'omitted' },
      { formula: '=gsf*hard_psf/units', label: 'That is hard cost per unit. Total development cost adds land and soft costs.', category: 'concept' },
      { formula: '=(land+gsf*hard_psf*(1+soft_pct))/gsf', label: 'That is cost per gross SF. Divide by the number of units for cost per unit.', category: 'units' },
    ],
    explanation:
      'Hard costs are {=gsf*hard_psf|usd}, soft costs {=gsf*hard_psf*soft_pct|usd} and land {land|usd}, so the total is {=land+gsf*hard_psf*(1+soft_pct)|usd}, or {=(land+gsf*hard_psf*(1+soft_pct))/units|usd} per unit. Cost per unit and cost per SF answer different questions: per SF compares construction efficiency, per unit compares projects of different sizes.',
  },
  {
    id: 'construction-costs-grid-budget-summary',
    type: 'grid',
    level: 1,
    topic: TOPIC,
    title: 'Build a development budget summary',
    prompt:
      'Summarise the development budget for a mid-rise apartment project in North Park (illustrative figures). Add up the hard and soft cost lines, apply the contingency to hard costs only, and show every line per gross square foot (GSF) and per unit. Finish with soft costs as a percentage of hard costs.',
    tags: ['development budget', 'contingency', 'cost per SF', 'cost per unit', 'hard costs', 'soft costs'],
    estMinutes: 7,
    hints: [
      'Hard costs are the three construction lines. Contingency is a share of that subtotal only.',
      'Total = land + hard + contingency + soft. Per GSF divides by area, per unit divides by units: lock the divisor with $.',
      'C8 = B8/$B$3 and D8 = B8/$B$4, filled down the whole table.',
    ],
    workbook: BUDGET,
    mistakes: [
      { label: 'Contingency covers the unknowns in construction, so it is a share of hard costs only. Land is not built, so it is outside it.', category: 'wrong-base', cells: { B13: '=(B8+B12)*B5' } },
      { label: 'Contingency applies to the hard costs. Soft costs have their own budgets and are not part of the base.', category: 'wrong-base', cells: { B13: '=(B12+B18)*B5' } },
      { label: 'The total must include the contingency, because it is money the project needs to have.', category: 'omitted', cells: { B19: '=B8+B12+B18' } },
      { label: 'The total must include the land as well as the building costs.', category: 'omitted', cells: { B19: '=B12+B13+B18' } },
      { label: 'The per-unit column divides by units, not by gross area.', category: 'units', cells: fill('D8', 12, '=B8/$B$3', 'down') },
      { label: 'The per-SF column divides by gross area, not by the number of units.', category: 'units', cells: fill('C8', 12, '=B8/$B$4', 'down') },
      { label: 'Soft costs are compared with hard costs, not with the project total.', category: 'wrong-base', cells: { B21: '=B18/B19' } },
    ],
    explanation:
      'A budget summary is a way of checking that the numbers hang together: the three buckets, a contingency on the right base, and two per-unit measures that let you compare the project with others. Check the soft cost ratio against the usual range for your market, and the cost per SF against comparable projects once their scope is matched to yours.',
  },
  {
    id: 'construction-costs-errorhunt-budget',
    type: 'errorhunt',
    level: 1,
    topic: TOPIC,
    title: 'Fix the budget summary',
    prompt:
      'A colleague built the budget summary for a project in Kearny Mesa (illustrative figures). The hard cost line is larger than the contractor’s bid, the contingency looks heavy and the total cost per unit is far too low, a figure closer to a cost per gross square foot (GSF). Three cells are wrong. Find them and fix them.',
    tags: ['development budget', 'contingency', 'hard costs', 'soft costs', 'error hunt'],
    estMinutes: 5,
    hints: [
      'Compare the hard cost subtotal with the three construction lines above it.',
      'Ask what the contingency is a share of, then check which cost-per-unit column uses the right divisor.',
      'One bug is a line in the wrong bucket, one is the contingency base, one is a divisor.',
    ],
    workbook: BUDGET,
    bugs: [
      { label: 'Design and engineering is a soft cost, but it has been added to the hard cost subtotal. Sum only the three construction lines.', category: 'concept', cells: { B12: '=SUM(B9:B11)+B14' } },
      { label: 'The contingency is calculated on land plus hard costs. It is a share of hard costs only.', category: 'wrong-base', cells: { B13: '=(B8+B12)*B5' } },
      { label: 'The total cost per unit divides by the gross area. Divide by the number of units.', category: 'units', cells: { D19: '=B19/$B$3' } },
    ],
    explanation:
      'The first bug moves a soft cost into the hard bucket, which inflates the hard subtotal, the contingency and the soft-to-hard ratio all at once. The second makes the contingency larger by a slice of the land price. The third is a divisor slip: dividing by the gross area gives a per-square-foot figure in the per-unit column, far too low for a cost per unit. All three come from the same habit: not asking, for each cell, what it is a percentage of or a division by.',
  },
]);
