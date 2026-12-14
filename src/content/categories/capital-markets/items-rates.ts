/** Debt & Capital Markets: SOFR, spreads and caps. Rate levels are illustrative; the SOFR description was checked (BUILD_SPEC section 11). */
import { across, fill, given, header, input, label, note, sheet, target, title } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-12-14';
const SOFR_PAGE = 'https://www.newyorkfed.org/markets/reference-rates/sofr';
const TOPIC = 'capital-markets-rates';

/** Floor and cap together, four years. */
const FLOOR_CAP = {
  sheets: [
    sheet(
      'Rates',
      {
        A1: title('Floating-rate loan with a floor and a cap (illustrative)'),
        A3: label('Loan balance (interest only)'),
        B3: input(30000000, 'usd', [15000000, 45000000, 1000000]),
        A4: label('Spread over SOFR'),
        B4: input(0.03, 'pct2', [0.025, 0.04, 0.0025]),
        A5: label('Index floor (on SOFR)'),
        B5: input(0.03, 'pct2', [0.02, 0.035, 0.0025]),
        A6: label('Cap strike (on SOFR)'),
        B6: input(0.045, 'pct2', [0.04, 0.055, 0.0025]),
        B8: header('Year 1'),
        C8: header('Year 2'),
        D8: header('Year 3'),
        E8: header('Year 4'),
        A9: label('SOFR (illustrative path)'),
        B9: input(0.026, 'pct2', [0.015, 0.07, 0.0025]),
        C9: input(0.038, 'pct2', [0.015, 0.07, 0.0025]),
        D9: input(0.052, 'pct2', [0.015, 0.07, 0.0025]),
        E9: input(0.048, 'pct2', [0.015, 0.07, 0.0025]),
        A11: label('Index after the floor'),
        ...across('B11', 4, target('=MAX(B9,$B$5)', 'pct2', { allowConstant: true })),
        A12: label('All-in rate charged by the lender'),
        ...across('B12', 4, target('=B11+$B$4', 'pct2')),
        A13: label('Interest paid to the lender'),
        ...across('B13', 4, target('=$B$3*B12', 'usd')),
        A14: label('Paid by the cap provider'),
        ...across('B14', 4, target('=MAX(0,B9-$B$6)*$B$3', 'usd', { allowConstant: true })),
        A15: label('Net interest cost'),
        ...across('B15', 4, target('=B13-B14', 'usd')),
        A16: label('Net rate'),
        ...across('B16', 4, target('=B15/$B$3', 'pct2')),
        A18: note('The floor protects the lender: the index used is never below it. The cap protects the borrower: the cap provider pays when SOFR is above the strike.'),
      },
      { A: 280, B: 110, C: 110, D: 110, E: 110 },
    ),
  ],
};

/** Predict 1: interest on a floating loan whose index is above the floor. */
const FLAT = {
  sheets: [
    sheet(
      'Interest',
      {
        A1: title('One year of interest (illustrative)'),
        A3: label('Loan balance'),
        B3: input(30000000, 'usd', [15000000, 45000000, 1000000]),
        A4: label('SOFR'),
        B4: input(0.045, 'pct2', [0.04, 0.055, 0.0025]),
        A5: label('Index floor'),
        B5: input(0.025, 'pct2', [0.02, 0.03, 0.0025]),
        A6: label('Spread'),
        B6: input(0.03, 'pct2', [0.025, 0.04, 0.0025]),
        A8: label('All-in rate'),
        B8: given('=MAX(B4,B5)+B6', 'pct2'),
        A9: label('Annual interest'),
        B9: given('=B3*B8', 'usd'),
      },
      { A: 220, B: 130 },
    ),
  ],
};

/** Predict 2: a cap, with SOFR above the strike. */
const CAPPED = {
  sheets: [
    sheet(
      'Cap',
      {
        A1: title('One year with a cap (illustrative)'),
        A3: label('Loan balance'),
        B3: input(30000000, 'usd', [15000000, 45000000, 1000000]),
        A4: label('SOFR for the year'),
        B4: input(0.057, 'pct2', [0.055, 0.06, 0.0025]),
        A5: label('Cap strike'),
        B5: input(0.042, 'pct2', [0.04, 0.045, 0.0025]),
        A6: label('Spread'),
        B6: input(0.03, 'pct2', [0.025, 0.04, 0.0025]),
        A8: label('Interest paid to the lender'),
        B8: given('=B3*(B4+B6)', 'usd'),
        A9: label('Paid by the cap provider'),
        B9: given('=MAX(0,B4-B5)*B3', 'usd'),
        A10: label('Net interest cost'),
        B10: given('=B8-B9', 'usd'),
      },
      { A: 240, B: 130 },
    ),
  ],
};

