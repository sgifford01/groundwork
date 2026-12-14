/** Debt & Capital Markets: lender sizing. Every rate, ratio and test threshold is illustrative or a term of a fictional loan. */
import { input, label, note, sheet, target, title } from '../../build';
import { categoryItems } from '../define';

const TOPIC = 'capital-markets-sizing';

/** Permanent loan sizing: the lowest of three tests, and which one binds. */
const SIZING = {
  sheets: [
    sheet(
      'Sizing',
      {
        A1: title('Permanent loan sizing (illustrative)'),
        A3: label('Underwritten NOI'),
        B3: input(2400000, 'usd', [2000000, 2800000, 50000]),
        A4: label('Appraised value'),
        B4: input(40000000, 'usd', [34000000, 46000000, 1000000]),
        A5: label('Maximum LTV'),
        B5: input(0.65, 'pct', [0.55, 0.7, 0.05]),
        A6: label('Minimum DSCR'),
        B6: input(1.25, 'num2', [1.2, 1.4, 0.05]),
        A7: label('Loan interest rate'),
        B7: input(0.065, 'pct2', [0.05, 0.075, 0.0025]),
        A8: label('Amortisation (years)'),
        B8: input(30, 'int', [25, 30, 5]),
        A9: label('Minimum debt yield'),
        B9: input(0.09, 'pct1', [0.075, 0.1, 0.005]),
        A11: label('Largest annual debt service'),
        B11: target('=B3/B6', 'usd'),
        A12: label('Loan by LTV'),
        B12: target('=B4*B5', 'usd'),
        A13: label('Loan by DSCR'),
        B13: target('=PV(B7/12,B8*12,-B11/12)', 'usd'),
        A14: label('Loan by debt yield'),
        B14: target('=B3/B9', 'usd'),
        A15: label('Loan offered'),
        B15: target('=MIN(B12:B14)', 'usd'),
        A16: label('Binding test (1 = LTV, 2 = DSCR, 3 = debt yield)'),
        B16: target('=MATCH(B15,B12:B14,0)', 'int'),
        A18: note('The lender lends the smallest of the three. The loan by DSCR is the loan whose monthly payments total the largest annual debt service.'),
      },
      { A: 330, B: 130 },
    ),
  ],
};

const SIZING_EDGE = [
  { B3: 2400000, B4: 36000000, B5: 0.65, B6: 1.25, B7: 0.065, B9: 0.09 }, // LTV binds
  { B3: 2400000, B4: 40000000, B5: 0.65, B6: 1.25, B7: 0.065, B9: 0.09 }, // DSCR binds
  { B3: 2400000, B4: 40000000, B5: 0.65, B6: 1.2, B7: 0.05, B9: 0.1 }, // debt yield binds
];

/** Construction loan sizing: lesser of LTC and LTV on completed value, equity first, interest reserve estimate. */
const CONSTRUCTION = {
  sheets: [
    sheet(
      'Construction',
      {
        A1: title('Construction loan sizing (illustrative)'),
        A3: label('Total project cost'),
        B3: input(50000000, 'usd', [46000000, 60000000, 1000000]),
        A4: label('Maximum loan-to-cost'),
        B4: input(0.65, 'pct', [0.6, 0.7, 0.05]),
        A5: label('Value on completion'),
        B5: input(62000000, 'usd', [54000000, 72000000, 1000000]),
        A6: label('Maximum LTV on completed value'),
        B6: input(0.55, 'pct', [0.5, 0.6, 0.05]),
        A7: label('Interest rate'),
        B7: input(0.08, 'pct2', [0.07, 0.095, 0.0025]),
        A8: label('Months of interest (build and lease-up)'),
        B8: input(24, 'int', [18, 30, 6]),
        A9: label('Average share of the loan drawn'),
        B9: input(0.55, 'pct', [0.5, 0.6, 0.05]),
        A11: label('Loan by LTC'),
        B11: target('=B3*B4', 'usd'),
        A12: label('Loan by LTV'),
        B12: target('=B5*B6', 'usd'),
        A13: label('Construction loan'),
        B13: target('=MIN(B11:B12)', 'usd'),
        A14: label('Equity required (funded first)'),
        B14: target('=B3-B13', 'usd'),
        A15: label('Equity as a share of cost'),
        B15: target('=B14/B3', 'pct1'),
        A16: label('Average loan balance'),
        B16: target('=B13*B9', 'usd'),
        A17: label('Interest reserve estimate'),
        B17: target('=B16*B7*B8/12', 'usd'),
        A18: label('Reserve as a share of the loan'),
        B18: target('=B17/B13', 'pct1'),
        A20: note('A quick estimate: average balance x rate x months ÷ 12. A full model draws month by month. The reserve is part of project cost in practice; it is shown on its own here.'),
      },
      { A: 330, B: 130 },
    ),
  ],
};

