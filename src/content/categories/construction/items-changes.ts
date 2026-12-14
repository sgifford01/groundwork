/** Construction Cost & Schedule: change orders and contingency (the seed grid lives in items.ts). Every figure is illustrative. */
import { categoryItems } from '../define';

const TOPIC = 'construction-changes';

export const ITEMS = categoryItems('construction', [
  {
    id: 'construction-changes-mcq-what-is-a-change-order',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    title: 'What a change order is',
    prompt:
      'During framing of an apartment building in Sorrento Valley, the owner asks for taller ground-floor ceilings in the retail space (illustrative). The contractor says, “We’ll need a change order.” Which statement about change orders is correct?',
    tags: ['change order', 'contract', 'scope', 'schedule'],
    estMinutes: 1.5,
    hints: ['A change order amends the contract. What can a contract state besides a price?'],
    correct: {
      text: 'It is a signed amendment to the contract that can change the scope, the price, the time, or all three, and it is normally made before the changed work is done and billed.',
    },
    distractors: [
      {
        text: 'It only changes the price. The completion date stays the same unless the contractor asks for a delay in writing later.',
        why: 'A change order can extend (or shorten) the time as well. A change that adds work often needs more time, and agreeing it in the same document avoids a dispute later.',
        category: 'concept',
      },
      {
        text: 'It is any extra cost the contractor reports on its monthly pay application.',
        why: 'A cost the contractor reports is a claim, not a change order. A change order exists only once the owner has approved it in writing.',
        category: 'concept',
      },
      {
        text: 'It is a change the owner asks for. Errors in the drawings and unforeseen site conditions are handled outside it.',
        why: 'Owner requests, design errors and unforeseen conditions all produce change orders. The contract says who bears the cost of each.',
        category: 'concept',
      },
    ],
    explanation:
      'A change order is the contract’s own way of changing itself. It names the work, the price (direct cost plus the agreed markup) and any change to the completion date, and it is signed by the owner and the contractor, usually with the architect’s review. Cost then moves from contingency into the contract sum, and the schedule is updated.',
  },
  {
    id: 'construction-changes-numeric-price-change-order',
    type: 'numeric',
    level: 1,
    topic: TOPIC,
    title: 'Price a change order',
    prompt:
      'The owner of an apartment project in Rancho Bernardo asks for upgraded windows on the south elevation. The contractor’s direct cost for the change is {direct|usd} (illustrative). The contract allows {markup|pct} for overhead and profit on changes, applied once to direct cost. What is the price of the change order?',
    tags: ['change order', 'markup', 'overhead and profit'],
    estMinutes: 2,
    hints: ['The markup is paid on top of the direct cost.', 'Price = direct cost + direct cost × markup.'],
    vars: [
      { name: 'direct', min: 40000, max: 180000, step: 5000, format: 'usd' },
      { name: 'markup', choices: [0.1, 0.12, 0.15], format: 'pct' },
    ],
    answer: '=direct*(1+markup)',
    format: 'usd',
    tolerance: { abs: 1 },
    mistakes: [
      { formula: '=direct', label: 'The contract allows the contractor’s overhead and profit on changes. Add the markup to the direct cost.', category: 'omitted' },
      { formula: '=direct*markup', label: 'That is only the markup. The price is the direct cost plus the markup.', category: 'incomplete' },
      { formula: '=direct*(1+markup)^2', label: 'The markup is applied once. Applying it again on the marked-up figure counts the overhead and profit twice.', category: 'double-count' },
      { formula: '=direct/(1-markup)', label: 'A markup is a percentage of cost. Dividing by (1 - markup) treats it as a margin on the price, which gives a larger number.', category: 'concept' },
    ],
    explanation:
      'The change order is {=direct*(1+markup)|usd}: {direct|usd} of direct cost and {=direct*markup|usd} of agreed markup. Check the markup is applied once, to direct cost only, and that the same figure is carried into the revised contract sum and out of the owner’s contingency.',
  },
  {
    id: 'construction-changes-order-approve-a-change',
    type: 'order',
    level: 1,
    topic: TOPIC,
    title: 'Approving a change',
    prompt: 'Put the steps of handling a change to the work in the right order, from the first request to the next payment.',
    tags: ['change order', 'approval', 'contingency', 'pay application'],
    estMinutes: 1.5,
    hints: ['Nobody should be paid for changed work before it is approved, and the budget must be updated once it is.'],
    lines: [
      'The owner or the design team issues a request for the change, or the contractor reports a condition on site',
      'The contractor prices the change and any time it needs, with its direct cost and the agreed markup',
      'The architect and the owner’s team review the price and negotiate it',
      'The owner and the contractor sign the change order',
      'The contract sum, the schedule and the contingency balance are updated',
      'The contractor bills the changed work on the next pay application as it is completed',
    ],
    trap: 'Letting the contractor start, or bill, changed work before the change order is signed. The owner has then lost its chance to agree the price first, and the contingency is spent without a record.',
    explanation:
      'The order protects the owner’s two controls, price and record. Pricing comes before approval, approval comes before work is paid, and the contingency and contract sum change only when the order is signed. Real contracts add a directive that lets urgent work start before the price is agreed, but it still ends in a signed change order.',
  },
]);
