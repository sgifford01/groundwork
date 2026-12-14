/**
 * Lessons for Debt & Capital Markets: one per subtopic that has questions (tests/lessons.test.ts requires it).
 * A chunk that adds questions to a new subtopic adds its lesson here, in the same commit.
 */
import { fmt, right, row } from './helpers';
import type { Lesson } from './types';

export const CAPITAL_MARKETS_LESSONS: Lesson[] = [
  {
    id: 'capital-markets-rates',
    title: 'Floating rates and interest rate caps',
    minutes: 3,
    topics: ['capital-markets-rates'],
    goal: 'Work out interest on a floating-rate loan priced at SOFR plus a spread, and what an interest rate cap pays.',
    body: [
      'A floating-rate loan charges a benchmark that resets, usually SOFR (the Secured Overnight Financing Rate), plus a fixed spread. Interest = balance × (SOFR + spread), so the payment rises and falls with SOFR.',
      'An interest rate cap is insurance bought from a third party. Whenever SOFR is above the cap’s strike, the cap provider pays the borrower the excess on the balance. The loan itself does not change: the lender always receives SOFR plus the spread. The borrower’s net cost behaves as if SOFR had stopped at the strike.',
    ],
    points: [
      'Interest to the lender = balance × (SOFR + spread).',
      'Cap payment = balance × MAX(0, SOFR − strike).',
      'Net cost = interest − cap payment.',
    ],
    examples: [
      {
        title: 'Three years with a cap (illustrative rates)',
        cells: {
          A3: 'Loan balance',
          B3: 30000000,
          A4: 'Spread',
          B4: 0.031,
          A5: 'Cap strike',
          B5: 0.04,
          ...row('B7', ['Year 1', 'Year 2', 'Year 3']),
          A8: 'SOFR',
          ...row('B8', [0.036, 0.043, 0.047]),
          A9: 'Interest to the lender',
          ...right('B9', 3, '=$B$3*(B8+$B$4)'),
          A10: 'Paid by the cap provider',
          ...right('B10', 3, '=$B$3*MAX(0,B8-$B$5)'),
          A11: 'Borrower’s net cost',
          ...right('B11', 3, '=B9-B10'),
          A12: 'Net rate',
          ...right('B12', 3, '=B11/$B$3'),
        },
        formats: fmt({ usd: 'B3 B9:D11', pct2: 'B4:B5 B8:D8 B12:D12' }),
        note: 'In the year SOFR sits under the strike the cap pays nothing. Above it, the cap pays the excess, so the net rate stops at the strike plus the spread.',
      },
    ],
    pitfalls: [
      'Thinking the cap lowers what the lender receives: the lender still gets SOFR plus the spread.',
      'A cap payment in a year SOFR is below the strike: it is zero, never negative.',
    ],
    functions: ['MAX'],
  },
  {
    id: 'capital-markets-refinance',
    title: 'Refinancing and extension tests',
    minutes: 3,
    topics: ['capital-markets-refinance'],
    goal: 'Check whether a loan passes its extension test, and size the paydown when it does not.',
    body: [
      'Bridge loans are short and often come with extension options, each available only if the property passes tests on the extension date, such as a minimum debt yield or debt service coverage. Read the loan agreement for exactly how each test and its NOI are defined.',
      'When the property falls short, the borrower can pay the loan down to the size that passes, refinance, sell, or negotiate with the lender. The arithmetic sizes the problem: the largest loan that passes a debt yield test is NOI ÷ the required debt yield, and the gap to today’s balance is the paydown. The judgment is to raise it early and keep more than one way out.',
    ],
    points: [
      'Debt yield = NOI ÷ loan.',
      'Largest loan that passes = NOI ÷ required debt yield.',
      'Paydown = current balance − largest loan that passes.',
    ],
    examples: [
      {
        title: 'An extension test (illustrative)',
        cells: {
          A3: 'NOI under the test',
          B3: 1720000,
          A4: 'Loan balance',
          B4: 24000000,
          A5: 'Required debt yield',
          B5: 0.08,
          A7: 'Debt yield today',
          B7: '=B3/B4',
          A8: 'Largest loan that passes',
          B8: '=B3/B5',
          A9: 'Paydown needed',
          B9: '=MAX(0,B4-B8)',
        },
        formats: fmt({ usd: 'B3:B4 B8:B9', pct1: 'B5 B7' }),
        note: 'The debt yield falls short of the test, so the extension needs cash: the paydown on the last line, raised before the maturity date arrives.',
      },
    ],
    pitfalls: [
      'Waiting until maturity to find out the test fails.',
      'Testing on your own NOI when the loan agreement defines it differently.',
    ],
    functions: ['MAX'],
  },
];
