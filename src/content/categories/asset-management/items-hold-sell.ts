/**
 * Asset & Portfolio Management: hold, sell or refinance (subtopic asset-management-hold-sell).
 * The hold IRR on today's net equity, sunk cost, sell vs. refinance vs. hold, the reinvestment assumption,
 * transaction costs, and prepayment cost taken as an INPUT (how it is calculated belongs to capital-markets).
 * Illustrative figures throughout; no market level or loan term is stated as fact.
 * Worked examples: am-ex-hold-sell, am-ex-refi-vs-sell, am-ex-reinvest and am-ex-break-even-price in spec-data.ts.
 */
import { across, given, header, input, label, note, sheet, solved, target, title, total } from '../../build';
import type { MistakeList } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ G9: hold IRR on today's net equity

const HOLD = {
  sheets: [
    sheet(
      'Hold',
      {
        A1: title('Hold or sell: a Mission Valley apartment community in year 5 of its plan (illustrative)'),
        A3: label('Equity originally invested'),
        B3: input(12000000, 'usd', [11000000, 13000000, 250000]),
        A4: label('Price a buyer would pay today'),
        B4: input(44000000, 'usd', [42500000, 45500000, 250000]),
        A5: label('Selling costs (% of price)'),
        B5: input(0.015, 'pct1', [0.01, 0.025, 0.0025]),
        A6: label('Loan payoff today, including any prepayment cost'),
        B6: input(26600000, 'usd', [26200000, 27000000, 100000]),
        A7: label('Return available on new deals at similar risk (hurdle)'),
        B7: input(0.1, 'pct1', [0.08, 0.14, 0.005]),
        A8: label('Sale price at the end of year 3'),
        B8: input(46500000, 'usd', [45000000, 48000000, 250000]),
        A9: label('Loan balance at the end of year 3'),
        B9: input(25700000, 'usd', [25400000, 26000000, 100000]),
        A11: header('Year', 'left'),
        B11: input(0, 'general', false),
        C11: input(1, 'general', false),
        D11: input(2, 'general', false),
        E11: input(3, 'general', false),
        A12: label('Cash flow to equity from holding (after debt service)'),
        C12: input(840000, 'usd', [760000, 920000, 10000]),
        D12: input(880000, 'usd', [800000, 960000, 10000]),
        E12: input(920000, 'usd', [840000, 1000000, 10000]),
        A13: label('Net sale proceeds to equity'),
        B13: target('=B4*(1-B5)-B6', 'usd'),
        E13: target('=B8*(1-B5)-B9', 'usd'),
        A14: total('Cash flows of holding'),
        B14: target('=-B13', 'usd', { bold: true, border: 'top' }),
        ...across('C14', 3, target('=C12+C13', 'usd', { bold: true, border: 'top' })),
        A16: label('Hold IRR'),
        B16: target('=IRR(B14:E14)', 'pct1'),
        A17: label('Multiple on today’s net equity'),
        B17: target('=SUM(C14:E14)/B13', 'mult'),
        A18: label('Hold IRR minus the hurdle'),
        B18: target('=B16-B7', 'pct1'),
        A19: label('Recommendation: hold? (1 = yes, 0 = sell)'),
        B19: target('=IF(B16>B7,1,0)', 'int'),
        A21: note('Year 0 is today. Selling today ends the cash flows; holding gives up today’s net proceeds. Illustrative figures.'),
      },
      { A: 380, B: 130, C: 115, D: 115, E: 130 },
    ),
  ],
};

