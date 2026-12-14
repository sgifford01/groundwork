/** Debt & Capital Markets: refinancing. Every figure is illustrative; prepayment structures other than the step-down are described in words only. */
import { input, label, note, sheet, target, title } from '../../build';
import { categoryItems } from '../define';

const TOPIC = 'capital-markets-refinance';

const REFI = {
  sheets: [
    sheet(
      'Refinance',
      {
        A1: title('Refinance proceeds (illustrative)'),
        A3: label('Stabilised NOI'),
        B3: input(3100000, 'usd', [2600000, 3600000, 50000]),
        A4: label('Cap rate for value'),
        B4: input(0.055, 'pct2', [0.05, 0.06, 0.0025]),
        A5: label('Maximum LTV on the new loan'),
        B5: input(0.65, 'pct', [0.55, 0.7, 0.05]),
        A6: label('Payoff of the existing loan'),
        B6: input(32500000, 'usd', [28000000, 40000000, 1000000]),
        A7: label('Closing costs (% of the new loan)'),
        B7: input(0.01, 'pct2', [0.005, 0.015, 0.0025]),
        A8: label('Prepayment penalty (% of the payoff)'),
        B8: input(0.02, 'pct', [0.01, 0.03, 0.01]),
        A10: label('Value'),
        B10: target('=B3/B4', 'usd'),
        A11: label('New loan'),
        B11: target('=B10*B5', 'usd'),
        A12: label('Closing costs'),
        B12: target('=B11*B7', 'usd'),
        A13: label('Prepayment penalty'),
        B13: target('=B6*B8', 'usd'),
        A14: label('Net cash out (negative = cash in)'),
        B14: target('=B11-B6-B12-B13', 'usd'),
        A15: label('Cash distributed to equity'),
        B15: target('=MAX(0,B14)', 'usd'),
        A16: label('Cash equity must bring to close'),
        B16: target('=MAX(0,-B14)', 'usd'),
        A18: note('The old loan, the penalty and the costs come off before anything reaches equity. When they exceed the new loan the refinance needs cash in.'),
      },
      { A: 310, B: 130 },
    ),
  ],
};

