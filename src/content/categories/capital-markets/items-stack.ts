/** Debt & Capital Markets: the capital stack. Every figure is illustrative. */
import { across, down, fill, fillBlock, given, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const TOPIC = 'capital-markets-stack';

/** Stack table: four layers, shares, attachment and detachment points, blended cost. */
const STACK = {
  sheets: [
    sheet(
      'Stack',
      {
        A1: title('Capital stack (illustrative)'),
        A3: label('Total project cost'),
        B3: input(60000000, 'usd', [58000000, 70000000, 1000000]),
        B5: header('Amount'),
        C5: header('Cost of capital'),
        D5: header('Share of cost'),
        E5: header('Attaches at'),
        F5: header('Detaches at'),
        G5: header('Annual cost ($)'),
        A6: label('Senior loan'),
        B6: input(36000000, 'usd', [33000000, 38000000, 500000]),
        C6: input(0.065, 'pct2', [0.055, 0.075, 0.0025]),
        A7: label('Mezzanine loan'),
        B7: input(6000000, 'usd', [4000000, 7000000, 500000]),
        C7: input(0.11, 'pct2', [0.1, 0.14, 0.005]),
        A8: label('Preferred equity'),
        B8: input(5000000, 'usd', [3000000, 6000000, 500000]),
        C8: input(0.12, 'pct2', [0.1, 0.14, 0.005]),
        A9: label('Common equity (the rest)'),
        B9: target('=B3-SUM(B6:B8)', 'usd'),
        C9: input(0.18, 'pct2', [0.15, 0.22, 0.005]),
        ...down('D6', 4, target('=B6/$B$3', 'pct1')),
        E6: given('=0', 'pct1'),
        ...down('E7', 3, target('=F6', 'pct1')),
        ...down('F6', 4, target('=E6+D6', 'pct1', { allowConstant: true })),
        ...down('G6', 4, target('=B6*C6', 'usd')),
        A10: total('Total'),
        B10: given('=SUM(B6:B9)', 'usd'),
        G10: target('=SUM(G6:G9)', 'usd'),
        A12: label('Blended cost of capital'),
        B12: target('=G10/B10', 'pct2'),
        A14: note('Attachment and detachment are measured as a share of total cost, from the senior loan down. Senior attaches at 0%.'),
      },
      { A: 250, B: 120, C: 120, D: 110, E: 110, F: 110, G: 130 },
    ),
  ],
};

/** Loss waterfall: value falls in three scenarios; losses fill from the bottom of the stack up. */
const WATERFALL = {
  sheets: [
    sheet(
      'Losses',
      {
        A1: title('Who loses when value falls (illustrative)'),
        A3: label('Original value'),
        B3: input(50000000, 'usd', [44000000, 56000000, 1000000]),
        A4: label('Senior loan'),
        B4: input(30000000, 'usd', [28000000, 34000000, 500000]),
        A5: label('Mezzanine loan'),
        B5: input(7500000, 'usd', [4000000, 8000000, 500000]),
        A6: label('Common equity'),
        B6: given('=B3-B4-B5', 'usd'),
        B8: header('Scenario 1'),
        C8: header('Scenario 2'),
        D8: header('Scenario 3'),
        A9: label('Fall in value'),
        B9: input(0.1, 'pct', [0.05, 0.55, 0.01]),
        C9: input(0.3, 'pct', [0.2, 0.6, 0.01]),
        D9: input(0.5, 'pct', [0.4, 0.65, 0.01]),
        A10: label('Value after the fall'),
        ...across('B10', 3, target('=$B$3*(1-B9)', 'usd')),
        A11: label('Senior recovers'),
        ...across('B11', 3, target('=MIN($B$4,B10)', 'usd')),
        A12: label('Mezzanine recovers'),
        ...across('B12', 3, target('=MAX(0,MIN($B$5,B10-$B$4))', 'usd')),
        A13: label('Common equity recovers'),
        ...across('B13', 3, target('=MAX(0,B10-$B$4-$B$5)', 'usd')),
        A15: label('Senior loss (% of its balance)'),
        ...across('B15', 3, target('=1-B11/$B$4', 'pct1')),
        A16: label('Mezzanine loss'),
        ...across('B16', 3, target('=1-B12/$B$5', 'pct1')),
        A17: label('Common equity loss'),
        ...across('B17', 3, target('=1-B13/$B$6', 'pct1')),
        A19: label('Check: value - recoveries'),
        B19: given('=B10-SUM(B11:B13)', 'usd'),
        C19: given('=C10-SUM(C11:C13)', 'usd'),
        D19: given('=D10-SUM(D11:D13)', 'usd'),
        A21: note('Losses are absorbed from the bottom of the stack up. A layer recovers what is left of the value after the layers above it are paid.'),
      },
      { A: 250, B: 120, C: 120, D: 120 },
    ),
  ],
};

export const ITEMS = categoryItems('capital-markets', [
  {
    id: 'capital-markets-stack-flashcard-layers',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'The four layers of the capital stack',
    prompt: 'Name the four layers of a typical capital stack from the top (first repaid) to the bottom, and say how risk and cost change down the stack.',
    tags: ['capital stack', 'senior loan', 'mezzanine', 'preferred equity', 'common equity'],
    estMinutes: 0.5,
    answer:
      'Senior loan (first claim on the property and cash flow, lowest cost), mezzanine loan (a loan secured by the ownership interests in the borrower, behind the senior loan, higher cost), preferred equity (an ownership interest with a priority return ahead of common equity), common equity (last in line, takes the first losses and the upside, highest target return). Each layer down is more exposed to loss, so each charges more.',
    explanation:
      'Priority and price go together. The senior lender is repaid first and accepts the lowest return; common equity is repaid last and needs the highest. A lender or investor is really choosing a position in this order.',
  },
  {
    id: 'capital-markets-stack-mcq-mezz-vs-preferred',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Mezzanine debt or preferred equity?',
    prompt: 'Both sit between the senior loan and the common equity. Which statement correctly separates mezzanine debt from preferred equity?',
    tags: ['mezzanine', 'preferred equity', 'capital stack'],
    estMinutes: 1,
    hints: ['One is a loan and one is an ownership interest. Ask what each holder owns or holds a claim on.'],
    correct: {
      text: 'Mezzanine is a loan secured by the ownership interests in the borrower, usually with an intercreditor agreement with the senior lender. Preferred equity is an ownership interest in the company with a priority return and no loan.',
    },
    distractors: [
      { text: 'Mezzanine is a second mortgage on the property; preferred equity is debt that is paid off first.', why: 'Mezzanine is secured by the owners’ interests in the borrower, not by the property itself, and preferred equity is equity, not debt. The senior lender usually does not permit another lien on the property.', category: 'concept' },
      { text: 'They are the same thing with different names.', why: 'They differ in legal form: one is a loan with a maturity and a creditor’s remedies, the other an ownership interest with different remedies. The cost, covenants and what happens in a default differ.', category: 'concept' },
      { text: 'Mezzanine is repaid after common equity; preferred equity before.', why: 'Both rank ahead of common equity. Mezzanine is a debt claim; preferred equity ranks behind all the debt.', category: 'concept' },
    ],
    explanation:
      'Mezzanine debt is a loan: it has a maturity, an interest rate and a lender’s remedies, and is secured by a pledge of the ownership interests in the borrower. Preferred equity is an ownership interest paid before common equity but after all the debt. How each is enforced in a default is a matter for the documents and the law, so treat this as the concept, not legal advice.',
  },
  {
    id: 'capital-markets-stack-numeric-first-loss',
    type: 'numeric',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'How far can value fall before the mezzanine loses?',
    prompt:
      'A Mission Valley apartment project is worth {value|usd} (illustrative). It is financed with a senior loan of {=value*sp|usd} and a mezzanine loan of {=value*mp|usd}; the rest is common equity. By what percentage must the value fall before the mezzanine lender loses its first dollar?',
    tags: ['capital stack', 'attachment point', 'mezzanine', 'loss'],
    estMinutes: 2,
    hints: ['Who absorbs the first losses? Common equity, until it is gone.', 'The equity cushion is 1 - (senior + mezzanine) / value.'],
    vars: [
      { name: 'value', min: 40000000, max: 70000000, step: 1000000, format: 'usd' },
      { name: 'sp', choices: [0.55, 0.6, 0.65], format: 'pct' },
      { name: 'mp', choices: [0.08, 0.1, 0.12], format: 'pct' },
    ],
    answer: '=1-sp-mp',
    format: 'pct1',
    tolerance: { abs: 0.001 },
    mistakes: [
      { formula: '=1-sp', label: 'That is the fall that wipes out the whole mezzanine layer, not the one where it starts to lose.', category: 'concept' },
      { formula: '=sp+mp', label: 'This is the mezzanine’s detachment LTV, a share of value, not a fall in value. The cushion below it is 1 minus that.', category: 'concept' },
      { formula: '=mp', label: 'The cushion is the common equity, which is everything not borrowed: 1 minus senior minus mezzanine.', category: 'wrong-base' },
    ],
    explanation:
      'Senior + mezzanine = {=sp+mp|pct} of value, so the common equity is {=1-sp-mp|pct1}. Losses hit equity first: the mezzanine loses only once value falls by more than {=1-sp-mp|pct1}, and is wiped out at a fall of {=1-sp|pct1}.',
  },
  {
    id: 'capital-markets-stack-numeric-blended-cost',
    type: 'numeric',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Blended cost of the stack',
    prompt:
      'A {cost|usd} project is funded by a {senior|usd} senior loan at {sr|pct2}, a {mezz|usd} mezzanine loan at {mr|pct2} and common equity for the rest, which targets {er|pct2}. (All rates illustrative.) What is the blended cost of capital, weighting each layer by its share of the total?',
    tags: ['blended cost', 'capital stack', 'weighted average'],
    estMinutes: 2,
    hints: ['Equity is whatever the debt does not cover.', 'Blended cost = sum of (amount × cost) ÷ total cost.'],
    vars: [
      { name: 'cost', min: 40000000, max: 70000000, step: 1000000, format: 'usd' },
      { name: 'senior', formula: '=cost*0.6', format: 'usd' },
      { name: 'mezz', formula: '=cost*0.15', format: 'usd' },
      { name: 'sr', choices: [0.06, 0.065, 0.07], format: 'pct2' },
      { name: 'mr', choices: [0.11, 0.12, 0.13], format: 'pct2' },
      { name: 'er', choices: [0.16, 0.18, 0.2], format: 'pct2' },
    ],
    answer: '=(senior*sr+mezz*mr+(cost-senior-mezz)*er)/cost',
    format: 'pct2',
    tolerance: { abs: 0.0002 },
    mistakes: [
      { formula: '=AVERAGE(sr,mr,er)', label: 'A simple average ignores size. Weight each rate by the layer’s share of the total.', category: 'wrong-base' },
      { formula: '=(senior*sr+mezz*mr)/(senior+mezz)', label: 'That is the cost of the debt only. The blended cost includes the equity layer.', category: 'incomplete' },
      { formula: '=(senior*sr+mezz*mr)/cost', label: 'Common equity has a cost too: its share times its target return belongs in the sum.', category: 'omitted' },
    ],
    explanation:
      'Equity = {=cost-senior-mezz|usd}. Annual cost = {=senior*sr|usd} + {=mezz*mr|usd} + {=(cost-senior-mezz)*er|usd} = {=senior*sr+mezz*mr+(cost-senior-mezz)*er|usd}. Divided by {cost|usd} that is {=(senior*sr+mezz*mr+(cost-senior-mezz)*er)/cost|pct2}. Cheap senior debt pulls the blend down; more debt lowers it further, but at the price of risk.',
  },
  {
    id: 'capital-markets-stack-grid-stack-table',
    type: 'grid',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Build the capital stack table',
    prompt:
      'Complete the capital stack for a development (illustrative figures): common equity is the balance of the cost. For each layer compute its share of cost, the point where it attaches and detaches (as a share of total cost, starting with the senior loan at 0%), and its annual cost in dollars. Then compute the total annual cost and the blended cost of capital.',
    tags: ['capital stack', 'attachment point', 'blended cost', 'SUM'],
    estMinutes: 8,
    hints: [
      'Common equity = total cost minus the other three layers.',
      'A layer attaches where the layer above it detaches: detach = attach + share.',
      'Blended cost = total annual cost / total capital. Annual cost per layer = amount × cost.',
    ],
    workbook: STACK,
    mistakes: [
      { label: 'Attachment is cumulative: a layer starts where the one above it ends (the previous detachment point), not at the previous share.', category: 'concept', cells: fill('E8', 2, '=D7', 'down') },
      { label: 'Detachment = attachment + share of cost. Using the share alone forgets the layers above.', category: 'concept', cells: fill('F7', 3, '=D7', 'down') },
      { label: 'A simple average of the four rates ignores size. Divide total annual cost by total capital.', category: 'wrong-base', cells: { B12: '=AVERAGE(C6:C9)' } },
      { label: 'The share of cost is the layer divided by total cost, not by the debt alone.', category: 'wrong-base', cells: fill('D6', 4, '=B6/SUM($B$6:$B$8)', 'down') },
    ],
    explanation:
      'The stack always sums to total cost, which is why common equity is the plug. Each layer’s attachment point is the sum of the shares above it; the common equity detaches at 100%. The blended cost is a weighted average, pulled toward the senior loan’s rate because it is the biggest layer.',
  },
  {
    id: 'capital-markets-stack-grid-loss-waterfall',
    type: 'grid',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Loss waterfall by layer',
    prompt:
      'A development is worth the original value shown, financed with a senior loan, a mezzanine loan and common equity (illustrative). Value falls by three different amounts. For each scenario compute the value after the fall, what each layer recovers and each layer’s loss as a percentage of its balance. Losses are absorbed from the bottom up and a layer can never recover more than it is owed or less than zero.',
    tags: ['loss waterfall', 'capital stack', 'MIN', 'MAX'],
    estMinutes: 9,
    hints: [
      'The senior loan recovers the lower of its balance and the value left: MIN.',
      'Mezzanine gets what is left after the senior loan, capped at its balance, and never below zero: MAX(0, MIN(...)).',
      'Common equity is the value left after both loans, floored at zero. Loss % = 1 - recovery / balance.',
    ],
    workbook: WATERFALL,
    edgeCases: [
      { B3: 50000000, B4: 30000000, B5: 7500000, B9: 0.1, C9: 0.3, D9: 0.55 },
      { B3: 44000000, B4: 34000000, B5: 8000000, B9: 0.15, C9: 0.35, D9: 0.6 },
      { B3: 60000000, B4: 26000000, B5: 5000000, B9: 0.05, C9: 0.25, D9: 0.45 },
    ],
    mistakes: [
      { label: 'Losses are not shared pro rata. Equity absorbs them first, then the mezzanine, then the senior loan.', category: 'concept', cells: fillBlock('B15', 3, 3, '=B$9') },
      { label: 'A layer cannot recover less than zero. Without MAX(0, ...) a deep fall shows a negative recovery for the mezzanine.', category: 'function', cells: fill('B12', 3, '=MIN($B$5,B10-$B$4)') },
      { label: 'Common equity cannot recover less than zero either: once the value is below the loans, equity is wiped out at zero.', category: 'function', cells: fill('B13', 3, '=B10-$B$4-$B$5') },
      { label: 'The senior loan recovers at most its balance. Capping it at value alone lets it recover more than it is owed.', category: 'function', cells: fill('B11', 3, '=B10') },
    ],
    explanation:
      'Equity is wiped out first. Only when the fall exceeds the equity cushion does the mezzanine start to lose, and only when value falls below the senior loan does the senior lender lose anything. The check row ties recoveries to the value left, so a recovery that goes negative or above the balance shows up as a break.',
  },
  {
    id: 'capital-markets-stack-errorhunt-loss-waterfall',
    type: 'errorhunt',
    level: 1,
    topic: TOPIC,
    noLegalClaim: true,
    title: 'Fix the loss waterfall',
    prompt:
      'A colleague built this loss waterfall (illustrative figures). Losses should be absorbed from the bottom of the stack up, and no layer can recover less than nothing or more than it is owed. Three cells are wrong. Find them and fix them.',
    tags: ['loss waterfall', 'error hunt', 'capital stack'],
    estMinutes: 5,
    hints: ['Look at the check row: it should be zero in every scenario.', 'One problem is in recoveries of the mezzanine, one in the senior loan, and one in a loss percentage.'],
    workbook: WATERFALL,
    edgeCases: [
      { B3: 50000000, B4: 30000000, B5: 7500000, B9: 0.1, C9: 0.3, D9: 0.55 },
      { B3: 44000000, B4: 34000000, B5: 8000000, B9: 0.15, C9: 0.35, D9: 0.6 },
      { B3: 60000000, B4: 26000000, B5: 5000000, B9: 0.05, C9: 0.25, D9: 0.45 },
    ],
    bugs: [
      { label: 'The mezzanine recovery has no floor at zero, so in a deep fall it goes negative. Use MAX(0, MIN(mezzanine, value - senior)).', category: 'function', cells: fill('B12', 3, '=MIN($B$5,B10-$B$4)') },
      { label: 'The senior loan cannot recover more than its balance. Use MIN(senior, value).', category: 'function', cells: fill('B11', 3, '=B10') },
      { label: 'Equity’s loss is not the fall in value: it takes the first losses, so its loss is 1 - recovery / equity.', category: 'concept', cells: fill('B17', 3, '=B$9') },
    ],
    explanation:
      'These are the waterfall’s usual errors: letting a recovery run past what is owed, letting it go negative, and sharing the loss pro rata instead of bottom-up. A tie-out check catches the first two, but not the third.',
  },
]);
