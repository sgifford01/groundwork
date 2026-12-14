/**
 * Market Analysis: absorption and pipeline (subtopic market-analysis-absorption). The seed months-to-stabilise
 * question is in items.ts. Every unit count, pace, rent, concession and probability is illustrative; projects are
 * fictional and never named. No statement is attributed to a data provider.
 * Worked examples: mkt-ex-months-of-supply, mkt-ex-lease-up, mkt-ex-pipeline, mkt-ex-weighted-pipeline and
 * mkt-ex-comp-pace in spec-data.ts.
 */
import { down, fill, header, input, label, note, sheet, solved, target, title, total } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ G8: monthly lease-up schedule (shared)

// Units are odd multiples of 5 and stabilised occupancy is 94% or 95%, so units x occupancy is never a whole
// number: occupied units (whole numbers until the cap) never tie with the cap, and ROUNDUP never meets float noise.
const months: Record<string, ReturnType<typeof input>> = {};
for (let m = 0; m <= 24; m++) months[`A${9 + m}`] = input(m, 'int', false);

const LEASE_UP = {
  sheets: [
    sheet(
      'LeaseUp',
      {
        A1: title('New Mission Valley apartment building: lease-up by month (illustrative)'),
        A3: label('Units in the building'),
        B3: input(245, 'int', [205, 275, 10]),
        A4: label('Pre-leased at opening (month 0)'),
        B4: input(30, 'int', [10, 40, 5]),
        A5: label('Net leases per month (from comparable lease-ups)'),
        B5: input(18, 'int', [12, 25, 1]),
        A6: label('Stabilised occupancy'),
        B6: input(0.95, 'pct', { choices: [0.94, 0.95] }),
        A8: header('Month', 'left'),
        B8: header('Occupied units'),
        C8: header('Occupancy'),
        ...months,
        ...down('B9', 25, target('=MIN($B$4+A9*$B$5,$B$3*$B$6)', 'num1')),
        ...down('C9', 25, target('=B9/$B$3', 'pct1')),
        A35: total('Months to stabilise (exact)'),
        B35: target('=(B3*B6-B4)/B5', 'num1'),
        A36: total('Stabilisation month (first month at stabilised occupancy)'),
        B36: target('=ROUNDUP(B35,0)', 'int'),
        A38: note('Occupancy stops rising at the stabilised level: the building keeps some units vacant for turnover. Illustrative figures.'),
      },
      { A: 380, B: 120, C: 110 },
    ),
  ],
};

// ------------------------------------------------------------------ G9: pipeline table

const UC = 'Under construction';
const PIPELINE = {
  sheets: [
    sheet(
      'Pipeline',
      {
        A1: title('Mission Valley apartment pipeline (fictional projects, illustrative)'),
        A3: header('Project', 'left'),
        B3: header('Units'),
        C3: header('Stage'),
        D3: header('Probability'),
        A4: label('Site A: mid-rise'),
        B4: input(320, 'int', [200, 400, 10]),
        C4: input(UC, 'text'),
        A5: label('Site B: podium building'),
        B5: input(260, 'int', [200, 400, 10]),
        C5: input(UC, 'text'),
        A6: label('Site C: mid-rise, Grantville'),
        B6: input(180, 'int', [120, 300, 10]),
        C6: input('Approved', 'text'),
        A7: label('Site D: high-rise'),
        B7: input(410, 'int', [300, 500, 10]),
        C7: input('Proposed', 'text'),
        A8: label('Site E: garden infill, Serra Mesa'),
        B8: input(140, 'int', [100, 200, 10]),
        C8: input('Approved', 'text'),
        A9: label('Site F: mid-rise'),
        B9: input(230, 'int', [150, 300, 10]),
        C9: input('Proposed', 'text'),
        ...down('D4', 6, target('=XLOOKUP(C4,$F$4:$F$6,$G$4:$G$6)', 'pct')),
        F3: header('Stage', 'left'),
        G3: header('Probability'),
        F4: label(UC),
        G4: input(1, 'pct', false),
        F5: label('Approved'),
        G5: input(0.5, 'pct', [0.4, 0.7, 0.05]),
        F6: label('Proposed'),
        G6: input(0.2, 'pct', [0.1, 0.3, 0.05]),
        A11: total('Total pipeline, all stages (units)'),
        B11: target('=SUM(B4:B9)', 'int'),
        A12: label('Under construction only (units)'),
        B12: target('=SUMIF(C4:C9,F4,B4:B9)', 'int'),
        A13: total('Probability-weighted pipeline (units)'),
        B13: target('=SUMPRODUCT(B4:B9,D4:D9)', 'int'),
        A15: label('Existing inventory (units)'),
        B15: input(14000, 'int', [12000, 16000, 500]),
        A16: label('Trailing annual net absorption (units)'),
        B16: input(520, 'int', [400, 700, 20]),
        A18: label('Weighted pipeline as a % of inventory'),
        B18: target('=B13/B15', 'pct1'),
        A19: total('Years of supply (weighted pipeline / annual absorption)'),
        B19: target('=B13/B16', 'num2'),
        A21: note('The probabilities by stage are the analyst’s judgement, not a standard. Illustrative figures.'),
      },
      { A: 380, B: 100, C: 150, D: 100, E: 20, F: 150, G: 100 },
    ),
  ],
};