const HOLD_MISTAKES: MistakeList = [
  {
    label: 'The equity at stake is what a sale would net TODAY, not what was invested years ago. The original equity is a sunk cost: start the cash flows with minus today’s net proceeds.',
    category: 'concept',
    cells: { B14: '=-B3' },
  },
  {
    label: 'Selling costs come off the price, today and at the later sale. Net proceeds = price x (1 - selling costs %) - loan payoff.',
    category: 'omitted',
    cells: { B13: '=B4-B6', E13: '=B8-B9' },
  },
  {
    label: 'The loan is repaid out of the later sale too: subtract the year 3 loan balance from the net price.',
    category: 'omitted',
    cells: { E13: '=B8*(1-B5)' },
  },
  {
    label: 'The multiple measures what holding returns on the cash you give up by not selling: divide by today’s net proceeds, not the original equity.',
    category: 'wrong-base',
    cells: { B17: '=SUM(C14:E14)/B3' },
  },
  {
    label: 'A positive IRR is not enough: holding must beat what the money could earn elsewhere. Compare the hold IRR with the hurdle.',
    category: 'concept',
    cells: { B19: '=IF(B16>0,1,0)' },
  },
];

// ------------------------------------------------------------------ G10: sell, refinance or hold

const OPTIONS = {
  sheets: [
    sheet(
      'Options',
      {
        A1: title('Sell, refinance or hold: a Point Loma apartment community (illustrative)'),
        A3: label('Current value (broker’s opinion)'),
        B3: input(41000000, 'usd', [39000000, 44000000, 250000]),
        A4: label('Selling costs (% of price)'),
        B4: input(0.02, 'pct1', [0.01, 0.025, 0.0025]),
        A5: label('Existing loan balance'),
        B5: input(19500000, 'usd', [18500000, 20500000, 100000]),
        A6: label('Prepayment cost on the existing loan (% of balance, from the loan documents)'),
        B6: input(0.01, 'pct2', [0.005, 0.02, 0.0025]),
        A7: label('New loan offered (LTV)'),
        B7: input(0.6, 'pct', [0.58, 0.65, 0.01]),
        A8: label('Refinancing costs (% of the new loan)'),
        B8: input(0.01, 'pct2', [0.0075, 0.015, 0.0025]),
        A10: header('Sell today', 'left'),
        A11: label('Selling costs'),
        B11: target('=-B3*B4', 'usd'),
        A12: label('Existing loan repaid, with its prepayment cost'),
        B12: target('=-B5*(1+B6)', 'usd'),
        A13: total('Net sale proceeds to equity'),
        B13: target('=B3+B11+B12', 'usd', { bold: true, border: 'top' }),
        A15: header('Refinance and keep the property', 'left'),
        A16: label('New loan'),
        B16: target('=B3*B7', 'usd'),
        A17: label('Existing loan repaid, with its prepayment cost'),
        B17: target('=-B5*(1+B6)', 'usd'),
        A18: label('Refinancing costs'),
        B18: target('=-B16*B8', 'usd'),
        A19: total('Cash out to equity'),
        B19: target('=SUM(B16:B18)', 'usd', { bold: true, border: 'top' }),
        A21: header('Comparison', 'left'),
        B21: header('Sell'),
        C21: header('Refinance'),
        D21: header('Hold as is'),
        A22: label('Cash to equity now'),
        B22: target('=B13', 'usd'),
        C22: target('=B19', 'usd'),
        D22: label('None'),
        A23: label('Equity still at risk in the property (value - debt)'),
        B23: label('None'),
        C23: target('=B3-B16', 'usd'),
        D23: target('=B3-B5', 'usd'),
        A24: label('Debt on the property afterwards'),
        B24: label('None'),
        C24: target('=B16', 'usd'),
        D24: given('=B5', 'usd'),
        A25: label('Refinance cash as a share of the sale proceeds'),
        C25: target('=C22/B22', 'pct1'),
        A27: note('Deductions are negative so each block sums. The prepayment cost is taken from the loan documents. Illustrative figures.'),
      },
      { A: 430, B: 130, C: 130, D: 130 },
    ),
  ],
};

// ------------------------------------------------------------------ G11: net sale proceeds and the break-even price

