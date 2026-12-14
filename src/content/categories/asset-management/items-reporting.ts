/**
 * Asset & Portfolio Management: investor reporting (subtopic asset-management-reporting).
 * What a quarterly report contains (performance vs. budget, leasing, capital projects, debt, valuation, outlook),
 * same-store comparisons, reconciling NOI to distributions, and clear, honest commentary. Illustrative figures.
 * Worked examples: am-ex-same-store and am-ex-noi-to-distributions in spec-data.ts.
 */
import { across, fill, given, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ G12: NOI to distributions

const QUARTERS = ['B', 'C', 'D', 'E'];
const NOI = [1180000, 1205000, 1230000, 1240000];
const CAPEX: [number, number, number][] = [
  [140000, 80000, 220000],
  [210000, 120000, 300000],
  [95000, 60000, 160000],
  [120000, 70000, 180000],
];
const RESERVES: [number, number, number][] = [
  [60000, 40000, 80000],
  [60000, 40000, 80000],
  [-80000, -120000, -40000],
  [60000, 40000, 80000],
];
const distCells: Record<string, ReturnType<typeof input>> = {};
QUARTERS.forEach((c, i) => {
  distCells[`${c}5`] = input(NOI[i], 'usd', [NOI[i] - 80000, NOI[i] + 60000, 5000]);
  distCells[`${c}6`] = input(CAPEX[i][0], 'usd', [CAPEX[i][1], CAPEX[i][2], 5000]);
  distCells[`${c}7`] = input(610000, 'usd', [590000, 630000, 5000]);
  distCells[`${c}8`] = input(RESERVES[i][0], 'usd', [RESERVES[i][1], RESERVES[i][2], 5000]);
});

const DISTRIBUTIONS = {
  sheets: [
    sheet(
      'Distributions',
      {
        A1: title('From NOI to distributions: a 160-unit Carlsbad apartment community, by quarter (illustrative)'),
        A3: label('Equity invested'),
        B3: input(38000000, 'usd', [34000000, 42000000, 500000]),
        B4: header('Q1'),
        C4: header('Q2'),
        D4: header('Q3'),
        E4: header('Q4'),
        F4: header('Year'),
        A5: label('Net operating income'),
        A6: label('Capital spending'),
        A7: label('Debt service (interest and principal)'),
        A8: label('Deposit to reserves (a release is negative)'),
        ...distCells,
        F5: given('=SUM(B5:E5)', 'usd'),
        F6: given('=SUM(B6:E6)', 'usd'),
        F7: given('=SUM(B7:E7)', 'usd'),
        F8: given('=SUM(B8:E8)', 'usd'),
        A10: label('Cash flow before debt service'),
        ...across('B10', 4, target('=B5-B6', 'usd')),
        F10: target('=SUM(B10:E10)', 'usd'),
        A11: label('Cash flow after debt service'),
        ...across('B11', 4, target('=B10-B7', 'usd')),
        F11: target('=SUM(B11:E11)', 'usd'),
        A12: total('Distributable cash'),
        ...across('B12', 4, target('=B11-B8', 'usd', { bold: true, border: 'top' })),
        F12: target('=SUM(B12:E12)', 'usd', { bold: true, border: 'top' }),
        A13: label('Distribution yield on equity, annualised'),
        ...across('B13', 4, target('=B12*4/$B$3', 'pct1')),
        F13: target('=F12/B3', 'pct1'),
        A14: label('Distributable cash as a share of NOI'),
        ...across('B14', 4, target('=B12/B5', 'pct1')),
        F14: target('=F12/F5', 'pct1'),
        A16: note('Costs are entered as positive amounts and subtracted. Illustrative figures.'),
      },
      { A: 330, B: 115, C: 115, D: 115, E: 115, F: 125 },
    ),
  ],
};

export const ITEMS = categoryItems('asset-management', [
  // ---------------------------------------------------------------- concepts
  {
    id: 'asset-management-reporting-order-quarterly-cycle',
    type: 'order',
    level: 2,
    topic: 'asset-management-reporting',
    title: 'From month-end close to the investor report',
    prompt:
      'A fund owns twelve properties, each run by a third-party property manager. Put the steps of the quarterly reporting cycle in order, from the property manager closing the books to the report reaching investors.',
    tags: ['investor reporting', 'quarterly report', 'property management', 'asset management', 'portfolio management'],
    estMinutes: 1.5,
    hints: ['The numbers are checked before anyone writes about them, and each property is finished before the fund is put together.'],
    lines: [
      'Each property manager closes the quarter’s books and sends its financial package: income statement, rent roll and variance notes',
      'The asset manager reviews each package: recomputes the variances, challenges the explanations and asks for corrections',
      'The asset manager updates each property’s reforecast and writes its section: performance against budget, leasing, capital projects, debt and outlook',
      'The portfolio team combines the properties, computes same-store and fund-level figures, and reconciles NOI to distributions',
      'Senior management reviews the draft and the fund’s accountants confirm the figures tie to the fund’s accounts',
      'The portfolio manager sends the report to investors and answers their questions',
    ],
    trap: 'Writing the commentary before the numbers are checked. The asset manager’s review comes first, so the report explains corrected figures rather than the property manager’s draft.',
    explanation:
      'Each seat adds a layer: the property manager produces the numbers, the asset manager tests and explains them property by property, and the portfolio level adds them up into the fund’s story for investors.',
  },
  {
    id: 'asset-management-reporting-explain-noi-vs-distributions',
    type: 'explain',
    level: 2,
    topic: 'asset-management-reporting',
    title: 'NOI rose, so why did distributions fall?',
    prompt:
      'An investor emails the fund: “Your report shows NOI at our Carlsbad apartment community up on last quarter, yet our distribution went down. How can that be?” Explain how it can happen, and what the quarterly report should show so the question does not need asking.',
    tags: ['investor reporting', 'distributions', 'NOI', 'capex', 'reserves'],
    estMinutes: 3,
    hints: ['What comes off NOI before anything reaches investors?', 'Which of those can move from one quarter to the next?'],
    rubric: [
      'NOI is before capital spending, debt service and reserve deposits, so it is not the cash investors receive.',
      'A quarter with heavy capital spending (a roof, a renovation phase) cuts cash flow without touching NOI.',
      'Debt service can rise (a floating rate resetting, amortisation starting) and reserve deposits can rise, both reducing distributable cash.',
      'Distributions may also be held back deliberately to fund a planned project or to rebuild reserves.',
      'The report should reconcile NOI to distributable cash line by line, every quarter, with a sentence on anything unusual.',
    ],
    model:
      'NOI is measured before capital spending, debt service and reserve deposits, so it can rise while the cash left for investors falls. This quarter, for example, a renovation phase or a higher debt payment would do exactly that. A good report shows the walk from NOI to distributable cash each quarter and explains any line that moved, so investors can see why the distribution changed.',
    trap: 'Answering “NOI isn’t cash” and stopping there. The investor needs to know which items took the cash this quarter, and the fix is a reconciliation in every report.',
  },
  {
    id: 'asset-management-reporting-explain-honest-commentary',
    type: 'explain',
    level: 2,
    topic: 'asset-management-reporting',
    title: 'Write the commentary for a bad quarter',
    prompt:
      'A Chula Vista apartment community is behind its business plan: renovated units are leasing more slowly than projected and NOI is below budget. A colleague drafts: “The property is tracking slightly below expectations due to market conditions.” You are the asset manager. Explain what good commentary would say instead, and why it matters.',
    tags: ['investor reporting', 'commentary', 'variance', 'asset management'],
    estMinutes: 3,
    hints: ['What would an investor need to know to judge the problem?', 'Is “market conditions” the cause, or a label?'],
    rubric: [
      'States the gap in numbers: NOI against budget and the business plan, in dollars and percent.',
      'Names the specific cause (slower leasing of renovated units, at what pace and rent) rather than a general phrase.',
      'Separates what is property-specific from what is the market, with evidence for any market claim.',
      'Says what is being done about it and gives a revised forecast, including any effect on the plan or the hold.',
      'Matches the tables: the words never describe a better quarter than the numbers show, which protects the manager’s credibility.',
    ],
    model:
      'Good commentary gives the size of the miss (NOI below budget by a stated amount and percentage), the specific cause (renovated units leasing at a slower pace and lower premium than planned), and what the team is doing about it, with a revised forecast. It separates the property’s own problems from the market’s, with evidence. Investors forgive bad quarters far more readily than vague ones, and a report that softens the numbers costs the manager credibility when the next one has to correct it.',
    trap: 'Blaming “the market” without evidence, or leaving out the revised forecast. Vague commentary reads as either not knowing the cause or hiding it.',
  },

  // ---------------------------------------------------------------- calculation
  {
    id: 'asset-management-reporting-numeric-same-store',
    type: 'numeric',
    level: 2,
    topic: 'asset-management-reporting',
    title: 'Same-store NOI growth for the quarterly report',
    prompt:
      'A fund’s San Diego apartment portfolio earned NOI of {=same_prior+sold_prior|usd} last year, including {sold_prior|usd} from a Clairemont property it sold early this year. This year’s NOI is {=same_now+acquired_now|usd}, including {acquired_now|usd} from an Otay Ranch property bought in January. Every other property was owned throughout both years (illustrative). What same-store NOI growth should the report show?',
    tags: ['investor reporting', 'same-store', 'NOI growth'],
    estMinutes: 2,
    hints: ['Same store means properties owned in BOTH years. Take the sold property out of last year and the acquisition out of this year.', 'Growth is measured against last year.'],
    vars: [
      { name: 'same_prior', choices: [18400000, 21600000, 24800000], format: 'usd' },
      { name: 'growth', choices: [0.02, 0.03, 0.035, 0.045] },
      { name: 'same_now', formula: '=ROUND(same_prior*(1+growth),-3)', format: 'usd' },
      { name: 'acquired_now', choices: [1800000, 2300000, 2900000], format: 'usd' },
      { name: 'sold_prior', choices: [1200000, 1600000, 2100000], format: 'usd' },
    ],
    answer: '=same_now/same_prior-1',
    format: 'pct2',
    mistakes: [
      {
        formula: '=(same_now+acquired_now)/(same_prior+sold_prior)-1',
        label: 'That is total NOI growth. Same-store growth leaves out the property sold and the one acquired, since neither was owned in both years.',
        category: 'concept',
      },
      {
        formula: '=(same_now+acquired_now)/same_prior-1',
        label: 'The acquisition’s NOI is new money, not growth: take it out of this year’s figure too.',
        category: 'concept',
      },
      {
        formula: '=(same_now-same_prior)/same_now',
        label: 'Growth is measured against last year’s NOI, not this year’s.',
        category: 'wrong-base',
      },
    ],
    explanation:
      'Same-store NOI last year: {same_prior|usd}. This year: {=same_now+acquired_now|usd} - {acquired_now|usd} = {same_now|usd}. Growth: {same_now|usd} / {same_prior|usd} - 1 = {=same_now/same_prior-1|pct2}. The total moved by {=(same_now+acquired_now)/(same_prior+sold_prior)-1|pct2}, which mixes operations with buying and selling. Reports show both, and label which is which.',
  },

  // ---------------------------------------------------------------- sheet
  {
    id: 'asset-management-reporting-grid-noi-to-distributions',
    type: 'grid',
    level: 2,
    topic: 'asset-management-reporting',
    title: 'Reconcile NOI to distributions',
    prompt:
      'Build the reconciliation that goes in each quarterly report for a 160-unit Carlsbad apartment community (illustrative): for each quarter and the year, cash flow before debt service, cash flow after debt service, distributable cash after reserve deposits, the distribution yield on equity (annualised) and distributable cash as a share of NOI. Costs are entered as positive amounts; a release from reserves is a negative deposit.',
    tags: ['investor reporting', 'distributions', 'reconciliation', 'cash flow'],
    estMinutes: 7,
    hints: [
      'Capital spending sits below NOI but still uses cash. Then debt service, then the reserve deposit.',
      'A quarter’s cash, annualised, is x 4. The year column already holds a full year.',
      'B10: =B5-B6. B12: =B11-B8. B13: =B12*4/$B$3. F13: =F12/B3.',
    ],
    workbook: DISTRIBUTIONS,
    mistakes: [
      { label: 'Capital spending is below NOI but it still uses cash: subtract it before debt service.', category: 'omitted', cells: fill('B10', 4, '=B5', 'right') },
      { label: 'A deposit to reserves is cash set aside, not paid out: subtract it (a release, being negative, then adds back).', category: 'sign', cells: fill('B12', 4, '=B11+B8', 'right') },
      { label: 'A quarter’s cash is a quarter of a year’s: multiply by 4 to annualise the yield.', category: 'units', cells: fill('B13', 4, '=B12/$B$3', 'right') },
      { label: 'The year column already holds twelve months of cash. Do not multiply it by 4.', category: 'units', cells: { F13: '=F12*4/B3' } },
    ],
    explanation:
      'This walk from NOI to distributable cash is what lets investors see why a distribution changed. A quarter with a large capital project or a reserve deposit pays out less even when NOI rises, and a release from reserves can lift a distribution above what operations earned: the report should say so either way.',
  },

  // ---------------------------------------------------------------- document reviews
  {
    id: 'asset-management-reporting-docreview-quarterly-page',
    type: 'docreview',
    level: 2,
    topic: 'asset-management-reporting',
    title: 'Review the portfolio summary page',
    prompt:
      'You are the portfolio manager. The asset management team has drafted the summary page of the third-quarter report for the fund’s San Diego apartment portfolio (illustrative figures). Variances use + = favourable. Flag every line where the figures or the commentary are wrong or misleading.',
    tags: ['investor reporting', 'same-store', 'occupancy', 'distributions', 'portfolio management'],
    estMinutes: 5,
    hints: ['Check which properties each growth figure includes.', 'Read each claim about revenue and cash against the figures beside it.'],
    vars: [
      { name: 'same_prior', choices: [2100000, 2400000, 2700000], format: 'usd' },
      { name: 'growth', choices: [0.02, 0.025, 0.03] },
      { name: 'same_now', formula: '=ROUND(same_prior*(1+growth),-3)', format: 'usd' },
      { name: 'acq_now', choices: [600000, 750000, 900000], format: 'usd' },
      { name: 'total_now', formula: '=same_now+acq_now', format: 'usd' },
      { name: 'rev_var', choices: [-0.025, -0.035, -0.045], format: 'pct1' },
      { name: 'phys', choices: [0.95, 0.96, 0.97], format: 'pct' },
      { name: 'gap', choices: [0.05, 0.06, 0.07] },
      { name: 'econ', formula: '=phys-gap', format: 'pct' },
      { name: 'renewals', choices: [48, 56, 64] },
      { name: 'renew_inc', choices: [0.03, 0.035, 0.04], format: 'pct1' },
      { name: 'reno_done', choices: [22, 28, 34] },
      { name: 'reno_plan', choices: [60, 72] },
      { name: 'years', choices: [3, 4, 5] },
      { name: 'cash_after', choices: [780000, 860000, 940000], format: 'usd' },
      { name: 'ratio', choices: [1.15, 1.2, 1.25] },
      { name: 'dist', formula: '=ROUND(cash_after*ratio,-4)', format: 'usd' },
    ],
    document: {
      kind: 'Quarterly report',
      title: 'Third quarter: portfolio summary (draft, fictional)',
      columns: ['Item', 'The draft says'],
      lines: [
        { id: 'noi', text: 'Portfolio NOI, third quarter', cells: ['{total_now|usd}, including {acq_now|usd} from Bay Ho Apartments, acquired in the first quarter.'] },
        { id: 'same-store', text: 'Same-store NOI growth', cells: ['Up {=total_now/same_prior-1|pct1} on the third quarter of last year ({same_prior|usd}), showing strong operations.'] },
        { id: 'revenue', text: 'Rental revenue against budget', cells: ['{rev_var|pct1}, mainly from concessions on new leases at two properties.'] },
        { id: 'occupancy', text: 'Occupancy', cells: ['{phys|pct} average, which shows rental revenue is in line with plan.'] },
        { id: 'collections', text: 'Rent collected as % of potential rent at market', cells: ['{econ|pct} for the quarter.'] },
        { id: 'leasing', text: 'Leasing activity', cells: ['{renewals} renewals signed at an average increase of {renew_inc|pct1}; concessions on new leases raised to compete with new supply nearby.'] },
        { id: 'capital', text: 'Capital projects', cells: ['{reno_done} of {reno_plan} planned unit renovations completed this year; spend to date within budget.'] },
        { id: 'debt', text: 'Debt summary', cells: ['All loans fixed-rate; the next maturity is in {years} years.'] },
        { id: 'distributions', text: 'Distributions', cells: ['{dist|usd} paid to investors, against cash flow after debt service and capital spending of {cash_after|usd}.'] },
        { id: 'outlook', text: 'Outlook', cells: ['Concessions are expected to stay high until the new supply leases up; the reforecast lowers full-year NOI accordingly.'] },
      ],
    },
    issues: [
      {
        lines: ['same-store'],
        label: 'That growth includes the acquisition. Same-store NOI leaves Bay Ho out: {same_now|usd} against {same_prior|usd} is {=same_now/same_prior-1|pct1}.',
        category: 'concept',
      },
      {
        lines: ['occupancy'],
        label: 'Physical occupancy counts units, not money. Revenue is {rev_var|pct1} against budget and only {econ|pct} of potential rent was collected, so revenue is not in line with plan.',
        category: 'concept',
      },
      {
        lines: ['distributions'],
        label: 'Distributions exceed cash flow by {=dist-cash_after|usd} with no explanation. The report must say where the difference came from (reserves, a refinancing, or capital) and whether it will continue.',
        category: 'omitted',
      },
    ],
    explanation:
      'Each issue makes the quarter look better than it was: an acquisition dressed up as operating growth, unit occupancy quoted for a revenue claim the revenue line contradicts, and a distribution larger than the cash the properties produced. The revenue, leasing, capital, debt and outlook lines are consistent with one another and with the figures.',
  },
  {
    id: 'asset-management-reporting-docreview-capital-debt-valuation',
    type: 'docreview',
    level: 2,
    topic: 'asset-management-reporting',
    title: 'Review the capital, debt and valuation section',
    prompt:
      'An analyst on your team drafted the capital projects, debt and valuation section of the quarterly report for a {units}-unit Chula Vista apartment community (illustrative figures). You are the asset manager. Flag every line that is wrong or misleading.',
    tags: ['investor reporting', 'capital projects', 'debt summary', 'valuation', 'asset management'],
    estMinutes: 5,
    hints: ['Add up what each project has cost and will cost, and compare it with its budget.', 'Read the outlook against the debt facts, and check what each percentage is measured against.'],
    vars: [
      { name: 'units', choices: [180, 220, 260] },
      { name: 'roof_budget', choices: [850000, 920000, 1000000], format: 'usd' },
      { name: 'roof_spent', formula: '=ROUND(roof_budget*0.65,-3)', format: 'usd' },
      { name: 'over', choices: [0.08, 0.12, 0.15] },
      { name: 'roof_left', formula: '=ROUND(roof_budget*(1+over)-roof_spent,-3)', format: 'usd' },
      { name: 'reno_done', choices: [30, 40, 50] },
      { name: 'reno_total', formula: '=units/2' },
      { name: 'prem_uw', choices: [175, 200], format: 'usd' },
      { name: 'lift', choices: [15, 25, 35] },
      { name: 'prem_got', formula: '=prem_uw+lift', format: 'usd' },
      { name: 'club_budget', choices: [420000, 480000], format: 'usd' },
      { name: 'club_final', formula: '=ROUND(club_budget*0.96,-3)', format: 'usd' },
      { name: 'per_unit', choices: [390000, 420000] },
      { name: 'value', formula: '=ROUND(units*per_unit,-5)', format: 'usd' },
      { name: 'ltv_r', choices: [0.5, 0.55, 0.6] },
      { name: 'loan', formula: '=ROUND(value*ltv_r,-5)', format: 'usd' },
      { name: 'months', choices: [5, 7, 9] },
      { name: 'value_growth', choices: [0.03, 0.04, 0.05] },
      { name: 'value_prior', formula: '=ROUND(value/(1+value_growth),-5)', format: 'usd' },
    ],
    document: {
      kind: 'Quarterly report',
      title: 'Capital projects, debt and valuation (draft, fictional)',
      columns: ['Item', 'The draft says'],
      lines: [
        { id: 'cap-heading', text: 'Capital projects', heading: true, cells: [''] },
        { id: 'roof', text: 'Roof replacement (budget {roof_budget|usd})', cells: ['Spent {roof_spent|usd} to date; {roof_left|usd} to complete. On budget.'] },
        { id: 'reno', text: 'Unit renovations', cells: ['{reno_done} of {reno_total} complete. Average premium achieved {prem_got|usd} a month against {prem_uw|usd} underwritten: ahead of plan.'] },
        { id: 'club', text: 'Clubhouse refresh (budget {club_budget|usd})', cells: ['Complete. Final cost {club_final|usd}, {=club_budget-club_final|usd} under budget.'] },
        { id: 'debt-heading', text: 'Debt', heading: true, cells: [''] },
        { id: 'loan', text: 'Loan', cells: ['{loan|usd}, fixed rate, interest only, maturing in {months} months.'] },
        { id: 'ltv', text: 'Loan-to-value', cells: ['{=loan/value|pct1}, on the latest appraisal.'] },
        { id: 'financing', text: 'Financing outlook', cells: ['No financing activity is expected in the next twelve months.'] },
        { id: 'val-heading', text: 'Valuation', heading: true, cells: [''] },
        { id: 'value', text: 'Appraised value', cells: ['{value|usd}, up {=(value-value_prior)/value|pct1} on last quarter’s {value_prior|usd}.'] },
        { id: 'per-unit', text: 'Value per unit', cells: ['{=value/units|usd}.'] },
      ],
    },
    issues: [
      {
        lines: ['roof'],
        label: 'Spent plus to complete is {=roof_spent+roof_left|usd}, {=(roof_spent+roof_left)/roof_budget-1|pct1} over the {roof_budget|usd} budget. It is not on budget, and the overrun needs a cause and an approval.',
        category: 'arithmetic',
      },
      {
        lines: ['financing'],
        label: 'The loan matures in {months} months, so a refinancing, extension or sale must happen within the year. The outlook has to say which, and how it is being prepared.',
        category: 'concept',
      },
      {
        lines: ['value'],
        label: 'The change is divided by the new value. Against last quarter’s value it is {=(value-value_prior)/value_prior|pct1}.',
        category: 'wrong-base',
      },
    ],
    explanation:
      'A report section is checked the same way as a variance report: add up what it implies and read each sentence against the facts beside it. Here a project over budget is called on budget, a loan maturing within the year is ignored in the outlook, and a percentage uses the wrong base. The renovation, clubhouse, loan, loan-to-value and per-unit lines are correct.',
  },
]);
