/** Construction Cost & Schedule: delivery methods and contract types. Every figure is illustrative. */
import { categoryItems } from '../define';

const TOPIC = 'construction-delivery';

export const ITEMS = categoryItems('construction', [
  {
    id: 'construction-delivery-flashcard-delivery-methods',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    title: 'Three ways to deliver a building',
    prompt:
      'Compare design-bid-build, design-build and construction manager at risk (CM at risk) on three points: who holds the design contract, when the owner knows the price, and who carries the risk that the design is wrong.',
    tags: ['delivery method', 'design-bid-build', 'design-build', 'CM at risk'],
    estMinutes: 0.5,
    answer:
      'Design-bid-build: the owner hires the architect first and, once the drawings are complete, hires a contractor by bid. The owner holds both contracts, knows the price after bidding, and carries the risk that the drawings are wrong or incomplete. Design-build: one entity holds the design and construction under one contract, so the price is known earlier and there is a single point of responsibility, but the owner has less control over the design. CM at risk: the owner hires the architect and then a construction manager early for advice on cost and buildability. The CM later commits to a guaranteed maximum price, so the owner gets early input and a capped price before the drawings are finished.',
    explanation:
      'The three differ in order and in who a problem lands on. Design-bid-build is the most separated: the owner is the link between designer and builder. Design-build joins them. CM at risk keeps the owner’s architect but brings the builder in early. Speed, control and price certainty trade against each other in each.',
  },
  {
    id: 'construction-delivery-flashcard-contract-types',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    title: 'Lump sum, cost-plus and GMP',
    prompt:
      'Name the three common ways of setting the price in a construction contract, and say who carries the risk of a cost overrun under each.',
    tags: ['contract type', 'lump sum', 'cost-plus', 'GMP'],
    estMinutes: 0.5,
    answer:
      'Lump sum (stipulated sum): a fixed price for a defined scope, so the contractor carries the cost risk and prices it in. Cost-plus: the owner pays actual cost plus a fee, so the owner carries the overrun risk, with no cap unless one is added. Guaranteed maximum price (GMP): cost of the work plus a fee up to a ceiling. The contractor bears costs above the cap, and savings below it are shared as the contract says.',
    explanation:
      'No type is cheapest by itself. A lump sum charges for certainty, cost-plus is flexible but exposed, and a GMP caps the owner’s risk while keeping the contract open to savings. Lenders often prefer a lump sum or a GMP because the budget cannot run away unannounced.',
  },
  {
    id: 'construction-delivery-mcq-design-build',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    title: 'What does design-build change?',
    prompt:
      'An owner is choosing between design-bid-build and design-build for a podium apartment building in Mission Valley. A colleague says, “Design-build is just cheaper, because the builder designs it for free.” Which statement best corrects that?',
    tags: ['design-build', 'delivery method', 'misconceptions'],
    estMinutes: 1.5,
    hints: ['Design is never free. Ask what the owner gives up and what it gets for it.'],
    correct: {
      text: 'One contract covers both design and construction, so design and price can move together and one party answers for the result. The owner pays for the design inside the price and gives up some control over it.',
    },
    distractors: [
      {
        text: 'Design-build means the owner designs the building and the contractor only builds it.',
        why: 'That is the reverse. In design-build the contractor, or a team led by it, holds the design contract as well as the construction.',
        category: 'concept',
      },
      {
        text: 'Design-build means the price is always lower, because there is no architect.',
        why: 'There is still an architect, working for the design-builder. Design fees are in the price, and speed is the usual gain, not a lower price.',
        category: 'concept',
      },
      {
        text: 'Design-build gives the owner the same control and the same bid competition as design-bid-build.',
        why: 'The owner usually chooses the team before the design is finished, so there is less control of the drawings and no bid on a finished set.',
        category: 'concept',
      },
    ],
    explanation:
      'The trade is speed and single-point responsibility for control and a bid on finished drawings. Design-build can overlap design and construction, and it avoids the argument over whether a problem is a design error or a construction error, because one party holds both. What the owner gives up is a say over detail and the clean comparison of competing bids.',
  },
  {
    id: 'construction-delivery-judgment-pick-method',
    type: 'judgment',
    level: 1,
    topic: TOPIC,
    title: 'Which delivery method fits?',
    prompt:
      'You are the developer of a podium apartment project of {units} units in Mission Valley (illustrative). Entitlements are done and the architect’s drawings are at schematic design. You want to start construction in {months} months. The construction lender will not close without a capped price, and you want to keep your own architect and a say in the design. Which approach do you recommend?',
    tags: ['delivery method', 'CM at risk', 'GMP', 'design-bid-build', 'judgment'],
    estMinutes: 3,
    hints: ['Which method brings the builder in early, keeps your architect, and still produces a capped price?', 'A bid on a lump sum needs finished drawings.'],
    vars: [
      { name: 'units', choices: [120, 150, 180] },
      { name: 'months', choices: [4, 5, 6] },
    ],
    options: [
      {
        text: 'Hire a construction manager at risk now, for cost and buildability advice during design, and agree a GMP once the drawings reach design development.',
        rating: 'best',
        why: 'It brings the builder in while design can still change, keeps your architect, and ends in a capped price the lender can accept. The risk is that the GMP must be set on drawings that are not final, so it needs clear assumptions and a contingency.',
      },
      {
        text: 'Hire a design-build team on a lump sum and hand over the design.',
        rating: 'acceptable',
        why: 'It can give an early firm price and a single party to answer for the result. But it replaces your architect’s control of the design with a contractor’s, and with schematic drawings only, the lump sum depends on a scope that is still loose.',
      },
      {
        text: 'Finish the drawings, then put the project out to bid as a lump sum.',
        rating: 'poor',
        why: 'The bid would give a firm price, but not until the drawings are finished and bid, which is likely to run past the start date. It also keeps the builder’s knowledge out of the design.',
        category: 'timing',
      },
      {
        text: 'Start with a cost-plus contract and fix the price later.',
        rating: 'poor',
        why: 'With no cap the owner carries the overrun, and the lender has no capped price to rely on. A cost-plus contract only works here if it converts to a GMP before the loan closes.',
        category: 'concept',
      },
    ],
    explanation:
      'Start from the constraints, then pick the method. Early start, a lender who needs a capped price, and an owner who wants to keep the design team all point to CM at risk with a GMP. Design-build would also work if control mattered less. A lump-sum bid needs finished drawings, and open cost-plus gives away the one thing the lender asked for.',
  },
  {
    id: 'construction-delivery-numeric-gmp-savings',
    type: 'numeric',
    level: 1,
    topic: TOPIC,
    title: 'What does the owner pay under a GMP?',
    prompt:
      'A garden-apartment project in Chula Vista is built under a guaranteed maximum price contract of {gmp|usd} (illustrative). The contract shares any savings: the owner keeps {owner_share|pct} and the contractor keeps the rest. The final cost of the work plus the contractor’s fee comes to {cost_plus_fee|usd}. What does the owner pay in total?',
    tags: ['GMP', 'shared savings', 'contract type'],
    estMinutes: 2.5,
    hints: [
      'First find the savings: how far the final cost fell below the guaranteed maximum.',
      'The owner pays the actual cost plus the contractor’s share of the savings.',
      'Owner pays = cost + savings × (1 - owner’s share).',
    ],
    vars: [
      { name: 'gmp', min: 24000000, max: 36000000, step: 500000, format: 'usd' },
      { name: 'savings', choices: [1000000, 1200000, 1500000, 1800000], format: 'usd' },
      { name: 'owner_share', choices: [0.6, 0.7, 0.75], format: 'pct' },
      { name: 'cost_plus_fee', formula: '=gmp-savings', format: 'usd' },
    ],
    answer: '=cost_plus_fee+(gmp-cost_plus_fee)*(1-owner_share)',
    format: 'usd',
    tolerance: { abs: 1 },
    mistakes: [
      { formula: '=gmp', label: 'The GMP is a ceiling, not the price. The owner pays the cost of the work plus the fee, and shares any savings below the ceiling.', category: 'concept' },
      { formula: '=cost_plus_fee', label: 'The contractor’s share of the savings is paid on top of the cost. The owner pays the cost plus that share.', category: 'omitted' },
      { formula: '=cost_plus_fee+(gmp-cost_plus_fee)*owner_share', label: 'The owner keeps its share of the savings, so it pays the contractor’s share, which is 1 minus the owner’s share.', category: 'concept' },
    ],
    explanation:
      'The work cost {savings|usd} less than the ceiling. The owner keeps {owner_share|pct} of that and pays the contractor the other {=1-owner_share|pct}, which is {=savings*(1-owner_share)|usd}. The owner pays {=cost_plus_fee+savings*(1-owner_share)|usd} in total, so it saves {=savings*owner_share|usd} against the GMP. If the cost had gone over the GMP, the contractor would absorb the excess.',
  },
]);
