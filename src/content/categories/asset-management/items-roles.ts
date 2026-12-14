/**
 * Asset & Portfolio Management: who does what (subtopic asset-management-roles).
 * Conceptual: property, asset and portfolio management compared, approvals and major decisions.
 * No statement of law or market fact. Where practice varies the question says "usually" or makes the
 * rule a term of the fictional agreement. The seed judgment (the failing chiller) is in items.ts.
 */
import { categoryItems } from '../define';

export const ITEMS = categoryItems('asset-management', [
  {
    id: 'asset-management-roles-flashcard-three-seats',
    type: 'flashcard',
    level: 1,
    topic: 'asset-management-roles',
    title: 'Property, asset and portfolio management',
    prompt: 'In one or two sentences each: what does a property manager do, what does an asset manager do, and what does a portfolio manager do?',
    tags: ['asset management', 'property management', 'portfolio management', 'roles'],
    estMinutes: 0.5,
    answer:
      'The property manager runs the building: leasing activity, rent collection, maintenance, vendors, staff and tenant relations, within the approved budget, and reports to the owner; it is usually paid a fee. The asset manager runs the investment: it writes the business plan and budget, approves leasing strategy and capital projects, arranges financing, oversees the property manager and recommends when to hold or sell. The portfolio manager runs the collection of investments: allocation across property types and markets, the fund’s strategy and leverage, investor relations, and performance against a benchmark.',
    explanation:
      'One way to remember it: the property manager answers “is the building running?”, the asset manager “is this property meeting its business plan?”, and the portfolio manager “does the fund own the right properties?”.',
  },
  {
    id: 'asset-management-roles-flashcard-major-decisions',
    type: 'flashcard',
    level: 1,
    topic: 'asset-management-roles',
    title: 'Major decisions in a joint venture',
    prompt: 'What are the “major decisions” in a joint venture agreement, and what do they mean for the asset manager’s day?',
    tags: ['joint venture', 'major decisions', 'approvals', 'asset management'],
    estMinutes: 0.5,
    answer:
      'They are the matters the agreement reserves for the partners’ approval rather than leaving to the managing partner or its asset manager. They usually include selling or refinancing the property, approving the annual budget and business plan, unbudgeted spending above a threshold, leases above a size threshold, replacing the property manager, and transactions with affiliates. The exact list is whatever the agreement says. For the asset manager it means knowing the list by heart: anything on it needs a written recommendation and the partners’ consent before it happens.',
    explanation:
      'Most of an asset manager’s authority is delegated authority. Inside the approved budget and leasing guidelines it acts; outside them it recommends and asks. Acting first on a major decision is a breach of the agreement, however good the decision.',
  },
  {
    id: 'asset-management-roles-mcq-variance-commentary',
    type: 'mcq',
    level: 1,
    topic: 'asset-management-roles',
    title: 'Who explains a missed budget to investors?',
    prompt:
      'A fund owns a 220-unit apartment community in Chula Vista. This quarter its NOI came in well below budget, and the fund’s quarterly report to its investors needs a paragraph explaining why. Who writes that paragraph, and from whose input?',
    tags: ['asset management', 'property management', 'portfolio management', 'investor reporting', 'variance'],
    estMinutes: 1,
    hints: ['Who owns the property’s business plan and budget, and who speaks to the fund’s investors?'],
    correct: {
      text: 'The asset manager writes it, using the property manager’s explanation of the causes, and the portfolio manager places it in the fund-level report.',
    },
    distractors: [
      {
        text: 'The property manager, because it knows the building best.',
        why: 'The property manager supplies the facts and causes, but it reports to the owner, not to the fund’s investors. The asset manager owns the budget and answers for the result.',
        category: 'concept',
      },
      {
        text: 'The portfolio manager, from the fund’s accounting figures alone.',
        why: 'The portfolio manager speaks to investors about the fund as a whole, but it does not know why one property missed. That explanation comes up from the asset manager.',
        category: 'concept',
      },
      {
        text: 'The fund’s auditor, because the figures need to be independent.',
        why: 'Auditors test the financial statements once a year. They do not write management’s commentary on why a property missed its budget.',
        category: 'concept',
      },
    ],
    explanation:
      'Information flows up a chain: the property manager reports the numbers and causes, the asset manager judges them against the business plan and decides what to do, and the portfolio manager tells investors what it means for the fund. Each level adds judgment; none skips the one below.',
  },
  {
    id: 'asset-management-roles-judgment-concentration-limit',
    type: 'judgment',
    level: 1,
    topic: 'asset-management-roles',
    title: 'A good asset deal that breaks a fund limit',
    prompt:
      'You are the portfolio manager of an open-end fund worth {fund|usd} (illustrative). The fund’s guidelines cap any one metro area at {limit|pct} of fund value, and San Diego is already {=limit-0.02|pct}. The asset manager for the fund’s Mission Valley apartments proposes buying the adjacent site for {cost|usd} to build a second phase, with a strong projected return. The fund’s documents allow a small development allocation, and this phase would fit within it, but the metro cap still applies. Buying it would take San Diego to {=(fund*(limit-0.02)+cost)/(fund+cost)|pct1} of the fund. What do you do?',
    tags: ['portfolio management', 'asset management', 'concentration', 'fund guidelines'],
    estMinutes: 3,
    hints: ['Whose decision is the asset’s business plan, and whose is the fund’s exposure?', 'Compare the San Diego share after the purchase with the limit.'],
    vars: [
      { name: 'fund', min: 1200000000, max: 1600000000, step: 50000000, format: 'usd' },
      { name: 'limit', choices: [0.3, 0.35], format: 'pct' },
      { name: 'cost', min: 60000000, max: 90000000, step: 5000000, format: 'usd' },
    ],
    options: [
      {
        text: 'Judge the proposal at the fund level: it would break the San Diego limit, so either pair it with a sale of other San Diego property that keeps the fund within the limit, or decline it, and explain the fund-level reason to the asset manager.',
        rating: 'best',
        why: 'The asset manager’s job is to make the best case for the asset; yours is to hold the fund inside the strategy its investors bought. A paired sale can keep a good asset idea alive without breaching the guidelines.',
      },
      {
        text: 'Decline it because of the limit, without looking further.',
        rating: 'acceptable',
        why: 'It respects the guidelines, which matters most, but it may throw away a good opportunity that a sale elsewhere in San Diego could have made room for.',
      },
      {
        text: 'Approve it: the projected return beats the fund’s target, and that is what investors want.',
        rating: 'poor',
        why: 'An asset’s return does not override a fund limit. Investors chose this fund partly for its diversification; breaching the cap changes the risk they bought.',
        category: 'concept',
      },
      {
        text: 'Leave it to the asset manager: the site is next to its property, so it is an asset-level decision.',
        rating: 'poor',
        why: 'The business case is asset-level, but adding {cost|usd} of San Diego exposure is an allocation decision, and allocation belongs to the portfolio manager.',
        category: 'concept',
      },
    ],
    explanation:
      'The same proposal looks different from each seat. At the asset level it is a good project. At the fund level it takes San Diego from {=limit-0.02|pct} to {=(fund*(limit-0.02)+cost)/(fund+cost)|pct1} against a {limit|pct} cap. The portfolio manager decides allocation, and a breach of the guidelines is not a judgment call it can make alone.',
  },
  {
    id: 'asset-management-roles-judgment-renewal-authority',
    type: 'judgment',
    level: 1,
    topic: 'asset-management-roles',
    title: 'A renewal outside the leasing guidelines',
    prompt:
      'You are the asset manager of a Kearny Mesa office building (illustrative). The approved leasing guidelines let the property manager sign renewals at no less than {floor|pct} of the budgeted rent of {budget|usd2} per SF a year (full-service gross, illustrative), so no more than {=1-floor|pct} below budget. A tenant of {sf} SF whose lease expires in four months will renew for five years at {offer|usd2} per SF, {=1-offer/budget|pct1} below budget, and the property manager asks you to “just approve it so we don’t lose them”. What do you do?',
    tags: ['asset management', 'property management', 'leasing guidelines', 'approvals', 'renewal'],
    estMinutes: 3,
    hints: ['Is the offer inside the authority the guidelines give the property manager?', 'What would you need to know to decide whether the offer is good?'],
    vars: [
      { name: 'budget', choices: [41, 43, 45], format: 'usd2' },
      { name: 'floor', choices: [0.95, 0.97], format: 'pct' },
      { name: 'cut', choices: [0.07, 0.09, 0.11] },
      { name: 'offer', formula: '=ROUND(budget*(1-cut),2)', format: 'usd2' },
      { name: 'sf', choices: [6500, 8200, 9800], format: 'int' },
    ],
    options: [
      {
        text: 'Ask the property manager for the tenant’s requests, its credit and the market evidence, compare renewing at this rent with the downtime, costs and concessions of re-leasing, then approve, counter or decline in writing yourself, since the offer is outside the property manager’s authority.',
        rating: 'best',
        why: 'The guidelines put this renewal in your hands. A renewal below budget can still be the right answer once vacancy and re-leasing costs are counted, but that is a judgment the asset manager makes and records.',
      },
      {
        text: 'Approve it: keeping a tenant is almost always cheaper than replacing one.',
        rating: 'acceptable',
        why: 'Often true, and it may be the right call. But approving without looking at the alternative or the market means you cannot explain the decision to the owners if it goes wrong.',
      },
      {
        text: 'Tell the property manager to sign it: leasing is its job.',
        rating: 'poor',
        why: 'Leasing activity is the property manager’s job; leasing approvals outside the guidelines are not. The offer is below the {floor|pct} floor, so it needs your approval.',
        category: 'concept',
      },
      {
        text: 'Decline it: the guidelines say renewals must be at least {floor|pct} of budget.',
        rating: 'poor',
        why: 'The floor limits the property manager’s authority, not yours. Rejecting a renewal only because it misses budget may leave the space empty for months at a far greater cost.',
        category: 'concept',
      },
    ],
    explanation:
      'Leasing guidelines are delegated authority: inside them the property manager signs; outside them it brings the deal to the asset manager. Here the offer is {=1-offer/budget|pct1} below the budget against a floor of {floor|pct}, so the decision is yours, and it should rest on the comparison with re-leasing, not on the budget alone. (The arithmetic of that comparison is in the leasing strategy topic.)',
  },
  {
    id: 'asset-management-roles-order-lease-approval',
    type: 'order',
    level: 1,
    topic: 'asset-management-roles',
    title: 'Who touches a major lease, in order',
    prompt:
      'A prospective tenant wants a large suite in a joint-venture office building in Sorrento Valley. The lease is above the size threshold that makes it a major decision under the JV agreement. Put the steps in order, from the first proposal to the tenant moving in.',
    tags: ['leasing', 'approvals', 'major decisions', 'property management', 'asset management'],
    estMinutes: 1.5,
    hints: ['The owners approve last, and only a deal the asset manager is recommending. Lawyers draft once the terms are agreed.'],
    lines: [
      'The tenant’s broker sends a proposal to the building’s leasing team',
      'The leasing team checks it against the approved leasing guidelines and reports it to the asset manager',
      'The asset manager tests the economics against the business plan and negotiates a counter-proposal',
      'The asset manager sends a written lease recommendation to the JV partners',
      'The partners approve the lease as a major decision',
      'Lawyers draft and negotiate the lease, and the asset manager confirms it matches the approved terms',
      'The property manager sets the tenant up for billing and coordinates the move-in',
    ],
    trap: 'The partners approve after the asset manager has negotiated and recommended the terms, not before, and the property manager comes back in at the end to run the tenancy.',
    explanation:
      'Each role touches the lease at a different point: the leasing team and property manager bring the deal in and run it once signed, the asset manager shapes the economics and recommends, and the owners approve what their agreement reserves for them.',
  },
]);
