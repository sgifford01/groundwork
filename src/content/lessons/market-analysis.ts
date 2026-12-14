/**
 * Lessons for Market Analysis: one per subtopic that has questions (tests/lessons.test.ts requires it).
 * A chunk that adds questions to a new subtopic adds its lesson here, in the same commit.
 */
import { fmt, right, row } from './helpers';
import type { Lesson } from './types';

export const MARKET_ANALYSIS_LESSONS: Lesson[] = [
  {
    id: 'market-analysis-rent-comps',
    title: 'Rent comps and adjustments',
    minutes: 3,
    topics: ['market-analysis-rent-comps'],
    goal: 'Adjust comparable rents to a subject unit, feature by feature, and reach a rent you can defend.',
    body: [
      'A rent comp is a similar unit nearby that has leased recently. An adjustment grid asks one question of each comp: what would this unit rent for if it were the subject? Each feature that differs (size, in-unit laundry, parking, age) gets a value, and the comp’s rent moves by (subject − comp) × that value.',
      'If the adjusted rents land close together, the comps agree and the conclusion is defensible. If they spread out, either an adjustment value is wrong or a comp is not really comparable.',
    ],
    points: [
      'Adjustment = (subject feature − comp feature) × value of the feature.',
      'Adjust the comp toward the subject, never the reverse.',
      'Tightly grouped adjusted rents mean the comps agree.',
    ],
    examples: [
      {
        title: 'Three comps, adjusted (illustrative)',
        cells: {
          ...row('B3', ['Subject', 'Comp 1', 'Comp 2', 'Comp 3']),
          A4: 'Rent per month',
          ...row('C4', [2290, 2520, 2400]),
          A5: 'Size (SF)',
          ...row('B5', [700, 650, 760, 690]),
          A6: 'In-unit laundry (1 = yes)',
          ...row('B6', [1, 0, 1, 1]),
          A7: 'Value per SF per month',
          B7: 1.6,
          A8: 'Value of in-unit laundry',
          B8: 45,
          A10: 'Size adjustment',
          ...right('C10', 3, '=($B$5-C5)*$B$7'),
          A11: 'Laundry adjustment',
          ...right('C11', 3, '=($B$6-C6)*$B$8'),
          A12: 'Adjusted rent',
          ...right('C12', 3, '=C4+C10+C11'),
          A13: 'Concluded rent (average)',
          B13: '=AVERAGE(C12:E12)',
        },
        formats: fmt({ usd: 'C4:E4 B8 C10:E12 B13', int: 'B5:E5', general: 'B6:E6', usd2: 'B7' }),
        note: 'A smaller comp is adjusted up and a larger one down, and the comp without laundry gains its value. After adjusting, the three rents sit much closer together than before.',
      },
    ],
    pitfalls: [
      'Adjusting the wrong way (comp − subject) moves every rent away from the subject.',
      'Averaging comps whose adjusted rents are far apart hides a bad comp or a bad adjustment value.',
    ],
    functions: ['AVERAGE'],
  },
  {
    id: 'market-analysis-absorption',
    title: 'Absorption and the pipeline',
    minutes: 3,
    topics: ['market-analysis-absorption'],
    goal: 'Work out how long a submarket needs to fill its vacant units and the new supply coming, at a given absorption pace.',
    body: [
      'Absorption is the net number of units (or square feet) that become occupied in a period. The pipeline is what is under construction and will deliver. New supply adds to both the inventory and the vacant units.',
      'A market never fills completely: it settles at a stabilised vacancy rate. The excess to absorb is the vacant units after delivery less the stabilised vacancy on the larger inventory. Divided by the monthly absorption, it gives the months of supply, which tells a developer how crowded the market will be when a new project opens.',
    ],
    points: [
      'Vacant after delivery = vacant today + pipeline.',
      'Stabilised vacant units = stabilised vacancy × (inventory + pipeline).',
      'Months to work off = excess ÷ monthly absorption.',
    ],
    examples: [
      {
        title: 'A submarket’s months of supply (illustrative)',
        cells: {
          A3: 'Existing units',
          B3: 18000,
          A4: 'Vacant today',
          B4: 1150,
          A5: 'Under construction',
          B5: 1400,
          A6: 'Stabilised vacancy',
          B6: 0.05,
          A7: 'Net absorption per month',
          B7: 120,
          A9: 'Vacant after delivery',
          B9: '=B4+B5',
          A10: 'Stabilised vacant units',
          B10: '=B6*(B3+B5)',
          A11: 'Excess to absorb',
          B11: '=B9-B10',
          A12: 'Months to work off',
          B12: '=B11/B7',
        },
        formats: fmt({ int: 'B3:B5 B7 B9:B11', pct: 'B6', num1: 'B12' }),
        note: 'The pipeline enlarges the inventory as well as the vacancy, so the stabilised level is measured on the bigger total.',
      },
    ],
    pitfalls: [
      'Leaving the pipeline out of the inventory when applying the stabilised vacancy rate.',
      'Expecting vacancy to reach zero: the market stabilises above it.',
    ],
  },
];
