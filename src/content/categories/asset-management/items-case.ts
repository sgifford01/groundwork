/**
 * Asset & Portfolio Management: the capstone (subtopic asset-management-case), a timed build (spec section 9).
 *
 * "A year in the life of one asset inside a fund": a 180-unit Clairemont apartment community in year 3 of a
 * value-add plan. The second sheet holds the year's budget and actuals, the renovation log, the broker's
 * opinion of value and the debt. Deliverables: the variance report, next year's reforecast, the remaining
 * renovations' return, the hold-or-sell numbers and the fund-level view. Every figure is illustrative; no
 * real-world rule or index is stated.
 *
 * Target cells by section: variance 5, reforecast 3, capex 4, hold/sell 6, fund level 3.
 */
import { header, input, label, note, sheet, target, title, total, given } from '../../build';
import { categoryItems } from '../define';

const PROPERTY = sheet(
  'Property',
  {
    A1: title('Clairemont Heights: 180 apartments, year 3 of the value-add plan (illustrative)'),
    A3: header('Budget vs. actual, this year', 'left'),
    B3: header('Budget'),
    C3: header('Actual'),
    A4: label('Rental income'),
    B4: input(5180000, 'usd', false),
    C4: input(5064000, 'usd', [4980000, 5150000, 2000]),
    A5: label('Other income'),
    B5: input(236000, 'usd', false),
    C5: input(251000, 'usd', [238000, 262000, 1000]),
    A6: total('Total revenue'),
    B6: given('=B4+B5', 'usd', { bold: true, border: 'top' }),
    C6: given('=C4+C5', 'usd', { bold: true, border: 'top' }),
    A7: label('Payroll'),
    B7: input(610000, 'usd', false),
    C7: input(628000, 'usd', [618000, 640000, 1000]),
    A8: label('Repairs and maintenance'),
    B8: input(340000, 'usd', false),
    C8: input(377000, 'usd', [360000, 395000, 1000]),
    A9: label('Utilities'),
    B9: input(290000, 'usd', false),
    C9: input(281000, 'usd', [270000, 300000, 1000]),
    A10: label('Property taxes and insurance'),
    B10: input(760000, 'usd', false),
    C10: input(768000, 'usd', [762000, 780000, 1000]),
    A11: label('Management fee'),
    B11: input(162000, 'usd', false),
    C11: input(158000, 'usd', [154000, 162000, 1000]),
    A12: total('Total operating expenses'),
    B12: given('=SUM(B7:B11)', 'usd', { bold: true, border: 'top' }),
    C12: given('=SUM(C7:C11)', 'usd', { bold: true, border: 'top' }),
    A13: total('Net operating income'),
    B13: given('=B6-B12', 'usd', { bold: true }),
    C13: given('=C6-C12', 'usd', { bold: true }),

    A15: header('Renovation log', 'left'),
    A16: label('Units in the community (all are in the renovation plan)'),
    B16: input(180, 'int', false),
    A17: label('Units renovated to date'),
    B17: input(124, 'int', [116, 132, 2]),
    A18: label('Contractor’s price per remaining unit'),
    B18: input(16500, 'usd', [15000, 18000, 500]),
    A19: label('Rent premium achieved per renovated unit, per month'),
    B19: input(240, 'usd', [200, 280, 5]),
    A20: label('NOI run rate, average of the last three months, per month'),
    B20: input(262000, 'usd', [255000, 270000, 1000]),

    A22: header('Value and debt', 'left'),
    A23: label('Broker’s opinion of value today'),
    B23: input(62000000, 'usd', [60000000, 64000000, 250000]),
    A24: label('Appraised value a year ago'),
    B24: input(59500000, 'usd', [58500000, 60500000, 250000]),
    A25: label('Capital spent this year (renovations and roofs)'),
    B25: input(1150000, 'usd', [950000, 1350000, 10000]),
    A26: label('Loan payoff today, including the prepayment cost'),
    B26: input(34000000, 'usd', [33500000, 34500000, 100000]),
    A27: label('Loan balance in two years'),
    B27: input(33300000, 'usd', [32800000, 33800000, 100000]),
    A28: label('Debt service a year (interest and principal)'),
    B28: input(2050000, 'usd', [2000000, 2100000, 10000]),
    A29: label('Equity originally invested by the fund'),
    B29: input(24000000, 'usd', [22000000, 26000000, 500000]),
  },
  { A: 430, B: 130, C: 130 },
);

