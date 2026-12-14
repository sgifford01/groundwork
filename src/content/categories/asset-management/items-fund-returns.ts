/**
 * Asset & Portfolio Management: fund returns and benchmarks (subtopic asset-management-fund-returns).
 * Asset-level vs. fund-level return, gross vs. net, the fee and promote at fund level (a one-year
 * simplification), income vs. appreciation return, time-weighted vs. money-weighted return as concepts,
 * and what the NCREIF Property Index and the NFI-ODCE measure.
 *
 * Real-world facts (checked 2026-12-14 at ncreif.org, recorded in section 11 of BUILD_SPEC.md):
 * NCREIF's Data, Index and Products Guide (2026) describes the NPI as a quarterly index of property-level
 * returns on operating properties acquired at least in part for tax-exempt institutions and held in a
 * fiduciary environment, each property weighted by market value, with leveraged properties included but all
 * returns reported unleveraged, and a sold property entering at its actual sale price rather than its
 * appraised value. It describes the NFI-ODCE as a capitalization-weighted, gross of fees, time-weighted index
 * of open-end diversified core equity funds, with equal-weighted and net of fee figures also published, and
 * inclusion rules that cap leverage and require diversification. NCREIF's NFI-ODCE release for the third
 * quarter of 2026 says its returns measure fund-level performance and so reflect leverage and cash.
 * No index level or return is stated anywhere.
 * Worked examples: am-ex-gross-net, am-ex-fund-leverage and am-ex-income-appreciation in spec-data.ts.
 */
