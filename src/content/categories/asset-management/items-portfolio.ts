/**
 * Asset & Portfolio Management: portfolio and fund strategy (subtopic asset-management-portfolio).
 * Strategies along the risk spectrum (core, core-plus, value-add, opportunistic) described by their
 * characteristics, diversification and concentration, fund leverage, open-end vs. closed-end funds,
 * separate accounts and joint ventures. Illustrative figures; no strategy return band is stated as fact.
 * The open-end fund description follows NCREIF's Data, Index and Products Guide (checked 2026-12-14).
 * Worked examples: am-ex-fund-leverage, am-ex-concentration and am-ex-concentration-sale in spec-data.ts.
 */
import { across, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const NCREIF_GUIDE = 'https://ncreif.org/__static/jdj5jdewjenkzertexy1sktwwwu4mzvx/NCREIF-Data-and-Products-Guide-2026.pdf';

// ------------------------------------------------------------------ G13: concentration table

const HOLDINGS: [string, number, string, string][] = [
  ['Mission Valley apartments', 128000000, 'Apartments', 'San Diego'],
  ['Otay Mesa distribution centre', 96000000, 'Industrial', 'San Diego'],
  ['Carlsbad apartments', 84000000, 'Apartments', 'San Diego'],
  ['Irvine apartments', 112000000, 'Apartments', 'Orange County'],
  ['Ontario logistics park', 74000000, 'Industrial', 'Inland Empire'],
  ['Sorrento Valley offices', 58000000, 'Office', 'San Diego'],
  ['Fontana warehouse', 46000000, 'Industrial', 'Inland Empire'],
  ['Costa Mesa shopping centre', 42000000, 'Retail', 'Orange County'],
];
const holdCells: Record<string, ReturnType<typeof input>> = {};
HOLDINGS.forEach(([name, value, type, market], i) => {
  const r = 6 + i;
  holdCells[`A${r}`] = label(name);
  holdCells[`B${r}`] = input(value, 'usd', [Math.round(value * 0.8), Math.round(value * 1.2), 1000000]);
  holdCells[`C${r}`] = label(type);
  holdCells[`D${r}`] = label(market);
});

const CONCENTRATION = {
  sheets: [
    sheet(
      'Holdings',
      {
        A1: title('Concentration: an eight-property Southern California fund (illustrative)'),
        A3: label('Fund guideline: most of the fund’s value in any one market (illustrative)'),
        B3: input(0.4, 'pct', [0.35, 0.55, 0.05]),
        A5: header('Property', 'left'),
        B5: header('Value'),
        C5: header('Type'),
        D5: header('Market'),
        ...holdCells,
        A14: total('Fund value'),
        B14: target('=SUM(B6:B13)', 'usd', { bold: true, border: 'top' }),
        F5: header('Property type', 'left'),
        G5: header('Value'),
        H5: header('Share'),
        F6: label('Apartments'),
        F7: label('Industrial'),
        F8: label('Office'),
        F9: label('Retail'),
        G6: target('=SUMIFS($B$6:$B$13,$C$6:$C$13,F6)', 'usd'),
        G7: target('=SUMIFS($B$6:$B$13,$C$6:$C$13,F7)', 'usd'),
        G8: target('=SUMIFS($B$6:$B$13,$C$6:$C$13,F8)', 'usd'),
        G9: target('=SUMIFS($B$6:$B$13,$C$6:$C$13,F9)', 'usd'),
        H6: target('=G6/$B$14', 'pct1'),
        H7: target('=G7/$B$14', 'pct1'),
        H8: target('=G8/$B$14', 'pct1'),
        H9: target('=G9/$B$14', 'pct1'),
        F11: header('Market', 'left'),
        G11: header('Value'),
        H11: header('Share'),
        F12: label('San Diego'),
        F13: label('Orange County'),
        F14: label('Inland Empire'),
        G12: target('=SUMIFS($B$6:$B$13,$D$6:$D$13,F12)', 'usd'),
        G13: target('=SUMIFS($B$6:$B$13,$D$6:$D$13,F13)', 'usd'),
        G14: target('=SUMIFS($B$6:$B$13,$D$6:$D$13,F14)', 'usd'),
        H12: target('=G12/$B$14', 'pct1'),
        H13: target('=G13/$B$14', 'pct1'),
        H14: target('=G14/$B$14', 'pct1'),
        F16: label('Largest single asset, share of the fund'),
        H16: target('=MAX(B6:B13)/B14', 'pct1'),
        F17: label('Any market over the guideline? (1 = yes)'),
        H17: target('=IF(MAX(H12:H14)>B3,1,0)', 'int'),
        A19: note('Shares are of value, not of the number of properties. Illustrative properties and values.'),
      },
      { A: 290, B: 120, C: 100, D: 120, E: 20, F: 270, G: 120, H: 90 },
    ),
  ],
};

// ------------------------------------------------------------------ fund leverage across LTVs

const LEVERAGE = {
  sheets: [
    sheet(
      'Leverage',
      {
        A1: title('What fund leverage does: one portfolio at four loan-to-value ratios (illustrative)'),
        A3: label('Unlevered return on the properties, a good year'),
        B3: input(0.075, 'pct1', [0.065, 0.09, 0.0025]),
        A4: label('Unlevered return on the properties, a bad year'),
        B4: input(-0.04, 'pct1', [-0.07, -0.02, 0.005]),
        A5: label('Cost of the fund’s debt'),
        B5: input(0.055, 'pct2', [0.045, 0.06, 0.0025]),
        A7: header('Fund loan-to-value', 'left'),
        ...across('B7', 4, (i) => input([0.15, 0.3, 0.45, 0.6][i], 'pct', false)),
        A8: label('Return on equity, the good year'),
        ...across('B8', 4, target('=($B$3-B$7*$B$5)/(1-B$7)', 'pct1')),
        A9: label('Return on equity, the bad year'),
        ...across('B9', 4, target('=($B$4-B$7*$B$5)/(1-B$7)', 'pct1')),
        A10: total('Swing between the two years'),
        ...across('B10', 4, target('=B8-B9', 'pct1', { border: 'top' })),
        A12: label('Does leverage raise the good-year return? (1 = yes)'),
        B12: target('=IF(B3>B5,1,0)', 'int'),
        A14: note('Levered return = (unlevered return - LTV x cost of debt) / (1 - LTV). The illustrative LTVs run from a low-leverage core fund to a value-add fund.'),
      },
      { A: 360, B: 100, C: 100, D: 100, E: 100 },
    ),
  ],
};

export const ITEMS = categoryItems('asset-management', [
  // ---------------------------------------------------------------- concepts
  {
    id: 'asset-management-portfolio-flashcard-risk-spectrum',
    type: 'flashcard',
    level: 2,
    topic: 'asset-management-portfolio',
    title: 'Core, core-plus, value-add, opportunistic',
    prompt: 'Describe the four investment strategies along the risk spectrum by what they buy, how much leverage they use and where their return comes from.',
    tags: ['portfolio strategy', 'core', 'value-add', 'opportunistic', 'portfolio management'],
    estMinutes: 0.5,
    answer:
      'Core: stabilised, well-leased properties in established markets, low leverage, with most of the return from income. Core-plus: similar properties with something to fix (some leasing, light improvements, a slightly weaker location), a little more leverage, still mostly income. Value-add: properties with a business plan to execute (renovation, re-leasing, repositioning), moderate to high leverage, with a large share of the return from the value created and the sale. Opportunistic: development, heavy redevelopment, distress or new markets, the highest leverage and execution risk, and a return that comes almost entirely from appreciation and the exit.',
    explanation:
      'Moving along the spectrum, three things rise together: leverage, execution risk and the share of the return that depends on the exit rather than on income. Target returns rise with them, but any numbers for them are a fund’s own targets, not industry facts.',
  },
  {
    id: 'asset-management-portfolio-flashcard-fund-vehicles',
    type: 'flashcard',
    level: 2,
    topic: 'asset-management-portfolio',
    verifiedAsOf: '2026-12-14',
    sourceUrl: NCREIF_GUIDE,
    title: 'Open-end funds, closed-end funds and separate accounts',
    prompt: 'How do an open-end fund, a closed-end fund and a separate account differ for the investor?',
    tags: ['open-end fund', 'closed-end fund', 'separate account', 'joint venture', 'portfolio management'],
    estMinutes: 0.5,
    answer:
      'An open-end fund has no fixed end: investors can enter or ask to leave periodically, through contributions and redemption requests, which gives some liquidity (that is how NCREIF’s guide defines open-end funds, checked December 2026). Such funds usually hold stabilised property and value it regularly. A closed-end fund raises commitments once, calls the money as it invests, then sells and returns the capital over a fixed life; investors cannot normally leave early, and these funds are typically used for value-add and opportunistic strategies. A separate account is one investor’s own portfolio, run by a manager under that investor’s guidelines, often with approval over each purchase and sale. A joint venture is a partnership on one property or programme, usually between a capital partner and an operating partner.',
    explanation:
      'The vehicle decides who controls the timing of money going in and out, which matters for liquidity and for how returns are measured: open-end funds are judged on time-weighted returns, closed-end funds on IRR and multiple.',
  },
  {
    id: 'asset-management-portfolio-mcq-classify-strategy',
    type: 'mcq',
    level: 2,
    topic: 'asset-management-portfolio',
    title: 'Which strategy is this fund?',
    prompt:
      'A closed-end fund (illustrative) plans to buy 1980s apartment communities in El Cajon and Escondido at about 85% occupancy, renovate the interiors over three years, raise rents to the market for renovated units and sell. It will borrow about 60% of value. Which strategy does this describe?',
    tags: ['portfolio strategy', 'value-add', 'fund leverage'],
    estMinutes: 1,
    hints: ['Look at the condition of what it buys, the work it plans and how much it borrows.'],
    correct: { text: 'Value-add' },
    distractors: [
      {
        text: 'Core',
        why: 'Core funds buy stabilised, well-leased property with low leverage and live mainly on income. A three-year renovation plan and 60% debt are not core.',
        category: 'concept',
      },
      {
        text: 'Core-plus',
        why: 'Core-plus adds light leasing or small improvements to near-stabilised property, with modest leverage. Renovating whole communities and re-tenanting them is a bigger business plan.',
        category: 'concept',
      },
      {
        text: 'Opportunistic',
        why: 'Opportunistic strategies take development, distress or heavy redevelopment risk. These buildings are standing, mostly leased and income-producing; the plan is to improve them, not to build or rescue them.',
        category: 'concept',
      },
    ],
    explanation:
      'Value-add means buying property that is working but under-managed or dated, executing a plan (renovation, re-leasing, repositioning) and selling the improved asset, usually with moderate to high leverage. The strategy is defined by the risk taken and where the return comes from, not by the property type.',
  },
  {
    id: 'asset-management-portfolio-mcq-separate-account',
    type: 'mcq',
    level: 2,
    topic: 'asset-management-portfolio',
    title: 'A pension plan that wants control',
    prompt:
      'A large public pension plan wants to own Southern California apartments and industrial property. Its board insists on approving every purchase and sale, on its own leverage limit and on being able to change managers without waiting for a fund to wind down. Which vehicle fits best?',
    tags: ['separate account', 'open-end fund', 'closed-end fund', 'joint venture', 'portfolio management'],
    estMinutes: 1,
    hints: ['Which vehicle is built around a single investor’s own guidelines?'],
    correct: { text: 'A separate account run by a manager under the plan’s own guidelines' },
    distractors: [
      {
        text: 'Units in an open-end diversified core fund',
        why: 'The fund’s manager makes the purchase and sale decisions for all its investors. The plan could redeem, but it would not approve individual deals or set the leverage.',
        category: 'concept',
      },
      {
        text: 'A commitment to a closed-end value-add fund',
        why: 'Investors in a closed-end fund give up control of deals and are locked in for the fund’s life, the opposite of what the board wants.',
        category: 'concept',
      },
      {
        text: 'A joint venture on one Otay Mesa warehouse with a local developer',
        why: 'A joint venture gives the plan approval rights over one property, not a portfolio across two property types, and replacing the operating partner is usually hard.',
        category: 'concept',
      },
    ],
    explanation:
      'A separate account is the plan’s own portfolio: the manager sources and runs the assets, but within the plan’s guidelines and with its approvals, and the mandate can be moved to another manager. It suits investors large enough to build a diversified portfolio on their own.',
  },

  // ---------------------------------------------------------------- calculations
  {
    id: 'asset-management-portfolio-numeric-levered-bad-year',
    type: 'numeric',
    level: 2,
    topic: 'asset-management-portfolio',
    title: 'Fund leverage in a bad year',
    prompt:
      'A value-add fund (illustrative) holds its properties with fund-level debt at {ltv|pct} loan-to-value, costing {debt_cost|pct1} a year. This year the properties’ unlevered return was {unlevered|pct1}. What return did the fund’s equity earn?',
    tags: ['fund leverage', 'levered return', 'portfolio management'],
    estMinutes: 2,
    hints: [
      'The interest is owed whatever the properties earn. Equity is only part of the value.',
      'Take the interest cost, as a share of property value, off the unlevered return, then express the result per dollar of equity.',
      'Levered return = (unlevered return - LTV x cost of debt) / (1 - LTV).',
    ],
    vars: [
      { name: 'unlevered', choices: [-0.04, -0.05, -0.06], format: 'pct1' },
      { name: 'ltv', choices: [0.5, 0.55, 0.6], format: 'pct' },
      { name: 'debt_cost', choices: [0.05, 0.055, 0.06], format: 'pct1' },
    ],
    answer: '=(unlevered-ltv*debt_cost)/(1-ltv)',
    format: 'pct1',
    mistakes: [
      {
        formula: '=unlevered-ltv*debt_cost',
        label: 'That is the result per dollar of property value. The equity is only (1 - LTV) of the value, so divide by it.',
        category: 'wrong-base',
      },
      {
        formula: '=unlevered/(1-ltv)',
        label: 'The interest is still owed in a bad year. Take LTV x cost of debt off the unlevered return before dividing by the equity share.',
        category: 'omitted',
      },
    ],
    explanation:
      'Per dollar of property: {unlevered|pct1} - {ltv|pct} x {debt_cost|pct1} = {=unlevered-ltv*debt_cost|pct2}. The equity is {=1-ltv|pct} of the value, so its return is {=unlevered-ltv*debt_cost|pct2} / {=1-ltv|pct} = {=(unlevered-ltv*debt_cost)/(1-ltv)|pct1}, against {unlevered|pct1} for the properties. Leverage that adds a point or two in a good year can multiply a bad year’s loss, which is why the portfolio manager sets the fund’s leverage with the bad years in mind.',
  },
  {
    id: 'asset-management-portfolio-numeric-concentration-sale',
    type: 'numeric',
    level: 2,
    topic: 'asset-management-portfolio',
    title: 'How much to sell to meet a market limit',
    prompt:
      'A fund (illustrative) is worth {fund|usd}, and {=fund*share|usd} of that is in San Diego, against a guideline of at most {limit|pct} of fund value in any one market. The portfolio manager will sell San Diego property and reinvest all the proceeds in other markets, so the fund’s total value does not change. How much San Diego property must be sold to bring the market down to the limit?',
    tags: ['concentration', 'diversification', 'fund guidelines', 'portfolio management'],
    estMinutes: 2,
    hints: ['After the sale, San Diego must be at most the limit times the fund’s value. What is the fund’s value after the sale?'],
    vars: [
      { name: 'fund', choices: [1200000000, 1400000000, 1600000000], format: 'usd' },
      { name: 'share', choices: [0.42, 0.45, 0.48], format: 'pct' },
      { name: 'limit', choices: [0.3, 0.35], format: 'pct' },
    ],
    answer: '=fund*share-limit*fund',
    format: 'usd',
    mistakes: [
      {
        formula: '=(fund*share-limit*fund)/(1-limit)',
        label: 'That assumes the proceeds leave the fund, so the fund shrinks. Here they are reinvested elsewhere and the fund’s value stays the same: sell San Diego value - limit x fund value.',
        category: 'concept',
      },
      {
        formula: '=(share-limit)*fund*share',
        label: 'The excess share is a share of the FUND, not of the San Diego holdings: multiply the points over the limit by the fund’s value.',
        category: 'wrong-base',
      },
      {
        formula: '=fund*share*(1-limit)',
        label: 'The limit applies to the fund’s value, not to the San Diego holdings. The market may keep limit x fund value.',
        category: 'wrong-base',
      },
    ],
    explanation:
      'The market may hold {limit|pct} x {fund|usd} = {=limit*fund|usd}. It holds {=fund*share|usd}, so {=fund*share-limit*fund|usd} must be sold and reinvested elsewhere. Selling is the portfolio manager’s tool here; which San Diego property goes is a question for the asset managers, who know which ones have the least left to gain.',
  },

  // ---------------------------------------------------------------- sheets
  {
    id: 'asset-management-portfolio-grid-concentration',
    type: 'grid',
    level: 2,
    topic: 'asset-management-portfolio',
    title: 'Concentration by property type and market',
    prompt:
      'Build the concentration table for an eight-property Southern California fund (illustrative). Total the fund’s value, then use SUMIFS to add up the value by property type and by market, with each as a share of the fund. Finish with the largest single asset’s share and a 1/0 flag for whether any market is over the guideline in B3. Diversification is measured by value, not by the number of properties.',
    tags: ['concentration', 'diversification', 'SUMIFS', 'portfolio management'],
    requires: ['SUMIFS'],
    estMinutes: 7,
    hints: [
      'SUMIFS adds the value column where the type (or market) column matches the label on the left.',
      'Each share divides by the fund total, so anchor B14. The flag compares the largest market share with the guideline.',
      'G6: =SUMIFS($B$6:$B$13,$C$6:$C$13,F6). H6: =G6/$B$14. H17: =IF(MAX(H12:H14)>B3,1,0).',
    ],
    workbook: CONCENTRATION,
    edgeCases: [{ B3: 0.6 }, { B3: 0.35 }],
    mistakes: [
      {
        label: 'Concentration is measured by value, not by the number of properties: a fund with one huge San Diego asset is concentrated even if most of its buildings are elsewhere.',
        category: 'concept',
        cells: {
          H6: '=COUNTIF($C$6:$C$13,F6)/8',
          H7: '=COUNTIF($C$6:$C$13,F7)/8',
          H8: '=COUNTIF($C$6:$C$13,F8)/8',
          H9: '=COUNTIF($C$6:$C$13,F9)/8',
        },
      },
      {
        label: 'The guideline is a share of fund value: compare the largest market SHARE with it, not the dollar value.',
        category: 'units',
        cells: { H17: '=IF(MAX(G12:G14)>B3,1,0)' },
      },
      {
        label: 'Check every market, not just San Diego: the flag asks whether ANY market is over the guideline.',
        category: 'incomplete',
        cells: { H17: '=IF(H13>B3,1,0)' },
      },
    ],
    explanation:
      'Shares of value are how a portfolio manager sees risk. Apartments and San Diego dominate this fund, and a single asset can be a large slice on its own. When a market is over the guideline the fix is a portfolio decision (sell or stop buying there), even if every asset in it is performing well.',
  },
  {
    id: 'asset-management-portfolio-grid-fund-leverage',
    type: 'grid',
    level: 2,
    topic: 'asset-management-portfolio',
    title: 'Fund leverage from core to value-add',
    prompt:
      'Show what fund-level leverage does to the same portfolio at four loan-to-value ratios (illustrative): the return on equity in a good year and in a bad year, and the swing between them. Then a 1/0 cell for whether leverage raises the good-year return at all. Levered return = (unlevered return - LTV x cost of debt) / (1 - LTV).',
    tags: ['fund leverage', 'levered return', 'risk', 'portfolio management'],
    estMinutes: 6,
    hints: [
      'Each column uses its own LTV from row 7, and the same returns and cost of debt from B3:B5.',
      'Anchor the inputs ($B$3, $B$5) and the LTV row (B$7) so one formula fills right.',
      'B8: =($B$3-B$7*$B$5)/(1-B$7). B12: =IF(B3>B5,1,0).',
    ],
    workbook: LEVERAGE,
    edgeCases: [{ B3: 0.045 }],
    mistakes: [
      {
        label: 'Leverage formula without dividing by (1 - LTV): that is the result per dollar of property, but the equity is only (1 - LTV) of it.',
        category: 'wrong-base',
        cells: { B8: '=$B$3-B$7*$B$5', C8: '=$B$3-C$7*$B$5', D8: '=$B$3-D$7*$B$5', E8: '=$B$3-E$7*$B$5' },
      },
      {
        label: 'The interest is owed in a bad year too: take LTV x cost of debt off before dividing by (1 - LTV).',
        category: 'omitted',
        cells: { B9: '=$B$4/(1-B$7)', C9: '=$B$4/(1-C$7)', D9: '=$B$4/(1-D$7)', E9: '=$B$4/(1-E$7)' },
      },
      {
        label: 'Leverage helps only when the properties earn more than the debt costs. Compare the unlevered return with the cost of debt, not with zero.',
        category: 'concept',
        cells: { B12: '=IF(B3>0,1,0)' },
      },
    ],
    explanation:
      'Leverage magnifies the gap between what the properties earn and what the debt costs, in both directions. The swing row shows the price: the higher the LTV, the further apart the good and bad years. That is why core funds keep leverage low and value-add funds, which accept the swing, borrow more; setting the fund’s leverage is the portfolio manager’s call.',
  },

  // ---------------------------------------------------------------- explain
  {
    id: 'asset-management-portfolio-explain-diversified',
    type: 'explain',
    level: 2,
    topic: 'asset-management-portfolio',
    title: 'Twenty buildings, one submarket',
    prompt:
      'A sponsor’s pitch says its fund is “well diversified: twenty apartment communities, more than 4,000 units”. All twenty are in Mission Valley and Kearny Mesa, and most were built in the same decade. As the portfolio manager of an investor considering the fund, explain whether it is diversified, and what you would measure.',
    tags: ['diversification', 'concentration', 'portfolio management'],
    estMinutes: 3,
    hints: ['What single event could hurt all twenty at once?', 'Count by value and by exposure, not by buildings.'],
    rubric: [
      'Number of properties is not diversification: twenty buildings exposed to the same risks behave like one.',
      'Names the shared exposures: one property type, one submarket (local jobs, new supply, rent control or tax changes), one vintage (the same capital needs at the same time).',
      'Measures concentration by value: shares by property type, by market and submarket, by vintage, and the largest asset’s share.',
      'Also considers tenant or employer concentration and lease expiries, where relevant.',
      'Concludes it is a concentrated bet on one submarket, which may be fine if that is what the investor wants, but should not be sold as diversified.',
    ],
    model:
      'It is not diversified. Twenty apartment communities in two neighbouring submarkets share the same local economy, the same new supply and the same rules, and buildings of one vintage need roofs and systems replaced at about the same time. I would measure the shares of value by property type, market and submarket, and vintage, plus the largest asset’s share. This fund is a concentrated bet on central San Diego apartments: a legitimate strategy if that is what an investor wants, but not diversification.',
    trap: 'Counting properties or units. Diversification is about exposures, measured by value, and many buildings can share one exposure.',
  },
]);
