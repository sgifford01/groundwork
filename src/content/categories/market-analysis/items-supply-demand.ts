/**
 * Market Analysis: supply and demand (subtopic market-analysis-supply-demand).
 * Every market figure is illustrative. No statement here is attributed to a data provider or standard-setter:
 * definitions are given in general terms, with the reminder that each report's own glossary governs.
 * Worked examples: mkt-ex-vacancy-absorption and mkt-ex-hold-vacancy in spec-data.ts.
 */
import { across, header, input, label, note, sheet, solved, target, title, total } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ G1: five-year submarket table

const YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
const DELIVERIES = [300, 420, 520, 250, 180];
const REMOVED = [20, 15, 30, 10, 25];
const OCCUPIED = [11300, 11540, 11800, 12090, 12420, 12610];
const COLS = ['B', 'C', 'D', 'E', 'F', 'G'];

const tableCells: Record<string, ReturnType<typeof input>> = {};
YEARS.forEach((y, i) => (tableCells[`${COLS[i]}3`] = input(y, 'general', false)));
DELIVERIES.forEach((d, i) => (tableCells[`${COLS[i + 1]}4`] = input(d, 'int', [150, 600, 10])));
REMOVED.forEach((d, i) => (tableCells[`${COLS[i + 1]}5`] = input(d, 'int', [10, 40, 5])));
OCCUPIED.forEach((o, i) => (tableCells[`${COLS[i]}6`] = input(o, 'int', [o - 100, o + 100, 10])));

const SUBMARKET = {
  sheets: [
    sheet(
      'Submarket',
      {
        A1: title('Mission Valley apartments: five-year supply and demand (illustrative)'),
        A3: header('Year end', 'left'),
        ...tableCells,
        A4: label('Units delivered'),
        A5: label('Units removed (demolished or converted, empty when removed)'),
        A6: label('Occupied units'),
        A8: label('Inventory (units)'),
        B8: input(12000, 'int', [11850, 12150, 50]),
        ...across('C8', 5, target('=B8+C4-C5', 'int')),
        A9: label('Vacant units'),
        ...across('B9', 6, target('=B8-B6', 'int')),
        A10: label('Vacancy rate'),
        ...across('B10', 6, target('=B9/B8', 'pct1')),
        A11: label('Net absorption (units)'),
        ...across('C11', 5, target('=C6-B6', 'int')),
        A13: total('Average annual net absorption, 2021 to 2025'),
        B13: target('=AVERAGE(C11:G11)', 'int'),
        A14: total('Change in vacancy rate, 2020 to 2025 (percentage points)'),
        B14: target('=G10-B10', 'pct1'),
        A16: note('Illustrative figures for teaching, not real market data.'),
      },
      { A: 380, B: 90, C: 90, D: 90, E: 90, F: 90, G: 90 },
    ),
  ],
};