import { header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const NCREIF_GUIDE = 'https://ncreif.org/__static/jdj5jdewjenkzertexy1sktwwwu4mzvx/NCREIF-Data-and-Products-Guide-2026.pdf';
const ODCE_RELEASE = 'https://ncreif.org/__static/jdj5jdewjepns3jknxbot2lvsy5hugpx/NFI-ODCE-Press-Release-for-3Q2026.pdf';

// ------------------------------------------------------------------ G14: from the asset return to the investor's net return

const GROSS_NET = {
  sheets: [
    sheet(
      'Returns',
      {
        A1: title('From property return to investor return: one year of a closed-end fund (illustrative)'),
        A3: label('Investor capital (the fund’s equity)'),
        B3: input(100000000, 'usd', [80000000, 150000000, 5000000]),
        A4: label('Unlevered return on the fund’s properties (asset level)'),
        B4: input(0.085, 'pct1', [0.065, 0.095, 0.0025]),
        A5: label('Fund loan-to-value'),
        B5: input(0.35, 'pct', [0.2, 0.45, 0.05]),
        A6: label('Cost of the fund’s debt'),
        B6: input(0.05, 'pct2', [0.045, 0.06, 0.0025]),
        A7: label('Management fee (% of investor capital a year)'),
        B7: input(0.0125, 'pct2', [0.01, 0.015, 0.0025]),
        A8: label('Preferred return'),
        B8: input(0.08, 'pct1', [0.07, 0.09, 0.005]),
        A9: label('Manager’s share of profit above the pref (promote)'),
        B9: input(0.2, 'pct', [0.15, 0.25, 0.05]),
        A11: header('Fund level', 'left'),
        A12: label('Gross return on the fund’s equity (levered)'),
        B12: target('=(B4-B5*B6)/(1-B5)', 'pct2'),
        A13: label('Gross profit'),
        B13: target('=B3*B12', 'usd'),
        A14: label('Management fee'),
        B14: target('=B3*B7', 'usd'),
        A15: label('Profit after the fee'),
        B15: target('=B13-B14', 'usd'),
        A16: label('Promote (none unless profit after the fee beats the pref)'),
        B16: target('=MAX(0,B15-B3*B8)*B9', 'usd'),
        A17: total('Net profit to investors'),
        B17: target('=B15-B16', 'usd', { bold: true, border: 'top' }),
        A18: total('Net return to investors'),
        B18: target('=B17/B3', 'pct2', { bold: true }),
        A20: header('The bridge', 'left'),
        A21: label('Added by fund leverage (gross fund return - asset return)'),
        B21: target('=B12-B4', 'pct2'),
        A22: label('Taken by the fee and promote (gross - net)'),
        B22: target('=B12-B18', 'pct2'),
        A24: note('A one-year simplification: real funds compute the promote over the fund’s life. Illustrative terms.'),
      },
      { A: 440, B: 130 },
    ),
  ],
};

export const ITEMS = categoryItems('asset-management', [
  // ---------------------------------------------------------------- benchmarks (verified)
  {
    id: 'asset-management-fund-returns-flashcard-npi',
    type: 'flashcard',
    level: 2,
    topic: 'asset-management-fund-returns',
    verifiedAsOf: '2026-12-14',
    sourceUrl: NCREIF_GUIDE,
    title: 'What the NCREIF Property Index measures',
    prompt: 'What does the NCREIF Property Index (NPI) measure, and why can a fund’s own return not be compared with it directly?',
    tags: ['NCREIF', 'NPI', 'benchmark', 'unlevered return', 'portfolio management'],
    estMinutes: 0.5,
    answer:
      'According to NCREIF’s Data, Index and Products Guide (checked December 2026), the NPI is a quarterly index of property-level returns on operating properties acquired, at least in part, on behalf of tax-exempt institutions and held in a fiduciary environment. Each property’s return is weighted by its market value, and although some properties carry debt, all returns are reported on an unleveraged basis. Values come mainly from appraisals; when a property sells, its actual sale price is used instead. A fund’s return is at the equity level: it includes the fund’s leverage, its cash and its fees, so it must be de-levered (or compared with a fund-level index) before it can be set against the NPI.',
    explanation:
      'The NPI answers “how did institutional property itself perform, before debt?”. It is a measure of what comparable properties earned, not a target, and it says nothing about any one manager’s leverage or costs.',
  },
  {
    id: 'asset-management-fund-returns-flashcard-odce',
    type: 'flashcard',
    level: 2,
    topic: 'asset-management-fund-returns',
    verifiedAsOf: '2026-12-14',
    sourceUrl: ODCE_RELEASE,
    title: 'What the NFI-ODCE is',
    prompt: 'What is the NFI-ODCE, and how does it differ from the NCREIF Property Index?',
    tags: ['NCREIF', 'ODCE', 'benchmark', 'open-end fund', 'portfolio management'],
    estMinutes: 0.5,
    answer:
      'The NCREIF Fund Index, Open End Diversified Core Equity, is an index of FUNDS, not properties: open-end funds following a diversified core strategy. NCREIF describes it as capitalization-weighted, gross of fees and time-weighted, and it also publishes equal-weighted and net of fee figures. Its returns measure fund-level performance, so they reflect the funds’ leverage and their cash (NCREIF’s ODCE release, checked December 2026), and its inclusion rules cap leverage and require diversification by property type and region. The NPI, by contrast, measures unlevered returns property by property. A core open-end fund is usually compared with the ODCE, gross with gross or net with net.',
    explanation:
      'Choosing the benchmark is choosing what counts as like for like. A levered fund will beat an unlevered property index in good years and trail it in bad ones for reasons that have nothing to do with skill.',
  },
  {
    id: 'asset-management-fund-returns-mcq-time-vs-money-weighted',
    type: 'mcq',
    level: 2,
    topic: 'asset-management-fund-returns',
    verifiedAsOf: '2026-12-14',
    sourceUrl: NCREIF_GUIDE,
    title: 'Time-weighted or money-weighted?',
    prompt:
      'A closed-end value-add fund’s manager decides when to call investors’ capital and when to sell and send money back. An investor wants a return that measures the manager’s skill at investing AND at timing that money. Which measure fits best?',
    tags: ['time-weighted return', 'money-weighted return', 'IRR', 'closed-end fund', 'fund returns'],
    estMinutes: 1.5,
    hints: ['Who controls when money goes in and out of this fund?', 'One measure strips out the effect of the timing of cash flows; the other is built on it.'],
    correct: { text: 'A money-weighted return: the IRR of the investor’s actual contributions and distributions' },
    distractors: [
      {
        text: 'A time-weighted return, chain-linking each quarter’s return',
        why: 'A time-weighted return deliberately removes the effect of when money went in and out. That suits an open-end fund, where investors choose the timing, but here the manager chooses it and the investor wants that judged too.',
        category: 'concept',
      },
      {
        text: 'The average of the fund’s annual returns',
        why: 'A simple average ignores both compounding and how much money was at work in each year, so it measures neither skill nor timing properly.',
        category: 'concept',
      },
      {
        text: 'The NCREIF Property Index return over the same years',
        why: 'That is a benchmark for comparison, not a measure of this fund’s own return.',
        category: 'concept',
      },
    ],
    explanation:
      'A money-weighted return (an IRR on the investor’s cash flows) gives more weight to periods when more money was invested, so it rewards a manager who calls capital before a strong period and returns it before a weak one. A time-weighted return compounds the period returns and ignores the size and timing of flows, which is why open-end fund indices use it: NCREIF’s guide (checked December 2026) describes the NFI-ODCE as a time-weighted index. Closed-end funds are judged on IRR and the equity multiple.',
  },

  // ---------------------------------------------------------------- calculation
  {
    id: 'asset-management-fund-returns-numeric-income-appreciation',
    type: 'numeric',
    level: 2,
    topic: 'asset-management-fund-returns',
    title: 'Income and appreciation return for the year',
    prompt:
      'A Kearny Mesa industrial building (illustrative) was valued at {begin|usd} at the start of the year and {end|usd} at the end. It earned NOI of {noi|usd} during the year, and the owner spent {capex|usd} on a new roof and loading docks. Using a simple one-year version (income return = NOI / beginning value; appreciation return = (ending value - beginning value - capital spending) / beginning value), what was the property’s total unlevered return?',
    tags: ['income return', 'appreciation return', 'total return', 'unlevered return'],
    estMinutes: 2,
    hints: [
      'Total return = income return + appreciation return, both on the beginning value.',
      'Part of the rise in value was bought with the capital spending, so it is not a gain.',
    ],
    vars: [
      { name: 'begin', choices: [48000000, 52000000, 56000000], format: 'usd' },
      { name: 'yield_rate', choices: [0.045, 0.05] },
      { name: 'growth', choices: [0.02, 0.03, 0.04] },
      { name: 'capex_rate', choices: [0.008, 0.012, 0.016] },
      { name: 'noi', formula: '=begin*yield_rate', format: 'usd' },
      { name: 'capex', formula: '=begin*capex_rate', format: 'usd' },
      { name: 'end', formula: '=begin*(1+growth+capex_rate)', format: 'usd' },
    ],
    answer: '=(noi+end-begin-capex)/begin',
    format: 'pct2',
    mistakes: [
      {
        formula: '=(noi+end-begin)/begin',
        label: 'The owner paid for part of that rise in value. Take the capital spending off before counting it as appreciation.',
        category: 'omitted',
      },
      {
        formula: '=(end-begin-capex)/begin',
        label: 'That is only the appreciation return. The total adds the income return, NOI / beginning value.',
        category: 'incomplete',
      },
      {
        formula: '=(noi+end-begin-capex)/end',
        label: 'Returns are measured on the value at the START of the period, the money that was at work.',
        category: 'wrong-base',
      },
    ],
    explanation:
      'Income return: {noi|usd} / {begin|usd} = {=noi/begin|pct2}. Appreciation: ({end|usd} - {begin|usd} - {capex|usd}) / {begin|usd} = {=(end-begin-capex)/begin|pct2}. Total: {=(noi+end-begin-capex)/begin|pct2}. This is an asset-level, unlevered return; the fund’s investors see it only after the fund’s leverage, fees and promote. Index providers use more detailed formulas (adjusting the base for cash flows during the period), but the idea is the same.',
  },

  // ---------------------------------------------------------------- sheet
  {
    id: 'asset-management-fund-returns-grid-gross-to-net',
    type: 'grid',
    level: 2,
    topic: 'asset-management-fund-returns',
    title: 'From the asset return to the investor’s net return',
    prompt:
      'Walk one year of a closed-end fund (illustrative terms) from the properties’ unlevered return to what investors keep. First the gross return on the fund’s equity after fund leverage, then gross profit, the management fee on investor capital, the promote (the manager’s share of profit after the fee ABOVE the preferred return, and nothing if there is none) and the net return. Finish with the bridge: what leverage added and what the fee and promote took.',
    tags: ['gross return', 'net return', 'promote', 'management fee', 'fund leverage', 'MAX'],
    estMinutes: 7,
    hints: [
      'Fund leverage comes first: the interest on the debt comes off the return before it is scaled up to the equity. Then everything is in dollars of investor capital.',
      'The promote only exists above the pref, and it can never be negative: think about the MAX function.',
      'B12: =(B4-B5*B6)/(1-B5). B16: =MAX(0,B15-B3*B8)*B9. B18: =B17/B3.',
    ],
    workbook: GROSS_NET,
    edgeCases: [{ B4: 0.05 }, { B4: 0.095, B5: 0.45, B6: 0.045 }],
    mistakes: [
      {
        label: 'Leverage formula without dividing by (1 - LTV): that is per dollar of property, but the investors’ equity is only (1 - LTV) of it.',
        category: 'wrong-base',
        cells: { B12: '=B4-B5*B6' },
      },
      {
        label: 'The management fee is a percentage of investor capital, charged whatever the profit, not a share of the profit.',
        category: 'wrong-base',
        cells: { B14: '=B13*B7' },
      },
      {
        label: 'The promote is a share of profit ABOVE the preferred return only. Investors keep everything up to the pref.',
        category: 'concept',
        cells: { B16: '=B15*B9' },
      },
      {
        label: 'Below the pref there is no promote, not a negative one: wrap the excess in MAX(0, ...).',
        category: 'function',
        cells: { B16: '=(B15-B3*B8)*B9' },
      },
    ],
    explanation:
      'Three returns sit on one property portfolio: the asset-level unlevered return, the fund’s gross return after leverage, and the investors’ net return after the fee and promote. Leverage can lift the gross well above the asset return in a good year; the fee is charged regardless, and the promote takes a share only when the fund clears the pref. Investors earn the net figure, which is the one to compare with their targets.',
  },

  // ---------------------------------------------------------------- document review
  {
    id: 'asset-management-fund-returns-docreview-fact-sheet',
    type: 'docreview',
    level: 2,
    topic: 'asset-management-fund-returns',
    verifiedAsOf: '2026-12-14',
    sourceUrl: NCREIF_GUIDE,
    title: 'Review a fund fact sheet',
    prompt:
      'A placement agent sends you the fact sheet of an open-end core-plus fund (fictional, with illustrative figures) that your pension plan is considering. You are on the plan’s portfolio management team. Flag every line that is misleading. (Background, from NCREIF’s guide, checked December 2026: the NCREIF Property Index reports property returns on an unleveraged basis; the NFI-ODCE is a fund-level index, gross of fees.)',
    tags: ['fact sheet', 'gross return', 'net return', 'benchmark', 'diversification', 'portfolio management'],
    estMinutes: 5,
    hints: ['Which return do investors actually keep?', 'Is each comparison like for like, and does each description match the numbers?'],
    vars: [
      { name: 'props', choices: [16, 18, 22] },
      { name: 'apt_share', choices: [0.74, 0.78, 0.82], format: 'pct' },
      { name: 'sd_share', choices: [0.8, 0.84, 0.88], format: 'pct' },
      { name: 'ltv', choices: [0.3, 0.35], format: 'pct' },
      { name: 'gross', choices: [0.092, 0.098, 0.104], format: 'pct1' },
      { name: 'drag', choices: [0.018, 0.021, 0.024] },
      { name: 'inc', choices: [0.045, 0.048, 0.051], format: 'pct1' },
      { name: 'dist_yield', choices: [0.038, 0.041], format: 'pct1' },
      { name: 'target_net', choices: [0.07, 0.08], format: 'pct1' },
    ],
    document: {
      kind: 'Fund fact sheet',
      title: 'Harbor Core-Plus Fund: fact sheet (fictional)',
      columns: ['Item', 'The fact sheet says'],
      lines: [
        { id: 'overview', text: 'Fund overview', heading: true, cells: [''] },
        { id: 'strategy', text: 'Strategy', cells: ['Core-plus, open-end. Stabilised apartments and industrial property with some leasing upside.'] },
        { id: 'holdings', text: 'Holdings', cells: ['{props} properties: {apt_share|pct} of value in apartments and {sd_share|pct} in San Diego County. A broadly diversified portfolio.'] },
        { id: 'leverage', text: 'Fund leverage', cells: ['{ltv|pct} loan-to-value, at the fund level.'] },
        { id: 'performance', text: 'Performance, last twelve months', heading: true, cells: [''] },
        { id: 'gross', text: 'Total return, gross of fees', cells: ['{gross|pct1}'] },
        { id: 'split', text: 'Of which: income / appreciation', cells: ['{inc|pct1} / {=gross-inc|pct1}'] },
        { id: 'net', text: 'Total return, net of fees and promote', cells: ['{=gross-drag|pct1}'] },
        { id: 'headline', text: 'Headline', cells: ['Investors earned {gross|pct1} this year, ahead of the {target_net|pct1} net target.'] },
        { id: 'benchmark', text: 'Benchmark', cells: ['Beat the NCREIF Property Index in each of the last three years, proof of superior asset management.'] },
        { id: 'distributions', text: 'Distribution yield', cells: ['{dist_yield|pct1} a year on net asset value, paid quarterly from operating cash flow.'] },
        { id: 'target', text: 'Target return', cells: ['{target_net|pct1} net a year over a market cycle (the fund’s own target, illustrative).'] },
      ],
    },
    issues: [
      {
        lines: ['holdings'],
        label: '{apt_share|pct} in one property type and {sd_share|pct} in one county is a concentrated portfolio, however many properties it holds. “Broadly diversified” misdescribes it.',
        category: 'concept',
      },
      {
        lines: ['headline'],
        label: 'Investors keep the NET return, {=gross-drag|pct1}, not the gross {gross|pct1}. A net target must be compared with the net return.',
        category: 'concept',
      },
      {
        lines: ['benchmark'],
        label: 'The NPI is an unlevered, property-level index; this fund’s return carries {ltv|pct} leverage, so beating it in rising years may be leverage, not skill. Compare with a fund-level index such as the NFI-ODCE, gross with gross, or de-lever the fund’s return.',
        category: 'wrong-base',
      },
    ],
    explanation:
      'A fact sheet is marketing, so test each claim the way a portfolio manager would: shares of value, not property counts; net returns, not gross; and benchmarks that match the fund’s leverage and fee basis. The strategy, leverage, gross, income and appreciation split, net, distribution and target lines are consistent with one another.',
  },
]);
