/**
 * Commercial Leases & ARGUS: free rent, TIs and commissions (subtopic argus-concessions).
 * Arithmetic and conventions on illustrative figures; every convention is stated in the question.
 * Worked examples: argus-ex-ner and argus-ex-discounted-ner in spec-data.ts.
 */
import { across, fill, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const PROPOSALS = {
  sheets: [
    sheet(
      'Proposals',
      {
        A1: title('Two lease proposals for Suite 500 (illustrative)'),
        A3: label('Suite area (SF)'),
        B3: input(8000, 'int', [5000, 12000, 250]),
        B5: header('Proposal A'),
        C5: header('Proposal B'),
        A6: label('Face rent ($/SF/yr, flat)'),
        B6: input(44, 'usd2', [40, 48, 0.5]),
        C6: input(47, 'usd2', [43, 51, 0.5]),
        A7: label('Term (years)'),
        B7: input(5, 'int', { choices: [5, 6] }),
        C7: input(7, 'int', { choices: [7, 8] }),
        A8: label('Free rent (months, inside the term)'),
        B8: input(3, 'int', { choices: [2, 3, 4] }),
        C8: input(8, 'int', { choices: [6, 8, 10] }),
        A9: label('TI allowance ($/SF)'),
        B9: input(45, 'usd2', [35, 55, 1]),
        C9: input(70, 'usd2', [55, 85, 1]),
        A10: label('Leasing commission (% of rent payable)'),
        B10: input(0.06, 'pct', { choices: [0.05, 0.06] }),
        C10: input(0.06, 'pct', { choices: [0.05, 0.06] }),
        A12: label('Face rent over the term ($/SF)'),
        ...across('B12', 2, target('=B6*B7', 'usd2')),
        A13: label('Free rent ($/SF)'),
        ...across('B13', 2, target('=B6*B8/12', 'usd2')),
        A14: label('Rent payable ($/SF)'),
        ...across('B14', 2, target('=B12-B13', 'usd2')),
        A15: label('Leasing commission ($/SF)'),
        ...across('B15', 2, target('=B10*B14', 'usd2')),
        A16: total('Net effective rent ($/SF/yr)'),
        ...across('B16', 2, target('=(B14-B9-B15)/B7', 'usd2', { bold: true, border: 'top' })),
        A17: label('Landlord cash at signing, whole suite'),
        ...across('B17', 2, target('=(B9+B15)*$B$3', 'usd')),
        A19: label('NER advantage of B over A ($/SF/yr)'),
        B19: target('=C16-B16', 'usd2'),
        A21: note('Illustrative figures. Free rent is inside the term; the TI allowance and the full commission are paid at signing; NER is undiscounted.'),
      },
      { A: 330, B: 120, C: 120 },
    ),
  ],
};

export const ITEMS = categoryItems('argus', [
  // ---------------------------------------------------------------- sheet builds
  {
    id: 'argus-concessions-grid-ner-proposals',
    type: 'grid',
    level: 1,
    topic: 'argus-concessions',
    title: 'Compare two proposals on net effective rent',
    prompt:
      'Two prospects want Suite 500 in a Carlsbad office building (illustrative figures). Proposal B has the higher face rent but asks for more free rent and a bigger TI allowance over a longer term. Work out the net effective rent (NER) of each, the landlord’s cash at signing, and which proposal is better on NER. Conventions for this deal: free rent is inside the stated term; the commission is a percentage of rent actually payable (after free rent); the TI allowance and the whole commission are paid at signing; NER is undiscounted, per SF per year.',
    tags: ['concessions', 'net effective rent', 'free rent', 'TI', 'leasing commissions'],
    estMinutes: 7,
    hints: [
      'Work down one column, then fill right: total face rent, less free rent, gives the rent payable.',
      'The commission is a percentage of the rent PAYABLE. NER = (rent payable - TI - commission) / term in years.',
      'Cash at signing = (TI + commission) per SF x suite area.',
    ],
    workbook: PROPOSALS,
    mistakes: [
      { label: 'This deal pays the commission on rent actually payable, after free rent. Using face rent overstates it.', category: 'wrong-base', cells: fill('B15', 2, '=B10*B12', 'right') },
      { label: 'Free rent is in MONTHS: face rent per year x months / 12.', category: 'units', cells: fill('B13', 2, '=B6*B8', 'right') },
      { label: 'NER here is per SF per YEAR: divide by the term in years, not months.', category: 'units', cells: fill('B16', 2, '=(B14-B9-B15)/(B7*12)', 'right') },
      { label: 'The TI allowance is a concession too. Subtract it before spreading over the term.', category: 'omitted', cells: fill('B16', 2, '=(B14-B15)/B7', 'right') },
      { label: 'The TI and commission are per SF. Multiply by the suite’s area for the cash the landlord pays.', category: 'units', cells: fill('B17', 2, '=B9+B15', 'right') },
      { label: 'Compare NER, not face rent: the higher face rent can carry enough concessions to be worth less.', category: 'concept', cells: { B19: '=C6-B6' } },
    ],
    explanation:
      'Face rent is the headline; NER is what the landlord actually keeps per SF per year once free rent, TI and commissions are spread over the term. A higher face rent with heavy concessions can net less than a lower one. The cash at signing is the other half of the comparison: the bigger package also means more money out of the landlord’s pocket before any rent comes in.',
  },
  {
    id: 'argus-concessions-errorhunt-ner',
    type: 'errorhunt',
    level: 1,
    topic: 'argus-concessions',
    title: 'Fix the NER comparison',
    prompt:
      'A colleague compared two lease proposals for a Carlsbad office suite (illustrative figures). The conventions: free rent inside the term; commission on rent actually payable; TI and the whole commission paid at signing; NER undiscounted, per SF per year. Three things are wrong. Find them and fix them.',
    tags: ['concessions', 'net effective rent', 'error hunt'],
    estMinutes: 5,
    hints: ['Recompute one free-rent figure by hand.', 'Check what each commission is a percentage of.', 'Does the cash at signing include everything paid at signing?'],
    workbook: PROPOSALS,
    bugs: [
      { label: 'The commissions are on face rent. This deal pays them on rent actually payable: B10 x B14.', category: 'wrong-base', cells: fill('B15', 2, '=B10*B12', 'right') },
      { label: 'Proposal B’s free rent treats months as years. Free rent = face rent x months / 12.', category: 'units', cells: { C13: '=C6*C8' } },
      { label: 'The cash at signing leaves out the commission, which is also paid at signing: (TI + commission) x area.', category: 'omitted', cells: fill('B17', 2, '=B9*$B$3', 'right') },
    ],
    explanation:
      'The free-rent error is the loudest (it wipes out most of B’s rent), but the other two are the usual ones: a commission on the wrong base, and a cash figure that forgets part of what goes out at signing. Each changes which proposal looks better or how much capital the deal needs.',
  },

  // ---------------------------------------------------------------- calculations
  {
    id: 'argus-concessions-numeric-discounted-ner',
    type: 'numeric',
    level: 1,
    topic: 'argus-concessions',
    title: 'Discounted net effective rent',
    prompt:
      'A five-year office lease in Sorrento Mesa (illustrative figures): {rent|usd2} per SF per year, flat; {free} months of free rent in year 1; a TI allowance of {ti|usd2} per SF and a commission of {lc_pct|pct} of the rent payable, both paid at signing. Treat each year’s rent as received at the end of the year. At a {disc|pct} discount rate, what is the discounted net effective rent per SF per year: the level annual rent with the same present value?',
    tags: ['concessions', 'net effective rent', 'NPV', 'PMT', 'present value'],
    estMinutes: 3,
    hints: [
      'First find the present value of what the landlord actually gets: rent received (less free rent), minus the TI and commission paid now.',
      'PV of rent = NPV(rate, year 1 rent after free rent, rent, rent, rent, rent). Subtract TI and commission, which are already at time 0.',
      'The level annual equivalent = PMT(rate, 5, -PV).',
    ],
    vars: [
      { name: 'rent', choices: [38, 42, 46], format: 'usd2' },
      { name: 'free', choices: [2, 3, 4, 6] },
      { name: 'ti', choices: [35, 45, 55], format: 'usd2' },
      { name: 'lc_pct', choices: [0.05, 0.06], format: 'pct' },
      { name: 'disc', choices: [0.07, 0.08, 0.09], format: 'pct' },
      { name: 'lc', formula: '=lc_pct*(rent*5-rent*free/12)', format: 'usd2' },
      { name: 'pv_net', formula: '=NPV(disc,rent*(12-free)/12,rent,rent,rent,rent)-ti-lc', format: 'usd2' },
    ],
    answer: '=PMT(disc,5,-pv_net)',
    format: 'usd2',
    unit: 'per SF per year',
    mistakes: [
      { formula: '=(rent*5-rent*free/12-ti-lc)/5', label: 'That is the UNDISCOUNTED NER. Discounting matters because the TI and commission go out now and the rent comes in over five years.', category: 'timing' },
      { formula: '=pv_net/5', label: 'Dividing a present value by five years does not give a level rent: the later payments would be worth less. Use PMT to spread it.', category: 'function' },
      { formula: '=PMT(disc,5,-NPV(disc,rent*(12-free)/12,rent,rent,rent,rent))', label: 'That spreads the rent but forgets the concessions paid at signing: subtract the TI and commission from the PV first.', category: 'omitted' },
    ],
    explanation:
      'PV of rent = {=NPV(disc,rent*(12-free)/12,rent,rent,rent,rent)|usd2}; less TI {ti|usd2} and commission {lc|usd2} = {pv_net|usd2} per SF. As a level five-year rent at {disc|pct}: PMT = {=PMT(disc,5,-pv_net)|usd2}, against {=(rent*5-rent*free/12-ti-lc)/5|usd2} undiscounted. The discounted figure is lower because the landlord pays out first and collects later.',
  },
  {
    id: 'argus-concessions-numeric-commission-at-signing',
    type: 'numeric',
    level: 1,
    topic: 'argus-concessions',
    title: 'Commission due at signing',
    prompt:
      'A new {term}-year lease for {sf|int} SF in Kearny Mesa: {rent|usd2} per SF per year, flat, with {free} months free inside the term (illustrative figures). The broker’s commission is {lc|pct} of the total base rent payable over the term (after free rent), paid half when the lease is signed and half when the tenant moves in. How much does the landlord pay the broker at signing?',
    tags: ['concessions', 'leasing commissions'],
    estMinutes: 2,
    hints: ['Find the total rent payable over the term first.', 'Commission = rate x rent payable. Half is due at signing.'],
    vars: [
      { name: 'sf', choices: [4200, 6800, 9500], format: 'int' },
      { name: 'rent', choices: [40, 44, 48], format: 'usd2' },
      { name: 'term', choices: [5, 7] },
      { name: 'free', choices: [3, 4, 6] },
      { name: 'lc', choices: [0.05, 0.06], format: 'pct' },
    ],
    answer: '=0.5*lc*sf*(rent*term-rent*free/12)',
    format: 'usd',
    mistakes: [
      { formula: '=lc*sf*(rent*term-rent*free/12)', label: 'That is the whole commission. Only half is due at signing; the rest when the tenant moves in.', category: 'timing' },
      { formula: '=0.5*lc*sf*rent*term', label: 'This commission is on rent PAYABLE, so take the free rent off first.', category: 'wrong-base' },
      { formula: '=0.5*lc*sf*rent', label: 'The commission is on the rent over the whole term, not one year.', category: 'incomplete' },
    ],
    explanation:
      'Rent payable = {sf|int} SF x {rent|usd2} x ({term} years - {free} months) = {=sf*(rent*term-rent*free/12)|usd}. Commission = {lc|pct} of that = {=lc*sf*(rent*term-rent*free/12)|usd}; half at signing = {=0.5*lc*sf*(rent*term-rent*free/12)|usd}. Commission conventions vary (face or payable rent, all at signing or split), so always read the listing agreement.',
  },
  {
    id: 'argus-concessions-estimate-ner',
    type: 'estimate',
    level: 1,
    topic: 'argus-concessions',
    title: 'Estimate a net effective rent',
    prompt:
      'A {term}-year office lease in UTC: {rent|usd2} per SF per year, flat, {free} months free (inside the term), a TI allowance of {ti|usd2} per SF and a commission of {lc|pct} of the rent payable (illustrative figures). Estimate the undiscounted net effective rent per SF per year first, then work it out.',
    tags: ['concessions', 'net effective rent', 'mental math'],
    estMinutes: 2.5,
    hints: ['Spread each concession over the term: how much does each one cost per year?', 'NER = (rent payable - TI - commission) / term.'],
    vars: [
      { name: 'rent', choices: [40, 44, 48], format: 'usd2' },
      { name: 'term', choices: [5, 7, 10] },
      { name: 'free', choices: [3, 5, 7] },
      { name: 'ti', choices: [40, 55, 70], format: 'usd2' },
      { name: 'lc', choices: [0.05, 0.06], format: 'pct' },
      { name: 'payable', formula: '=rent*term-rent*free/12', format: 'usd2' },
    ],
    answer: '=(payable-ti-lc*payable)/term',
    format: 'usd2',
    unit: 'per SF per year',
    ballpark: 0.1,
    mistakes: [
      { formula: '=(payable-lc*payable)/term', label: 'The TI allowance is the biggest concession here. Subtract it before spreading over the term.', category: 'omitted' },
      { formula: '=(rent*term-ti-lc*payable)/term', label: 'The free months are a concession too: take them off the face rent first.', category: 'omitted' },
    ],
    shortcut:
      'Per year: free rent costs about rent x months / 12 / term, TI about TI / term, and the commission about its rate times the rent. Take those three off the face rent.',
    explanation:
      'Rent payable = {payable|usd2} per SF; commission = {=lc*payable|usd2}; NER = ({payable|usd2} - {ti|usd2} - {=lc*payable|usd2}) / {term} = {=(payable-ti-lc*payable)/term|usd2}, or {=(payable-ti-lc*payable)/term/rent|pct} of the face rent.',
  },

  // ---------------------------------------------------------------- judgment, multiple choice, flashcard
  {
    id: 'argus-concessions-judgment-two-tenants',
    type: 'judgment',
    level: 1,
    topic: 'argus-concessions',
    title: 'Which tenant for the suite?',
    prompt:
      'Two offers for the same Sorrento Mesa suite (illustrative figures). A: a two-year-old company, 7 years at {rent_a|usd2} per SF, {free_a} months free, TI {ti_a|usd2} per SF. B: an established firm, 3 years at {rent_b|usd2}, {free_b} months free, TI {ti_b|usd2}. Commissions are 6% (A) and 5% (B) of rent payable; free rent is inside the term. Undiscounted NER: A {ner_a|usd2}, B {ner_b|usd2} per SF per year. What do you recommend?',
    tags: ['concessions', 'net effective rent', 'tenant credit', 'lease term'],
    estMinutes: 2,
    vars: [
      { name: 'rent_a', choices: [46, 47, 48], format: 'usd2' },
      { name: 'free_a', choices: [9, 10, 11] },
      { name: 'ti_a', choices: [75, 80, 85], format: 'usd2' },
      { name: 'rent_b', choices: [42, 43, 44], format: 'usd2' },
      { name: 'free_b', choices: [1, 2] },
      { name: 'ti_b', choices: [15, 20], format: 'usd2' },
      { name: 'pay_a', formula: '=rent_a*7-rent_a*free_a/12' },
      { name: 'pay_b', formula: '=rent_b*3-rent_b*free_b/12' },
      { name: 'ner_a', formula: '=(pay_a-ti_a-0.06*pay_a)/7', format: 'usd2' },
      { name: 'ner_b', formula: '=(pay_b-ti_b-0.05*pay_b)/3', format: 'usd2' },
    ],
    options: [
      {
        text: 'Judge them on NER, not face rent: B nets {ner_b|usd2} against A’s {ner_a|usd2}. Then weigh B’s short term (another round of downtime, TI and commissions in 3 years) against A’s weaker credit with {ti_a|usd2} of TI paid up front. If A is chosen, ask for security that covers the unamortised TI and commission.',
        rating: 'best',
        why: 'It compares the offers on what the landlord keeps, and then prices the two different risks: rollover soon with B, credit with A.',
      },
      {
        text: 'Take B: it has the higher NER and the stronger tenant.',
        rating: 'acceptable',
        why: 'Probably right, but it ignores that B rolls in 3 years, when the landlord pays downtime, TI and commissions again. Check that the next lease is likely to be as good.',
      },
      {
        text: 'Take A: its face rent of {rent_a|usd2} is the highest, and seven years is longer.',
        rating: 'poor',
        why: 'Face rent hides the concessions. After {free_a} months free and {ti_a|usd2} of TI, A nets less per year than B.',
        category: 'concept',
      },
      {
        text: 'Take whichever offer asks for the smaller TI allowance, because TI is the biggest cost.',
        rating: 'poor',
        why: 'TI is one concession among several. Compare all of them, spread over each term: that is what NER does.',
        category: 'concept',
      },
    ],
    explanation:
      'Net effective rent puts offers with different rents, free rent, TI and terms on one basis. Here the higher face rent nets less: {ner_a|usd2} against {ner_b|usd2} per SF per year. NER does not capture risk, so the decision also weighs the tenant’s credit (the landlord funds {ti_a|usd2} of TI for A on day one) and how soon the space rolls.',
  },
  {
    id: 'argus-concessions-mcq-free-rent-outside',
    type: 'mcq',
    level: 1,
    topic: 'argus-concessions',
    title: 'Free rent outside the term',
    prompt:
      'A {sf|int} SF lease in Mission Valley has a 5-year term at {rent|usd2} per SF per year, flat, plus {free} months of free rent OUTSIDE the term: the free months come first, and the 60 months of paid rent follow (illustrative figures). How much base rent does the tenant pay over its whole occupancy?',
    tags: ['concessions', 'free rent', 'lease term'],
    estMinutes: 1.5,
    hints: ['Outside the term means the free months are added on, not taken out of the 60.'],
    vars: [
      { name: 'sf', choices: [5000, 7200, 9800], format: 'int' },
      { name: 'rent', choices: [40, 43.5, 47], format: 'usd2' },
      { name: 'free', choices: [3, 4, 6] },
    ],
    format: 'usd',
    correct: { formula: '=sf*rent*5' },
    distractors: [
      { formula: '=sf*rent*(5-free/12)', why: 'That treats the free rent as INSIDE the term, replacing paid months. Outside the term, all 60 months are still paid.', category: 'concept' },
      { formula: '=sf*rent*(5+free/12)', why: 'The extra months are free: the occupancy is longer, but no rent is paid for them.', category: 'concept' },
    ],
    explanation:
      'The tenant occupies for {=60+free} months and pays for 60: {sf|int} x {rent|usd2} x 5 = {=sf*rent*5|usd}. Inside the term, the same {free} months would replace paid months, cutting the rent to {=sf*rent*(5-free/12)|usd}. The phrase decides which, so model it exactly as the lease says.',
  },
  {
    id: 'argus-concessions-flashcard-ner',
    type: 'flashcard',
    level: 1,
    topic: 'argus-concessions',
    title: 'What net effective rent measures',
    prompt: 'What is net effective rent, and why do landlords and brokers use it instead of face rent?',
    tags: ['concessions', 'net effective rent'],
    estMinutes: 0.5,
    answer:
      'Net effective rent spreads the cost of the concessions (free rent, TI allowance, leasing commissions) over the lease term and shows what the landlord keeps per SF per year: (rent payable - TI - commissions) / term in its simplest, undiscounted form. A discounted version uses present values, because concessions are paid up front and rent arrives over time. It lets offers with different rents, free rent, allowances and terms be compared on one basis.',
    explanation: 'Face rent is what appears in the lease and in market reports; NER is what drives value. Two buildings quoting the same face rent can earn very different NERs.',
  },
]);