const CONSTRUCTION_EDGE = [
  { B3: 60000000, B4: 0.7, B5: 54000000, B6: 0.5 }, // LTV binds
  { B3: 46000000, B4: 0.6, B5: 72000000, B6: 0.6 }, // LTC binds
];

export const ITEMS = categoryItems('capital-markets', [
  {
    id: 'capital-markets-sizing-flashcard-four-tests',
    type: 'flashcard',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Why lenders use four tests',
    prompt: 'Name the four ratios a lender sizes a loan on, say what each protects against, and say which one sets the loan amount.',
    tags: ['LTV', 'LTC', 'DSCR', 'debt yield', 'sizing'],
    estMinutes: 0.5,
    answer:
      'LTV (loan / value) protects against a fall in value. LTC (loan / total cost) makes a construction borrower put in real equity. DSCR (NOI / annual debt service) protects against income that cannot pay the loan. Debt yield (NOI / loan) protects against a loan that only works because rates are low, since it ignores the rate. The lender lends the smallest result of its tests, so the binding test is whichever gives the lowest loan.',
    explanation:
      'Each test fixes a different weakness. Value can be inflated by a low cap rate, DSCR can be flattered by a low rate or a long interest-only period, and cost can be padded. Using all of them, and lending the lowest, is how a lender stays safe whichever assumption turns out to be wrong.',
  },
  {
    id: 'capital-markets-sizing-mcq-rates-rise',
    type: 'mcq',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'What a rate rise does to the three tests',
    prompt:
      'A lender sizes a permanent loan on LTV, DSCR and debt yield (illustrative terms). Between the quote and the closing the interest rate rises by one percentage point. Which statement is right?',
    tags: ['DSCR', 'debt yield', 'LTV', 'rates', 'sizing'],
    estMinutes: 1.5,
    hints: ['Which of the three tests uses the interest rate at all?', 'A higher rate means a higher payment on the same loan.'],
    correct: {
      text: 'The loan by DSCR gets smaller, because the same NOI supports a smaller loan at a higher rate. The loans by LTV and by debt yield do not use the rate, so they do not change.',
    },
    distractors: [
      { text: 'All three loans get smaller, because every test depends on the cost of money.', why: 'LTV is a share of value and debt yield is NOI divided by the loan. Neither contains the interest rate.', category: 'concept' },
      { text: 'The loan by debt yield gets smaller, which is why lenders like that test.', why: 'Lenders like debt yield precisely because the rate is not in it: it does not move when rates do.', category: 'concept' },
      { text: 'No loan changes: the rate affects the payment, not the amount the lender will lend.', why: 'The DSCR test caps the payment, so a higher rate lowers the loan that payment can carry.', category: 'concept' },
    ],
    explanation:
      'The DSCR loan is the loan whose payment equals NOI / minimum DSCR, so it falls when the rate rises. A deal that was limited by LTV can become limited by DSCR, and that is the usual way a rate rise cuts proceeds.',
  },
  {
    id: 'capital-markets-sizing-numeric-dscr-loan',
    type: 'numeric',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'The loan the DSCR test allows',
    prompt:
      'A Kearny Mesa apartment building has underwritten NOI of {noi|usd}. A lender requires a debt service coverage ratio of at least {dscr|num2} on a loan at {rate|pct2}, amortising over {amort} years with monthly payments (all terms illustrative). What is the largest loan the DSCR test allows?',
    tags: ['DSCR', 'PV', 'loan sizing', 'amortisation'],
    estMinutes: 3,
    hints: [
      'DSCR = NOI / annual debt service, so the largest annual payment is NOI divided by the DSCR.',
      'A loan is the present value of its payments. Use monthly payments and a monthly rate.',
      'PV(rate/12, years × 12, -payment per month).',
    ],
    vars: [
      { name: 'noi', min: 2000000, max: 3000000, step: 50000, format: 'usd' },
      { name: 'dscr', choices: [1.2, 1.25, 1.3, 1.35], format: 'num2' },
      { name: 'rate', choices: [0.055, 0.06, 0.065, 0.07], format: 'pct2' },
      { name: 'amort', choices: [25, 30] },
    ],
    answer: '=PV(rate/12,amort*12,-noi/dscr/12)',
    format: 'usd',
    mistakes: [
      { formula: '=PV(rate,amort*12,-noi/dscr/12)', label: 'The payments are monthly, so the rate must be monthly too: divide the annual rate by 12.', category: 'units' },
      { formula: '=PV(rate/12,amort*12,-noi*dscr/12)', label: 'The payment is NOI divided by the required coverage, not multiplied by it: the lender wants NOI to exceed the payment.', category: 'arithmetic' },
      { formula: '=noi/dscr/rate', label: 'That treats the loan as interest-only and ignores principal. An amortising payment includes principal, so it supports a smaller loan.', category: 'concept' },
      { formula: '=PV(rate/12,amort,-noi/dscr/12)', label: 'The number of payments is years × 12, not years.', category: 'units' },
    ],
    explanation:
      'The largest annual debt service is {noi|usd} / {dscr|num2} = {=noi/dscr|usd}, or {=noi/dscr/12|usd} a month. The loan whose {=amort*12} monthly payments at {rate|pct2} equal that is {=PV(rate/12,amort*12,-noi/dscr/12)|usd}. The lender may still lend less if LTV or debt yield gives a smaller number.',
  },
  {
    id: 'capital-markets-sizing-numeric-in-place-noi',
    type: 'numeric',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Debt yield on the NOI the lender will accept',
    prompt:
      'The sponsor of a Clairemont apartment building shows a pro forma NOI of {=inplace*(1+uplift)|usd} after planned rent increases, but the building earns {inplace|usd} today. The lender sizes on in-place NOI and requires a debt yield of at least {min_dy|pct1} (illustrative). What is the largest loan the debt yield test allows?',
    tags: ['debt yield', 'in-place NOI', 'underwritten NOI', 'sizing'],
    estMinutes: 2,
    hints: ['Which NOI does the lender trust: what the building earns, or what the sponsor expects it to earn?', 'Debt yield = NOI / loan, so loan = NOI / debt yield.'],
    vars: [
      { name: 'inplace', min: 1800000, max: 2600000, step: 50000, format: 'usd' },
      { name: 'uplift', choices: [0.08, 0.12, 0.15], format: 'pct' },
      { name: 'min_dy', choices: [0.08, 0.085, 0.09, 0.095], format: 'pct1' },
    ],
    answer: '=inplace/min_dy',
    format: 'usd',
    mistakes: [
      { formula: '=inplace*(1+uplift)/min_dy', label: 'A lender sizes on income the building earns, not the sponsor’s pro forma. Use the in-place NOI.', category: 'wrong-base' },
      { formula: '=inplace*min_dy', label: 'Debt yield is NOI divided by the loan, so the loan is NOI divided by the yield, not multiplied.', category: 'arithmetic' },
      { formula: '=inplace/(min_dy*100)', label: 'The yield is already a decimal. Do not divide by 100 again.', category: 'units' },
    ],
    explanation:
      '{inplace|usd} / {min_dy|pct1} = {=inplace/min_dy|usd}. Using the pro forma would give {=inplace*(1+uplift)/min_dy|usd}, which is {=inplace*uplift/min_dy|usd} more than the lender will lend. Debt yield does not depend on the interest rate, so rates cannot move this answer.',
  },
  {
    id: 'capital-markets-sizing-grid-three-tests',
    type: 'grid',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Size a permanent loan on three tests',
    prompt:
      'A lender sizes a permanent loan on a Rancho Bernardo apartment community (illustrative terms). Compute the largest annual debt service the NOI supports, the loan by LTV, by DSCR (monthly payments over the amortisation period) and by debt yield, the loan offered, and which test binds.',
    tags: ['loan sizing', 'PV', 'MIN', 'MATCH', 'DSCR', 'debt yield'],
    estMinutes: 9,
    hints: [
      'The largest payment is NOI divided by the minimum DSCR.',
      'The loan by DSCR is the present value of that payment: PV(rate/12, years × 12, -payment/12).',
      'The lender takes the lowest loan: MIN. MATCH finds which of the three cells it came from.',
    ],
    workbook: SIZING,
    edgeCases: SIZING_EDGE,
    mistakes: [
      { label: 'The payment limit is NOI divided by the required coverage. Multiplying makes it larger than NOI.', category: 'arithmetic', cells: { B11: '=B3*B6' } },
      { label: 'The loan by DSCR uses monthly payments, so the rate is divided by 12 and the periods are years × 12.', category: 'units', cells: { B13: '=PV(B7,B8*12,-B11/12)' } },
      { label: 'Debt yield is NOI / loan, so the loan is NOI / debt yield.', category: 'arithmetic', cells: { B14: '=B3*B9' } },
      { label: 'A lender lends the lowest of its tests, not the highest.', category: 'concept', cells: { B15: '=MAX(B12:B14)' } },
      { label: 'The binding test is the one that gives the smallest loan, not the largest.', category: 'concept', cells: { B16: '=MATCH(MAX(B12:B14),B12:B14,0)' } },
    ],
    explanation:
      'Each test answers a different worry, and the smallest loan satisfies all of them. Change the inputs and watch the binding test move: a lower value makes LTV bind, a lower rate lets DSCR lend more until debt yield or LTV takes over, and a higher required debt yield cuts the loan whatever the rate.',
  },
  {
    id: 'capital-markets-sizing-grid-construction-loan',
    type: 'grid',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Size a construction loan and its interest reserve',
    prompt:
      'A construction lender sizes a loan on a Barrio Logan apartment project to the lesser of loan-to-cost and loan-to-value on the completed project (illustrative terms). Compute both loans, the loan, the equity that goes in first, the average balance, a quick estimate of the interest reserve and the reserve as a share of the loan.',
    tags: ['construction loan', 'LTC', 'LTV', 'interest reserve', 'MIN'],
    estMinutes: 8,
    hints: [
      'Two loans, two bases: cost for LTC, completed value for LTV. Take the lower.',
      'Equity is what the loan does not cover, measured against cost.',
      'Reserve estimate = average balance × rate × months / 12, with the average balance a share of the loan.',
    ],
    workbook: CONSTRUCTION,
    edgeCases: CONSTRUCTION_EDGE,
    mistakes: [
      { label: 'The lender lends the lesser of the two tests, so use MIN.', category: 'concept', cells: { B13: '=MAX(B11:B12)' } },
      { label: 'Equity is the cost the loan does not fund, not the completed value less the loan.', category: 'wrong-base', cells: { B14: '=B5-B13' } },
      { label: 'The loan is drawn gradually, so interest accrues on an average balance, not on the full commitment.', category: 'concept', cells: { B17: '=B13*B7*B8/12' } },
      { label: 'The rate is annual and the period is in months, so divide the months by 12.', category: 'units', cells: { B17: '=B16*B7*B8' } },
    ],
    explanation:
      'The construction loan is limited by whichever test is tighter, and the equity goes in first, which is why lenders can accept the risk of an unfinished building. The reserve is only an estimate: a full model draws the loan month by month, but the average-balance shortcut is close enough to check a budget.',
  },
  {
    id: 'capital-markets-sizing-errorhunt-sizing-sheet',
    type: 'errorhunt',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Fix the loan sizing sheet',
    prompt:
      'A colleague built this three-test sizing sheet for a permanent loan (illustrative terms). The lender lends the smallest of its tests and the DSCR loan uses monthly payments. Three cells are wrong. Find them and fix them.',
    tags: ['loan sizing', 'error hunt', 'PV', 'DSCR'],
    estMinutes: 5,
    hints: ['Does the loan offered look like the lowest of the three? Is the DSCR loan far too small?', 'One problem is the payment limit, one the DSCR loan and one the loan offered.'],
    workbook: SIZING,
    edgeCases: SIZING_EDGE,
    bugs: [
      { label: 'The largest payment is NOI divided by the required DSCR, not multiplied.', category: 'arithmetic', cells: { B11: '=B3*B6' } },
      { label: 'The loan by DSCR uses monthly payments: divide the rate by 12 and use years × 12 periods.', category: 'units', cells: { B13: '=PV(B7,B8*12,-B11/12)' } },
      { label: 'A lender lends the lowest of its tests. MAX offers the highest loan, which the other tests would reject.', category: 'concept', cells: { B15: '=MAX(B12:B14)' } },
    ],
    explanation:
      'Three classic sizing errors: a coverage ratio applied the wrong way round, an annual rate inside a monthly calculation, and the highest test taken in place of the lowest. A sizing sheet is checked by asking whether the loan offered passes every test at the same time.',
  },
  {
    id: 'capital-markets-sizing-gonogo-lender-tests',
    type: 'gonogo',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Does the loan request pass the lender’s tests?',
    prompt:
      'A sponsor asks a lender for a loan on a Point Loma apartment building valued at {value|usd} (illustrative). The loan request is {ltv_req|pct} of value on a 30-year amortising loan at {rate|pct2}, and the building earns {cap|pct2} of its value as NOI. The lender requires an LTV of no more than 65%, a DSCR of at least 1.25 and a debt yield of at least 9.0% (hypothetical terms). Judge each test, then make the call.',
    tags: ['loan sizing', 'go/no-go', 'LTV', 'DSCR', 'debt yield'],
    estMinutes: 2.5,
    vars: [
      { name: 'value', choices: [40000000, 45000000, 50000000], format: 'usd' },
      { name: 'ltv_req', choices: [0.6, 0.64, 0.68], format: 'pct' },
      { name: 'rate', choices: [0.06, 0.065, 0.07], format: 'pct2' },
      { name: 'cap', choices: [0.055, 0.06, 0.065, 0.07], format: 'pct2' },
      { name: 'loan', formula: '=value*ltv_req', format: 'usd' },
      { name: 'noi', formula: '=value*cap', format: 'usd' },
      { name: 'service', formula: '=-PMT(rate/12,360,loan)*12', format: 'usd' },
    ],
    metrics: [
      { label: 'Loan-to-value', value: '=loan/value', format: 'pct1' },
      { label: 'Debt service coverage', value: '=noi/service', format: 'num2' },
      { label: 'Debt yield', value: '=noi/loan', format: 'pct2' },
    ],
    criteria: [
      { label: 'LTV of no more than 65%', pass: '=loan/value<=0.65', note: '{loan|usd} on {value|usd} is {=loan/value|pct1}.' },
      { label: 'DSCR of at least 1.25', pass: '=noi/service>=1.25', note: 'NOI of {noi|usd} over annual debt service of {service|usd} is {=noi/service|num2}.' },
      { label: 'Debt yield of at least 9.0%', pass: '=noi/loan>=0.09', note: 'NOI of {noi|usd} over a loan of {loan|usd} is {=noi/loan|pct2}.' },
    ],
    hints: ['Take the tests one at a time. A loan must pass every one.'],
    explanation:
      'A loan is sized to the tightest test, so a request that fails any one has to shrink. The useful answer to a No-go is the size that would pass: the lowest of the three loans. A lender who sees a request above that line is likely to counter with a smaller loan rather than decline.',
  },
]);
