/**
 * Asset & Portfolio Management: capex planning (subtopic asset-management-capex).
 * Maintenance vs. value-add capex, replacement reserves, return on cost, payback, value created at a
 * cap rate and phasing a renovation programme. Capex sits below NOI: it reduces cash flow, not NOI.
 * Loan covenants are mentioned only (capital-markets owns loan terms). Change orders and draws belong
 * to construction. Illustrative figures only; cap rates are illustrative inputs.
 * Worked examples: am-ex-capex-roi, am-ex-capex-phasing and am-ex-reserve in spec-data.ts.
 */
import { across, fill, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ G5: renovation programme

const RENOVATION = {
  sheets: [
    sheet(
      'Renovation',
      {
        A1: title('Interior renovation programme: 1980s apartments, Clairemont (illustrative)'),
        A3: label('Units to renovate'),
        B3: input(60, 'int', [40, 120, 4]),
        A4: label('Renovation cost per unit'),
        B4: input(14000, 'usd', [8000, 25000, 500]),
        A5: label('Rent premium per renovated unit, per month'),
        B5: input(225, 'usd', [100, 350, 5]),
        A6: label('Months each unit is empty during the work'),
        B6: input(1, 'num1', [0.5, 2, 0.5]),
        A7: label('Rent per unit before renovation, per month'),
        B7: input(2450, 'usd', [2100, 2900, 25]),
        A8: label('Cap rate (illustrative)'),
        B8: input(0.0525, 'pct2', [0.045, 0.06, 0.0025]),
        A10: header('Whole programme', 'left'),
        A11: label('Hard cost'),
        B11: target('=B3*B4', 'usd'),
        A12: label('Rent lost while units are empty'),
        B12: target('=B3*B6*B7', 'usd'),
        A13: total('All-in cost'),
        B13: target('=B11+B12', 'usd', { bold: true, border: 'top' }),
        A14: label('Annual rent premium, all renovated units'),
        B14: target('=B3*B5*12', 'usd'),
        A15: label('Return on all-in cost'),
        B15: target('=B14/B13', 'pct1'),
        A16: label('Payback (years)'),
        B16: target('=B13/B14', 'num1'),
        A17: label('Value created at the cap rate'),
        B17: target('=B14/B8', 'usd'),
        A18: total('Value created less all-in cost'),
        B18: target('=B17-B13', 'usd', { bold: true, border: 'double' }),
        A20: note('The premium is extra NOI: other operating costs are assumed unchanged. Illustrative figures.'),
      },
      { A: 340, B: 130 },
    ),
  ],
};

// ------------------------------------------------------------------ G6: phased programme

const phasedCells = {
  ...across('C9', 4, target('=SUM($C$8:C8)', 'int')),
  ...across('D10', 3, target('=D9-D8', 'int')),
  C10: target('=C9-C8', 'int', { allowConstant: true }),
  ...across('D11', 3, target('=D10*$B$3*12', 'usd')),
  C11: target('=C10*$B$3*12', 'usd', { allowConstant: true }),
  ...across('C12', 3, target('=C8*$B$4', 'usd')),
  ...across('C13', 4, target('=SUM($C$12:C12)', 'usd')),
};

const PHASED = {
  sheets: [
    sheet(
      'Phasing',
      {
        A1: title('Phased renovation over three years: Mira Mesa apartments (illustrative)'),
        A3: label('Rent premium per renovated unit, per month'),
        B3: input(190, 'usd', [100, 350, 5]),
        A4: label('Renovation cost per unit'),
        B4: input(16000, 'usd', [8000, 25000, 500]),
        A5: label('Cap rate (illustrative)'),
        B5: input(0.05, 'pct2', [0.045, 0.06, 0.0025]),
        C7: header('Year 1'),
        D7: header('Year 2'),
        E7: header('Year 3'),
        F7: header('Year 4'),
        A8: label('Units renovated during the year'),
        C8: input(60, 'int', [30, 80, 2]),
        D8: input(70, 'int', [30, 80, 2]),
        E8: input(50, 'int', [30, 80, 2]),
        F8: input(0, 'int', false),
        A9: label('Cumulative units renovated (year end)'),
        A10: label('Units earning the premium all year'),
        A11: label('Incremental NOI'),
        A12: label('Renovation spend'),
        A13: label('Cumulative spend'),
        ...phasedCells,
        A15: label('Value created at the cap rate (year 4 NOI)'),
        B15: target('=F11/B5', 'usd'),
        A16: total('Value created less total spend'),
        B16: target('=B15-F13', 'usd', { bold: true, border: 'top' }),
        A17: label('Return on total spend once stabilised'),
        B17: target('=F11/F13', 'pct1'),
        A19: note('Units are renovated during the year and earn the premium from the following year. No renovation in year 4. Illustrative figures.'),
      },
      { A: 330, B: 120, C: 115, D: 115, E: 115, F: 115 },
    ),
  ],
};

// ------------------------------------------------------------------ reserve (one formula)

const RESERVE = {
  sheets: [
    sheet(
      'Reserve',
      {
        A1: title('Replacement reserve: apartments in Rancho Bernardo (illustrative)'),
        A3: label('Units'),
        B3: input(132, 'int', [100, 200, 4]),
        B5: header('Replacement cost'),
        C5: header('Years of life left'),
        A6: label('Roofs'),
        B6: input(540000, 'usd', [420000, 660000, 10000]),
        C6: input(10, 'int', [8, 12, 1]),
        A7: label('Boilers and water heaters'),
        B7: input(260000, 'usd', [200000, 320000, 10000]),
        C7: input(5, 'int', [4, 7, 1]),
        A8: label('Parking lot resurfacing'),
        B8: input(180000, 'usd', [140000, 220000, 10000]),
        C8: input(4, 'int', [3, 5, 1]),
        A9: label('Exterior paint'),
        B9: input(220000, 'usd', [180000, 260000, 10000]),
        C9: input(7, 'int', [6, 9, 1]),
        A10: label('Appliances and flooring (turned units)'),
        B10: input(390000, 'usd', [300000, 480000, 10000]),
        C10: input(3, 'int', [2, 4, 1]),
        A12: label('Annual reserve contribution per unit'),
        B12: target('=(B6/C6+B7/C7+B8/C8+B9/C9+B10/C10)/B3', 'usd'),
        A14: note('Save for each item evenly over its remaining life. Illustrative figures; no growth in costs.'),
      },
      { A: 330, B: 140, C: 140 },
    ),
  ],
};

export const ITEMS = categoryItems('asset-management', [
  // ---------------------------------------------------------------- concepts
  {
    id: 'asset-management-capex-flashcard-maintenance-value-add',
    type: 'flashcard',
    level: 1,
    topic: 'asset-management-capex',
    title: 'Maintenance capex vs. value-add capex',
    prompt: 'What is the difference between maintenance capex and value-add capex, and how is each one judged?',
    tags: ['capex', 'maintenance', 'value-add', 'reserves'],
    estMinutes: 0.5,
    answer:
      'Maintenance capex keeps the property as it is: roofs, boilers, paving, an exterior repainting cycle, a building-wide appliance replacement programme. It earns no new rent; it protects the rent already there and the property’s value, so it is judged on timing, cost and the risk of not doing it, and is usually funded from a replacement reserve. Value-add capex changes the property to earn more: renovated interiors, new amenities, converting space. It is judged like an investment: return on cost, payback and value created at a cap rate, against the cost of capital and the business plan.',
    explanation:
      'Both are capital spending, below the NOI line. The asset manager budgets both, but only value-add capex needs to “pay for itself”. Deferring maintenance capex does not save money; it moves a larger bill to a later owner or a later year, and buyers and lenders look for it.',
  },
  {
    id: 'asset-management-capex-mcq-below-the-line',
    type: 'mcq',
    level: 1,
    topic: 'asset-management-capex',
    title: 'Where a roof replacement shows up',
    prompt:
      'An Escondido apartment community replaces its roofs this year for {cost|usd} (illustrative), paid from the replacement reserve. Rents and operating expenses are otherwise as budgeted. What does the roof do to this year’s NOI and cash flow?',
    tags: ['capex', 'NOI', 'cash flow', 'reserves'],
    estMinutes: 1,
    hints: ['Is a roof an operating expense, or a capital item recorded below NOI?'],
    vars: [{ name: 'cost', min: 600000, max: 1200000, step: 50000, format: 'usd' }],
    correct: { text: 'NOI is unchanged; cash flow after capital spending is {cost|usd} lower, funded here by the reserve.' },
    distractors: [
      {
        text: 'NOI falls by {cost|usd}, so the property’s value falls by that amount divided by the cap rate.',
        why: 'Capital items are recorded below NOI. A one-time roof is not an operating expense, so NOI, and the value derived from it, do not change.',
        category: 'concept',
      },
      {
        text: 'Neither changes: a capitalised cost does not affect cash.',
        why: 'Capitalising keeps it out of NOI, but the money is still spent. Cash flow after capital items falls by the full cost.',
        category: 'concept',
      },
      {
        text: 'NOI falls by one year of depreciation on the roof.',
        why: 'Depreciation is an accounting and tax entry below NOI. NOI is income minus operating expenses; it carries neither capex nor depreciation.',
        category: 'concept',
      },
    ],
    explanation:
      'NOI is revenue minus operating expenses. Capital spending is recorded below it, so NOI and the value an appraiser derives from it are unchanged. The cash is still spent: cash flow after capital items is {cost|usd} lower this year. That is why an asset manager watches both lines: a property can show strong NOI while its cash flow is absorbed by capital work.',
  },
  {
    id: 'asset-management-capex-explain-deferred-roof',
    type: 'explain',
    level: 1,
    topic: 'asset-management-capex',
    title: 'Why not defer the roof to protect the distribution?',
    prompt:
      'A partner in the joint venture that owns a Chula Vista apartment community suggests skipping this year’s reserve contribution and pushing the planned roof replacement back two years, so the property can pay a larger distribution. You are the asset manager. Explain why you would push back, and what you would recommend instead.',
    tags: ['capex', 'deferred maintenance', 'reserves', 'asset management'],
    estMinutes: 3,
    hints: ['Does skipping the reserve change NOI, value or only this year’s cash?', 'Who finds deferred maintenance later, and what does it cost then?'],
    rubric: [
      'Capex and reserve contributions sit below NOI, so cutting them raises this year’s cash, not NOI or value: the distribution is borrowed from the property’s future.',
      'A roof past its life tends to cost more later: leaks, interior damage, insurance claims and unhappy residents, on top of the replacement itself.',
      'Buyers, appraisers and lenders inspect for deferred maintenance and price it, often at more than the cost of the work.',
      'Loan documents may require reserve deposits or set conditions on capital spending, so the asset manager checks them before changing the plan.',
      'A recommendation: keep the roof on schedule (or get a roofer’s condition report to set the date) and explain the trade-off to the partners in writing.',
    ],
    model:
      'Skipping the reserve and the roof does not make the property more profitable: capex sits below NOI, so the larger distribution is cash taken from next year’s roof, and the bill grows as the roof fails. A buyer or lender will find it in diligence and price it, and the loan documents may require the reserve deposits anyway. I would get a condition report, keep the replacement on the date it supports, and put the trade-off to the partners in writing.',
    trap: 'Treating the deferral as a saving. It changes when cash is spent, usually for more, and the partner who wants it is asking for a major-decision change to the business plan that the asset manager should frame, not simply carry out.',
  },

  // ---------------------------------------------------------------- calculations
  {
    id: 'asset-management-capex-numeric-value-created',
    type: 'numeric',
    level: 1,
    topic: 'asset-management-capex',
    title: 'Value created by a renovation programme',
    prompt:
      'An owner renovates {units} apartments in University City (illustrative). Each costs {cost|usd} and stays empty during the work (months of downtime: {downtime}), losing its current rent of {old_rent|usd} a month. Each renovated unit then earns a premium of {premium|usd} a month, all extra NOI. At an illustrative cap rate of {cap|pct2}, what is the value created less the all-in cost, for the whole programme?',
    tags: ['capex', 'value created', 'cap rate', 'renovation'],
    estMinutes: 3,
    hints: ['Value created comes from extra annual NOI divided by the cap rate.', 'The all-in cost includes the rent lost while each unit is empty.'],
    vars: [
      { name: 'units', choices: [24, 36, 48, 60] },
      { name: 'cost', min: 10000, max: 16000, step: 500, format: 'usd' },
      { name: 'downtime', choices: [1, 1.5] },
      { name: 'old_rent', min: 2400, max: 2800, step: 50, format: 'usd' },
      { name: 'premium', min: 150, max: 300, step: 10, format: 'usd' },
      { name: 'cap', choices: [0.05, 0.0525, 0.055, 0.0575, 0.06], format: 'pct2' },
    ],
    answer: '=units*(premium*12/cap-cost-downtime*old_rent)',
    format: 'usd',
    mistakes: [
      { formula: '=units*(premium*12/cap-cost)', label: 'Count the rent lost while each unit is empty: it is part of the cost of renovating.', category: 'omitted' },
      { formula: '=units*(premium/cap-cost-downtime*old_rent)', label: 'A cap rate turns ANNUAL NOI into value. Multiply the monthly premium by 12 first.', category: 'units' },
      { formula: '=units*premium*12/cap', label: 'That is the value created before paying for it. Take off the all-in cost to see what the programme adds.', category: 'incomplete' },
      { formula: '=premium*12/cap-cost-downtime*old_rent', label: 'That is the figure for one unit. Multiply by the number of units in the programme.', category: 'units' },
    ],
    explanation:
      'Per unit: the premium is {premium|usd} x 12 = {=premium*12|usd} a year, worth {=premium*12/cap|usd} at {cap|pct2}. The all-in cost is {cost|usd} + {downtime} x {old_rent|usd} = {=cost+downtime*old_rent|usd}. Value created less cost: {=premium*12/cap-cost-downtime*old_rent|usd} a unit, or {=units*(premium*12/cap-cost-downtime*old_rent)|usd} for {units} units. The result is only as good as the premium: the asset manager tests it against renovated comparables before approving the programme.',
  },
  {
    id: 'asset-management-capex-formula-reserve-per-unit',
    type: 'formula',
    level: 1,
    topic: 'asset-management-capex',
    title: 'Annual replacement reserve per unit',
    prompt:
      'Set the annual replacement reserve for an apartment community in Rancho Bernardo (illustrative figures). Save for each item evenly over the years of life it has left, add the items together, and express the total per unit per year, in one formula.',
    tags: ['capex', 'reserves', 'maintenance', 'per unit'],
    estMinutes: 2,
    hints: ['Each item needs its own annual set-aside: its cost spread over its own remaining life.', 'Add the five annual amounts, then divide by the units.'],
    workbook: RESERVE,
    mistakes: [
      { label: 'The question asks per unit. Divide the total annual contribution by the number of units.', category: 'units', cells: { B12: '=B6/C6+B7/C7+B8/C8+B9/C9+B10/C10' } },
      {
        label: 'Each item is saved for over its OWN life. Dividing total cost by the sum of the lives spreads short-lived items over decades and badly under-reserves.',
        category: 'concept',
        cells: { B12: '=SUM(B6:B10)/SUM(C6:C10)/B3' },
      },
      { label: 'The reserve is an annual contribution. Divide each cost by its remaining life before adding.', category: 'omitted', cells: { B12: '=SUM(B6:B10)/B3' } },
    ],
    explanation:
      'A replacement reserve turns lumpy maintenance capex into a steady annual set-aside, so the roof is paid for when it is due. Short-lived items (appliances, paving) need large contributions relative to their cost; long-lived ones (roofs) small ones. Per unit per year is how the figure is compared with other properties and with what lenders or partners expect.',
  },

  // ---------------------------------------------------------------- sheets
  {
    id: 'asset-management-capex-grid-renovation-programme',
    type: 'grid',
    level: 1,
    topic: 'asset-management-capex',
    title: 'Return on a unit renovation programme',
    prompt:
      'You are the asset manager of a Clairemont apartment community (illustrative). The property manager proposes renovating unit interiors as leases turn over. Build the case for the owners: hard cost, rent lost while units are empty, all-in cost, the annual rent premium for all renovated units, return on all-in cost, payback in years, value created at the cap rate, and value created less all-in cost.',
    tags: ['capex', 'return on cost', 'payback', 'value created', 'renovation'],
    estMinutes: 7,
    hints: [
      'A unit being renovated earns no rent, and that lost rent is part of the cost.',
      'Return on cost, payback and value all start from the ANNUAL premium. Which cost goes under the return, and which rate turns NOI into value?',
      'Return on cost = annual premium / all-in cost. Payback is the reverse. Value = annual NOI / cap rate. B12: =B3*B6*B7. B14: =B3*B5*12. B17: =B14/B8.',
    ],
    workbook: RENOVATION,
    mistakes: [
      { label: 'The premium is per month. Return on cost, payback and value all need the ANNUAL premium: x 12.', category: 'units', cells: { B14: '=B3*B5' } },
      { label: 'The all-in cost includes the rent lost while units are empty, not only the hard cost.', category: 'omitted', cells: { B13: '=B11' } },
      { label: 'Measure the return on everything the programme costs (the all-in cost), not on the hard cost alone.', category: 'wrong-base', cells: { B15: '=B14/B11' } },
      { label: 'Value = annual NOI / cap rate. Multiplying by the cap rate gives a tiny number.', category: 'concept', cells: { B17: '=B14*B8' } },
    ],
    explanation:
      'A renovation is an investment decision, so the asset manager judges it on return on all-in cost, payback and value created, not on the premium alone. Lost rent during the work is a real cost and is easy to forget. Value created at the cap rate is the headline for the owners, but it is only realised on a sale or refinancing; the return on cost and payback say whether the programme also works as income while the property is held.',
  },
  {
    id: 'asset-management-capex-grid-phased-programme',
    type: 'grid',
    level: 1,
    topic: 'asset-management-capex',
    title: 'Phase a renovation over three years',
    prompt:
      'A Mira Mesa apartment community (illustrative) will renovate units over three years as leases turn over. Units renovated during a year start earning the premium the following year. Build cumulative units, units earning the premium all year, incremental NOI, renovation spend and cumulative spend by year, then value created at the cap rate from year 4 NOI, value created less total spend, and the return on total spend once stabilised.',
    tags: ['capex', 'phasing', 'timing', 'renovation', 'value created'],
    estMinutes: 8,
    hints: [
      'In which year does a unit renovated in year 2 first earn a full year of premium?',
      'Cumulative = SUM from year 1 to this year, with the start anchored. Units earning the premium = cumulative at the end of LAST year.',
      'C9: =SUM($C$8:C8). C10: =C9-C8. C11: =C10*$B$3*12.',
    ],
    workbook: PHASED,
    tolerance: { abs: 1 },
    mistakes: [
      {
        label: 'Units renovated during a year earn the premium from the NEXT year. Take this year’s units off the cumulative total.',
        category: 'timing',
        cells: fill('C10', 3, '=C9', 'right'),
      },
      { label: 'The premium is per month. Incremental NOI for the year is units x premium x 12.', category: 'units', cells: fill('D11', 3, '=D10*$B$3', 'right') },
      { label: 'Cumulative units add every year so far: SUM($C$8:C8) filled right, not just this year’s units.', category: 'concept', cells: fill('D9', 3, '=D8', 'right') },
      {
        label: 'Year 3 NOI does not yet include the units renovated in year 3. The full uplift first shows in year 4.',
        category: 'timing',
        cells: { B15: '=E11/B5' },
      },
    ],
    explanation:
      'Phasing is about timing: the spend comes first and the NOI follows a year behind, so the programme looks weak in its early years and strong only once stabilised. An asset manager shows owners both: the cumulative spend (cash the owners must fund) and the stabilised NOI and value. Valuing the programme on year 3 NOI would understate it by the units still being finished.',
  },
  {
    id: 'asset-management-capex-errorhunt-renovation-case',
    type: 'errorhunt',
    level: 1,
    topic: 'asset-management-capex',
    title: 'Fix the property manager’s renovation case',
    prompt:
      'The property manager’s renovation case for a Clairemont apartment community (illustrative) shows a remarkably weak return. Three things are wrong. Find them and fix them before the case goes to the owners.',
    tags: ['capex', 'return on cost', 'error hunt', 'renovation'],
    estMinutes: 5,
    hints: ['Check that every figure used in a return or a value is annual.', 'Check what the all-in cost and the value created add up.'],
    workbook: RENOVATION,
    bugs: [
      { label: 'The annual premium is units x the MONTHLY premium. Multiply by 12: =B3*B5*12.', category: 'units', cells: { B14: '=B3*B5' } },
      { label: 'The all-in cost ignores the rent lost while units are empty: =B11+B12.', category: 'omitted', cells: { B13: '=B11' } },
      { label: 'Value created uses one unit’s premium. Use the premium for all renovated units: =B14/B8.', category: 'units', cells: { B17: '=B5*12/B8' } },
    ],
    explanation:
      'Two of the errors cancel in a misleading way: a monthly premium makes the return look terrible, while leaving out the lost rent flatters it. An asset manager checks units first (monthly or annual, one unit or all) and then completeness of the cost. The value line is the one owners remember, so it must be the whole programme.',
  },
]);
