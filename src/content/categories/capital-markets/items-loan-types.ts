/** Debt & Capital Markets: loan types. Rates and terms are illustrative; the agency description was checked (BUILD_SPEC section 11). */
import { fill, header, input, label, note, sheet, target, title } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-12-14';
const FREDDIE_MF = 'https://mf.freddiemac.com/';

const TOPIC = 'capital-markets-loan-types';

const QUOTES = {
  sheets: [
    sheet(
      'Quotes',
      {
        A1: title('Three loan quotes (illustrative)'),
        B3: header('Lender A'),
        C3: header('Lender B'),
        D3: header('Lender C'),
        A4: label('Loan amount'),
        B4: input(24000000, 'usd', [18000000, 32000000, 1000000]),
        C4: input(26000000, 'usd', [18000000, 32000000, 1000000]),
        D4: input(25000000, 'usd', [18000000, 32000000, 1000000]),
        A5: label('Interest rate (fixed)'),
        B5: input(0.0725, 'pct2', [0.055, 0.085, 0.0025]),
        C5: input(0.065, 'pct2', [0.055, 0.085, 0.0025]),
        D5: input(0.07, 'pct2', [0.055, 0.085, 0.0025]),
        A6: label('Origination fee (% of loan)'),
        B6: input(0.01, 'pct2', [0.005, 0.015, 0.0025]),
        C6: input(0.005, 'pct2', [0.005, 0.015, 0.0025]),
        D6: input(0.01, 'pct2', [0.005, 0.015, 0.0025]),
        A7: label('Term (years)'),
        B7: input(3, 'int', [2, 5, 1]),
        C7: input(10, 'int', [7, 10, 1]),
        D7: input(5, 'int', [3, 7, 1]),
        A8: label('Payment type'),
        B8: input('IO', 'text', { choices: ['IO', 'Amortising'] }),
        C8: input('Amortising', 'text', { choices: ['IO', 'Amortising'] }),
        D8: input('IO', 'text', { choices: ['IO', 'Amortising'] }),
        A9: label('Amortisation (years, if amortising)'),
        B9: input(30, 'int', [25, 30, 5]),
        C9: input(30, 'int', [25, 30, 5]),
        D9: input(30, 'int', [25, 30, 5]),
        A11: label('Annual debt service'),
        ...Object.fromEntries(
          ['B', 'C', 'D'].map((c) => [`${c}11`, target(`=IF(${c}8="IO",${c}4*${c}5,-PMT(${c}5/12,${c}9*12,${c}4)*12)`, 'usd')]),
        ),
        A12: label('Upfront fee'),
        ...Object.fromEntries(['B', 'C', 'D'].map((c) => [`${c}12`, target(`=${c}4*${c}6`, 'usd')])),
        A13: label('Net proceeds'),
        ...Object.fromEntries(['B', 'C', 'D'].map((c) => [`${c}13`, target(`=${c}4-${c}12`, 'usd')])),
        A14: label('All-in annual cost (% of loan)'),
        ...Object.fromEntries(['B', 'C', 'D'].map((c) => [`${c}14`, target(`=${c}5+${c}6/${c}7`, 'pct2')])),
        A15: label('All-in annual cost ($)'),
        ...Object.fromEntries(['B', 'C', 'D'].map((c) => [`${c}15`, target(`=${c}14*${c}4`, 'usd')])),
        A17: note('Annual debt service is everything paid to the lender in a year, principal included. The all-in cost is the interest rate plus the fee spread over the term.'),
      },
      { A: 280, B: 120, C: 120, D: 120 },
    ),
  ],
};