export const ITEMS = categoryItems('capital-markets', [
  {
    id: 'capital-markets-rates-flashcard-sofr',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    verifiedAsOf: CHECKED,
    sourceUrl: SOFR_PAGE,
    title: 'What SOFR is',
    prompt: 'What is SOFR, who publishes it, and why does a floating-rate loan quote a spread over it? (Federal Reserve Bank of New York, checked December 2026.)',
    tags: ['SOFR', 'index', 'spread', 'floating rate'],
    estMinutes: 0.5,
    answer:
      'SOFR, the Secured Overnight Financing Rate, is a broad measure of the cost of borrowing cash overnight when the loan is secured by Treasury securities. The Federal Reserve Bank of New York publishes it each business day, calculated from overnight repurchase-agreement transactions. A floating-rate loan charges SOFR (the index, which moves) plus a fixed spread (the lender’s margin for credit risk and profit), quoted in basis points: 100 basis points is 1%.',
    explanation:
      'The index is the part nobody negotiates; the spread is what the lender and borrower agree. When the index moves, the borrower’s payment moves with it, which is the risk a cap insures against.',
  },
  {
    id: 'capital-markets-rates-mcq-cap-premium',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'When is the cost of a rate cap paid?',
    prompt: 'A borrower buys an interest rate cap for a floating-rate loan. SOFR never rises above the strike during the loan. What did the cap cost the borrower?',
    tags: ['rate cap', 'premium', 'hedging'],
    estMinutes: 1,
    hints: ['A cap is insurance. When do you pay for insurance?'],
    correct: { text: 'The premium, paid up front when the cap was bought, even though the cap never paid out.' },
    distractors: [
      { text: 'Nothing: a cap costs money only in years it pays out.', why: 'A cap is bought for a premium at the start. Like insurance, the premium is lost if the event never happens.', category: 'concept' },
      { text: 'The premium, but refunded at the end if the cap never paid out.', why: 'There is no refund for an unused cap. The premium buys protection during the term.', category: 'concept' },
      { text: 'A higher spread, charged by the lender each year.', why: 'The cap is bought from a third party, not from the lender, and its premium is separate from the spread.', category: 'concept' },
    ],
    explanation:
      'A cap is an option the borrower buys: the premium is paid up front and is a real cost of the loan, whether or not SOFR ever rises above the strike. Lenders often require a cap on floating-rate loans because a sharp rise in rates could stop the property covering its payments. A swap (fixing the rate by exchanging floating payments for fixed ones) does a similar job in a different way.',
  },
  {
    id: 'capital-markets-rates-numeric-floored-interest',
    type: 'numeric',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'A year of interest when SOFR is below the floor',
    prompt:
      'A {loan|usd} floating-rate loan charges SOFR plus {bps} basis points, with a SOFR floor of {floor|pct2}. SOFR averages {sofr|pct2} over the year (illustrative). How much interest does the borrower pay for the year? (Interest only.)',
    tags: ['SOFR', 'index floor', 'basis points', 'interest'],
    estMinutes: 2,
    hints: ['Which is used for the index: SOFR or the floor?', 'Rate = MAX(SOFR, floor) + bps / 10,000. Interest = loan × rate.'],
    vars: [
      { name: 'loan', min: 15000000, max: 40000000, step: 1000000, format: 'usd' },
      { name: 'bps', choices: [275, 300, 350, 400] },
      { name: 'floor', choices: [0.03, 0.035, 0.04], format: 'pct2' },
      { name: 'sofr', choices: [0.02, 0.0225, 0.025], format: 'pct2' },
    ],
    answer: '=loan*(MAX(sofr,floor)+bps/10000)',
    format: 'usd',
    mistakes: [
      { formula: '=loan*(sofr+bps/10000)', label: 'SOFR is below the floor, so the floor is the index used. A floor is a minimum: use the HIGHER of the two (MAX), not SOFR alone or the lower one.', category: 'omitted' },
      { formula: '=loan*MAX(sofr,floor)', label: 'The spread is added on top of the index. Basis points divided by 10,000 is the spread as a rate.', category: 'omitted' },
      { formula: '=loan*(MAX(sofr,floor)+bps/100)', label: '100 basis points is 1%, so bps ÷ 10,000 is the rate (300 bps is 0.03). Dividing by 100 overstates it a hundredfold.', category: 'units' },
    ],
    explanation:
      'The floored index is {floor|pct2}, because SOFR at {sofr|pct2} is below it. All-in rate = {floor|pct2} + {=bps/10000|pct2} = {=MAX(sofr,floor)+bps/10000|pct2}. Interest = {loan|usd} × {=MAX(sofr,floor)+bps/10000|pct2} = {=loan*(MAX(sofr,floor)+bps/10000)|usd}.',
  },
  {
    id: 'capital-markets-rates-grid-floor-and-cap',
    type: 'grid',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'A loan with both a floor and a cap',
    prompt:
      'A bridge loan charges SOFR plus a spread, with an index floor. The borrower also bought a rate cap. For each year compute the index after the floor, the all-in rate the lender charges, the interest paid to the lender, what the cap provider pays, the borrower’s net interest cost and the net rate. (The SOFR path is illustrative, not a forecast.)',
    tags: ['SOFR', 'floor', 'rate cap', 'MAX'],
    estMinutes: 8,
    hints: [
      'The floor sets a minimum on the index: MAX(SOFR, floor). The spread is added after.',
      'The cap pays only when SOFR is above the strike: MAX(0, SOFR - strike) × balance. The strike is compared with SOFR, not the all-in rate.',
      'Net cost = interest paid to the lender - the cap payment.',
    ],
    workbook: FLOOR_CAP,
    edgeCases: [
      { B9: 0.015, C9: 0.02, D9: 0.06, E9: 0.07 },
      { B5: 0.035, B6: 0.04, B9: 0.02, C9: 0.037, D9: 0.045, E9: 0.0675 },
      { B9: 0.07, C9: 0.065, D9: 0.015, E9: 0.02 },
    ],
    mistakes: [
      { label: 'A floor is a minimum, so the index is the HIGHER of SOFR and the floor. MIN would turn it into a cap.', category: 'concept', cells: fill('B11', 4, '=MIN(B9,$B$5)') },
      { label: 'The index cannot fall below the floor. Using SOFR as it is ignores the minimum the lender is owed.', category: 'omitted', cells: fill('B11', 4, '=B9') },
      { label: 'The strike is compared with SOFR, not with the all-in rate (which already includes the spread).', category: 'wrong-base', cells: fill('B14', 4, '=MAX(0,B12-$B$6)*$B$3') },
      { label: 'The cap payment comes off the borrower’s cost; adding it makes the cost bigger instead of smaller.', category: 'sign', cells: fill('B15', 4, '=B13+B14') },
    ],
    explanation:
      'The floor and the cap work on different sides. The floor guarantees the lender a minimum index, so the borrower’s rate cannot fall below floor plus spread. The cap pays the borrower whenever SOFR climbs above the strike. With both, the borrower’s rate is bounded below by the lender and above by the cap provider, but it still pays the cap’s premium up front (not modelled).',
  },
  {
    id: 'capital-markets-rates-predict-sofr-rise',
    type: 'predict',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'SOFR rises one percentage point',
    prompt: 'A floating-rate loan, with an index floor, spread and balance as shown. SOFR is above the floor. Look at the year’s interest.',
    tags: ['SOFR', 'floating rate', 'sensitivity'],
    estMinutes: 2,
    hints: ['Is SOFR above or below the floor? Which one drives the rate?', 'The change in interest is the rise in the rate relative to the whole rate, not to SOFR alone.'],
    workbook: FLAT,
    output: { cell: 'B9', label: 'Annual interest', format: 'usd' },
    shock: { cell: 'B4', label: 'SOFR rises one percentage point', add: 0.01 },
    measure: 'pct',
    explanation:
      'SOFR is above the floor, so the rise passes straight through: the all-in rate climbs one point on top of SOFR plus the spread, which together are a larger number. That is a rise of roughly a tenth to a sixth of the interest. It is more than one percent and well short of a doubling, because the spread does not move.',
    trap: 'A one point rise is not a one percent rise in interest. The rate is SOFR plus the spread, so one point is a double-digit share of the whole rate; and it is not as large as the share of SOFR, because the spread does not move.',
  },
  {
    id: 'capital-markets-rates-predict-cap-strike',
    type: 'predict',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'A cap with a looser strike',
    prompt: 'A borrower bought a rate cap. SOFR for the year is above the strike. Look at the borrower’s net interest cost.',
    tags: ['rate cap', 'strike', 'sensitivity'],
    estMinutes: 2,
    hints: ['With a cap, the net rate behaves as if SOFR stopped at the strike.', 'What happens to that stopping point if the strike moves above where SOFR actually is?'],
    workbook: CAPPED,
    output: { cell: 'B10', label: 'Net interest cost', format: 'usd' },
    shock: { cell: 'B5', label: 'The cap strike is set two points higher', add: 0.02 },
    measure: 'pct',
    explanation:
      'With the original strike, the borrower’s net rate is the strike plus the spread. Moving the strike two points up lifts it above SOFR for the year, so the cap pays nothing and the borrower pays the full SOFR plus spread. The net cost rises by the gap between SOFR and the old strike, a modest percentage of the whole cost: a looser cap protects less, though it costs less to buy.',
    trap: 'The strike does not move the lender’s interest at all: the lender is still owed SOFR plus the spread. Only the cap payment shrinks, and it cannot shrink below zero, so the rise stops at the gap between SOFR and the old strike.',
  },
]);