export const ITEMS = categoryItems('asset-management', [
  {
    id: 'asset-management-case-timed-clairemont-heights',
    type: 'timed',
    level: 3,
    topic: 'asset-management-case',
    title: 'Capstone: a year in the life of one asset inside a fund',
    prompt:
      'You are the asset manager for Clairemont Heights, a 180-unit apartment community in year 3 of a value-add plan, owned by an open-end fund (illustrative figures throughout). The year’s budget and actuals, the renovation log, the broker’s opinion of value and the debt are on the Property sheet (type references to it, such as Property!C6). Rules: variances use + = favourable (revenue actual - budget; expenses budget - actual) and variance % is measured against budget. Next year’s NOI = the current monthly run rate x 12, plus the remaining renovations, which finish evenly through the year and so earn their premium for half the year on average. Value the remaining renovations on their full annual premium at the cap rate. Hold for two more years: year 1 cash flow = next year’s NOI - debt service - the remaining renovation cost; year 2 cash flow = stabilised NOI (run rate plus the full premium) - debt service, plus a sale at stabilised NOI ÷ the cap rate, less selling costs and the loan balance then. Net sale proceeds = price x (1 - selling costs) - loan payoff. At fund level, the asset’s unlevered return this year = (actual NOI + value today - value a year ago - capital spent) ÷ value a year ago, and the levered return = (unlevered - LTV x cost of debt) ÷ (1 - LTV).',
    tags: ['capstone', 'variance', 'reforecast', 'capex', 'hold or sell', 'IRR', 'fund leverage'],
    estMinutes: 41,
    minutes: 40,
    passMark: 0.8,
    brief: [
      'Variance report: revenue and operating expenses in dollars and percent of budget, and the NOI variance (+ = favourable)',
      'Reforecast next year’s NOI from the run rate and the renovations still to do',
      'The remaining renovations: cost, stabilised annual premium, return on cost and value created',
      'Net sale proceeds today, the cash flows of holding two more years, the hold IRR and its spread to the fund’s hurdle',
      'Fund level: the asset’s share of fund value, its unlevered return this year and the levered return at the fund’s LTV',
    ],
    workbook: {
      sheets: [
        sheet(
          'Plan',
          {
            A1: title('Clairemont Heights: the year-end review (illustrative)'),
            A3: label('Selling costs (% of price)'),
            B3: input(0.015, 'pct1', [0.01, 0.025, 0.0025]),
            A4: label('Cap rate, for value created and the sale in two years (illustrative)'),
            B4: input(0.05, 'pct2', [0.0475, 0.0525, 0.0025]),
            A5: label('Fund’s hurdle for holding (return available elsewhere)'),
            B5: input(0.1, 'pct1', [0.08, 0.12, 0.005]),
            A6: label('Fund’s gross asset value, this property included'),
            B6: input(1150000000, 'usd', [1050000000, 1250000000, 25000000]),
            A7: label('Fund loan-to-value'),
            B7: input(0.35, 'pct', [0.25, 0.45, 0.05]),
            A8: label('Fund’s cost of debt'),
            B8: input(0.0525, 'pct2', [0.045, 0.06, 0.0025]),

            A10: header('1. Variance report (+ = favourable)', 'left'),
            A11: label('Revenue variance ($)'),
            B11: target('=Property!C6-Property!B6', 'usd'),
            A12: label('Revenue variance (% of budget)'),
            B12: target('=B11/Property!B6', 'pct1'),
            A13: label('Operating expense variance ($)'),
            B13: target('=Property!B12-Property!C12', 'usd'),
            A14: label('Operating expense variance (% of budget)'),
            B14: target('=B13/Property!B12', 'pct1'),
            A15: total('NOI variance ($)'),
            B15: target('=B11+B13', 'usd', { bold: true, border: 'top' }),

            A17: header('2. Reforecast for next year', 'left'),
            A18: label('Run-rate NOI, a year'),
            B18: target('=Property!B20*12', 'usd'),
            A19: label('Premium from the remaining renovations next year (half a year on average)'),
            B19: target('=(Property!B16-Property!B17)*Property!B19*6', 'usd'),
            A20: total('Reforecast NOI, next year'),
            B20: target('=B18+B19', 'usd', { bold: true, border: 'top' }),

            A22: header('3. The remaining renovations', 'left'),
            A23: label('Cost of the remaining renovations'),
            B23: target('=(Property!B16-Property!B17)*Property!B18', 'usd'),
            A24: label('Annual premium once every unit is renovated'),
            B24: target('=(Property!B16-Property!B17)*Property!B19*12', 'usd'),
            A25: label('Return on cost'),
            B25: target('=B24/B23', 'pct1'),
            A26: label('Value created at the cap rate'),
            B26: target('=B24/B4', 'usd'),

            A28: header('4. Hold or sell', 'left'),
            A29: label('Net sale proceeds to equity today'),
            B29: target('=Property!B23*(1-B3)-Property!B26', 'usd'),
            A31: header('Year', 'left'),
            B31: input(0, 'general', false),
            C31: input(1, 'general', false),
            D31: input(2, 'general', false),
            A32: label('Cash flows of holding (year 2 includes the sale)'),
            B32: target('=-B29', 'usd'),
            C32: target('=B20-Property!B28-B23', 'usd'),
            D32: target('=B18+B24-Property!B28+(B18+B24)/B4*(1-B3)-Property!B27', 'usd'),
            A33: label('Hold IRR'),
            B33: target('=IRR(B32:D32)', 'pct1'),
            A34: total('Hold IRR minus the fund’s hurdle'),
            B34: target('=B33-B5', 'pct1', { bold: true }),

            A36: header('5. Fund level', 'left'),
            A37: label('This asset’s share of the fund’s gross value'),
            B37: target('=Property!B23/B6', 'pct1'),
            A38: label('The asset’s unlevered return this year'),
            B38: target('=(Property!C13+Property!B23-Property!B24-Property!B25)/Property!B24', 'pct2'),
            A39: total('Levered return at the fund’s LTV'),
            B39: target('=(B38-B7*B8)/(1-B7)', 'pct2', { bold: true }),

            A41: note('Year 0 is today: holding gives up today’s net sale proceeds. Illustrative figures throughout.'),
          },
          { A: 470, B: 130, C: 120, D: 130 },
        ),
        PROPERTY,
      ],
    },
    mistakes: [
      {
        label: 'An expense over budget is UNFAVOURABLE, so it must be negative: expense variance = budget - actual.',
        category: 'sign',
        cells: { B13: '=Property!C12-Property!B12' },
      },
      {
        label: 'Variance % is measured against the BUDGET, not the actual.',
        category: 'wrong-base',
        cells: { B12: '=B11/Property!C6', B14: '=B13/Property!C12' },
      },
      {
        label: 'Both variances are already signed so that + = favourable: the NOI variance is their SUM.',
        category: 'sign',
        cells: { B15: '=B11-B13' },
      },
      {
        label: 'The remaining units finish through next year, so on average they earn the premium for half of it, not all twelve months.',
        category: 'timing',
        cells: { B19: '=(Property!B16-Property!B17)*Property!B19*12' },
      },
      {
        label: 'The premium is per month: annualise it (x 12) before computing a return or a value.',
        category: 'units',
        cells: { B24: '=(Property!B16-Property!B17)*Property!B19' },
      },
      {
        label: 'Selling costs come off the price, today and at the later sale: price x (1 - selling costs) - loan.',
        category: 'omitted',
        cells: { B29: '=Property!B23-Property!B26', D32: '=B18+B24-Property!B28+(B18+B24)/B4-Property!B27' },
      },
      {
        label: 'The equity at stake is what a sale would net TODAY. The original equity is a sunk cost and does not belong in the hold IRR.',
        category: 'concept',
        cells: { B32: '=-Property!B29' },
      },
      {
        label: 'The renovations are capital spending: below NOI, but they still take cash in year 1.',
        category: 'omitted',
        cells: { C32: '=B20-Property!B28' },
      },
      {
        label: 'Holding ends in a sale: year 2 includes the net sale proceeds as well as the year’s cash flow.',
        category: 'omitted',
        cells: { D32: '=B18+B24-Property!B28' },
      },
      {
        label: 'Part of the rise in value was paid for with the capital spent this year. Take it off before counting appreciation.',
        category: 'omitted',
        cells: { B38: '=(Property!C13+Property!B23-Property!B24)/Property!B24' },
      },
      {
        label: 'Leverage formula without dividing by (1 - LTV): the fund’s equity is only (1 - LTV) of the value.',
        category: 'wrong-base',
        cells: { B39: '=B38-B7*B8' },
      },
    ],
    explanation:
      'This is the asset manager’s year on one sheet. The variance report says how the plan is going, with signs that make “favourable” mean the same thing on every line. The reforecast and the renovation returns say what is left to earn. The hold IRR starts from what the property would net today, not from what the fund paid, and is judged against the fund’s hurdle. The fund-level lines are the portfolio manager’s view: how big this bet is in the fund, and what the fund’s leverage does to its return.',
  },
]);