export const ITEMS = categoryItems('capital-markets', [
  {
    id: 'capital-markets-refinance-grid-proceeds',
    type: 'grid',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Refinance proceeds: cash out or cash in',
    prompt:
      'A Mission Valley apartment project has stabilised and the sponsor will replace its existing loan with a permanent loan (illustrative terms). Compute the value, the new loan, the closing costs, the prepayment penalty and the net cash out, which can be negative. Then show the cash distributed to equity and the cash equity must bring to close.',
    tags: ['refinance', 'cash-out', 'cash-in', 'prepayment', 'MAX'],
    estMinutes: 7,
    hints: [
      'Value is NOI divided by the cap rate. The new loan is a share of that value.',
      'Costs are a share of the new loan; the penalty is a share of the old balance being repaid.',
      'Net = new loan - payoff - costs - penalty. Use MAX(0, ...) to split it into cash out and cash in.',
    ],
    workbook: REFI,
    edgeCases: [
      { B3: 2600000, B4: 0.06, B5: 0.55, B6: 40000000 }, // cash in
      { B3: 3600000, B4: 0.05, B5: 0.7, B6: 28000000 }, // cash out
    ],
    mistakes: [
      { label: 'Value is NOI divided by the cap rate, not multiplied by it.', category: 'arithmetic', cells: { B10: '=B3*B4' } },
      { label: 'Closing costs are a share of the new loan, not of the value.', category: 'wrong-base', cells: { B12: '=B10*B7' } },
      { label: 'The prepayment penalty is charged on the balance being repaid, not on the new loan.', category: 'wrong-base', cells: { B13: '=B11*B8' } },
      { label: 'The old loan has to be repaid first. Cash out is the new loan less the payoff, the penalty and the costs.', category: 'omitted', cells: { B14: '=B11-B12-B13' } },
      { label: 'A negative net is a cash-in refinance: nothing is distributed. Use MAX(0, ...).', category: 'function', cells: { B15: '=B14' } },
      { label: 'Equity brings cash only when the net is negative, and the amount is its absolute size: MAX(0, -net).', category: 'function', cells: { B16: '=-B14' } },
    ],
    explanation:
      'A refinance is limited by the new loan, and everything it must repay or pay for comes off first. When value has not grown enough, or the old loan is large, the sponsor has to bring cash to the closing table. That is the moment many sponsors discover that the take-out loan is smaller than the construction loan it replaces.',
  },
  {
    id: 'capital-markets-refinance-numeric-prepayment',
    type: 'numeric',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Selling early: net proceeds after a step-down penalty',
    prompt:
      'A Pacific Beach apartment building is sold with {balance|usd} still owing. The loan has a step-down prepayment penalty (hypothetical terms): {pct|pct} of the balance repaid in this loan year. The sale price is {sale|usd} and selling costs are {costs|pct1} of the price (illustrative). How much cash reaches equity?',
    tags: ['prepayment penalty', 'step-down', 'sale', 'net proceeds'],
    estMinutes: 2.5,
    hints: ['Selling costs come off the price. The balance and the penalty are paid from what is left.', 'The penalty is a share of the balance being repaid, not of the price.'],
    vars: [
      { name: 'balance', min: 24000000, max: 34000000, step: 1000000, format: 'usd' },
      { name: 'pct', choices: [0.01, 0.02, 0.03], format: 'pct' },
      { name: 'ltv_sale', choices: [0.6, 0.65, 0.7], format: 'pct' },
      { name: 'costs', choices: [0.015, 0.02], format: 'pct1' },
      { name: 'sale', formula: '=balance/ltv_sale', format: 'usd' },
    ],
    answer: '=sale*(1-costs)-balance-balance*pct',
    format: 'usd',
    tolerance: { abs: 1 },
    mistakes: [
      { formula: '=sale*(1-costs)-balance', label: 'The prepayment penalty is a real cost of repaying early. Subtract it with the balance.', category: 'omitted' },
      { formula: '=sale*(1-costs)-balance-sale*pct', label: 'The penalty is a percentage of the loan balance being repaid, not of the sale price.', category: 'wrong-base' },
      { formula: '=sale-balance-balance*pct', label: 'Selling costs come off the price before the lender and equity are paid.', category: 'omitted' },
    ],
    explanation:
      'Net sale price = {sale|usd} × (1 - {costs|pct1}) = {=sale*(1-costs)|usd}. The lender is repaid {balance|usd} plus a penalty of {pct|pct} of it, {=balance*pct|usd}. Equity receives {=sale*(1-costs)-balance-balance*pct|usd}. Yield maintenance and defeasance, used on many fixed-rate loans, work differently: they compensate the lender for the interest it will no longer earn, and the amount depends on rates at the time of repayment.',
  },
  {
    id: 'capital-markets-refinance-order-take-out',
    type: 'order',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Order the steps of a take-out refinance',
    prompt: 'A construction loan is being replaced by a permanent loan once the building is leased. Put the steps in the order they happen.',
    tags: ['refinance', 'take-out loan', 'construction loan', 'payoff'],
    estMinutes: 1.5,
    hints: ['A permanent lender sizes on income that already exists.', 'Money moves at closing: the new loan comes in, and the old loan goes out first.'],
    lines: [
      'Lease up to stabilised occupancy and build a record of income',
      'Collect quotes and choose a permanent lender',
      'The lender appraises the property and sizes the loan to its lowest test',
      'Get the construction lender’s payoff figure',
      'At closing the new loan funds and repays the construction loan and the costs',
      'Whatever remains goes to equity, or equity brings cash if there is a shortfall',
    ],
    trap: 'Treating the new loan as the cash the sponsor receives. The old loan, the costs and any penalty come off first, and what is left may be negative.',
    explanation:
      'The permanent lender needs a stabilised property with a record of income before it will size a loan. The sizing sets the proceeds; the payoff figure sets what must be repaid; the closing moves the money in that order, and equity receives or funds the difference.',
  },
  {
    id: 'capital-markets-refinance-explain-maturity-risk',
    type: 'explain',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Explain: maturity risk on a bridge loan',
    prompt:
      'A sponsor bought an apartment building in City Heights with a three-year floating-rate bridge loan and has renovated it on plan. The loan matures in nine months. Explain why the sponsor still faces maturity risk even though the property is performing, and what it can do about it.',
    tags: ['maturity risk', 'refinance', 'bridge loan', 'extension'],
    estMinutes: 3,
    rubric: [
      'The loan must be repaid, refinanced or extended at maturity, and the sponsor does not control the market on that date.',
      'A new lender sizes on NOI, value and rates then, so proceeds can be smaller than the balance even when the property performs, which would require cash in.',
      'Extension options come with tests and fees, and the tests can fail if NOI is short.',
      'The sponsor can start early: pay down, buy or extend a hedge, price a refinance and a sale in parallel, or negotiate with the lender before maturity.',
    ],
    model:
      'At maturity the whole balance is due, so the sponsor must refinance, sell or extend. A new lender sizes on the income and rates of that day, so higher rates or a weaker market can make the new loan smaller than the old one, and the sponsor must fund the gap. An extension needs a passed test and a fee. So the sponsor should start early: check the extension test, price a refinance and a sale in parallel, and talk to the lender before the maturity date.',
    trap: 'Thinking a performing property cannot have a maturity problem. The risk is the gap between the old balance and what the market will lend on that date.',
  },
]);
