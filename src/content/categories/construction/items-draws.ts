/** Construction Cost & Schedule: draws and retainage (the seed document review lives in items.ts). Every figure is illustrative. */
import { across, fill, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const TOPIC = 'construction-draws';

/** Three months of pay applications: cumulative percent complete in, payment due out. */
const PAY_APPS = {
  sheets: [
    sheet(
      'PayApps',
      {
        A1: title('Pay applications (illustrative)'),
        A3: label('Contract sum'),
        B3: input(24000000, 'usd', [18000000, 30000000, 500000]),
        A4: label('Retainage (per the contract)'),
        B4: input(0.05, 'pct1', [0.03, 0.1, 0.01]),
        B6: header('Month 1'),
        C6: header('Month 2'),
        D6: header('Month 3'),
        A7: label('Cumulative work complete (%)'),
        B7: input(0.12, 'pct', [0.08, 0.18, 0.01]),
        C7: input(0.31, 'pct', [0.24, 0.4, 0.01]),
        D7: input(0.52, 'pct', [0.46, 0.6, 0.01]),
        A8: label('Completed to date'),
        ...across('B8', 3, target('=$B$3*B7', 'usd')),
        A9: label('Retainage held'),
        ...across('B9', 3, target('=B8*$B$4', 'usd')),
        A10: label('Earned less retainage'),
        ...across('B10', 3, target('=B8-B9', 'usd')),
        A11: label('Previous payments'),
        B11: input(0, 'usd', false),
        C11: target('=B10', 'usd'),
        D11: target('=C10', 'usd'),
        A12: total('Payment due this month'),
        ...across('B12', 3, target('=B10-B11', 'usd')),
        A14: note('Previous payments are what the owner has already paid: last month’s earned less retainage. Illustrative figures.'),
      },
      { A: 280, B: 130, C: 130, D: 130 },
    ),
  ],
};

export const ITEMS = categoryItems('construction', [
  {
    id: 'construction-draws-flashcard-retainage',
    type: 'flashcard',
    level: 1,
    topic: TOPIC,
    title: 'What retainage is for',
    prompt: 'What is retainage, whose money is it, and when is it released?',
    tags: ['retainage', 'pay application', 'lien release'],
    estMinutes: 0.5,
    answer:
      'Retainage is a percentage of each payment that the owner holds back, at the rate the contract sets, until the work is complete. It is the contractor’s money, earned but not yet paid, and it gives the contractor a reason to finish the punch list and the paperwork. It is normally released at or after substantial or final completion, once the conditions in the contract are met. The percentage and the release terms are set by the contract, and laws in some places limit them.',
    explanation:
      'Retainage is a form of security, not a fee. Because the owner holds a slice of everything the contractor has earned, the contractor has money at stake until the building is finished. When you read a pay application, check that the retainage is computed at the contract’s rate and on the right base, and that the release is tied to the milestone the contract names.',
  },
  {
    id: 'construction-draws-mcq-stored-materials',
    type: 'mcq',
    level: 1,
    topic: TOPIC,
    title: 'Paying for stored materials',
    prompt:
      'A contractor’s pay application bills {amount|usd} for elevators that are in a supplier’s bonded warehouse in Otay Mesa and will not be installed for six months (illustrative). The contract allows stored materials to be billed. What must the owner’s team see before paying?',
    tags: ['stored materials', 'pay application', 'draw request'],
    estMinutes: 1.5,
    hints: ['If you pay for something you cannot see, what would you need to be sure it is yours?'],
    vars: [{ name: 'amount', min: 600000, max: 1400000, step: 100000, format: 'usd' }],
    correct: {
      text: 'Proof that the owner will own the materials (a bill of sale), insurance covering them where they are stored, and a way to inspect them and keep them secure.',
    },
    distractors: [
      {
        text: 'Only the contractor’s signature on the application, because it certifies the percentage billed.',
        why: 'The contractor’s signature is a claim, not proof. The owner is paying for goods it does not hold, so it needs documents that show title, protection and access.',
        category: 'concept',
      },
      {
        text: 'Nothing. Materials ordered for the project are always billable at the full price.',
        why: 'Stored materials are billable only under the contract’s terms, with proof. Without it the owner could pay for goods that the supplier or its lender still has a claim on.',
        category: 'concept',
      },
      {
        text: 'Nothing is billable until the elevators are installed, because only work in place can be paid.',
        why: 'Contracts often allow stored materials to be billed when they are protected. The question is what proof is needed, not whether they can ever be paid.',
        category: 'concept',
      },
    ],
    explanation:
      'The risk with stored materials is paying for goods that are lost, damaged, double-pledged or not what was ordered. Title, insurance and inspection access each close one of those risks, and the lender’s inspector will want all three before it approves the amount.',
  },
  {
    id: 'construction-draws-grid-three-months',
    type: 'grid',
    level: 1,
    topic: TOPIC,
    title: 'Three months of pay applications',
    prompt:
      'A contractor is building a mid-rise apartment building in Chula Vista (illustrative figures). The contract requires retainage on the work completed. Complete the three monthly pay applications: completed to date, retainage held, earned less retainage, previous payments and the payment due. Previous payments are what the owner has already paid, which is last month’s earned less retainage.',
    tags: ['pay application', 'retainage', 'draw request', 'percent complete'],
    estMinutes: 6,
    hints: [
      'Completed to date = contract sum × cumulative percent complete. Retainage comes off that figure.',
      'The owner has already paid the earned-less-retainage figure from last month. This month’s payment is the difference.',
      'Fill right. Previous payments in month 2 = month 1 earned less retainage.',
    ],
    workbook: PAY_APPS,
    mistakes: [
      { label: 'The owner paid last month’s earned less retainage, not the amount completed. Using the full completed figure ignores the retainage it held back.', category: 'wrong-base', cells: fill('C11', 2, '=B8') },
      { label: 'The payment is the cumulative figure less what was already paid. Without the subtraction, each month pays the whole job again.', category: 'omitted', cells: fill('C12', 2, '=C10') },
      { label: 'Retainage comes off the work completed, so the payment is earned less retainage minus previous payments. Without it, the full amount is paid.', category: 'omitted', cells: fill('B12', 3, '=B8-B11') },
      { label: 'Retainage is a percentage of the work completed to date, not of the contract sum.', category: 'wrong-base', cells: fill('B9', 3, '=$B$3*$B$4') },
    ],
    explanation:
      'Every month restarts from the cumulative position: how much work is in place, how much the contract lets the owner keep back, and how much it has already paid. The previous payment is always the prior month’s net figure, because that is what actually left the owner’s account. Retainage is not lost to the contractor: it builds up as the held balance in row 9 and is released at completion.',
  },
  {
    id: 'construction-draws-docreview-draw-package',
    type: 'docreview',
    level: 1,
    topic: TOPIC,
    title: 'Review the draw request package',
    prompt:
      'You are the developer’s analyst for an apartment project in Logan Heights (illustrative). The general contractor has submitted draw request 5, and the construction lender asks for your sign-off before it funds. The contract requires 5% retainage, and the draw conditions say each subcontractor’s lien release must be on file and only approved change orders may be billed. Flag every line you would question.',
    tags: ['draw request', 'lien release', 'change order', 'previous payments', 'retainage'],
    estMinutes: 5,
    hints: [
      'Check each line against the file note beside it: is there a signature, a release, a certificate to match?',
      'Three things are wrong: one number does not agree with last month’s certificate, one document is missing, and one amount has not been approved yet.',
      'Retainage, the contract sums and the inspector’s report are consistent in this package.',
    ],
    vars: [
      { name: 'contract', min: 18000000, max: 26000000, step: 1000000 },
      { name: 'approved', min: 200000, max: 500000, step: 50000 },
      { name: 'complete', choices: [0.5, 0.55, 0.6] },
      { name: 'unapproved', choices: [60000, 80000, 95000] },
      { name: 'revised', formula: '=contract+approved' },
      { name: 'last_cumulative', formula: '=revised*(complete-0.14)' },
      { name: 'completed', formula: '=revised*complete+unapproved' },
      { name: 'retained', formula: '=completed*0.05' },
      { name: 'earned', formula: '=completed-retained' },
      { name: 'cert_previous', formula: '=last_cumulative*0.95' },
      { name: 'shown_previous', formula: '=last_cumulative' },
      { name: 'due', formula: '=earned-shown_previous' },
    ],
    document: {
      kind: 'Draw request package',
      title: 'Draw request 5: cover sheet and file checklist (illustrative)',
      columns: ['Item', 'Amount', 'What the package shows'],
      lines: [
        { id: 'contract', text: 'Original contract sum', cells: ['{contract|usd}', 'Matches the signed contract and the loan budget'] },
        { id: 'approved', text: 'Approved change orders 1 and 2', cells: ['{approved|usd}', 'Both signed by the owner and the architect'] },
        { id: 'revised', text: 'Revised contract sum', cells: ['{revised|usd}', 'Original plus approved change orders'] },
        { id: 'completed', text: 'Work completed and stored to date', cells: ['{completed|usd}', 'Percentages agree with the lender’s inspector report of last week'] },
        { id: 'co3', text: 'Included above: change order 3, extra waterproofing', cells: ['{unapproved|usd}', 'Contractor’s proposal received. Not yet signed by the owner'] },
        { id: 'retainage', text: 'Less retainage at 5%', cells: ['({retained|usd})', 'Computed on the work completed to date'] },
        { id: 'earned', text: 'Total earned less retainage', heading: true, cells: ['{earned|usd}', ''] },
        { id: 'previous', text: 'Less previous payments', cells: ['({shown_previous|usd})', 'Draw 4 certificate paid {cert_previous|usd}'] },
        { id: 'due', text: 'Payment due this month', heading: true, cells: ['{due|usd}', ''] },
        { id: 'lien-concrete', text: 'Lien release: concrete subcontractor', cells: ['', 'Conditional release for this period and unconditional for last period on file'] },
        { id: 'lien-framing', text: 'Lien release: framing subcontractor', cells: ['', 'Conditional release for this period and unconditional for last period on file'] },
        { id: 'lien-plumbing', text: 'Lien release: plumbing subcontractor', cells: ['', 'Unconditional for last period on file. Nothing received for this period'] },
        { id: 'lien-electrical', text: 'Lien release: electrical subcontractor', cells: ['', 'Conditional release for this period and unconditional for last period on file'] },
        { id: 'inspector', text: 'Lender’s inspector report', cells: ['', 'Site walk last week, signed, percentages agree with the schedule of values'] },
        { id: 'insurance', text: 'Builder’s risk insurance certificate', cells: ['', 'Current and naming the lender'] },
      ],
    },
    issues: [
      {
        lines: ['co3'],
        label: 'Change order 3 ({unapproved|usd}) is included in the work billed, but the owner has not signed it. Only approved change orders may be billed.',
        category: 'timing',
      },
      {
        lines: ['previous'],
        label: 'Previous payments are shown as {shown_previous|usd}, but draw 4’s certificate paid {cert_previous|usd}: the package used the completed figure before retainage. The payment due is understated by {=shown_previous-cert_previous|usd}.',
        category: 'arithmetic',
      },
      {
        lines: ['lien-plumbing'],
        label: 'The plumbing subcontractor’s release for this period is missing. The draw conditions require every subcontractor’s release on file before funding.',
        category: 'omitted',
      },
    ],
    explanation:
      'A draw package is checked against its supporting papers, one line at a time. The three problems are of three kinds: money billed before approval, an amount that does not agree with last month’s certificate, and a document that is not in the file. The retainage, the contract sums, the inspector’s report and the other lien releases all agree with the paperwork, and are paid without argument.',
  },
]);