const PROCEEDS = {
  sheets: [
    sheet(
      'Proceeds',
      {
        A1: title('Net sale proceeds: a Kearny Mesa industrial building (illustrative)'),
        A3: label('Forward NOI (next 12 months)'),
        B3: input(2350000, 'usd', [2150000, 2550000, 10000]),
        A4: label('Cap rate a buyer would pay (illustrative)'),
        B4: input(0.05, 'pct2', [0.045, 0.0575, 0.0025]),
        A5: label('Selling costs (% of price)'),
        B5: input(0.015, 'pct1', [0.01, 0.025, 0.0025]),
        A6: label('Loan balance'),
        B6: input(27500000, 'usd', [25000000, 30000000, 250000]),
        A7: label('Prepayment cost (% of balance, from the loan documents)'),
        B7: input(0.02, 'pct1', [0.005, 0.03, 0.005]),
        A8: label('Equity originally invested'),
        B8: input(18000000, 'usd', [16000000, 20000000, 250000]),
        A10: label('Sale price'),
        B10: target('=B3/B4', 'usd'),
        A11: label('Selling costs'),
        B11: target('=-B10*B5', 'usd'),
        A12: label('Loan payoff'),
        B12: target('=-B6', 'usd'),
        A13: label('Prepayment cost'),
        B13: target('=-B6*B7', 'usd'),
        A14: total('Net sale proceeds to equity'),
        B14: target('=SUM(B10:B13)', 'usd', { bold: true, border: 'top' }),
        A15: label('Share of the price that reaches equity'),
        B15: target('=B14/B10', 'pct1'),
        A16: label('Gain or loss on the original equity'),
        B16: target('=B14-B8', 'usd'),
        A17: label('Price needed to return the original equity'),
        B17: target('=(B8+B6*(1+B7))/(1-B5)', 'usd'),
        A19: note('Deductions are negative so the proceeds sum. Illustrative figures.'),
      },
      { A: 380, B: 140 },
    ),
  ],
};