export const ITEMS = categoryItems('market-analysis', [
  {
    id: 'market-analysis-absorption-flashcard-lease-up-concessions',
    type: 'flashcard',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Concessions during lease-up',
    prompt: 'Why do new buildings often offer their largest concessions during lease-up, and what does that mean for a rent comp or a pace taken from a building that is still leasing up?',
    tags: ['lease-up', 'concessions', 'effective rent', 'absorption'],
    estMinutes: 0.5,
    answer:
      'A new building starts empty and carries its full costs from day one, so the owner trades rent for speed: weeks free, reduced deposits or gift cards to hit a monthly leasing target, often while competing with other new buildings. Its asking rent therefore overstates what it collects, so convert it to effective rent before using it as a comp. Its leasing pace was bought with those concessions, so record them beside the pace: a subject that offers less should expect to lease more slowly. Concessions usually shrink once the building stabilises.',
    explanation: 'Read a lease-up comp as three numbers that belong together: asking rent, concession and pace. Quoting any one without the others misleads.',
  },
  {
    id: 'market-analysis-absorption-mcq-pipeline-stages',
    type: 'mcq',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Which pipeline projects to count',
    prompt:
      'Your 250-unit project in Mission Valley opens in two years. The pipeline list shows projects under construction, projects with approvals but no construction start, and projects only proposed (a filed application or an announcement). How should the competing supply be treated in your lease-up analysis?',
    tags: ['pipeline', 'competing supply', 'absorption'],
    estMinutes: 1.5,
    hints: ['How certain is each stage to deliver, and when?'],
    correct: { text: 'Count projects under construction in full, and include approved and proposed ones at a probability and a delivery date you state, testing a case where more of them get built.' },
    distractors: [
      { text: 'Count every project on the list in full: supply is supply.', why: 'Many proposed projects are never built, or are delayed for years. Counting them as certain overstates the competition.', category: 'concept' },
      { text: 'Count only projects under construction: the rest may never happen.', why: 'Approved projects can start and deliver within a two-year horizon. Leaving them out understates the competition your lease-up may face.', category: 'omitted' },
      { text: 'Ignore the pipeline and use the trailing absorption pace, which already reflects the market.', why: 'Trailing absorption describes the past. New supply delivering alongside your lease-up competes for the same renters, which past pace does not show.', category: 'concept' },
    ],
    explanation:
      'The stage says how likely a project is to deliver and roughly when. Under construction is close to certain; approved is possible; proposed is speculative. Weight each, state the weights, and run a downside where the pipeline delivers in full when you open.',
  },
  {
    id: 'market-analysis-absorption-numeric-concession-cost',
    type: 'numeric',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Cost of lease-up concessions',
    prompt:
      'A new {units|int}-unit building in Mission Valley opens with {pre|int} units pre-leased at full rent. To reach {stab|pct} occupancy it will offer {weeks} weeks free on every new lease signed during lease-up, at a rent of {rent|usd} a month (illustrative figures). What is the total cost of the free weeks over the lease-up? Treat a week as 12/52 of a month.',
    tags: ['lease-up', 'concessions', 'weeks free', 'absorption'],
    estMinutes: 2.5,
    hints: [
      'How many leases are signed during lease-up? Start from the units occupied at stabilisation.',
      'The pre-leased units were signed at full rent, without the concession.',
      'Cost = (units x stabilised occupancy - pre-leased) x rent x 12/52 x weeks.',
    ],
    vars: [
      { name: 'units', choices: [200, 250, 300], format: 'int' },
      { name: 'pre', min: 25, max: 40, step: 5, format: 'int' },
      { name: 'stab', choices: [0.94, 0.95, 0.96], format: 'pct' },
      { name: 'weeks', choices: [4, 6, 8] },
      { name: 'rent', min: 2400, max: 3000, step: 25, format: 'usd' },
    ],
    answer: '=(units*stab-pre)*rent*12/52*weeks',
    format: 'usd',
    mistakes: [
      { formula: '=units*stab*rent*12/52*weeks', label: 'The {pre|int} pre-leased units were signed at full rent. Only the leases signed during lease-up get the free weeks.', category: 'concept' },
      { formula: '=(units-pre)*rent*12/52*weeks', label: 'Lease-up ends at {stab|pct} occupancy, not 100%: the building never leases every unit at once.', category: 'concept' },
      { formula: '=(units*stab-pre)*rent*weeks', label: 'That treats the {weeks} free WEEKS as months. A week is 12/52 of a month.', category: 'units' },
    ],
    explanation:
      'Leases signed in lease-up: {units|int} x {stab|pct} - {pre|int} = {=units*stab-pre|int}. Each gets {weeks} weeks worth {=rent*12/52*weeks|usd}. Total: {=(units*stab-pre)*rent*12/52*weeks|usd}. It is a real cost of opening into a competitive market, and it belongs in the development budget or the lease-up cash flow, not only in the rent comps.',
  },
  {
    id: 'market-analysis-absorption-numeric-pace-from-comps',
    type: 'numeric',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Lease-up period from comparable lease-ups',
    prompt:
      'Two recent Kearny Mesa lease-ups (illustrative): Building A opened with {pa|int} units pre-leased and had {sa|int} occupied {ma} months later; Building B opened with {pb|int} pre-leased and had {sb|int} occupied {mb} months later. Your {units|int}-unit project expects {pre|int} pre-leases and stabilises at {stab|pct} occupancy. Using the average of the two buildings’ monthly net leasing paces, how many months will it take to stabilise?',
    tags: ['lease-up', 'absorption pace', 'stabilisation', 'comparable projects'],
    estMinutes: 3,
    hints: [
      'A building’s pace is what it leased AFTER opening, per month.',
      'Pace = (occupied later - pre-leased at opening) / months. Average the two paces.',
      'Months = (units x stabilised occupancy - your pre-leases) / average pace.',
    ],
    vars: [
      { name: 'pa', min: 10, max: 30, step: 5, format: 'int' },
      { name: 'sa', min: 280, max: 320, step: 10, format: 'int' },
      { name: 'ma', min: 10, max: 12, step: 1 },
      { name: 'pb', min: 30, max: 50, step: 5, format: 'int' },
      { name: 'sb', min: 120, max: 150, step: 10, format: 'int' },
      { name: 'mb', min: 7, max: 11, step: 1 },
      { name: 'units', choices: [220, 240, 260], format: 'int' },
      { name: 'pre', min: 20, max: 40, step: 5, format: 'int' },
      { name: 'stab', formula: '=0.95', format: 'pct' },
    ],
    answer: '=(units*stab-pre)/(((sa-pa)/ma+(sb-pb)/mb)/2)',
    format: 'num1',
    unit: 'months',
    tolerance: { abs: 0.06 },
    mistakes: [
      { formula: '=(units*stab-pre)/((sa/ma+sb/mb)/2)', label: 'The comps’ pre-leased units were not leased during those months. Take them off before dividing, or the pace looks faster than it was.', category: 'concept' },
      { formula: '=units*stab/(((sa-pa)/ma+(sb-pb)/mb)/2)', label: 'Your own {pre|int} pre-leased units are already occupied at opening. Only the rest have to be leased at the pace.', category: 'omitted' },
      { formula: '=(units-pre)/(((sa-pa)/ma+(sb-pb)/mb)/2)', label: 'Lease-up ends at {stab|pct} occupancy, not at 100%.', category: 'concept' },
    ],
    explanation:
      'Building A: ({sa|int} - {pa|int}) / {ma} = {=(sa-pa)/ma|num1} a month. Building B: ({sb|int} - {pb|int}) / {mb} = {=(sb-pb)/mb|num1}. Average {=((sa-pa)/ma+(sb-pb)/mb)/2|num1}. Your project has {=units*stab-pre|num1} units to lease: {=(units*stab-pre)/(((sa-pa)/ma+(sb-pb)/mb)/2)|num1} months. Before relying on it, ask whether the comps leased against as much competing supply, and with what concessions.',
  },
  {
    id: 'market-analysis-absorption-grid-lease-up-schedule',
    type: 'grid',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Monthly lease-up schedule',
    prompt:
      'Build the lease-up of a new Mission Valley apartment building month by month (illustrative figures). Occupied units at the end of each month = pre-leased units + months x the monthly pace, but never more than the stabilised level (units x stabilised occupancy): use MIN. Then occupancy (occupied / all units), the exact months to stabilise and the stabilisation month (the first whole month at stabilised occupancy).',
    tags: ['lease-up', 'absorption pace', 'stabilisation', 'MIN', 'ROUNDUP'],
    estMinutes: 7,
    hints: [
      'Write month 0 once and fill it down. The inputs in B3 to B6 must stay put.',
      'MIN takes the smaller of two numbers: the lease-up so far, and the stabilised level.',
      'Month 0: =MIN($B$4+A9*$B$5,$B$3*$B$6). Exact months: =(B3*B6-B4)/B5.',
    ],
    workbook: LEASE_UP,
    mistakes: [
      { label: 'Leasing does not run on for ever: cap occupied units at the stabilised level with MIN, or occupancy passes 100%.', category: 'concept', cells: fill('B21', 13, '=$B$4+A21*$B$5', 'down') },
      { label: 'A building is never fully occupied for long: turnover keeps some units vacant. Cap at units x stabilised occupancy, not at all units.', category: 'concept', cells: fill('B21', 13, '=MIN($B$4+A21*$B$5,$B$3)', 'down') },
      { label: 'The pre-leased units are occupied from opening day. Start from them and add the monthly pace.', category: 'omitted', cells: fill('B9', 13, '=MIN(A9*$B$5,$B$3*$B$6)', 'down') },
      { label: 'Occupancy is occupied units over ALL units, not over the stabilised level; it should top out at the stabilised occupancy, not 100%.', category: 'wrong-base', cells: fill('C9', 25, '=B9/($B$3*$B$6)', 'down') },
      { label: 'The pre-leased units do not need leasing: subtract them before dividing by the pace.', category: 'omitted', cells: { B35: '=B3*B6/B5' } },
      { label: 'Lease-up ends at stabilised occupancy, not at 100%.', category: 'concept', cells: { B35: '=(B3-B4)/B5' } },
      { label: 'At the end of that month the building is still short of stabilised occupancy; it gets there during the next month. Round UP.', category: 'concept', cells: { B36: '=ROUNDDOWN(B35,0)' } },
    ],
    edgeCases: [{ B5: 30 }],
    explanation:
      'The schedule rises by the pace each month until it meets the stabilised level, then flattens: that is the MIN at work. The exact months tell you how long the lease-up costs (free rent, marketing, carrying the loan); the stabilisation month is when the building can be valued or refinanced on stabilised income.',
  },
  {
    id: 'market-analysis-absorption-errorhunt-lease-up',
    type: 'errorhunt',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Fix the lease-up schedule',
    prompt:
      'A colleague built this lease-up schedule (illustrative figures). The rules: occupied units = pre-leased + months x pace, capped at units x stabilised occupancy; occupancy = occupied / all units; exact months to stabilise = (stabilised units - pre-leased) / pace. Three things are wrong. Find them and fix them.',
    tags: ['lease-up', 'absorption pace', 'error hunt', 'MIN'],
    estMinutes: 5,
    hints: ['Scroll to the later months: does occupancy ever stop rising?', 'Check what each calculation divides by, and whether the pre-leased units are counted.'],
    workbook: LEASE_UP,
    bugs: [
      { label: 'From month 12 the cap is missing, so occupied units keep rising past the stabilised level, and eventually past 100% of the building. Use =MIN($B$4+A21*$B$5,$B$3*$B$6), filled down.', category: 'concept', cells: fill('B21', 13, '=$B$4+A21*$B$5', 'down') },
      { label: 'Occupancy divides by the stabilised level instead of all units, so it shows 100% at stabilisation. Use =B9/$B$3, filled down.', category: 'wrong-base', cells: fill('C9', 25, '=B9/($B$3*$B$6)', 'down') },
      { label: 'The exact months ignore the pre-leased units, which are occupied from opening. Use =(B3*B6-B4)/B5.', category: 'omitted', cells: { B35: '=B3*B6/B5' } },
    ],
    edgeCases: [{ B5: 30 }],
    explanation:
      'All three errors flatter or confuse the lease-up: an uncapped schedule shows the building more than full, dividing occupancy by the stabilised level makes it show 100% when the building is only at its stabilised occupancy, and ignoring pre-leasing makes the lease-up look longer than it is. A quick check: occupancy should end exactly at the stabilised rate.',
  },
  {
    id: 'market-analysis-absorption-predict-slower-pace',
    type: 'predict',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'A competitor opens: pace falls by a fifth',
    prompt:
      'Here is a finished lease-up schedule for a new Mission Valley building (illustrative). A competing building opens across the street on the same day, and you expect your monthly leasing pace to fall by a fifth (to 80% of the figure shown). What happens to the exact months to stabilise?',
    tags: ['lease-up', 'absorption pace', 'competing supply', 'sensitivity'],
    estMinutes: 2,
    hints: ['Months = units still to lease divided by the pace. Which part changes?', 'Dividing by 80% of a number is not the same as taking 20% off the answer.'],
    workbook: solved(LEASE_UP),
    output: { cell: 'B35', label: 'Months to stabilise (exact)', format: 'num1' },
    shock: { cell: 'B5', label: 'Monthly leasing pace falls to 80% of today’s figure', mult: 0.8 },
    measure: 'pct',
    explanation:
      'The units still to lease do not change; only the pace does. Months = units to lease / pace, so a pace at 80% means months x 1 / 0.8: a quarter longer, not a fifth. Every extra month of lease-up costs carry and concessions, which is why competing deliveries matter so much to a new project.',
    trap: 'Thinking the pre-leased units or the stabilised cap soften the change. Every unit still to lease comes at the slower pace, so the lease-up stretches in full proportion.',
  },
  {
    id: 'market-analysis-absorption-grid-pipeline-table',
    type: 'grid',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Probability-weighted pipeline',
    prompt:
      'Turn the Mission Valley pipeline list into a supply figure you can defend (fictional projects, illustrative figures). Look up each project’s probability from its stage in the table at F3:G6, then work out the total pipeline, the units under construction only (SUMIF), the probability-weighted pipeline (SUMPRODUCT of units and probabilities), the weighted pipeline as a % of the existing inventory, and the years of supply at the trailing annual net absorption.',
    tags: ['pipeline', 'probability', 'years of supply', 'XLOOKUP', 'SUMIF', 'SUMPRODUCT'],
    estMinutes: 7,
    hints: [
      'XLOOKUP (or INDEX and MATCH) finds the stage in column F and returns the probability beside it. Anchor the table.',
      'SUMPRODUCT multiplies two ranges row by row and adds the results.',
      'Weighted pipeline: =SUMPRODUCT(B4:B9,D4:D9). Years of supply = weighted pipeline / annual absorption.',
    ],
    workbook: PIPELINE,
    mistakes: [
      { label: 'That counts every proposed and approved project as certain. Weight each project by the probability of its stage.', category: 'concept', cells: { B13: '=SUM(B4:B9)' } },
      { label: 'Those rows were picked by eye. Use SUMIF on the stage column so the total updates when a project’s stage changes.', category: 'reference', cells: { B12: '=SUM(B4:B5)' } },
      { label: 'Use the WEIGHTED pipeline, the supply you actually expect, not the full list.', category: 'wrong-base', cells: { B18: '=B11/B15' } },
      { label: 'The absorption in B16 is annual: dividing by a twelfth of it gives months of supply, not years.', category: 'units', cells: { B19: '=B13/(B16/12)' } },
    ],
    edgeCases: [
      { C4: 'Approved', C6: UC },
      { C5: 'Proposed', C7: UC, C8: 'Proposed', C9: 'Approved' },
    ],
    explanation:
      'A pipeline list mixes near-certain projects with hopeful ones. Weighting by stage gives the supply you expect; the under-construction figure is the floor and the full list the ceiling, which makes a natural base, downside and upside. Years of supply sets that against demand: well over a year of new supply at today’s absorption means rising vacancy or concessions while it is absorbed.',
  },
  {
    id: 'market-analysis-absorption-order-stabilisation-date',
    type: 'order',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Steps to a stabilisation date',
    prompt: 'Put the steps of estimating a new apartment project’s stabilisation date in order.',
    tags: ['lease-up', 'stabilisation', 'absorption pace'],
    estMinutes: 1,
    lines: [
      'Collect the lease-up histories of comparable new buildings',
      'Convert each to a net monthly pace, leaving out its pre-leased units',
      'Adjust the pace for competing deliveries and concessions during your lease-up',
      'Find the units still to lease: units at stabilised occupancy less your pre-leases',
      'Divide the units still to lease by the pace to get months',
      'Add the months to the opening date to get the stabilisation date',
    ],
    trap: 'Taking a comp’s raw pace straight into the division, before adjusting it for the competition your project will face.',
    explanation:
      'Evidence first, then the adjustment to your circumstances, then the arithmetic. The date is only as good as the pace, so the steps that produce the pace come before the steps that use it.',
  },
  {
    id: 'market-analysis-absorption-explain-comp-pace',
    type: 'explain',
    level: 2,
    topic: 'market-analysis-absorption',
    title: 'Why your lease-up may be slower than the comp’s',
    prompt:
      'A comparable building in UTC leased up at a fast monthly pace two years ago. Your manager wants to use the same pace for your project, which opens next year a few blocks away. Explain why that pace may not hold, and what you would check.',
    tags: ['lease-up', 'absorption pace', 'competing supply', 'concessions'],
    estMinutes: 3,
    hints: ['What was different about the market, and about that building, when it leased up?'],
    rubric: [
      'Competing supply: how many other new buildings were leasing up then, and how many will open alongside yours.',
      'Concessions: the comp’s pace may have been bought with weeks free that you do not plan to offer.',
      'Market conditions: vacancy, job growth and rent levels may have changed since; that was a different point in the cycle.',
      'Product and price: unit mix, rent level and amenities that draw a different number of renters.',
      'Measure it the same way: net leases after move-outs, excluding pre-leasing, and check it against more than one comp.',
    ],
    model:
      'The comp’s pace reflects its own moment: how much new supply it competed with, what concessions it offered and how strong demand was then. If more buildings open alongside yours, or demand has cooled, or you offer smaller concessions, the pace will be slower. Check the pipeline for your opening window, the comp’s concessions and its pace net of pre-leasing and move-outs, and test a slower pace in the downside.',
    trap: 'Arguing only that "every building is different". The point is to name what drove the comp’s pace (competition, concessions, market conditions) and check each for your opening.',
  },
]);
