/**
 * Entitlements & Zoning: the mini-case (subtopic entitlements-case).
 *
 * One fictional North Park site from zoning to a land offer. The zone, the timeline and the
 * land values are hypothetical or illustrative. The density bonus table, rounding and parking
 * maximums are Government Code section 65915 and the impact fees are the City of San Diego's
 * FY 2027 Citywide rates, all checked on the date in CHECKED (VERIFICATION_LOG.md rows 16-18,
 * 20 and 29). Share choices leave out 7% and 14% (see the builder note in the log).
 */
import { given, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-11-21';
const GOV_65915 = 'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=GOV&sectionNum=65915.';

const VERY_LOW_TABLE: [number, number][] = [
  [0.05, 0.2],
  [0.06, 0.225],
  [0.07, 0.25],
  [0.08, 0.275],
  [0.09, 0.3],
  [0.1, 0.325],
  [0.11, 0.35],
  [0.12, 0.3875],
  [0.13, 0.425],
  [0.14, 0.4625],
  [0.15, 0.5],
];

const table: Record<string, ReturnType<typeof input>> = {};
VERY_LOW_TABLE.forEach(([share, bonus], i) => {
  table[`D${4 + i}`] = input(share, 'pct', false);
  table[`E${4 + i}`] = input(bonus, 'pct2', false);
});

export const ITEMS = categoryItems('entitlements', [
  {
    id: 'entitlements-case-guided-north-park-infill',
    type: 'case',
    level: 3,
    topic: 'entitlements-case',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV_65915,
    title: 'Guided case: a North Park infill site',
    prompt:
      "Take a fictional infill site in North Park from zoning to a land offer: base capacity, a state density bonus, parking, City impact fees, the approval timeline and what to pay. The zone is HYPOTHETICAL. The density bonus table, its rounding and the parking maximums are California's Density Bonus Law (Government Code section 65915, as of November 2026); the impact fees are the City of San Diego's FY 2027 Citywide rates for multi-family homes of 701-750 SF (checked November 2026). Timeline, carry and land values are illustrative. Inclusionary housing is left out of this exercise.",
    tags: ['entitlements', 'density bonus', 'parking', 'impact fees', 'entitlement risk', 'land value', 'guided case'],
    estMinutes: 15,
    hints: [
      'Under the Density Bonus Law every fraction of a unit rounds up, starting with the base density.',
      'The City may not require more parking than the statute allows at the developer\'s request, so the requirement is the SMALLER of the two counts.',
      'Apply the appeal probability only to the extra months, and take the expected carry off the land value before you offer.',
    ],
    workbook: {
      sheets: [
        sheet(
          'Site',
          {
            A1: title('North Park infill: capacity, path and land value'),
            A3: label('Lot area (SF)'),
            B3: input(21000, 'int', [15000, 30000, 500]),
            A4: label('Base density, du/ac (hypothetical zone)'),
            B4: input(54, 'int', { choices: [43, 54, 58, 65, 73] }),
            A5: label('Very low income share of base homes'),
            B5: input(0.11, 'pct', { choices: [0.05, 0.06, 0.08, 0.09, 0.1, 0.11, 0.12, 0.13, 0.15] }),
            A6: label('Share of homes with two or three bedrooms (design)'),
            B6: input(0.4, 'pct', [0.3, 0.5, 0.05]),
            A7: label('Zone parking requirement, stalls per home (hypothetical)'),
            B7: input(1.5, 'num2', { choices: [0.75, 1, 1.25, 1.5] }),
            A8: label('Park DIF per home (FY 2027)'),
            B8: input(13302, 'usd', false),
            A9: label('Fire DIF per home (FY 2027)'),
            B9: input(813, 'usd', false),
            A10: label('Library DIF per home (FY 2027)'),
            B10: input(2064, 'usd', false),
            A11: label('Mobility DIF per home (FY 2027)'),
            B11: input(3987, 'usd', false),
            A12: label('Carry per month (illustrative)'),
            B12: input(45000, 'usd', [30000, 70000, 5000]),
            A13: label('Months to approval on a ministerial path'),
            B13: input(8, 'int', [6, 10, 1]),
            A14: label('Months to approval on the discretionary path, base case'),
            B14: input(14, 'int', [12, 18, 1]),
            A15: label('Chance of an appeal on the discretionary path'),
            B15: input(0.3, 'pct', [0.15, 0.4, 0.05]),
            A16: label('Extra months if appealed'),
            B16: input(8, 'int', [6, 12, 1]),
            A17: label('Land value per entitled home (illustrative)'),
            B17: input(95000, 'usd', [70000, 120000, 5000]),
            A18: label('Chance the bonus project is approved'),
            B18: input(0.75, 'pct', [0.6, 0.9, 0.05]),
            A19: label('Land value if not approved (existing use)'),
            B19: input(2400000, 'usd', [1500000, 3000000, 100000]),
            A20: label('Entitlement costs (design, studies, consultants)'),
            B20: input(600000, 'usd', [400000, 900000, 50000]),
            D2: header('Statute table (very low income)', 'left'),
            D3: header('Share'),
            E3: header('Bonus'),
            ...table,
            A22: header('1. Base capacity', 'left'),
            A23: label('Base density (homes)'),
            B23: target('=ROUNDUP(B3/43560*B4,0)', 'int'),
            A24: header('2. Density bonus', 'left'),
            A25: label('Very low income homes'),
            B25: target('=ROUNDUP(B23*B5,0)', 'int'),
            A26: label('Density bonus'),
            B26: target('=VLOOKUP(B5,D4:E14,2,FALSE)', 'pct2'),
            A27: label('Bonus homes'),
            B27: target('=ROUNDUP(B23*B26,0)', 'int'),
            A28: total('Total homes'),
            B28: target('=B23+B27', 'int', { bold: true, border: 'top' }),
            A29: header('3. Parking', 'left'),
            A30: label('Two- and three-bedroom homes (design)'),
            B30: given('=ROUNDDOWN(B28*B6,0)', 'int'),
            A31: label('Studio and one-bedroom homes (design)'),
            B31: given('=B28-B30', 'int'),
            A32: label('Stalls the zone requires'),
            B32: target('=ROUNDUP(B28*B7,0)', 'int'),
            A33: label('Density Bonus Law maximum (1 per 0-1 bed, 1.5 per 2-3 bed)'),
            B33: target('=ROUNDUP(B31*1+B30*1.5,0)', 'int'),
            A34: label('Stalls the City may require'),
            B34: target('=MIN(B32,B33)', 'int'),
            A35: header('4. Impact fees', 'left'),
            A36: label('Citywide impact fees, all homes'),
            B36: target('=B28*SUM(B8:B11)', 'usd'),
            A37: header('5. Timeline and carry', 'left'),
            A38: label('Expected months, discretionary path'),
            B38: target('=B14+B15*B16', 'num1'),
            A39: label('Expected carry'),
            B39: target('=B12*B38', 'usd'),
            A40: label('Carry if the appeal happens'),
            B40: target('=B12*(B14+B16)', 'usd'),
            A41: label('Carry a ministerial path would save'),
            B41: target('=B39-B12*B13', 'usd'),
            A42: header('6. Land value and offer', 'left'),
            A43: label('Land value if approved'),
            B43: target('=B28*B17', 'usd'),
            A44: label('Probability-weighted land value'),
            B44: target('=B18*B43+(1-B18)*B19', 'usd'),
            A45: total('Most to offer for the land today'),
            B45: target('=B44-B39-B20', 'usd', { bold: true, border: 'top' }),
            A47: note('Hypothetical zone; illustrative timeline, carry and values. Density bonus rules: Government Code section 65915; fees: City of San Diego FY 2027 Citywide DIF, multi-family 701-750 SF. Both checked November 2026.'),
          },
          { A: 380, B: 120, C: 24, D: 80, E: 80 },
        ),
      ],
    },
    edgeCases: [{ B7: 0.75 }, { B5: 0.13 }, { B5: 0.09 }, { B5: 0.15 }],
    mistakes: [
      { label: 'Under the Density Bonus Law base density rounds a fraction UP to the next whole home.', category: 'function', cells: { B23: '=ROUNDDOWN(B3/43560*B4,0)' } },
      {
        label: 'The share is measured on the base homes, excluding the bonus. Applying it to the total overstates the affordable homes.',
        category: 'wrong-base',
        cells: { B25: '=ROUNDUP(B28*B5,0)' },
      },
      { label: 'Bonus homes are a density calculation too, so a fraction rounds up.', category: 'function', cells: { B27: '=ROUNDDOWN(B23*B26,0)' } },
      {
        label: 'At the developer\'s request the City may not require more than the statute\'s ratios, so the requirement is the SMALLER of the two counts: MIN, not MAX.',
        category: 'concept',
        cells: { B34: '=MAX(B32,B33)' },
      },
      { label: 'Impact fees are charged on every home built, including the bonus homes.', category: 'omitted', cells: { B36: '=B23*SUM(B8:B11)' } },
      {
        label: 'The base months happen for certain. Apply the appeal probability only to the extra months.',
        category: 'wrong-base',
        cells: { B38: '=B15*(B14+B16)' },
      },
      { label: 'The bonus homes are part of what gets entitled, so value all of them, not just the base.', category: 'omitted', cells: { B43: '=B23*B17' } },
      { label: 'Waiting for the approval costs carry. Subtract the expected carry as well as the entitlement costs.', category: 'omitted', cells: { B45: '=B44-B20' } },
    ],
    steps: [
      {
        title: 'Base capacity',
        text: 'Base density is the lot area in acres times the zone\'s dwelling units per acre. For a density bonus, a fraction of a home rounds up to the next whole home (section 65915(q)).',
        cells: ['B23'],
      },
      {
        title: 'Density bonus',
        text: 'The very low income homes are the chosen share of the BASE homes, rounded up. Look the share up in the statute table for the bonus percentage, apply it to the base homes and round up. Total homes = base + bonus.',
        cells: ['B25', 'B26', 'B27', 'B28'],
      },
      {
        title: 'Parking',
        text: 'The zone asks for its own ratio on every home. At the developer\'s request, the Density Bonus Law caps the requirement at 1 stall per studio or one-bedroom home and 1.5 per two- or three-bedroom home, with a fraction rounded up. The City may require the smaller of the two.',
        cells: ['B32', 'B33', 'B34'],
      },
      {
        title: 'Impact fees',
        text: 'Each home in this size band pays four Citywide impact fees: park, fire, library and mobility. Add them and multiply by every home, bonus homes included.',
        cells: ['B36'],
      },
      {
        title: 'Timeline and carry',
        text: 'The discretionary path takes the base months for certain, plus the extra months only if there is an appeal. Expected carry = carry per month x expected months. Show the bad case too, and what a ministerial path would save.',
        cells: ['B38', 'B39', 'B40', 'B41'],
      },
      {
        title: 'Land value and offer',
        text: 'Value the entitled site at its total homes. Weight it against the value if the project is not approved, then take off the expected carry and the entitlement costs to get the most you can offer today.',
        cells: ['B43', 'B44', 'B45'],
      },
    ],
    explanation:
      'The case strings the category together. The Density Bonus Law adds homes, but only with the rounding and the base-unit rule applied correctly; its parking caps can cut the stalls the zone would demand; every home, bonus homes included, pays the City\'s impact fees; and the approval path sets the carry. The land offer is what is left once the approval risk and the cost of waiting are priced. Run the same sheet with a slower path or a lower chance of approval and the offer falls quickly.',
  },
]);