export const ITEMS = categoryItems('asset-management', [
  // ---------------------------------------------------------------- concepts
  {
    id: 'asset-management-hold-sell-flashcard-cash-out-refi',
    type: 'flashcard',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'Is a cash-out refinance profit?',
    prompt: 'An owner refinances and takes cash out instead of selling. What have the owners actually received, and what has changed about their position?',
    tags: ['refinance', 'cash-out', 'hold vs. sell', 'asset management'],
    estMinutes: 0.5,
    answer:
      'They have received borrowed money, not profit. A cash-out refinance returns some of their capital (new loan - old loan - costs) while they keep the property, so the gain is still unrealised and still at risk. The property now carries more debt: higher debt service, less cash flow cushion, and more exposure if values or rents fall. Compared with a sale, a refinance keeps the upside and the risk; compared with holding as is, it gets cash out now at the price of more leverage.',
    explanation:
      'Asset managers weigh the three options on the same footing: cash to equity now, equity left at risk, and the debt on the property afterwards. The loan terms themselves belong to the Debt & Capital Markets category; here they are inputs.',
  },
  {
    id: 'asset-management-hold-sell-mcq-sunk-cost',
    type: 'mcq',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: '“We can’t sell below what we put in”',
    prompt:
      'A fund invested {eq_orig|usd} of equity in an Escondido office building (illustrative). A sale today would net {net_today|usd} to equity after costs and the loan payoff. Holding three more years gives a hold IRR on that {net_today|usd} of {hold_irr|pct1}, against {hurdle|pct1} available on new deals at similar risk. A member of the investment committee says: “We can’t sell below what we put in.” As the asset manager, what do you recommend?',
    tags: ['hold vs. sell', 'sunk cost', 'hold IRR', 'asset management'],
    estMinutes: 1.5,
    hints: ['Which number can the fund still act on: what it paid, or what it can get today?', 'Compare the return from staying in with what the cash could earn elsewhere.'],
    vars: [
      { name: 'eq_orig', choices: [14000000, 15000000, 16000000], format: 'usd' },
      { name: 'loss', choices: [0.12, 0.18, 0.24] },
      { name: 'net_today', formula: '=ROUND(eq_orig*(1-loss),-5)', format: 'usd' },
      { name: 'hurdle', choices: [0.1, 0.11, 0.12], format: 'pct1' },
      { name: 'gap', choices: [0.02, 0.03, 0.04] },
      { name: 'hold_irr', formula: '=hurdle-gap', format: 'pct1' },
    ],
    correct: {
      text: 'Recommend selling: the loss has already happened, and holding earns less on today’s proceeds than the money could earn elsewhere.',
    },
    distractors: [
      {
        text: 'Hold until the value recovers enough to return the original equity.',
        why: 'The original equity is a sunk cost: no decision today can change what was paid. Waiting for a recovery means accepting a below-hurdle return on today’s money in the hope of a number that does not matter.',
        category: 'concept',
      },
      {
        text: 'Hold, because selling would turn a paper loss into a real one.',
        why: 'The loss is already real: the property is worth less than was invested whether or not it is sold. Selling only stops the below-hurdle return on today’s value.',
        category: 'concept',
      },
      {
        text: 'Refinance to return the original equity to investors, then decide later.',
        why: 'A cash-out refinance hands back borrowed money, not profit, and adds debt to an asset that is already underperforming. It does not answer whether the fund should own it.',
        category: 'concept',
      },
    ],
    explanation:
      'The hold decision compares two futures from today: take {net_today|usd} now, or keep the property and earn {hold_irr|pct1} on that amount. With {hurdle|pct1} available elsewhere, selling is the better use of today’s value, by {=hurdle-hold_irr|pct1} a year. The {=eq_orig-net_today|usd} shortfall against the original equity is already incurred and does not depend on the choice. The asset manager recommends; the investment committee decides, and the portfolio manager explains the outcome to investors.',
  },

  // ---------------------------------------------------------------- calculations
  {
    id: 'asset-management-hold-sell-numeric-reinvest',
    type: 'numeric',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'Hold, or sell and reinvest?',
    prompt:
      'The owners of a Rancho Bernardo apartment community invested {eq_orig|usd} of equity some years ago (illustrative). A sale today would net {net_today|usd} to equity. Holding three more years would bring cash flows to equity of {cf_a|usd}, {cf_b|usd} and {cf_c|usd}, then a sale netting {net_later|usd} at the end of year 3. Money can be reinvested at {rate|pct} a year at similar risk, and any cash the property pays out is reinvested at the same rate. By how much does holding beat selling today and reinvesting, measured in wealth at the end of year 3 (positive = holding is better)?',
    tags: ['hold vs. sell', 'reinvestment', 'future value', 'sunk cost'],
    estMinutes: 3,
    hints: [
      'Bring everything to the end of year 3: each choice’s cash, grown at the reinvestment rate.',
      'Cash received earlier has longer to grow. Count the years each cash flow has before the end of year 3. The original equity is already spent, so it is not part of either choice.',
      'Hold: year 1 cash grows two years, year 2 cash one year, plus year 3 cash and the later sale. Sell: today’s net proceeds grow three years. Subtract.',
    ],
    vars: [
      { name: 'eq_orig', choices: [10000000, 11000000, 12000000], format: 'usd' },
      { name: 'net_today', choices: [14000000, 15500000, 17000000], format: 'usd' },
      { name: 'cf_yield', choices: [0.05, 0.055, 0.06] },
      { name: 'cf_a', formula: '=ROUND(net_today*cf_yield,-3)', format: 'usd' },
      { name: 'cf_b', formula: '=ROUND(cf_a*1.03,-3)', format: 'usd' },
      { name: 'cf_c', formula: '=ROUND(cf_a*1.06,-3)', format: 'usd' },
      { name: 'growth', choices: [1.06, 1.1, 1.14] },
      { name: 'net_later', formula: '=ROUND(net_today*growth,-4)', format: 'usd' },
      { name: 'rate', choices: [0.08, 0.09, 0.1, 0.11], format: 'pct' },
    ],
    answer: '=cf_a*(1+rate)^2+cf_b*(1+rate)+cf_c+net_later-net_today*(1+rate)^3',
    format: 'usd',
    mistakes: [
      {
        formula: '=cf_a+cf_b+cf_c+net_later-net_today*(1+rate)^3',
        label: 'The yearly cash flows from holding are reinvested too: grow year 1’s cash two years and year 2’s one year before adding them up.',
        category: 'timing',
      },
      {
        formula: '=cf_a*(1+rate)^2+cf_b*(1+rate)+cf_c+net_later-net_today*(1+3*rate)',
        label: 'Reinvested money compounds: today’s proceeds grow to net today x (1 + rate)^3, not by three years of simple interest.',
        category: 'arithmetic',
      },
      {
        formula: '=cf_a*(1+rate)^2+cf_b*(1+rate)+cf_c+net_later-eq_orig*(1+rate)^3',
        label: 'The alternative to holding is selling TODAY: reinvest today’s net proceeds, not the equity invested years ago (a sunk cost).',
        category: 'concept',
      },
      {
        formula: '=net_later-net_today*(1+rate)^3',
        label: 'Holding also pays cash every year. Add the three cash flows, grown to year 3, to the later sale.',
        category: 'omitted',
      },
    ],
    explanation:
      'Hold: {cf_a|usd} x (1 + {rate|pct})^2 + {cf_b|usd} x (1 + {rate|pct}) + {cf_c|usd} + {net_later|usd} = {=cf_a*(1+rate)^2+cf_b*(1+rate)+cf_c+net_later|usd}. Sell and reinvest: {net_today|usd} x (1 + {rate|pct})^3 = {=net_today*(1+rate)^3|usd}. Difference: {=cf_a*(1+rate)^2+cf_b*(1+rate)+cf_c+net_later-net_today*(1+rate)^3|usd}. This is the same test as comparing the hold IRR with the reinvestment rate, written in dollars: the sign always agrees. Note what the comparison assumes: that the sale proceeds really can be redeployed at that rate, without a long wait in cash.',
  },

  // ---------------------------------------------------------------- go / no-go
  {
    id: 'asset-management-hold-sell-gonogo-keep-asset',
    type: 'gonogo',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'Keep the asset for three more years?',
    prompt:
      'Each year the fund reviews every asset. For a Sorrento Valley office building, a sale today would net {net_today|usd} to equity (illustrative). Holding three more years gives cash flows to equity of {cf_a|usd}, {cf_b|usd} and {cf_c|usd}, and a sale netting {net_later|usd} at the end of year 3. The fund’s hurdle for a hold is {hurdle|pct1}. The fund’s net asset value is {fund_nav|usd}, and the portfolio manager’s limit (hypothetical) is that no single asset may exceed 10% of it. Go means keep the asset; it must pass both tests.',
    tags: ['hold vs. sell', 'hold IRR', 'concentration', 'go/no-go', 'portfolio management'],
    estMinutes: 2.5,
    vars: [
      { name: 'net_today', choices: [15000000, 16500000, 18000000], format: 'usd' },
      { name: 'cf_yield', choices: [0.05, 0.055, 0.06] },
      { name: 'cf_a', formula: '=ROUND(net_today*cf_yield,-3)', format: 'usd' },
      { name: 'cf_b', formula: '=ROUND(cf_a*1.03,-3)', format: 'usd' },
      { name: 'cf_c', formula: '=ROUND(cf_a*1.06,-3)', format: 'usd' },
      { name: 'growth', choices: [1.03, 1.08, 1.13] },
      { name: 'net_later', formula: '=ROUND(net_today*growth,-4)', format: 'usd' },
      { name: 'final_year', formula: '=cf_c+net_later', format: 'usd' },
      { name: 'hurdle', choices: [0.08, 0.1, 0.12], format: 'pct1' },
      { name: 'fund_nav', choices: [140000000, 180000000, 220000000], format: 'usd' },
      { name: 'hold_irr', formula: '=IRR({-net_today,cf_a,cf_b,final_year})', format: 'pct1' },
    ],
    metrics: [
      { label: 'Hold IRR on today’s net equity', value: '=hold_irr', format: 'pct1' },
      { label: 'Hold IRR minus the hurdle', value: '=hold_irr-hurdle', format: 'pct1' },
      { label: 'Multiple on today’s net equity', value: '=(cf_a+cf_b+final_year)/net_today', format: 'mult' },
      { label: 'Asset’s share of fund NAV', value: '=net_today/fund_nav', format: 'pct1' },
    ],
    criteria: [
      { label: 'Hold IRR at least the hurdle', pass: '=hold_irr>=hurdle', note: 'The IRR of (-{net_today|usd}, {cf_a|usd}, {cf_b|usd}, {final_year|usd}) is {hold_irr|pct1}, against a hurdle of {hurdle|pct1}.' },
      { label: 'Asset no more than 10% of fund NAV', pass: '=net_today/fund_nav<=0.1', note: '{net_today|usd} of {fund_nav|usd} is {=net_today/fund_nav|pct1}.' },
    ],
    hints: ['Start the hold cash flows with minus today’s net proceeds: that is the money you leave in by not selling.', 'The concentration test is a portfolio limit: measure the asset’s equity value against the whole fund.'],
    explanation:
      'The first test is the asset manager’s: does staying in earn the hurdle on the cash a sale would release today? The second is the portfolio manager’s: even a good asset can be too large a share of one fund, and a breach is usually fixed by selling or bringing in a partner. Either failure makes the answer No-go, which here means bringing a sale (or a partial sale) recommendation to the investment committee.',
  },

  // ---------------------------------------------------------------- sheets
  {
    id: 'asset-management-hold-sell-grid-hold-irr',
    type: 'grid',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'The return on staying in',
    prompt:
      'You are the asset manager of a Mission Valley apartment community in year 5 of its business plan (illustrative). Build the hold analysis: net sale proceeds today and at the end of year 3, the cash flows of holding (year 0 is minus today’s net proceeds), the hold IRR, the multiple on today’s net equity, the spread to the hurdle, and a 1/0 recommendation to hold.',
    tags: ['hold vs. sell', 'hold IRR', 'IRR', 'sunk cost'],
    estMinutes: 8,
    hints: [
      'By not selling, you give up today’s net proceeds. That is the year 0 outflow, whatever was invested originally.',
      'Net proceeds = price x (1 - selling costs %) - loan. Year 3 adds the cash flow and the later net proceeds. IRR takes the whole row.',
      'B13: =B4*(1-B5)-B6. B14: =-B13. C14: =C12+C13, filled right. B16: =IRR(B14:E14). B19: =IF(B16>B7,1,0).',
    ],
    workbook: HOLD,
    edgeCases: [{ B7: 0.03 }, { B7: 0.3 }],
    mistakes: HOLD_MISTAKES,
    explanation:
      'The hold IRR answers the only question that matters now: what does keeping the property earn on the cash a sale would release today? The original equity appears on the sheet because it is always quoted in these discussions, but it belongs to neither choice. The multiple and the spread make the answer easy to read for the investment committee: a negative spread argues for selling.',
  },
  {
    id: 'asset-management-hold-sell-grid-three-options',
    type: 'grid',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'Sell, refinance or hold: the comparison table',
    prompt:
      'The owners of a Point Loma apartment community want to return capital (illustrative). Compare the three options. Build the net sale proceeds, the cash out from a refinance at the LTV offered (both repay the existing loan with its prepayment cost, taken from the loan documents), and a comparison table: cash to equity now, equity still at risk, debt afterwards, and the refinance cash as a share of the sale proceeds. Deductions are negative.',
    tags: ['hold vs. sell', 'refinance', 'cash-out', 'prepayment', 'comparison'],
    estMinutes: 7,
    hints: [
      'Both selling and refinancing repay the existing loan, so both pay the prepayment cost.',
      'Refinancing costs are a percentage of the NEW loan. After a refinance the debt is the new loan, so the equity left in is value - new loan.',
      'B12: =-B5*(1+B6). B18: =-B16*B8. C23: =B3-B16.',
    ],
    workbook: OPTIONS,
    mistakes: [
      { label: 'Repaying the existing loan early costs the prepayment amount on top of the balance: -balance x (1 + prepayment %).', category: 'omitted', cells: { B12: '=-B5', B17: '=-B5' } },
      { label: 'Refinancing costs are charged on the new loan, not on the property’s value.', category: 'wrong-base', cells: { B18: '=-B3*B8' } },
      { label: 'Net sale proceeds must take off the selling costs as well as the loan.', category: 'omitted', cells: { B13: '=B3+B12' } },
      { label: 'After refinancing, the property carries the NEW, larger loan, so the equity still at risk is value - new loan.', category: 'concept', cells: { C23: '=B3-B5' } },
    ],
    explanation:
      'Selling returns the most cash and ends the risk. Refinancing returns less, keeps the property and its upside, and leaves the owners with more debt behind a smaller equity cushion. Holding as is returns nothing now and keeps the most equity at risk. None is right in general: the asset manager lays the three out on the same footing and recommends one against the business plan and the hold IRR.',
  },
  {
    id: 'asset-management-hold-sell-grid-net-proceeds',
    type: 'grid',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'Net sale proceeds and the break-even price',
    prompt:
      'Work out what a sale of a Kearny Mesa industrial building would put in the owners’ hands today (illustrative): the price from forward NOI and the cap rate, selling costs, the loan payoff and its prepayment cost (from the loan documents), the net proceeds and the share of the price they represent. Then compare the proceeds with the equity originally invested, and find the price that would return exactly that equity. Deductions are negative.',
    tags: ['hold vs. sell', 'net sale proceeds', 'prepayment', 'break-even', 'sunk cost'],
    estMinutes: 6,
    hints: [
      'Price = NOI / cap rate. The prepayment cost is a percentage of the loan balance.',
      'For the break-even price, work backwards: the price, less selling costs, must cover the loan, its prepayment cost and the original equity.',
      'B13: =-B6*B7. B17: =(B8+B6*(1+B7))/(1-B5).',
    ],
    workbook: PROCEEDS,
    mistakes: [
      { label: 'The prepayment cost is a percentage of the loan balance, not of the sale price.', category: 'wrong-base', cells: { B13: '=-B10*B7' } },
      { label: 'The break-even price must also pay the selling costs: divide by (1 - selling costs %).', category: 'omitted', cells: { B17: '=B8+B6*(1+B7)' } },
      { label: 'The break-even price must also cover the prepayment cost on the loan: loan x (1 + prepayment %).', category: 'omitted', cells: { B17: '=(B8+B6)/(1-B5)' } },
    ],
    explanation:
      'Only part of the price reaches equity: selling costs, the loan and its prepayment cost come first, which is why a small change in price moves the proceeds by much more in percentage terms. The break-even price is worth knowing because owners always ask, but it is not a reason to hold: the decision compares today’s net proceeds with what holding will earn on them.',
  },
  {
    id: 'asset-management-hold-sell-errorhunt-hold-analysis',
    type: 'errorhunt',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'Fix the hold analysis',
    prompt:
      'An analyst’s hold analysis for a Mission Valley apartment community (illustrative) argues strongly for holding. Three cells are wrong. Find them and fix them before the investment committee sees it.',
    tags: ['hold vs. sell', 'hold IRR', 'sunk cost', 'error hunt'],
    estMinutes: 5,
    hints: ['What is the cash you actually give up by not selling today?', 'What does a later sale really put in the owners’ hands, and what should the multiple be measured against?'],
    workbook: HOLD,
    edgeCases: [{ B7: 0.03 }, { B7: 0.3 }],
    bugs: [
      { label: 'Year 0 uses the original equity, a sunk cost. The outflow is today’s net sale proceeds: =-B13.', category: 'concept', cells: { B14: '=-B3' } },
      { label: 'The later sale is shown at the gross price. Net proceeds take off selling costs and the loan: =B8*(1-B5)-B9.', category: 'omitted', cells: { E13: '=B8' } },
      { label: 'The multiple is measured on the original equity. Measure it on today’s net proceeds: =SUM(C14:E14)/B13.', category: 'wrong-base', cells: { B17: '=SUM(C14:E14)/B3' } },
    ],
    explanation:
      'Each error flatters holding: the original equity is smaller than today’s net proceeds, so the IRR looks higher, and a gross later price adds money that goes to the broker and the lender. Hold analyses deserve this check because the people who bought the asset are often the ones reluctant to sell it.',
  },
  {
    id: 'asset-management-hold-sell-predict-higher-offer',
    type: 'predict',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'A better offer today',
    prompt:
      'Here is a finished hold analysis for a Mission Valley apartment community (illustrative). A buyer raises its offer for the property today by 3%. Nothing else changes. What happens to the hold IRR, and by roughly how many percentage points?',
    tags: ['hold vs. sell', 'hold IRR', 'sensitivity'],
    estMinutes: 2,
    hints: ['A higher offer raises what you give up by holding.', 'The equity is only the price less the loan, so 3% on the price is a much larger change in the equity.'],
    workbook: solved(HOLD),
    output: { cell: 'B16', label: 'Hold IRR', format: 'pct1' },
    shock: { cell: 'B4', label: 'The offer for the property today rises 3%', mult: 1.03 },
    measure: 'abs',
    explanation:
      'The future cash flows of holding do not change, but the cash you forgo by holding rises, so the return on staying in falls. Because the loan takes most of the price, a 3% higher offer raises today’s net equity by several times that percentage, and the IRR drops by more than most people expect. A strong bid is a reason to re-run the hold analysis.',
    trap: 'Thinking a higher value is good news for holding. It is good news for the owners, but it raises the bar that holding has to clear.',
  },
  {
    id: 'asset-management-hold-sell-predict-original-equity',
    type: 'predict',
    level: 2,
    topic: 'asset-management-hold-sell',
    title: 'What if they had paid more?',
    prompt:
      'Here is a finished hold analysis for a Mission Valley apartment community (illustrative). Suppose the owners had originally invested 25% more equity than the sheet shows. What happens to the hold IRR?',
    tags: ['hold vs. sell', 'hold IRR', 'sunk cost', 'sensitivity'],
    estMinutes: 1.5,
    hints: ['Which cells does the original equity feed into?'],
    workbook: solved(HOLD),
    output: { cell: 'B16', label: 'Hold IRR', format: 'pct1' },
    shock: { cell: 'B3', label: 'The equity originally invested was 25% higher', mult: 1.25 },
    measure: 'abs',
    explanation:
      'Nothing happens. The hold IRR runs from today’s net proceeds to future cash flows and a later sale, and none of them depends on what was paid. The return on the deal since purchase would be lower, but that is history: the decision to hold or sell looks only forward.',
    trap: 'Expecting the IRR to fall. That is the sunk-cost error: the original equity changes the fund’s track record, not the return on keeping the asset from today.',
  },
]);