export const ITEMS = categoryItems('capital-markets', [
  {
    id: 'capital-markets-loan-types-flashcard-four-products',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    verifiedAsOf: CHECKED,
    sourceUrl: FREDDIE_MF,
    title: 'Construction, bridge, permanent and agency loans',
    prompt: 'In one line each: what are a construction loan, a bridge loan, a permanent loan and an agency loan?',
    tags: ['construction loan', 'bridge loan', 'permanent loan', 'agency'],
    estMinutes: 0.5,
    answer:
      'Construction loan: funds building, drawn in stages as work is done, floating rate, short term, usually repaid from a permanent loan or a sale. Bridge loan: short-term, usually floating-rate money for a property in transition (renovation or lease-up) with extension options, repaid by a refinance or a sale. Permanent loan: long-term loan on a stabilised property, usually fixed-rate and amortising, 5 to 10 years. Agency loan: a multifamily permanent loan made through a lender that sells it to, or is backed by, a government-sponsored enterprise; Freddie Mac’s multifamily site (checked December 2026) describes its financing of apartment properties through its network of approved lenders.',
    explanation:
      'The loan follows the business plan: building (construction), repositioning (bridge), holding a finished property (permanent). Agency is a source of permanent multifamily debt rather than a separate stage. Terms of any particular programme change, so read the lender’s own guide before relying on one.',
  },
  {
    id: 'capital-markets-loan-types-flashcard-who-lends',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Who lends on real estate',
    prompt: 'Name four kinds of commercial real estate lender and what each is typically known for.',
    tags: ['banks', 'debt funds', 'life companies', 'CMBS'],
    estMinutes: 0.5,
    answer:
      'Banks: construction and shorter loans, often with recourse and a relationship attached. Debt funds: higher-priced, flexible bridge and transitional loans on properties a bank would not lend on yet. Life insurance companies: long-term, fixed-rate loans on stabilised, high-quality properties at moderate leverage. CMBS lenders: make fixed-rate, usually non-recourse loans that are pooled and sold to bond investors, so the loan is standardised and hard to change later.',
    explanation:
      'These are tendencies, not rules, and each lender’s appetite moves with its own funding. A rough guide to who to call: the lower the risk of the property, the cheaper and longer the money.',
  },
  {
    id: 'capital-markets-loan-types-mcq-bridge-fit',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Which loan fits a lease-up plan?',
    prompt:
      'A buyer is acquiring an apartment building of {units} units in City Heights that is {occ|pct} occupied. The plan is a 12-month renovation and lease-up, then a sale or a refinance. Which loan fits the plan best?',
    tags: ['bridge loan', 'business plan', 'loan types'],
    estMinutes: 1,
    hints: ['Is the property stabilised today? A long fixed-rate loan assumes it is.'],
    vars: [
      { name: 'units', choices: [64, 72, 90, 110] },
      { name: 'occ', choices: [0.6, 0.65, 0.7], format: 'pct' },
    ],
    correct: { text: 'A floating-rate bridge loan with extension options and a reserve for renovation costs.' },
    distractors: [
      { text: 'A 10-year fixed-rate permanent loan sized on today’s NOI.', why: 'Today’s NOI is low because the building is partly empty, so the loan would be small, and a long fixed-rate loan usually carries a heavy prepayment cost when the plan ends in a refinance or sale.', category: 'concept' },
      { text: 'A ground-up construction loan.', why: 'Nothing is being built. A construction loan funds new construction, drawn against a budget.', category: 'concept' },
      { text: 'No debt: transitional properties cannot be financed.', why: 'Transitional properties are exactly what bridge lenders finance, at a higher price than a permanent loan.', category: 'concept' },
    ],
    explanation:
      'A bridge loan is built for a property that is not yet stabilised: it lends on the plan rather than only on today’s income, runs for a short term with extension options, and is repaid when the property is stabilised and refinanced or sold.',
  },
  {
    id: 'capital-markets-loan-types-mcq-interest-only',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'What an interest-only loan leaves at maturity',
    prompt:
      'A {term}-year loan of {loan|usd} is interest-only for the whole term. At maturity, how much principal is still owed?',
    tags: ['interest-only', 'amortisation', 'balloon', 'term sheet'],
    estMinutes: 1,
    hints: ['Interest-only means no principal is paid back during the period.'],
    vars: [
      { name: 'term', choices: [3, 5, 7, 10] },
      { name: 'loan', min: 15000000, max: 40000000, step: 1000000, format: 'usd' },
    ],
    correct: { formula: '=loan' },
    distractors: [
      { formula: '=loan*(1-term/30)', why: 'That is what an amortising loan would leave. An interest-only loan pays no principal at all.', category: 'concept' },
      { formula: '=loan/2', why: 'Nothing was repaid, so nothing is deducted. Half is a guess with no mechanism behind it.', category: 'concept' },
      { formula: '=0', why: 'The payments covered interest only. The whole balance falls due at maturity as a balloon payment.', category: 'concept' },
    ],
    format: 'usd',
    explanation:
      'Interest-only payments are lower, but the full {loan|usd} is due at maturity, so the loan has to be refinanced, sold or repaid from cash. Lower payments are not a cheaper loan: they defer the principal.',
  },
  {
    id: 'capital-markets-loan-types-mcq-construction-interest',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Interest on a construction loan',
    prompt:
      'A construction lender commits {commit|usd}, to be drawn as the building goes up. In month 6, {drawn|usd} has been drawn. On what balance does the lender charge interest for that month?',
    tags: ['construction loan', 'draws', 'interest'],
    estMinutes: 1,
    hints: ['Would you pay interest on money you have not received?'],
    vars: [
      { name: 'commit', min: 20000000, max: 40000000, step: 1000000, format: 'usd' },
      { name: 'drawn', formula: '=commit*0.35', format: 'usd' },
    ],
    correct: { formula: '=drawn' },
    distractors: [
      { formula: '=commit', why: 'Interest runs only on money actually advanced. Charging on the commitment would make the borrower pay for undrawn funds (a lender may charge a separate fee on the unused part, which is not interest).', category: 'concept' },
      { formula: '=drawn/2', why: 'Averages are used to estimate a whole project, not to bill a month. The balance outstanding is what accrues interest.', category: 'concept' },
      { formula: '=commit-drawn', why: 'This is the money still available to draw: no interest accrues on it.', category: 'wrong-base' },
    ],
    format: 'usd',
    explanation:
      'A construction loan is drawn in stages, so interest accrues on a rising balance, here {drawn|usd} of the {commit|usd} commitment. This is why the interest reserve is estimated on an average balance rather than the full loan.',
  },
  {
    id: 'capital-markets-loan-types-numeric-bridge-cost',
    type: 'numeric',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Total cost of a bridge loan with its extension',
    prompt:
      'A {loan|usd} bridge loan has a two-year term and one 12-month extension. Interest is {rate|pct2} a year on the full balance (assume the rate stays put; illustrative). The lender charges an origination fee of {orig|pct2} at closing and a fee of {ext|pct2} to exercise the extension. The borrower uses the extension. What is the total of interest and fees over all three years? (Assume interest only and no prepayment.)',
    tags: ['bridge loan', 'fees', 'extension option', 'interest-only'],
    estMinutes: 2,
    hints: ['List the cost lines: three years of interest, plus the fee at closing, plus the fee when the extension is used.', 'Total = loan × (rate × 3 + origination fee + extension fee).'],
    vars: [
      { name: 'loan', min: 15000000, max: 35000000, step: 1000000, format: 'usd' },
      { name: 'rate', choices: [0.0725, 0.0775, 0.0825, 0.0875], format: 'pct2' },
      { name: 'orig', choices: [0.0075, 0.01, 0.0125], format: 'pct2' },
      { name: 'ext', choices: [0.0025, 0.005], format: 'pct2' },
    ],
    answer: '=loan*(rate*3+orig+ext)',
    format: 'usd',
    mistakes: [
      { formula: '=loan*(rate*3+orig)', label: 'The extension has its own fee, paid when it is exercised.', category: 'omitted' },
      { formula: '=loan*(rate*3+ext)', label: 'The origination fee is paid at closing, on top of interest and the extension fee.', category: 'omitted' },
      { formula: '=loan*(rate*2+orig+ext)', label: 'The extension adds a third year of interest, not just a fee.', category: 'timing' },
      { formula: '=loan*(rate+orig+ext)', label: 'Interest is charged every year: three years of interest, not one.', category: 'units' },
    ],
    explanation:
      'Interest over three years = {loan|usd} × {rate|pct2} × 3 = {=loan*rate*3|usd}. Fees = {=loan*(orig+ext)|usd}. Total = {=loan*(rate*3+orig+ext)|usd}. Fees are easy to overlook beside interest, and an extension costs both a fee and another year of carry.',
  },
  {
    id: 'capital-markets-loan-types-grid-compare-quotes',
    type: 'grid',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Compare three loan quotes',
    prompt:
      'Three lenders quoted the same property (all figures illustrative). For each quote compute the annual debt service (interest only, or a monthly-payment loan amortising over the amortisation period), the upfront fee, the net proceeds after the fee, the all-in annual cost as a percentage of the loan (rate plus the fee spread evenly over the term) and that cost in dollars.',
    tags: ['loan quotes', 'PMT', 'fees', 'all-in cost', 'IF'],
    estMinutes: 8,
    hints: [
      'Test the payment type first: IF(type = "IO", loan × rate, payment).',
      'For an amortising loan the payment is monthly: PMT(rate/12, years × 12, loan). Make it positive and multiply by 12.',
      'All-in annual cost = rate + fee % / term. Then multiply by the loan for dollars.',
    ],
    workbook: QUOTES,
    edgeCases: [
      { B8: 'IO', C8: 'Amortising', D8: 'IO' },
      { B8: 'Amortising', C8: 'IO', D8: 'Amortising' },
    ],
    mistakes: [
      { label: 'PMT works in months: divide the annual rate by 12 and use years × 12 payments.', category: 'units', cells: fill('B11', 3, '=IF(B8="IO",B4*B5,-PMT(B5,B9*12,B4)*12)') },
      { label: 'Only an interest-only loan pays just interest. An amortising loan pays principal too, so its payment is higher.', category: 'concept', cells: fill('B11', 3, '=B4*B5') },
      { label: 'The lender keeps the fee at closing, so the borrower receives the loan less the fee.', category: 'omitted', cells: fill('B13', 3, '=B4') },
      { label: 'The fee is paid once but the loan runs for the whole term: spread it over the term (fee % / years) to get an annual cost.', category: 'timing', cells: fill('B14', 3, '=B5+B6') },
    ],
    explanation:
      'The loan with the lowest rate is not automatically the cheapest: fees and the payment type change the picture. Amortising debt service is higher than interest-only because it repays principal, but that is not a cost, so the all-in cost compares rate plus fees over the term. A lower fee spread over a longer term can beat a lower rate with a high fee, so compare the all-in column rather than the rate alone.',
  },
  {
    id: 'capital-markets-loan-types-judgment-pick-the-loan',
    type: 'judgment',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Matching a loan to a business plan',
    prompt:
      'You are advising on an apartment building of {units} units in Normal Heights, bought at a price that assumes a 15-month renovation and a refinance once rents reach market (hypothetical). Today the building is {occ|pct} occupied. The sponsor asks which loan to chase. What do you recommend?',
    tags: ['loan types', 'bridge loan', 'business plan', 'judgment'],
    estMinutes: 3,
    hints: ['Which loan lends on the business plan rather than only on today’s income?', 'What happens to a long fixed-rate loan if you refinance in year two?'],
    vars: [
      { name: 'units', choices: [48, 60, 84] },
      { name: 'occ', choices: [0.62, 0.68, 0.72], format: 'pct' },
    ],
    options: [
      {
        text: 'A floating-rate bridge loan with a renovation reserve and extension options, planning to refinance into a permanent loan at stabilisation.',
        rating: 'best',
        why: 'It lends against the plan, matches a short hold, and can be repaid without a heavy penalty. The cost is a higher rate and a refinance risk at the end, so the extension terms matter.',
      },
      {
        text: 'A bank renovation loan on a construction-style draw schedule, with a personal guarantee.',
        rating: 'acceptable',
        why: 'It can fund the work and may be cheaper, but it is slower to arrange, usually needs recourse and may not lend on a building that is still part empty. A fair second choice if the sponsor has the balance sheet.',
      },
      {
        text: 'A 10-year fixed-rate permanent loan, to lock the rate for the whole hold.',
        rating: 'poor',
        why: 'It would be sized on today’s low NOI and carry a prepayment cost when the plan calls for a refinance in about two years. Locking the rate does not help if the loan is repaid early.',
        category: 'concept',
      },
      {
        text: 'Wait until the building is stabilised, then apply for a permanent loan.',
        rating: 'poor',
        why: 'The renovation is what stabilises the building, and it has to be paid for first. Without financing the plan does not start.',
        category: 'timing',
      },
    ],
    explanation:
      'Start from the plan, then pick the loan. A transitional property with a short plan fits a bridge loan: the sponsor pays more for flexibility and takes refinance risk. The permanent loan comes after the work is done, which is the next chapter of this category.',
  },
]);
