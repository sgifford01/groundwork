/** Debt & Capital Markets: recourse and guarantees. Concept level only: no procedure, state law or enforceability is stated. */
import { categoryItems } from '../define';

const TOPIC = 'capital-markets-recourse';

export const ITEMS = categoryItems('capital-markets', [
  {
    id: 'capital-markets-recourse-flashcard-non-recourse',
    type: 'flashcard',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Recourse and non-recourse',
    prompt: 'What is the difference between a recourse and a non-recourse loan, and what does "non-recourse with carve-outs" mean?',
    tags: ['recourse', 'non-recourse', 'carve-outs', 'guarantee'],
    estMinutes: 0.5,
    answer:
      'With recourse, the lender can pursue the borrower’s or guarantor’s other assets if the property does not repay the loan. With non-recourse, the lender’s remedy is the property. "Non-recourse with carve-outs" (often called "bad-boy" carve-outs) means the loan is non-recourse except that a guarantor becomes liable for specified conduct, such as fraud or misapplying rents or insurance money, and in some loans for specified events. The details are written in the loan documents.',
    explanation:
      'Non-recourse describes where the lender can look for repayment if things go wrong, not how risky the borrower is. The carve-outs exist so that the lender is protected from the borrower’s own conduct, while the borrower is not on the hook for ordinary market losses.',
  },
  {
    id: 'capital-markets-recourse-mcq-carve-out',
    type: 'mcq',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Which event is a typical carve-out?',
    prompt:
      'A permanent loan on a Clairemont apartment building is non-recourse with customary carve-outs (hypothetical loan). Which of the following is the kind of event a "bad-boy" carve-out is written to cover?',
    tags: ['carve-outs', 'non-recourse', 'guarantee'],
    estMinutes: 1.5,
    hints: ['Carve-outs are about what the borrower or guarantor does, not about what the market does.'],
    correct: { text: 'The borrower keeps rents or insurance proceeds that belong to the lender, or commits fraud in the loan process.' },
    distractors: [
      { text: 'Values fall and the property is worth less than the loan.', why: 'A market loss is exactly the risk a non-recourse lender accepts. It is not a carve-out event.', category: 'concept' },
      { text: 'Rents fall and the property no longer meets its debt service coverage test.', why: 'Failing a coverage test may trigger cash control or a default under the loan, but it is not conduct by the borrower, so it is not a typical carve-out.', category: 'concept' },
      { text: 'Interest rates rise and the borrower’s cap runs out.', why: 'Rate and market moves are business risk. Carve-outs deal with misconduct and similar events within the borrower’s control.', category: 'concept' },
    ],
    explanation:
      'Carve-outs separate bad conduct from bad luck. The documents list which events make a guarantor personally liable, and the lists differ from loan to loan, so read the guaranty itself. This is the concept, not legal advice.',
  },
  {
    id: 'capital-markets-recourse-judgment-guarantee-terms',
    type: 'judgment',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Negotiating guarantees on a construction loan',
    prompt:
      'You are the sponsor of a {units}-unit ground-up apartment project in Otay Ranch with a {loan|usd} construction loan (hypothetical terms). The bank asks for a completion guarantee and a repayment guarantee of the full loan, with no reduction. The bank would also accept a completion guarantee and a repayment guarantee limited to {pct|pct} of the loan, which falls away once the project reaches stated income and coverage tests. You could also hold out for a non-recourse loan. The bank says the full guarantee is its standard position. What do you do?',
    tags: ['guarantees', 'completion guarantee', 'repayment guarantee', 'recourse', 'construction loan'],
    estMinutes: 3,
    hints: ['Which risk does the sponsor control, and which does it not?', 'A guarantee that burns off when the project proves itself matches the risk it covers.'],
    vars: [
      { name: 'units', choices: [96, 120, 144] },
      { name: 'loan', min: 38000000, max: 56000000, step: 1000000, format: 'usd' },
      { name: 'pct', choices: [0.15, 0.2, 0.25], format: 'pct' },
    ],
    options: [
      {
        text: 'Accept the completion guarantee, which covers a risk the sponsor controls, and counter the repayment guarantee with a partial guarantee that burns off when the property meets its coverage and debt yield tests.',
        rating: 'best',
        why: 'A completion guarantee is the lender’s protection against cost overruns and delay, risks the sponsor manages. A partial guarantee that falls away once the project is built and earning ties personal exposure to the period of real risk.',
      },
      {
        text: 'Accept both guarantees in full, to keep the pricing and close on time.',
        rating: 'acceptable',
        why: 'It closes the loan and may be the only route with this bank, but it leaves the guarantor fully exposed after the project is finished and leased. Ask for a burn-off first; accept in full only if the bank will not move and no better lender is available.',
      },
      {
        text: 'Refuse all guarantees and insist on a non-recourse loan from this bank.',
        rating: 'poor',
        why: 'A construction lender lends against an unfinished building. Completion risk normally sits with the sponsor, so insisting on non-recourse usually ends the discussion.',
        category: 'concept',
      },
      {
        text: 'Sign without reading the guaranty, since every bank’s guarantee is the same.',
        rating: 'poor',
        why: 'Guarantees differ in scope, in what triggers them and in how they end. Reading the document is the point of negotiating it.',
        category: 'omitted',
      },
    ],
    explanation:
      'A full repayment guarantee on {loan|usd} puts the guarantor’s other assets behind the whole loan. A partial guarantee of {pct|pct} limits that exposure to {=loan*pct|usd}, and a burn-off ends it once the property proves itself. Lenders often agree to this because the risk they worry about is the build, not the stabilised property.',
  },
  {
    id: 'capital-markets-recourse-explain-completion-repayment',
    type: 'explain',
    level: 2,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Explain: completion and repayment guarantees',
    prompt:
      'A construction lender asks a sponsor for a completion guarantee and a partial repayment guarantee. Explain the difference between them: what each one protects the lender against, and when each one should end.',
    tags: ['completion guarantee', 'repayment guarantee', 'burn-off', 'construction loan'],
    estMinutes: 3,
    rubric: [
      'A completion guarantee promises that the project will be finished (on time and on budget, or with the sponsor paying any shortfall), so the lender is not left with a half-built building.',
      'A repayment guarantee makes the guarantor liable for some or all of the loan balance if the loan is not repaid, whatever the reason.',
      'The completion guarantee protects against cost overrun, delay and abandonment; the repayment guarantee protects against the loan not being repaid at maturity.',
      'A completion guarantee ends when the project is complete and paid for; a repayment guarantee often burns off, in whole or in part, when the property meets stated income and coverage tests.',
    ],
    model:
      'A completion guarantee says the sponsor will finish the building, paying any cost overrun, so the lender is never left with a half-finished project. A repayment guarantee makes the guarantor liable for part or all of the loan balance if it is not repaid. The first ends when the building is finished and paid for; the second often reduces or ends once the property proves it can carry the loan, for example by meeting a debt yield and coverage test.',
    trap: 'Treating them as one promise. Completion is about delivering the building; repayment is about the money, and a sponsor can owe one without the other.',
  },
]);
