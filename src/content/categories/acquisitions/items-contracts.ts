/**
 * Acquisitions & Closing: LOI and PSA terms (subtopic acquisitions-contracts).
 * Generic deal practice only. Every clause quoted is written for this app (never copied from a form), and
 * nothing here states what California law requires: where practice varies the question says "usually"
 * or makes it a term of the fictional contract.
 */
import { categoryItems } from '../define';

export const ITEMS = categoryItems('acquisitions', [
  {
    id: 'acquisitions-contracts-flashcard-loi-binding',
    type: 'flashcard',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'What a letter of intent binds',
    prompt: 'You and a seller have signed a letter of intent (LOI) on an apartment building. Does it bind either of you to close, and which parts of it usually are binding?',
    tags: ['LOI', 'letter of intent', 'contracts'],
    estMinutes: 0.5,
    answer:
      'Usually it binds neither side to close. An LOI records the main business terms (price, deposits, the diligence period, the closing date, financing) so both sides can decide whether to spend money on a full contract, and it normally says those terms are not binding until a purchase and sale agreement is signed. A few clauses are usually made binding on purpose: confidentiality, exclusivity (the seller stops negotiating with other buyers for a set time) and sometimes who pays which costs. The LOI’s own wording decides which parts bind, so read it.',
    explanation:
      'Treat a signed LOI as a handshake on the deal’s shape, not a deal. Exclusivity is the valuable part for a buyer: it is the time you buy to negotiate the contract and start diligence without being outbid.',
  },
  {
    id: 'acquisitions-contracts-flashcard-deposit-hard',
    type: 'flashcard',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'When the deposit goes hard',
    prompt: 'In a commercial purchase agreement, what does it mean for the deposit to "go hard", and when does that usually happen?',
    tags: ['deposit', 'earnest money', 'due diligence', 'contracts'],
    estMinutes: 0.5,
    answer:
      'The deposit (earnest money) is usually refundable while the due diligence period runs: a buyer that terminates within the period gets it back. When the period ends without a termination, or once the buyer gives the approval notice the contract asks for, the deposit "goes hard": it becomes non-refundable except in the cases the contract lists, such as a seller default or a closing condition in the buyer’s favour that fails. Many contracts add a second deposit at the same moment. From then on the buyer loses that money if it does not close.',
    explanation:
      'The hard date is the most important date in the contract for a buyer. Everything you need to know to walk away (condition, leases, title, environmental, financing appetite) has to be known before it, which is why diligence plans are built backwards from that date.',
  },
  {
    id: 'acquisitions-contracts-flashcard-reps-as-is',
    type: 'flashcard',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'Representations, warranties and "as-is"',
    prompt: 'What are a seller’s representations and warranties in a purchase agreement, and how does an "as-is" clause change who bears a problem found after closing?',
    tags: ['representations', 'warranties', 'as-is', 'contracts'],
    estMinutes: 0.5,
    answer:
      'Representations and warranties are the seller’s statements of fact in the contract: for example that the rent roll it delivered is accurate, that there is no litigation it has not disclosed, that it has received no notice of code violations. If one proves untrue the buyer has a claim, but usually only within a survival period after closing and up to a cap. An "as-is" clause says the buyer takes the property in its present condition, relying on its own inspections and on nothing the seller said outside those written representations. Together they decide who carries a problem found after closing: the more the deal rests on as-is, the more your own diligence has to find.',
    explanation:
      'Negotiate the reps that cover what diligence cannot see (undisclosed disputes, side agreements with tenants, notices received), and check the survival period and cap: a representation that expires before you could discover the problem protects very little.',
  },
  {
    id: 'acquisitions-contracts-mcq-liquidated-damages',
    type: 'mcq',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'If the buyer does not close',
    prompt:
      'This fictional purchase agreement (written for this app) has no financing contingency and says: "If Buyer fails to close for any reason other than Seller’s default or the failure of a condition in Buyer’s favour, Seller shall retain the Deposits as liquidated damages, as Seller’s sole remedy." The buyer of a {price|usd} building paid an initial deposit of {first_dep|usd} at signing and an additional deposit of {second_dep|usd} when the diligence period ended. Rates then rose and the buyer decided not to close. What does the seller keep?',
    tags: ['liquidated damages', 'deposit', 'default', 'contracts'],
    estMinutes: 1.5,
    hints: ['Is rising rates a seller default, or a failed condition in the buyer’s favour?', 'Which payments does "the Deposits" cover?'],
    vars: [
      { name: 'price', min: 12000000, max: 30000000, step: 1000000, format: 'usd' },
      { name: 'first_dep', formula: '=price*0.01', format: 'usd' },
      { name: 'second_dep', formula: '=price*0.005', format: 'usd' },
    ],
    correct: { formula: '=first_dep+second_dep' },
    format: 'usd',
    distractors: [
      { formula: '=first_dep', why: 'The additional deposit is one of "the Deposits" too, and it went hard with the first when diligence ended.', category: 'incomplete' },
      { formula: '=0', why: 'Rising rates are neither a seller default nor a failed condition in the buyer’s favour, and this contract has no financing contingency. The deposits are at risk.', category: 'concept' },
      { formula: '=price*0.1', why: 'Liquidated damages replace a claim for the seller’s actual loss: the agreed sum is the deposits, and it is the seller’s sole remedy.', category: 'concept' },
    ],
    explanation:
      'A liquidated damages clause fixes in advance what a buyer’s failure to close costs: here the deposits, {=first_dep+second_dep|usd}, and nothing more. That cuts both ways: the seller cannot claim more even if it loses more, and the buyer knows exactly what walking away costs once the deposits are hard.',
  },
  {
    id: 'acquisitions-contracts-mcq-assignment',
    type: 'mcq',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'Closing in a new company',
    prompt:
      'Your firm signed the purchase agreement in the name of its operating company, but wants to take title in a new single-purpose LLC that your firm controls. The fictional agreement says: "Buyer may not assign this Agreement without Seller’s consent, except to an entity controlled by Buyer, on written notice to Seller at least five business days before Closing." What should you do?',
    tags: ['assignment', 'contracts', 'closing'],
    estMinutes: 1,
    hints: ['Read the exception in the clause.'],
    correct: { text: 'Assign the agreement to the new LLC as an entity your firm controls, giving the seller written notice at least five business days before closing. No consent is needed.' },
    distractors: [
      { text: 'Nothing: a buyer can always take title in whatever entity it likes.', why: 'Assignment is a term of the contract, and this one restricts it. Without the exception you would need the seller’s consent.', category: 'concept' },
      { text: 'Ask the seller for consent, because any assignment needs it.', why: 'The clause carves out entities the buyer controls. Asking for consent you do not need hands the seller leverage.', category: 'concept' },
      { text: 'Sign a new purchase agreement in the LLC’s name.', why: 'Unnecessary, and it reopens a negotiated contract. The clause already allows the assignment.', category: 'concept' },
    ],
    explanation:
      'Buyers usually close in a single-purpose entity, so the assignment clause matters. Sellers accept assignments to affiliates because the same sponsor stands behind the deal; they resist assignments to strangers, which is why an unrestricted clause is rare. The notice deadline is a real condition: miss it and the exception may not apply.',
  },
  {
    id: 'acquisitions-contracts-mcq-financing-contingency',
    type: 'mcq',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'What a financing contingency protects',
    prompt:
      'In a fictional purchase agreement, the buyer may terminate and recover its deposits if, after applying in good faith, it has not obtained a loan commitment on the terms described in the agreement by the financing date. Which situation does this clause protect the buyer against?',
    tags: ['financing contingency', 'deposit', 'contracts'],
    estMinutes: 1,
    hints: ['A contingency protects against a specific event, not against a deal becoming less attractive.'],
    correct: { text: 'No lender will commit to a loan on the terms the agreement describes by the financing date, so the buyer could not close without losing its deposits.' },
    distractors: [
      { text: 'Rates rise a little, so the deal returns less than hoped, though a loan on the described terms is still available.', why: 'The clause covers failing to obtain the loan described, not a lower return. If that loan is available, the contingency is satisfied.', category: 'concept' },
      { text: 'The buyer finds a roof problem after the diligence period has ended.', why: 'Condition is a diligence matter. After the period ends, the as-is clause and the reps decide who carries it.', category: 'concept' },
      { text: 'The buyer changes its mind about the market.', why: 'A financing contingency is not a free option to walk. Applying in good faith is part of the condition.', category: 'concept' },
    ],
    explanation:
      'Sellers dislike financing contingencies because they leave the deal open after the deposit would otherwise go hard. That is why strong bids shorten them or drop them, and why a buyer that drops one needs a lender far enough along to be confident before the deposit goes hard.',
  },
  {
    id: 'acquisitions-contracts-numeric-deposit-at-risk',
    type: 'numeric',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'Money at risk after diligence',
    prompt:
      'A {price|usd} purchase in Bay Park (illustrative). The fictional agreement: an initial deposit of {first_pct|pct1} of the price at signing; an additional deposit of {second_pct|pct1} of the price when the due diligence period ends, both non-refundable from then on; and a {ext|usd} fee to extend closing by 30 days, non-refundable but credited against the price if the buyer closes. Diligence has ended and the buyer has extended once. How much does the buyer lose if it now walks away without a reason the contract recognises?',
    tags: ['deposit', 'extension fee', 'contracts', 'risk'],
    estMinutes: 2,
    hints: ['List every payment the buyer has made that is now non-refundable.', 'A credit against the price only helps a buyer that closes.'],
    vars: [
      { name: 'price', min: 12000000, max: 30000000, step: 1000000, format: 'usd' },
      { name: 'first_pct', choices: [0.01, 0.015, 0.02], format: 'pct1' },
      { name: 'second_pct', choices: [0.005, 0.01], format: 'pct1' },
      { name: 'ext', choices: [35000, 45000, 55000], format: 'usd' },
    ],
    answer: '=price*(first_pct+second_pct)+ext',
    format: 'usd',
    mistakes: [
      { formula: '=price*(first_pct+second_pct)', label: 'The extension fee is non-refundable too. It would be credited against the price only if the buyer closed.', category: 'incomplete' },
      { formula: '=price*first_pct+ext', label: 'The additional deposit went hard with the initial one when diligence ended.', category: 'incomplete' },
      { formula: '=price*first_pct', label: 'Only the initial deposit counted. The additional deposit and the extension fee are both lost as well.', category: 'incomplete' },
    ],
    explanation:
      'At risk: initial deposit {=price*first_pct|usd} + additional deposit {=price*second_pct|usd} + extension fee {ext|usd} = {=price*(first_pct+second_pct)+ext|usd}. Extension fees are usually non-refundable even when they count toward the price, so each extension raises what walking away costs.',
  },
  {
    id: 'acquisitions-contracts-docreview-psa-terms',
    type: 'docreview',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'Check a purchase agreement’s key terms',
    prompt:
      'Before signing, check this summary of key terms from a draft purchase and sale agreement for a {units}-unit building in Linda Vista (fictional, written for this app). Days are counted from the effective date. Flag every term that works against the buyer’s protections or contradicts another term.',
    tags: ['PSA', 'deposit', 'due diligence', 'financing contingency', 'as-is'],
    estMinutes: 4,
    hints: [
      'Line the dates up: when does the deposit go hard, when does diligence end, when is the financing date, when is closing?',
      'Look for two clauses that cannot both be true.',
    ],
    vars: [
      { name: 'units', choices: [36, 48, 60] },
      { name: 'price', formula: '=units*425000', format: 'usd' },
      { name: 'dd', choices: [30, 35, 45] },
      { name: 'hard_day', formula: '=dd-10' },
      { name: 'fin_day', formula: '=dd+30' },
      { name: 'close_day', formula: '=dd+20' },
    ],
    document: {
      kind: 'Contract summary',
      title: 'Purchase and sale agreement: key terms (fictional draft)',
      columns: ['Term', 'The draft says'],
      lines: [
        { id: 'price', text: 'Purchase price', cells: ['{price|usd}, all cash at closing apart from the deposits'] },
        { id: 'deposit-one', text: 'Initial deposit', cells: ['{=price*0.01|usd}, into escrow within 2 business days'] },
        { id: 'deposit-two', text: 'Additional deposit', cells: ['{=price*0.01|usd}, into escrow when the due diligence period ends'] },
        { id: 'hard', text: 'Deposits become non-refundable', cells: ['On day {hard_day}, except for Seller default'] },
        { id: 'diligence', text: 'Due diligence period', cells: ['Ends on day {dd}; Buyer may terminate for any reason before then'] },
        { id: 'financing', text: 'Financing contingency', cells: ['Buyer may terminate and recover the deposits if it has no loan commitment by day {fin_day}'] },
        { id: 'closing', text: 'Closing date', cells: ['Day {close_day}'] },
        { id: 'repairs', text: 'Seller’s work before closing', cells: ['Seller shall replace the roof of Building B at its cost before closing'] },
        { id: 'as-is', text: 'Condition of the property', cells: ['As-is: Seller has no obligation to make any repair or improvement before closing'] },
        { id: 'deliverables', text: 'Seller deliverables', cells: ['Rent roll, leases, T-12 and service contracts within 3 days'] },
        { id: 'assignment', text: 'Assignment', cells: ['To an entity controlled by Buyer, on written notice before closing'] },
        { id: 'reps', text: 'Seller representations', cells: ['Survive closing for 9 months, capped at 2% of the price'] },
      ],
    },
    issues: [
      {
        lines: ['hard'],
        label: 'The deposits go hard on day {hard_day}, ten days before the diligence period ends on day {dd}. The buyer would be at risk before it has finished checking the property; the hard date should be the end of diligence.',
        category: 'timing',
      },
      {
        lines: ['closing'],
        label: 'Closing on day {close_day} comes before the financing date, day {fin_day}. The contingency would expire after the buyer had to close, so it protects nothing.',
        category: 'timing',
      },
      {
        lines: ['repairs', 'as-is'],
        label: 'The as-is clause says the seller need make no repairs, but another term makes the seller replace a roof. Contradictory terms invite a dispute: make the roof an explicit exception to as-is (or turn it into a credit).',
        category: 'concept',
      },
    ],
    explanation:
      'Read a contract’s dates as one calendar: the deposit should go hard when diligence ends, and the financing date must come before closing, or the protections exist only on paper. Then read the terms against each other: a specific promise and a general disclaimer that contradict each other will be argued about at the worst possible time. The price, deposits, deliverables, assignment and representation terms are workable as drafted.',
  },
  {
    id: 'acquisitions-contracts-judgment-hard-at-signing',
    type: 'judgment',
    level: 1,
    topic: 'acquisitions-contracts',
    title: 'The seller wants the deposit hard at signing',
    prompt:
      'You are one of two buyers in the best-and-final round for a {units}-unit Clairemont building. The seller’s broker says your offer wins if your {first_dep|usd} initial deposit becomes non-refundable on signing, instead of after your {dd}-day diligence period. You have toured the property and read the T-12, but you have not seen the leases, the physical condition report or the title report. (Illustrative.) What do you do?',
    tags: ['deposit', 'best and final', 'negotiation', 'contracts'],
    estMinutes: 2,
    vars: [
      { name: 'units', choices: [40, 52, 64] },
      { name: 'first_dep', formula: '=units*425000*0.015', format: 'usd' },
      { name: 'dd', choices: [30, 45] },
    ],
    options: [
      {
        text: 'Offer a smaller amount that goes hard at signing, with the rest of the deposit refundable through diligence, and offer to shorten diligence instead. Keep the right to walk on what you have not yet seen.',
        rating: 'best',
        why: 'It gives the seller certainty and a cost to you of walking away, without betting the whole deposit on leases, condition and title you have not checked.',
      },
      {
        text: 'Agree, but only after a few days to review the leases, a condition walk-through and a title report before signing.',
        rating: 'acceptable',
        why: 'It lowers the risk of the hard money, but delays signing and may cost you the deal to the other bidder.',
      },
      {
        text: 'Agree to make the whole {first_dep|usd} non-refundable on signing to win the deal.',
        rating: 'poor',
        why: 'If diligence then finds a title defect, a failing roof or rents that do not match the leases, you either close on a worse deal or lose the deposit.',
        category: 'concept',
      },
      {
        text: 'Withdraw: hard money at signing is never acceptable.',
        rating: 'poor',
        why: 'Hard money is a negotiable trade. Sized and timed sensibly, some of it can be a fair price for winning a competitive deal.',
        category: 'concept',
      },
    ],
    explanation:
      'A deposit that goes hard before diligence is a bet on what you have not seen. The skill is pricing that bet: how much can you afford to lose, and which unknowns could cost more than that? Sellers value certainty, so offer it in forms that do not depend on the unseen: a shorter diligence period, proof of funds, a modest hard amount.',
  },
]);
