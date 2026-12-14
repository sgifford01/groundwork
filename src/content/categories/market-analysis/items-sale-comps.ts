/**
 * Market Analysis: sale comps (subtopic market-analysis-sale-comps).
 * Every price, NOI, cap rate, tax figure and adjustment is illustrative; sales are fictional and never named.
 * The one real-world rule (a California change in ownership leads the assessor to reassess the property to its
 * current fair market value) was checked at the State Board of Equalization on CHECKED and is cited on the
 * questions that state it. Worked examples: mkt-ex-sale-comp, mkt-ex-value-from-comps, mkt-ex-reassessed-cap.
 */
import { across, fill, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-12-14';
const BOE_REASSESS = 'https://www.boe.ca.gov/proptaxes/faqs/changeinownership.htm';
const REASSESS =
  'In California, once ownership changes, Proposition 13 requires the county assessor to reassess the property to its current fair market value as of the date ownership changed (State Board of Equalization, checked December 2026)';

// ------------------------------------------------------------------ G6: sale comp table (shared with the error hunt)

const COMPS = {
  sheets: [
    sheet(
      'Sales',
      {
        A1: title('Kearny Mesa garden apartments: four recent sales (illustrative)'),
        C3: header('Sale A'),
        D3: header('Sale B'),
        E3: header('Sale C'),
        F3: header('Sale D'),
        A4: label('Sale price'),
        C4: input(38500000, 'usd', [36000000, 41000000, 100000]),
        D4: input(52000000, 'usd', [49000000, 55000000, 100000]),
        E4: input(31200000, 'usd', [29500000, 33000000, 100000]),
        F4: input(44800000, 'usd', [42000000, 47500000, 100000]),
        A5: label('Units'),
        C5: input(110, 'int', [104, 116, 2]),
        D5: input(140, 'int', [134, 146, 2]),
        E5: input(96, 'int', [90, 102, 2]),
        F5: input(128, 'int', [122, 134, 2]),
        A6: label('Net rentable area (SF, inside the units)'),
        C6: input(93500, 'int', [90500, 96500, 500]),
        D6: input(121800, 'int', [118800, 124800, 500]),
        E6: input(78700, 'int', [75700, 81700, 500]),
        F6: input(105000, 'int', [102000, 108000, 500]),
        A7: label('Gross building area (SF, incl. corridors and walls)'),
        C7: input(112000, 'int', [109000, 115000, 500]),
        D7: input(146000, 'int', [143000, 149000, 500]),
        E7: input(95000, 'int', [92000, 98000, 500]),
        F7: input(127000, 'int', [124000, 130000, 500]),
        A8: label('Trailing 12-month NOI at sale'),
        C8: input(1925000, 'usd', [1850000, 2000000, 5000]),
        D8: input(2470000, 'usd', [2380000, 2560000, 5000]),
        E8: input(1700000, 'usd', [1640000, 1760000, 5000]),
        F8: input(2240000, 'usd', [2160000, 2320000, 5000]),
        A9: label('Year-1 pro forma NOI (from the offering memo)'),
        C9: input(2080000, 'usd', [2050000, 2150000, 5000]),
        D9: input(2650000, 'usd', [2600000, 2720000, 5000]),
        E9: input(1840000, 'usd', [1800000, 1900000, 5000]),
        F9: input(2420000, 'usd', [2360000, 2480000, 5000]),
        A11: header('Metrics (trailing NOI, net rentable area)', 'left'),
        A12: label('Price per unit'),
        ...across('C12', 4, target('=C4/C5', 'usd')),
        A13: label('Price per SF (net rentable)'),
        ...across('C13', 4, target('=C4/C6', 'usd')),
        A14: label('Cap rate on trailing NOI'),
        ...across('C14', 4, target('=C8/C4', 'pct2')),
        A16: total('Average price per unit'),
        B16: target('=AVERAGE(C12:F12)', 'usd'),
        A17: label('Range of price per unit (highest less lowest)'),
        B17: target('=MAX(C12:F12)-MIN(C12:F12)', 'usd'),
        A18: total('Average price per SF'),
        B18: target('=AVERAGE(C13:F13)', 'usd'),
        A19: total('Average cap rate'),
        B19: target('=AVERAGE(C14:F14)', 'pct2'),
        A20: label('Range of cap rates (percentage points)'),
        B20: target('=MAX(C14:F14)-MIN(C14:F14)', 'pct2'),
        A22: note('Fictional sales with illustrative figures, not real transactions.'),
      },
      { A: 360, B: 110, C: 110, D: 110, E: 110, F: 110 },
    ),
  ],
};

// ------------------------------------------------------------------ G7: value reconciliation

const RECONCILE = {
  sheets: [
    sheet(
      'Value',
      {
        A1: title('Subject: 1990s garden apartments in Clairemont, value from sale comps (illustrative)'),
        A3: header('Subject', 'left'),
        A4: label('Trailing 12-month NOI'),
        B4: input(1780000, 'usd', [1680000, 1880000, 10000]),
        A5: label('Year-1 pro forma NOI'),
        B5: input(1960000, 'usd', [1920000, 2050000, 10000]),
        A6: label('Units'),
        B6: input(96, 'int', [80, 120, 2]),
        A7: label('Concluded cap rate (from the comps, on TRAILING NOI)'),
        B7: input(0.051, 'pct2', [0.0475, 0.055, 0.0025]),
        A8: label('Concluded price per unit (from the comps, adjusted)'),
        B8: input(355000, 'usd', [320000, 400000, 5000]),
        A9: label('Weight on the cap rate indication'),
        B9: input(0.6, 'pct', [0.55, 0.75, 0.05]),
        A11: total('Value by cap rate'),
        B11: target('=B4/B7', 'usd'),
        A12: total('Value by price per unit'),
        B12: target('=B6*B8', 'usd'),
        A13: label('Cap rate value above (below) the per-unit value'),
        B13: target('=B11/B12-1', 'pct1'),
        A14: total('Reconciled value'),
        B14: target('=B11*B9+B12*(1-B9)', 'usd'),
        A15: label('Reconciled value per unit'),
        B15: target('=B14/B6', 'usd'),
        A16: label('Implied cap rate on trailing NOI'),
        B16: target('=B4/B14', 'pct2'),
        A18: note('Illustrative figures for teaching. The concluded cap rate and price per unit come from the comp table.'),
      },
      { A: 400, B: 130 },
    ),
  ],
};

export const ITEMS = categoryItems('market-analysis', [
  {
    id: 'market-analysis-sale-comps-flashcard-per-unit-per-sf',
    type: 'flashcard',
    level: 2,
    topic: 'market-analysis-sale-comps',
    title: 'Price per unit vs. price per SF',
    prompt: 'Sale comps for apartments are compared on price per unit and on price per SF. When does each one mislead, and what do you do about it?',
    tags: ['sale comps', 'price per unit', 'price per SF'],
    estMinutes: 0.5,
    answer:
      'Price per unit ignores unit size: a building of large two-bedrooms looks expensive per unit next to one of studios, even at the same price per SF. Price per SF ignores the unit count: small units rent for more per SF, so a building of studios looks expensive per SF. Use both, compare buildings with a similar unit mix, measure SF the same way for every comp (net rentable, not gross building area), and adjust or explain any difference in average unit size. The cap rate adds a third check, on income rather than size.',
    explanation: 'Neither ratio is "right". Each hides one difference, so a comp that looks out of line on one measure but not the other is usually telling you about its unit mix.',
  },
  {
    id: 'market-analysis-sale-comps-mcq-trailing-forward',
    type: 'mcq',
    level: 2,
    topic: 'market-analysis-sale-comps',
    title: 'Two cap rates on different NOIs',
    prompt:
      'Sale X (Mission Valley, illustrative) closed at {price_x|usd}. The offering memo quoted a {=fwd_x/price_x|pct2} cap rate on the buyer’s year-1 pro forma NOI of {fwd_x|usd}; the trailing 12-month NOI was {trail_x|usd}. Sale Y nearby closed at a {=trail_y/price_y|pct2} cap rate on its trailing NOI. Your analyst writes: "X sold at a higher cap rate than Y, so X was the better buy." What is right?',
    tags: ['cap rate', 'trailing NOI', 'forward NOI', 'sale comps'],
    estMinutes: 2,
    hints: ['Put both sales on the same NOI basis before comparing them. Which basis can you compute for both?'],
    vars: [
      { name: 'price_x', min: 30000000, max: 40000000, step: 500000, format: 'usd' },
      { name: 'cap_x', choices: [0.045, 0.046] },
      { name: 'growth', choices: [0.08, 0.1, 0.12] },
      { name: 'trail_x', formula: '=ROUND(price_x*cap_x,-3)', format: 'usd' },
      { name: 'fwd_x', formula: '=ROUND(trail_x*(1+growth),-3)', format: 'usd' },
      { name: 'price_y', min: 28000000, max: 38000000, step: 500000, format: 'usd' },
      { name: 'cap_y', choices: [0.0475, 0.048] },
      { name: 'trail_y', formula: '=ROUND(price_y*cap_y,-3)', format: 'usd' },
    ],
    correct: {
      text: 'On trailing NOI, X sold at a {=trail_x/price_x|pct2} cap rate, below Y’s {=trail_y/price_y|pct2}: on the same basis X was priced HIGHER per dollar of income.',
    },
    distractors: [
      { text: 'The analyst is right: {=fwd_x/price_x|pct2} is above {=trail_y/price_y|pct2}, so X was bought more cheaply.', why: 'That compares a forward cap rate with a trailing one. A cap rate on pro forma NOI usually looks higher, because pro forma NOI is normally above trailing NOI.', category: 'timing' },
      { text: 'The two sales cannot be compared at all, so drop X from the comp set.', why: 'X’s trailing NOI is known, so it can be restated on the same basis as Y. Dropping a good comp throws away evidence.', category: 'concept' },
      { text: 'Restate Y on a forward basis by growing its NOI at the same rate as X’s pro forma.', why: 'X’s pro forma is one buyer’s plan for X. Y’s future NOI depends on Y; the trailing NOI is the basis both sales share as fact.', category: 'concept' },
    ],
    explanation:
      'X: {trail_x|usd} / {price_x|usd} = {=trail_x/price_x|pct2} on trailing NOI, against {=fwd_x/price_x|pct2} on the pro forma. Y: {=trail_y/price_y|pct2} on trailing. On the same basis, X’s buyer paid more for each dollar of current income. Always record which NOI a cap rate uses, and compare like with like.',
  },
  {
    id: 'market-analysis-sale-comps-numeric-reassessed-cap',
    type: 'numeric',
    level: 2,
    topic: 'market-analysis-sale-comps',
    verifiedAsOf: CHECKED,
    sourceUrl: BOE_REASSESS,
    title: 'Cap rate with taxes reassessed',
    prompt: `A Chula Vista apartment building sold for {price|usd}. Its trailing NOI was {noi|usd}, after property taxes of {old_tax|usd} based on the seller’s old assessed value. ${REASSESS}. Assume the buyer’s tax bill will be {tax_rate|pct2} of the price (an illustrative rate). What is the sale’s cap rate on trailing NOI with taxes restated at the reassessed level? (Illustrative figures.)`,
    tags: ['cap rate', 'reassessment', 'property tax', 'sale comps'],
    estMinutes: 2.5,
    hints: [
      'The trailing NOI already has the old tax taken off. What has to change?',
      'Add back the old tax, then take off the new one.',
      'Cap rate = (NOI + old tax - price x tax rate) / price.',
    ],
    vars: [
      { name: 'price', min: 30000000, max: 45000000, step: 500000, format: 'usd' },
      { name: 'cap_in', min: 0.048, max: 0.056, step: 0.001 },
      { name: 'noi', formula: '=ROUND(price*cap_in,-3)', format: 'usd' },
      { name: 'old_tax', min: 120000, max: 220000, step: 10000, format: 'usd' },
      { name: 'tax_rate', choices: [0.0105, 0.011, 0.0115, 0.012], format: 'pct2' },
    ],
    answer: '=(noi+old_tax-price*tax_rate)/price',
    format: 'pct2',
    mistakes: [
      { formula: '=noi/price', label: 'That is the cap rate as reported, on the seller’s old taxes. A buyer pays the reassessed tax, so restate the NOI first.', category: 'omitted' },
      { formula: '=(noi-price*tax_rate)/price', label: 'The trailing NOI already has the old tax taken off. Add it back before deducting the new tax, or the tax is counted twice.', category: 'double-count' },
      { formula: '=(noi+old_tax)/price', label: 'That removes the old tax but never charges the new one. Deduct the reassessed tax, {=price*tax_rate|usd}.', category: 'incomplete' },
    ],
    explanation:
      'The new tax is {price|usd} x {tax_rate|pct2} = {=price*tax_rate|usd}, against {old_tax|usd} before. Restated NOI = {noi|usd} + {old_tax|usd} - {=price*tax_rate|usd} = {=noi+old_tax-price*tax_rate|usd}, a cap rate of {=(noi+old_tax-price*tax_rate)/price|pct2} instead of the reported {=noi/price|pct2}. Restate every comp the same way before you conclude a cap rate for a subject that will also be reassessed when it sells.',
  },
  {
    id: 'market-analysis-sale-comps-estimate-value-from-cap',
    type: 'estimate',
    level: 2,
    topic: 'market-analysis-sale-comps',
    title: 'Estimate a value from a cap rate',
    prompt:
      'The sale comps for a Clairemont apartment building point to a {cap|pct1} cap rate on trailing NOI. The subject’s trailing NOI is {noi|usd} (illustrative figures). Estimate the value indicated by the cap rate, then work it out.',
    tags: ['cap rate', 'value', 'sale comps', 'mental math'],
    estMinutes: 1.5,
    hints: ['Value is the income divided by the cap rate. Dividing by a percentage is multiplying by its inverse.'],
    vars: [
      { name: 'noi', min: 1200000, max: 2800000, step: 50000, format: 'usd' },
      { name: 'cap', choices: [0.045, 0.05, 0.055, 0.06], format: 'pct1' },
    ],
    answer: '=noi/cap',
    format: 'usd',
    ballpark: 0.1,
    mistakes: [
      { formula: '=noi*cap', label: 'Value = NOI / cap rate. Multiplying gives a figure smaller than one year’s income.', category: 'concept' },
      { formula: '=noi/(cap*100)', label: 'Divide by the cap rate as a decimal ({=cap|pct1} is {cap}), not the whole number {=cap*100|num1}.', category: 'units' },
    ],
    shortcut: 'Dividing by a cap rate is multiplying by its inverse: 5% is x 20, 4.5% about x 22, 5.5% about x 18, 6% about x 17. So $2 million of NOI at 5% is about $40 million.',
    explanation:
      '{noi|usd} / {cap|pct1} = {=noi/cap|usd}, or {=1/cap|num1} times the NOI. A quarter-point change in the cap rate moves the value by roughly 5%, which is why the cap rate conclusion deserves as much support as the rent.',
  },
  {
    id: 'market-analysis-sale-comps-formula-percent-adjustments',
    type: 'formula',
    level: 2,
    topic: 'market-analysis-sale-comps',
    title: 'Adjust a sale comp’s price per unit',
    prompt:
      'A sale comp in Linda Vista is adjusted to the subject in percentage terms (illustrative figures). Each adjustment in B4 to B6 is the % by which the SUBJECT is better (+) or worse (-) than the comp. Write one formula for the comp’s adjusted price per unit: add the three adjustments together and apply the total once to the comp’s price per unit.',
    tags: ['sale comps', 'adjustments', 'price per unit'],
    estMinutes: 1.5,
    hints: ['Adjust the comp toward the subject: where the subject is better, the comp’s price goes up.', 'Net adjustment = the sum of the three percentages. Adjusted price = price x (1 + net).'],
    workbook: {
      sheets: [
        sheet(
          'Adjust',
          {
            A1: title('Percentage adjustments: one Linda Vista sale comp (illustrative)'),
            A3: label('Comp price per unit'),
            B3: input(342000, 'usd', [300000, 400000, 5000]),
            A4: label('Market conditions (prices have risen since the sale)'),
            B4: input(0.03, 'pct', [0.02, 0.04, 0.01]),
            A5: label('Location (subject is better)'),
            B5: input(0.05, 'pct', [0.04, 0.08, 0.01]),
            A6: label('Age and condition (subject is worse)'),
            B6: input(-0.04, 'pct', [-0.05, -0.02, 0.01]),
            A8: label('Adjusted price per unit'),
            B8: target('=B3*(1+B4+B5+B6)', 'usd'),
          },
          { A: 400, B: 120 },
        ),
      ],
    },
    mistakes: [
      { label: 'That adjusts the subject toward the comp. Where the subject is better, the comp’s price goes UP: multiply by (1 + net adjustment).', category: 'sign', cells: { B8: '=B3*(1-(B4+B5+B6))' } },
      { label: 'Prices have moved since the comp sold. The market conditions adjustment in B4 belongs in the total too.', category: 'omitted', cells: { B8: '=B3*(1+B5+B6)' } },
    ],
    explanation:
      'Adjusted price = comp price x (1 + market conditions + location + condition). Signs follow the subject: a better subject lifts the comp, a worse one lowers it. Some analysts apply the market conditions adjustment first and the others to the result; whichever method you use, state it and use it for every comp.',
  },
  {
    id: 'market-analysis-sale-comps-grid-comp-table',
    type: 'grid',
    level: 2,
    topic: 'market-analysis-sale-comps',
    title: 'Sale comp table: per unit, per SF, cap rate',
    prompt:
      'Four garden apartment buildings in Kearny Mesa have sold recently (fictional sales, illustrative figures). For each sale work out the price per unit, the price per SF of NET rentable area and the cap rate on TRAILING NOI. Then the simple average of each measure across the four sales, the range of price per unit (highest less lowest) and the range of cap rates in percentage points.',
    tags: ['sale comps', 'cap rate', 'price per unit', 'price per SF', 'AVERAGE', 'MAX', 'MIN'],
    estMinutes: 6,
    hints: [
      'Two rows give you a choice of NOI and of area. The prompt says which to use.',
      'Cap rate = NOI / price. Write each formula once in column C and fill right.',
      'Range of cap rates: =MAX(C14:F14)-MIN(C14:F14).',
    ],
    workbook: COMPS,
    mistakes: [
      { label: 'Cap rate = NOI / price, not price / NOI (that is the multiple of income paid).', category: 'concept', cells: fill('C14', 4, '=C4/C8') },
      { label: 'Use the TRAILING NOI. A cap rate on the offering memo’s pro forma NOI is a forward cap rate, which cannot be compared with trailing ones.', category: 'timing', cells: fill('C14', 4, '=C9/C4') },
      { label: 'Divide by NET rentable area. Gross building area includes corridors and walls, so price per SF comes out too low.', category: 'wrong-base', cells: fill('C13', 4, '=C4/C7') },
      { label: 'That is the range of total prices. The range of price per unit comes from row 12.', category: 'wrong-base', cells: { B17: '=MAX(C4:F4)-MIN(C4:F4)' } },
      { label: 'The range of cap rates is a subtraction in percentage points, not a ratio of the highest to the lowest.', category: 'units', cells: { B20: '=MAX(C14:F14)/MIN(C14:F14)-1' } },
    ],
    explanation:
      'Each measure answers a different question: what a buyer paid per home, per square foot of space it can rent, and per dollar of current income. Keeping every comp on the same basis (trailing NOI, net rentable area) is what makes the averages and ranges mean something. A tight range of cap rates supports a conclusion; a wide one says the sales differ in a way you still have to explain.',
  },
  {
    id: 'market-analysis-sale-comps-errorhunt-comp-table',
    type: 'errorhunt',
    level: 2,
    topic: 'market-analysis-sale-comps',
    title: 'Fix the sale comp table',
    prompt:
      'A colleague built this table of four Kearny Mesa sales (fictional, illustrative figures). The rules: price per unit = price / units; price per SF uses NET rentable area; the cap rate uses TRAILING NOI for every sale. Three things are wrong. Find them and fix them.',
    tags: ['sale comps', 'cap rate', 'price per SF', 'error hunt'],
    estMinutes: 5,
    hints: ['Check that every sale in a row is computed the same way.', 'Check which area and which NOI each row uses, and whether every cell is a formula.'],
    workbook: COMPS,
    bugs: [
      { label: 'Sale C’s cap rate uses the pro forma NOI in row 9, so it is a forward cap rate among trailing ones. Use =E8/E4.', category: 'timing', cells: { E14: '=E9/E4' } },
      { label: 'Price per SF divides by gross building area. Use net rentable area: =C4/C6, filled right.', category: 'wrong-base', cells: fill('C13', 4, '=C4/C7') },
      { label: 'Sale B’s price per unit was typed in (from a marketing flyer), so it will not update. Use =D4/D5.', category: 'hardcode', cells: { D12: '365000' } },
    ],
    explanation:
      'Mixing a forward cap rate into a set of trailing ones makes that sale look cheap and pulls the average cap rate up, which lowers every value built on it. Price per SF on gross area understates the price of the space you can actually rent. A typed number is the quietest error: it looks right until a figure changes.',
  },
  {
    id: 'market-analysis-sale-comps-grid-reconcile-value',
    type: 'grid',
    level: 2,
    topic: 'market-analysis-sale-comps',
    title: 'Reconcile a value from two indications',
    prompt:
      'Value a Clairemont apartment building from its sale comps (illustrative figures). The comps give a cap rate measured on TRAILING NOI and an adjusted price per unit. Work out the value by each method, how far the cap rate value sits above (or below) the per-unit value, the reconciled value using the weight in B9 on the cap rate method, the reconciled value per unit and the cap rate it implies on trailing NOI.',
    tags: ['reconciliation', 'cap rate', 'price per unit', 'sale comps'],
    estMinutes: 5,
    hints: [
      'The cap rate came from trailing NOI, so apply it to the subject’s trailing NOI.',
      'The weights on the two methods add up to 100%.',
      'Reconciled value: =B11*B9+B12*(1-B9).',
    ],
    workbook: RECONCILE,
    mistakes: [
      { label: 'The comps’ cap rate was measured on trailing NOI. Applying it to the pro forma NOI mixes bases and overstates the value.', category: 'timing', cells: { B11: '=B5/B7' } },
      { label: 'Value = NOI / cap rate. Multiplying gives a figure smaller than one year’s income.', category: 'concept', cells: { B11: '=B4*B7' } },
      { label: 'The weight in B9 goes on the cap rate value, and the rest on the per-unit value.', category: 'concept', cells: { B14: '=B11*(1-B9)+B12*B9' } },
      { label: 'That is a simple average. Apply the stated weights: the method with better support gets more.', category: 'concept', cells: { B14: '=(B11+B12)/2' } },
      { label: 'State the implied cap rate on the same basis as the comps: trailing NOI, not pro forma.', category: 'timing', cells: { B16: '=B5/B14' } },
    ],
    explanation:
      'Two methods that agree within a few percent support each other; a wide gap means a comp, an adjustment or the subject’s NOI needs another look before you weight anything. The implied cap rate is the check that closes the loop: it should sit inside the range of the comps.',
  },
  {
    id: 'market-analysis-sale-comps-docreview-comp-selection',
    type: 'docreview',
    level: 2,
    topic: 'market-analysis-sale-comps',
    title: 'Which sales belong in the comp set?',
    prompt:
      'An analyst listed these sales to value a 1990s garden apartment building in Kearny Mesa (fictional sales, illustrative figures). Flag every sale that should not go into the comp set as it stands.',
    tags: ['sale comps', 'comp selection', 'arm’s length', 'cap rate'],
    estMinutes: 4,
    hints: ['A usable sale is recent, arm’s length, the same kind of property, and its cap rate is on the same NOI basis as the others.'],
    vars: [
      { name: 'pu_a', min: 330000, max: 370000, step: 5000, format: 'usd' },
      { name: 'cap_a', min: 0.048, max: 0.054, step: 0.001, format: 'pct1' },
      { name: 'pu_b', min: 320000, max: 360000, step: 5000, format: 'usd' },
      { name: 'cap_b', min: 0.049, max: 0.055, step: 0.001, format: 'pct1' },
      { name: 'pu_c', min: 260000, max: 290000, step: 5000, format: 'usd' },
      { name: 'cap_c', min: 0.058, max: 0.062, step: 0.001, format: 'pct1' },
      { name: 'pu_d', min: 280000, max: 310000, step: 5000, format: 'usd' },
      { name: 'cap_d', min: 0.042, max: 0.045, step: 0.001, format: 'pct1' },
      { name: 'stale', choices: [4, 5] },
      { name: 'pu_e', min: 420000, max: 480000, step: 5000, format: 'usd' },
      { name: 'cap_e', min: 0.062, max: 0.068, step: 0.001, format: 'pct1' },
      { name: 'pu_f', min: 330000, max: 365000, step: 5000, format: 'usd' },
      { name: 'cap_f', min: 0.056, max: 0.06, step: 0.001, format: 'pct1' },
      { name: 'pu_g', min: 335000, max: 375000, step: 5000, format: 'usd' },
      { name: 'cap_g', min: 0.048, max: 0.053, step: 0.001, format: 'pct1' },
      { name: 'pu_h', min: 325000, max: 360000, step: 5000, format: 'usd' },
      { name: 'cap_h', min: 0.049, max: 0.054, step: 0.001, format: 'pct1' },
      { name: 'pu_i', min: 330000, max: 370000, step: 5000, format: 'usd' },
      { name: 'cap_i', min: 0.048, max: 0.054, step: 0.001, format: 'pct1' },
    ],
    document: {
      kind: 'Sale comp list',
      title: 'Kearny Mesa apartment sales considered (fictional)',
      columns: ['Sale', 'Property', 'Sold', 'Price per unit', 'Cap rate', 'Notes'],
      lines: [
        { id: 'subject', text: 'Subject', cells: ['Kearny Mesa, 1990s garden, 120 units', 'To be valued', '', '', ''], heading: true },
        { id: 'sale-a', text: 'Sale A', cells: ['Kearny Mesa, 1980s garden, 104 units', '5 months ago', '{pu_a|usd}', '{cap_a|pct1} on trailing NOI', 'Arm’s-length sale; price confirmed with the buyer’s broker'] },
        { id: 'sale-b', text: 'Sale B', cells: ['Clairemont (next to Kearny Mesa), 1990s garden, 140 units', '9 months ago', '{pu_b|usd}', '{cap_b|pct1} on trailing NOI', 'Recorded deed; buyer interviewed'] },
        { id: 'sale-c', text: 'Sale C', cells: ['Kearny Mesa, 1990s garden, 96 units', '3 months ago', '{pu_c|usd}', '{cap_c|pct1} on trailing NOI', 'Sold by the owner to an affiliate with the same partners, at a price set by the partnership agreement'] },
        { id: 'sale-d', text: 'Sale D', cells: ['Serra Mesa, 1990s garden, 132 units', '{stale} years ago', '{pu_d|usd}', '{cap_d|pct1} on trailing NOI', 'Recorded deed; broker confirmed'] },
        { id: 'sale-e', text: 'Sale E', cells: ['Kearny Mesa, senior housing with meals and care services, 110 units', '6 months ago', '{pu_e|usd}', '{cap_e|pct1} on trailing NOI', 'Recorded deed; broker confirmed'] },
        { id: 'sale-f', text: 'Sale F', cells: ['Linda Vista, 1980s garden, 118 units', '7 months ago', '{pu_f|usd}', '{cap_f|pct1} on year-1 pro forma NOI from the offering memo', 'Trailing NOI not obtained'] },
        { id: 'sale-g', text: 'Sale G', cells: ['Kearny Mesa, 2000 garden, 150 units', '11 months ago', '{pu_g|usd}', '{cap_g|pct1} on trailing NOI', 'Arm’s-length; newer than the subject, so it will need an age adjustment'] },
        { id: 'sale-h', text: 'Sale H', cells: ['Clairemont, 1990s garden, 88 units', '2 months ago', '{pu_h|usd}', '{cap_h|pct1} on trailing NOI', 'Recorded deed; seller interviewed'] },
        { id: 'sale-i', text: 'Sale I', cells: ['Kearny Mesa, 1990s garden, 126 units', '6 months ago', '{pu_i|usd}', '{cap_i|pct1} on trailing NOI', 'Arm’s-length; price and NOI confirmed with the buyer'] },
      ],
    },
    issues: [
      { lines: ['sale-c'], label: 'A transfer to an affiliate at a price set by agreement is not an arm’s-length sale, so its {pu_c|usd} per unit says nothing about the market. Leave it out.', category: 'concept' },
      { lines: ['sale-d'], label: 'A sale {stale} years old reflects a different market for prices and interest rates. Use recent sales, or adjust for market conditions only if there are no better ones.', category: 'timing' },
      { lines: ['sale-e'], label: 'Senior housing with meals and care is an operating business as well as real estate, priced on different income. It is not a comp for a garden apartment building.', category: 'concept' },
      { lines: ['sale-f'], label: 'Its {cap_f|pct1} is on pro forma NOI, a forward cap rate among trailing ones. Get the trailing NOI and restate it, or leave the cap rate out.', category: 'timing' },
    ],
    explanation:
      'A comp set is only as good as its weakest sale. Related-party transfers, stale sales, different property types and cap rates on a different NOI basis each distort the conclusion in a way no adjustment fixes cleanly. Neighbouring submarkets (Clairemont, here) and a somewhat newer building are fine: those are differences you can adjust for and explain.',
  },
]);