export const ITEMS = categoryItems('market-analysis', [
  {
    id: 'market-analysis-supply-demand-flashcard-net-absorption',
    type: 'flashcard',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'Net absorption vs. gross absorption',
    prompt: 'What is net absorption, and why does gross absorption (or "leasing activity") overstate demand?',
    tags: ['net absorption', 'gross absorption', 'demand'],
    estMinutes: 0.5,
    answer:
      'Net absorption is the change in occupied stock over a period: space or units moved into, less space or units moved out of. Gross absorption counts every lease signed or move-in without subtracting the move-outs, so a tenant that leaves one building for another in the same submarket shows up as gross leasing but nets to zero. Only net absorption measures new demand. Reports differ in the details (for example, when pre-leased new space counts), so read the report’s definitions.',
    explanation: 'Occupied at the end minus occupied at the start is the whole idea. A busy leasing quarter can still have negative net absorption if more tenants left than arrived.',
  },
  {
    id: 'market-analysis-supply-demand-flashcard-vacancy-availability',
    type: 'flashcard',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'Vacancy vs. availability',
    prompt: 'In a market report, what is the difference between the vacancy rate and the availability rate?',
    tags: ['vacancy', 'availability', 'definitions'],
    estMinutes: 0.5,
    answer:
      'Vacancy counts space (or units) that is physically empty today, as a share of inventory. Availability counts space that is being marketed for lease, which can include space still occupied but coming free (a tenant leaving at lease end, space offered for sublease) and, in some reports, space under construction. The two answer different questions: vacancy is the empty space now; availability is the competition a new lease faces. Availability is used mostly for office and industrial space. Definitions vary between data providers, so check each report’s glossary before comparing two of them.',
    explanation: 'A building can be fully occupied and still have high availability if a big tenant has announced it is leaving. That is supply the market will have to absorb, even though no space is empty yet.',
  },
  {
    id: 'market-analysis-supply-demand-mcq-positive-absorption',
    type: 'mcq',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'Positive absorption, rising vacancy',
    prompt:
      'A UTC apartment submarket of {inventory|int} units began the year at {vac_start|pct1} vacancy. During the year net absorption was a healthy {absorb|int} units, yet vacancy ended the year at {=(inventory+deliveries-(inventory*(1-vac_start)+absorb))/(inventory+deliveries)|pct1}. What is the most likely explanation? (Illustrative figures.)',
    tags: ['net absorption', 'vacancy', 'deliveries'],
    estMinutes: 1.5,
    hints: ['Vacancy is a ratio. What else changes besides the number of occupied units?'],
    vars: [
      { name: 'inventory', min: 9000, max: 12000, step: 500, format: 'int' },
      { name: 'vac_start', min: 0.045, max: 0.06, step: 0.005, format: 'pct1' },
      { name: 'absorb', min: 200, max: 350, step: 50, format: 'int' },
      { name: 'deliveries', min: 600, max: 900, step: 100, format: 'int' },
    ],
    correct: { text: 'New buildings delivered more units than the market absorbed, so the inventory grew faster than occupied stock.' },
    distractors: [
      { text: 'The absorption figure must be wrong: positive absorption always lowers vacancy.', why: 'Positive absorption lowers vacancy only if it outpaces new supply. Deliveries add empty units to the inventory.', category: 'concept' },
      { text: 'More tenants moved out than moved in during the year.', why: 'That would make net absorption negative. Here it was positive: occupied stock grew.', category: 'concept' },
      { text: 'Rents rose, which pushes the vacancy rate up by definition.', why: 'Rent is not in the vacancy calculation. Vacancy is vacant units over inventory; rents can influence demand, but they do not enter the ratio.', category: 'concept' },
    ],
    explanation:
      'Occupied stock rose by {absorb|int} units, but {deliveries|int} new units arrived, so vacant units grew by {=deliveries-absorb|int}. Vacancy moved from {vac_start|pct1} to {=(inventory+deliveries-(inventory*(1-vac_start)+absorb))/(inventory+deliveries)|pct1}. Always read absorption next to deliveries.',
  },
  {
    id: 'market-analysis-supply-demand-mcq-cycle-phase',
    type: 'mcq',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'Where is this submarket in the cycle?',
    prompt:
      'One common way to describe a property market cycle uses four phases: recovery, expansion, hypersupply and recession. A Downtown / East Village apartment submarket shows this (illustrative): vacancy has been below its long-run average but rose this year; net absorption is still positive but smaller than deliveries; a large pipeline is under construction; rent growth has slowed. Which phase fits best?',
    tags: ['market cycle', 'vacancy', 'pipeline'],
    estMinutes: 1.5,
    hints: ['Look at the direction of vacancy and at what is causing it to move: demand falling, or supply arriving?'],
    correct: { text: 'Hypersupply: demand is still growing, but new supply is outrunning it and vacancy is turning up.' },
    distractors: [
      { text: 'Expansion: vacancy is still below its long-run average.', why: 'The level is low, but the direction has turned. In expansion vacancy is falling and demand outruns supply; here supply is outrunning demand.', category: 'concept' },
      { text: 'Recession: vacancy is rising.', why: 'In recession demand itself weakens and absorption is low or negative. Here absorption is still positive; the rise comes from deliveries.', category: 'concept' },
      { text: 'Recovery: rent growth has slowed and a pipeline is building.', why: 'Recovery starts from high vacancy that is beginning to fall, with little new construction. This market has low but rising vacancy and a large pipeline.', category: 'concept' },
    ],
    explanation:
      'The level of vacancy says little on its own; the direction and the cause say where the cycle is. Positive absorption that is smaller than deliveries, with a large pipeline still coming, is the classic sign of a market moving into oversupply. A developer delivering into it should expect concessions and a slower lease-up.',
  },
  {
    id: 'market-analysis-supply-demand-numeric-hold-vacancy',
    type: 'numeric',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'Absorption needed to hold vacancy',
    prompt:
      'A Mission Valley apartment submarket sits at {vac|pct1} vacancy. This year {deliveries|int} new units will deliver and {removed|int} old units will be demolished (they are already empty). How many units of net absorption does the submarket need this year just to keep its vacancy rate at {vac|pct1}? (Illustrative figures.)',
    tags: ['net absorption', 'vacancy', 'deliveries', 'demolitions'],
    estMinutes: 2,
    hints: [
      'First find how much the inventory grows, net of the units removed.',
      'At an unchanged vacancy rate, the new inventory is occupied at the same share as the old.',
      'Needed absorption = (deliveries - removed) x (1 - vacancy).',
    ],
    vars: [
      { name: 'deliveries', min: 300, max: 700, step: 50, format: 'int' },
      { name: 'removed', min: 80, max: 150, step: 10, format: 'int' },
      { name: 'vac', min: 0.04, max: 0.07, step: 0.005, format: 'pct1' },
    ],
    answer: '=(deliveries-removed)*(1-vac)',
    format: 'int',
    unit: 'units',
    mistakes: [
      { formula: '=deliveries*(1-vac)', label: 'The {removed|int} demolished units leave the inventory, so the stock grows only by deliveries minus removals.', category: 'omitted' },
      { formula: '=deliveries-removed', label: 'That fills every net new unit. To hold vacancy at {vac|pct1}, the new stock only needs to be {=1-vac|pct1} occupied, like the rest.', category: 'concept' },
      { formula: '=(deliveries+removed)*(1-vac)', label: 'Demolitions shrink the inventory. Subtract them from deliveries; do not add them.', category: 'sign' },
    ],
    explanation:
      'Inventory grows by {deliveries|int} - {removed|int} = {=deliveries-removed|int} units. To keep vacancy at {vac|pct1}, {=1-vac|pct1} of them must be occupied: {=(deliveries-removed)*(1-vac)|int} units of net absorption. Any less and vacancy rises even though absorption is positive.',
  },
  {
    id: 'market-analysis-supply-demand-numeric-absorption-from-reports',
    type: 'numeric',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'Net absorption from two vacancy reports',
    prompt:
      'Last year’s report on a UTC apartment submarket showed {inv|int} units at {vs|pct1} vacancy. This year’s shows {dl|int} more units (new deliveries, nothing removed) at {ve|pct1} vacancy. What was net absorption over the year, in units? (Illustrative figures.)',
    tags: ['net absorption', 'vacancy', 'occupied stock'],
    estMinutes: 2.5,
    hints: [
      'Net absorption is the change in OCCUPIED units, not in inventory or in vacancy.',
      'Occupied = inventory x (1 - vacancy). Work out occupied units in each year.',
      'Net absorption = (inventory + deliveries) x (1 - this year’s vacancy) - inventory x (1 - last year’s vacancy).',
    ],
    vars: [
      { name: 'inv', min: 9000, max: 12000, step: 250, format: 'int' },
      { name: 'vs', min: 0.065, max: 0.08, step: 0.005, format: 'pct1' },
      { name: 've', min: 0.04, max: 0.055, step: 0.005, format: 'pct1' },
      { name: 'dl', min: 500, max: 900, step: 50, format: 'int' },
    ],
    answer: '=(inv+dl)*(1-ve)-inv*(1-vs)',
    format: 'int',
    unit: 'units',
    tolerance: { abs: 1 },
    mistakes: [
      { formula: '=dl', label: 'That is the change in inventory (deliveries). Absorption is the change in OCCUPIED units.', category: 'concept' },
      { formula: '=inv*(vs-ve)', label: 'That applies the fall in vacancy to last year’s inventory only. The {dl|int} new units are in this year’s inventory too: compare occupied units in each year.', category: 'wrong-base' },
      { formula: '=inv*vs-(inv+dl)*ve', label: 'That is the fall in VACANT units. The new units arrived empty and many were then leased; count occupied units instead.', category: 'concept' },
    ],
    explanation:
      'Occupied last year: {inv|int} x {=1-vs|pct1} = {=inv*(1-vs)|int}. Occupied this year: {=inv+dl|int} x {=1-ve|pct1} = {=(inv+dl)*(1-ve)|int}. Net absorption is the difference, {=(inv+dl)*(1-ve)-inv*(1-vs)|int} units: more than the {dl|int} delivered, which is why vacancy fell.',
  },
  {
    id: 'market-analysis-supply-demand-grid-five-year-table',
    type: 'grid',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'Five-year submarket table',
    prompt:
      'Build the supply and demand history of a Mission Valley apartment submarket (illustrative figures). For each year: inventory (last year’s inventory plus deliveries less units removed), vacant units, the vacancy rate (vacant / that year’s inventory) and net absorption (the change in OCCUPIED units). Then the average annual net absorption for 2021 to 2025 and the change in the vacancy rate from 2020 to 2025 in percentage points.',
    tags: ['inventory', 'vacancy', 'net absorption', 'AVERAGE'],
    estMinutes: 7,
    hints: [
      'Each year’s inventory starts from the year before. Write the 2021 formula once and fill it right.',
      'Vacant = inventory - occupied, in the same year. Net absorption compares occupied units with the year before.',
      'Net absorption for 2021: =C6-B6. The change in vacancy in points is a subtraction, not a ratio.',
    ],
    workbook: SUBMARKET,
    mistakes: [
      { label: 'Net absorption is the change in OCCUPIED units, not in inventory. The inventory change is just deliveries less removals.', category: 'concept', cells: { C11: '=C8-B8', D11: '=D8-C8', E11: '=E8-D8', F11: '=F8-E8', G11: '=G8-F8' } },
      { label: 'Divide vacant units by the SAME year’s inventory. Last year’s inventory leaves out this year’s deliveries.', category: 'timing', cells: { C10: '=C9/B8', D10: '=D9/C8', E10: '=E9/D8', F10: '=F9/E8', G10: '=G9/F8' } },
      { label: 'The vacancy rate is vacant units over INVENTORY, not over occupied units.', category: 'wrong-base', cells: { B10: '=B9/B6', C10: '=C9/C6', D10: '=D9/D6', E10: '=E9/E6', F10: '=F9/F6', G10: '=G9/G6' } },
      { label: 'Units removed leave the inventory. Subtract them as well as adding deliveries.', category: 'omitted', cells: { C8: '=B8+C4', D8: '=C8+D4', E8: '=D8+E4', F8: '=E8+F4', G8: '=F8+G4' } },
      { label: 'That averages deliveries. Average the net absorption row: demand, not supply.', category: 'concept', cells: { B13: '=AVERAGE(C4:G4)' } },
      { label: 'The change in a rate is a subtraction in percentage points: 2025 rate minus 2020 rate, not a percentage change.', category: 'units', cells: { B14: '=G10/B10-1' } },
    ],
    explanation:
      'Occupied units rose every year, so net absorption was positive throughout, but in the heavy delivery years the inventory grew faster and vacancy rose. That is the identity at the heart of market analysis: the change in vacant units = deliveries - removals - net absorption.',
  },
  {
    id: 'market-analysis-supply-demand-errorhunt-five-year-table',
    type: 'errorhunt',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'Fix the submarket table',
    prompt:
      'A colleague built this five-year table for a Mission Valley apartment submarket (illustrative figures). The rules: inventory = last year’s inventory + deliveries - units removed; vacancy = vacant units / the same year’s inventory; net absorption = the change in occupied units. Three things are wrong. Find them and fix them.',
    tags: ['net absorption', 'vacancy', 'inventory', 'error hunt'],
    estMinutes: 5,
    hints: ['Check each row against the rule in the prompt, one row at a time.', 'Look at what each row’s formula subtracts, and from which year.'],
    workbook: SUBMARKET,
    bugs: [
      { label: 'Net absorption is computed from inventory. It is the change in OCCUPIED units: =C6-B6, filled right.', category: 'concept', cells: { C11: '=C8-B8', D11: '=D8-C8', E11: '=E8-D8', F11: '=F8-E8', G11: '=G8-F8' } },
      { label: 'Vacancy divides by the previous year’s inventory. Use the same year’s: =C9/C8.', category: 'timing', cells: { C10: '=C9/B8', D10: '=D9/C8', E10: '=E9/D8', F10: '=F9/E8', G10: '=G9/F8' } },
      { label: 'Units removed are added to the inventory. They leave it: =B8+C4-C5.', category: 'sign', cells: { C8: '=B8+C4+C5', D8: '=C8+D4+D5', E8: '=D8+E4+E5', F8: '=E8+F4+F5', G8: '=F8+G4+G5' } },
    ],
    explanation:
      'Absorption computed from inventory simply repeats the deliveries and makes demand look exactly as strong as supply, so vacancy could never rise. Dividing by last year’s inventory understates vacancy in every delivery year, and adding removals overstates the stock. All three flatter the market.',
  },
  {
    id: 'market-analysis-supply-demand-predict-late-delivery',
    type: 'predict',
    level: 1,
    topic: 'market-analysis-supply-demand',
    title: 'A 400-unit tower delivers in 2025',
    prompt:
      'Here is a finished five-year table for a Mission Valley apartment submarket (illustrative). A 400-unit tower that was expected in 2026 delivers in December 2025 instead, too late to lease any units before year end (occupied units do not change). What happens to the 2025 vacancy rate?',
    tags: ['vacancy', 'deliveries', 'sensitivity'],
    estMinutes: 2,
    hints: ['The new units add to inventory and to vacant units, but not to occupied units.', 'Roughly: extra vacant units divided by the inventory.'],
    workbook: solved(SUBMARKET),
    output: { cell: 'G10', label: 'Vacancy rate, 2025', format: 'pct1' },
    shock: { cell: 'G4', label: '400 more units deliver in 2025, all still empty at year end', add: 400 },
    measure: 'abs',
    explanation:
      'All 400 units arrive empty, so vacant units rise by 400 while the inventory rises by the same 400. The vacancy rate rises by roughly 400 divided by the inventory, a little less because the denominator grows too: a jump of a few percentage points from one building. Market reports often show exactly this lumpiness in years when large projects deliver.',
    trap: 'Thinking a delivery is neutral because it adds to inventory as well as to vacant units. The ratio still rises: the new units are all vacant, while the existing stock is mostly occupied.',
  },
]);
