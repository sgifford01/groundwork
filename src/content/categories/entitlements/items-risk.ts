/**
 * Entitlements & Zoning: timeline and risk (subtopic entitlements-risk).
 * Arithmetic and judgment on illustrative figures; no real-world rule is stated (noLegalClaim).
 * The seed question entitlements-risk-numeric-expected-carry lives in items.ts.
 */
import { down, fill, given, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

export const ITEMS = categoryItems('entitlements', [
  {
    id: 'entitlements-risk-grid-decision-tree',
    type: 'grid',
    level: 2,
    topic: 'entitlements-risk',
    noLegalClaim: true,
    title: 'Entitlement decision tree',
    prompt:
      'You are pricing an unentitled site in Linda Vista. Your team sees three outcomes, each with a probability, a land value when it happens and the months it takes. Work out the expected value, the expected time and carry, the present value of each outcome and the most you can pay for the land today. All figures are illustrative; carry is not discounted, for simplicity.',
    tags: ['entitlement risk', 'expected value', 'present value', 'decision tree', 'SUMPRODUCT'],
    estMinutes: 8,
    hints: [
      'Every expected figure weights each outcome by its probability. The denial probability is already worked out for you.',
      'SUMPRODUCT(probabilities, values) is an expected value. PV of an outcome = value / (1 + rate)^(months / 12).',
      'Most to pay today = expected PV - expected carry - pursuit costs.',
    ],
    workbook: {
      sheets: [
        sheet(
          'Tree',
          {
            A1: title('Entitlement decision tree (illustrative figures)'),
            A3: header('Outcome', 'left'),
            B3: header('Probability'),
            C3: header('Land value'),
            D3: header('Months'),
            E3: header('PV of land value'),
            A4: label('Approved as proposed'),
            B4: input(0.55, 'pct', [0.45, 0.7, 0.05]),
            C4: input(14500000, 'usd', [11000000, 18000000, 250000]),
            D4: input(16, 'int', [12, 20, 1]),
            A5: label('Approved with fewer homes'),
            B5: input(0.25, 'pct', [0.1, 0.25, 0.05]),
            C5: input(10800000, 'usd', [8000000, 11000000, 250000]),
            D5: input(22, 'int', [18, 28, 1]),
            A6: label('Denied (existing zoning)'),
            B6: given('=1-B4-B5', 'pct'),
            C6: input(6200000, 'usd', [4000000, 7500000, 250000]),
            D6: input(12, 'int', [8, 14, 1]),
            ...down('E4', 3, target('=C4/(1+$B$10)^(D4/12)', 'usd')),
            A8: label('Carry cost per month'),
            B8: input(55000, 'usd', [30000, 90000, 5000]),
            A9: label('Pursuit costs (design, studies, consultants)'),
            B9: input(850000, 'usd', [400000, 1500000, 50000]),
            A10: label('Annual discount rate for land at risk'),
            B10: input(0.15, 'pct', [0.12, 0.2, 0.01]),
            A12: header('Results', 'left'),
            A13: label('Check: probabilities sum to 100% (should be 0)'),
            B13: target('=SUM(B4:B6)-1', 'pct', { allowConstant: true }),
            A14: label('Expected land value'),
            B14: target('=SUMPRODUCT(B4:B6,C4:C6)', 'usd'),
            A15: label('Expected months to an outcome'),
            B15: target('=SUMPRODUCT(B4:B6,D4:D6)', 'num1'),
            A16: label('Expected carry cost'),
            B16: target('=B8*B15', 'usd'),
            A17: label('Expected present value of the land'),
            B17: target('=SUMPRODUCT(B4:B6,E4:E6)', 'usd'),
            A18: total('Most to pay for the land today'),
            B18: target('=B17-B16-B9', 'usd', { bold: true, border: 'top' }),
            A20: note('Illustrative figures. Carry is not discounted, for simplicity.'),
          },
          { A: 300, B: 110, C: 130, D: 80, E: 140 },
        ),
      ],
    },
    mistakes: [
      { label: 'The discount rate is annual, so the exponent is in years: months / 12.', category: 'units', cells: fill('E4', 3, '=C4/(1+$B$10)^D4', 'down') },
      {
        label: 'An expected value weights each outcome by its probability. A plain average treats a denial as just as likely as an approval.',
        category: 'concept',
        cells: { B15: '=AVERAGE(D4:D6)' },
      },
      { label: 'Carry runs until the outcome, whichever it is. Use the expected months, not the approval case alone.', category: 'concept', cells: { B16: '=B8*D4' } },
      { label: 'The outcomes arrive months from now. Weight the PV column, not the undiscounted values.', category: 'timing', cells: { B17: '=SUMPRODUCT(B4:B6,C4:C6)' } },
      { label: 'Holding the land until the outcome costs carry as well. Subtract the expected carry, not just the pursuit costs.', category: 'omitted', cells: { B18: '=B17-B9' } },
      {
        label: 'Paying the approved value for unentitled land takes on the approval risk for free. Start from the expected present value.',
        category: 'concept',
        cells: { B18: '=C4-B16-B9' },
      },
    ],
    explanation:
      'A decision tree prices land the way a buyer should: every outcome counts in proportion to its probability, later outcomes are discounted for time, and the cost of waiting comes off the top. The gap between the approved value and the most you can pay is the price of the approval risk. If the seller wants the approved value today, they are asking you to carry that risk for nothing.',
  },
  {
    id: 'entitlements-risk-gonogo-land-option',
    type: 'gonogo',
    level: 2,
    topic: 'entitlements-risk',
    noLegalClaim: true,
    title: 'Tie up the land during entitlement?',
    prompt:
      "Your firm ties up land during entitlement only if three illustrative rules are met: the asking price is no more than the probability-weighted land value less the pursuit costs (here {pursuit|usd}); the carry in the bad case, an appeal, fits within the {budget|usd} budget; and the option runs at least as long as the bad-case timeline. Here is a site in Barrio Logan. Go or no-go?",
    tags: ['entitlement risk', 'land option', 'carry cost', 'expected value'],
    estMinutes: 2,
    hints: ['Work out each rule on its own. One failure is a no-go.'],
    vars: [
      { name: 'v_ok', min: 9000000, max: 14000000, step: 250000, format: 'usd' },
      { name: 'v_no', min: 4000000, max: 6500000, step: 250000, format: 'usd' },
      { name: 'prob', choices: [0.55, 0.6, 0.65, 0.7, 0.75], format: 'pct' },
      { name: 'pursuit', min: 600000, max: 1400000, step: 50000, format: 'usd' },
      { name: 'ask', min: 6500000, max: 11000000, step: 250000, format: 'usd' },
      { name: 'carry', min: 30000, max: 80000, step: 5000, format: 'usd' },
      { name: 'base', choices: [12, 14, 16, 18] },
      { name: 'extra', choices: [6, 8, 10, 12] },
      { name: 'budget', choices: [1200000, 1500000, 1800000], format: 'usd' },
      { name: 'option', choices: [20, 24, 28, 30] },
    ],
    metrics: [
      { label: 'Land value if approved', value: '=v_ok', format: 'usd' },
      { label: 'Land value if denied', value: '=v_no', format: 'usd' },
      { label: 'Chance of approval', value: '=prob', format: 'pct' },
      { label: 'Asking price', value: '=ask', format: 'usd' },
      { label: 'Carry per month', value: '=carry', format: 'usd' },
      { label: 'Months to approval (base case)', value: '=base', format: 'int' },
      { label: 'Extra months if appealed', value: '=extra', format: 'int' },
      { label: 'Option term (months)', value: '=option', format: 'int' },
    ],
    criteria: [
      {
        label: 'Asking price no more than the probability-weighted value less pursuit costs',
        pass: '=ask<=prob*v_ok+(1-prob)*v_no-pursuit',
        note: 'Weighted value less pursuit is {=prob*v_ok+(1-prob)*v_no-pursuit|usd} against an asking price of {ask|usd}.',
      },
      {
        label: 'Bad-case carry within the budget',
        pass: '=carry*(base+extra)<=budget',
        note: 'Carry for {=base+extra} months is {=carry*(base+extra)|usd} against a budget of {budget|usd}.',
      },
      { label: 'Option lasts through the bad-case timeline', pass: '=option>=base+extra', note: 'The option runs {option} months; the bad case takes {=base+extra} months.' },
    ],
    explanation:
      'Each rule protects against a different way of losing money during entitlement: overpaying for approval risk, running out of carry budget if an appeal drags on, and losing the site when the option expires before the approval arrives. Check the bad case, not just the expected one, because that is when an option runs out.',
  },
  {
    id: 'entitlements-risk-judgment-close-before-entitlement',
    type: 'judgment',
    level: 2,
    topic: 'entitlements-risk',
    noLegalClaim: true,
    title: 'Close on the land before entitlement?',
    prompt:
      'A seller in Grantville offers your firm a site at {ask|usd}, close to what it would be worth once entitled ({v_ok|usd}), but wants a non-refundable close now, before any approval. Your team puts the chance of approval at {prob|pct}; if it is denied, the land is worth {v_no|usd} under the existing zoning; pursuit costs are about {pursuit|usd}. (Illustrative figures.) What do you do?',
    tags: ['entitlement risk', 'land price', 'expected value', 'land option'],
    estMinutes: 2,
    vars: [
      { name: 'v_ok', choices: [12000000, 13500000, 15000000], format: 'usd' },
      { name: 'ask', formula: '=ROUND(v_ok*0.97,-4)', format: 'usd' },
      { name: 'prob', choices: [0.6, 0.65, 0.7], format: 'pct' },
      { name: 'v_no', choices: [5500000, 6500000], format: 'usd' },
      { name: 'pursuit', choices: [900000, 1200000], format: 'usd' },
      { name: 'max_now', formula: '=prob*v_ok+(1-prob)*v_no-pursuit', format: 'usd' },
    ],
    options: [
      {
        text: 'Counter: control the site with an option or a contract that closes only after approval, at a price near {ask|usd}; or, if the seller insists on closing now, pay no more than about {max_now|usd}, the probability-weighted value less pursuit costs.',
        rating: 'best',
        why: 'Either structure stops you paying for approval risk you would be carrying. Closing now at the entitled price hands you all of the risk and none of the discount.',
      },
      {
        text: 'Walk away: unentitled land priced like entitled land is not a deal.',
        rating: 'acceptable',
        why: 'The price is wrong, but walking away gives up a site that could work on other terms. Make the counter-offer first.',
      },
      {
        text: 'Close now at {ask|usd}: approval is more likely than not, so the price is fair.',
        rating: 'poor',
        why: 'More likely than not is not certain. At a {prob|pct} chance the land is worth about {=prob*v_ok+(1-prob)*v_no|usd} before any costs, well below the asking price.',
        category: 'concept',
      },
      {
        text: 'Close now at {ask|usd} and plan to make up the difference by building more homes than the zoning allows.',
        rating: 'poor',
        why: 'That bets on approvals you do not have yet. Extra density has to be granted, and pricing it in now pays the seller for your own future work and risk.',
        category: 'concept',
      },
    ],
    explanation:
      'Unentitled land is worth the probability-weighted value of its outcomes, less the cost of getting there: about {max_now|usd} here, against an asking price of {ask|usd}. The gap is the price of the approval risk. Either the seller keeps that risk (a contract that closes on approval) or the price falls to reflect it.',
  },
  {
    id: 'entitlements-risk-explain-delay-cost',
    type: 'explain',
    level: 2,
    topic: 'entitlements-risk',
    noLegalClaim: true,
    title: 'Explain: what a delay really costs',
    prompt:
      'An appeal could delay your entitlement by several months. A colleague budgets the cost of the delay as the monthly carry times the extra months. Explain why the delay costs more than that. (Illustrative; no figures needed.)',
    tags: ['entitlement risk', 'time value', 'carry cost', 'present value'],
    estMinutes: 3,
    hints: ['Carry is what you pay while waiting. What happens to what you are waiting FOR?'],
    rubric: [
      'Carry: option payments or interest, taxes, insurance and consultants for every extra month.',
      'Time value: the payoff (the entitled land value or the project profit) arrives later, so it is worth less today: PV = value / (1 + rate)^(months / 12).',
      'Market risk: rents, construction costs and interest rates can move against the project while it waits.',
      'Deadlines: an option or a loan can expire, or need a paid extension, during the delay.',
      'So the budget should show the carry, the loss in present value and a bad case, not carry alone.',
    ],
    model:
      'Carry is only the visible part. A delay also pushes the payoff later, and entitled value received months later is worth less today, so its present value falls before any carry is paid. While the project waits, rents, construction costs and rates can move against it, and an option or loan may expire or need a paid extension. A good budget shows the carry, the loss in present value and a bad case.',
    trap: 'Counting only carry and ignoring that the payoff itself moves later (time value), or forgetting that the market can change during the delay.',
  },
]);
