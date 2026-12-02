/**
 * Acquisitions & Closing: due diligence (subtopic acquisitions-diligence).
 *
 * The one real-world rule here, what a Phase I environmental site assessment is and how it relates to
 * EPA's All Appropriate Inquiries rule, was checked on 2026-12-02 at the EPA page below (page last updated
 * 2026-05-07). Questions that state it carry verifiedAsOf and sourceUrl. Everything else is general deal
 * practice on illustrative figures, with lender and firm rules written as terms of the fictional deal.
 */
import { header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-12-02';
const EPA_AAI = 'https://www.epa.gov/brownfields/brownfields-all-appropriate-inquiries';

export const ITEMS = categoryItems('acquisitions', [
  {
    id: 'acquisitions-diligence-grid-retrade',
    type: 'grid',
    level: 2,
    topic: 'acquisitions-diligence',
    title: 'Price cut, credit or seller repair?',
    prompt:
      'Diligence on a Normal Heights apartment building found roof and boiler work the seller agrees to cover in one of three ways (illustrative figures). Fill in each column.\n\n• Price reduction: the price falls by the cost of the work, and the buyer does the work after closing.\n• Closing credit: the price stays the same and the seller credits the buyer at closing; the lender caps seller credits at the percentage of the price shown, so the credit is the smaller of the cost and that cap. The buyer does the work.\n• Seller repair: the seller does the work before closing at its own cost; the price stays the same.\n\nThe loan is the loan-to-price ratio times the contract price at closing. Buyer’s cash = price − loan − credit + repairs the buyer pays. All-in basis = price − credit + repairs the buyer pays. Yield = NOI ÷ all-in basis. Ignore closing costs.',
    tags: ['due diligence', 're-trade', 'closing credit', 'price reduction', 'basis'],
    estMinutes: 8,
    hints: [
      'Only the price-reduction column changes the price, and the loan follows the price.',
      'The credit is MIN(cost of the work, cap × price).',
      'B14: =B10-B11+B13   C14: =C10-C11-C12+C13   B16: =$B$4/B15',
    ],
    workbook: {
      sheets: [
        sheet(
          'Retrade',
          {
            A1: title('Price reduction, credit or seller repair'),
            A3: label('Contract price'),
            B3: input(18500000, 'usd', [15000000, 25000000, 250000]),
            A4: label('Underwritten NOI'),
            B4: input(935000, 'usd', [750000, 1300000, 5000]),
            A5: label('Cost of the roof and boiler work'),
            B5: input(640000, 'usd', [300000, 900000, 10000]),
            A6: label('Loan-to-price ratio'),
            B6: input(0.6, 'pct', [0.5, 0.65, 0.05]),
            A7: label('Lender’s cap on seller credits (share of price)'),
            B7: input(0.02, 'pct1', [0.01, 0.03, 0.005]),
            B9: header('Price reduction'),
            C9: header('Closing credit'),
            D9: header('Seller repair'),
            A10: label('Price at closing'),
            B10: target('=B3-B5', 'usd'),
            C10: target('=B3', 'usd'),
            D10: target('=B3', 'usd'),
            A11: label('Loan'),
            B11: target('=B10*$B$6', 'usd'),
            C11: target('=C10*$B$6', 'usd'),
            D11: target('=D10*$B$6', 'usd'),
            A12: label('Seller credit at closing'),
            B12: label('none', { align: 'right' }),
            C12: target('=MIN(B5,B3*B7)', 'usd'),
            D12: label('none', { align: 'right' }),
            A13: label('Repairs the buyer pays after closing'),
            B13: target('=B5', 'usd'),
            C13: target('=B5', 'usd'),
            D13: label('none', { align: 'right' }),
            A14: total('Buyer’s cash'),
            B14: target('=B10-B11+B13', 'usd'),
            C14: target('=C10-C11-C12+C13', 'usd'),
            D14: target('=D10-D11', 'usd'),
            A15: label('All-in basis'),
            B15: target('=B10+B13', 'usd'),
            C15: target('=C10-C12+C13', 'usd'),
            D15: target('=D10', 'usd'),
            A16: label('Yield on the all-in basis'),
            B16: target('=$B$4/B15', 'pct2'),
            C16: target('=$B$4/C15', 'pct2'),
            D16: target('=$B$4/D15', 'pct2'),
            A18: note('The credit cap is a term of this fictional loan. Lenders’ rules on seller credits vary: read the loan terms.'),
          },
          { A: 300, B: 140, C: 140, D: 140 },
        ),
      ],
    },
    edgeCases: [
      { B5: 900000, B7: 0.01 },
      { B5: 300000, B7: 0.03 },
    ] as Record<string, string | number | boolean>[],
    mistakes: [
      {
        label: 'After a price reduction the lender lends against the lower price, so the loan falls too.',
        category: 'wrong-base',
        cells: { B11: '=B3*$B$6' },
      },
      {
        label: 'The lender caps seller credits. The credit is the smaller of the cost and the cap.',
        category: 'omitted',
        cells: { C12: '=B5' },
      },
      {
        label: 'The repairs the buyer pays after closing are part of what it has invested, so they belong in the basis.',
        category: 'incomplete',
        cells: { B15: '=B10', C15: '=C10-C12' },
      },
      {
        label: 'Yield is NOI over the all-in basis (what the buyer has really invested), not over the price.',
        category: 'wrong-base',
        cells: { B16: '=$B$4/B10', C16: '=$B$4/C10' },
      },
    ],
    explanation:
      'The three remedies cost the seller roughly the same but leave the buyer in different places. A price cut lowers the loan with the price, so the buyer’s cash falls by less than the cost. A credit keeps the loan sized on the full price, so it needs the least cash, which is exactly why lenders cap credits; above the cap, the buyer funds the rest. A seller repair needs no extra cash, but the seller controls the quality and timing of work on a building it is leaving.',
  },
  {
    id: 'acquisitions-diligence-gonogo-go-hard',
    type: 'gonogo',
    level: 2,
    topic: 'acquisitions-diligence',
    title: 'Let the deposit go hard?',
    prompt:
      'Diligence on a {units}-unit Mira Mesa building ends in three days, when the deposit goes hard. Your firm proceeds only if three rules (illustrative) all pass: the yield on the all-in basis (price plus the immediate repairs found) is at least 5.0%; the annual rent the signed leases do not support is no more than 1% of the rent roll; and immediate repairs are no more than 3% of the price. Judge each rule, then make the call.',
    tags: ['due diligence', 'go/no-go', 'lease audit', 'repairs', 'basis'],
    estMinutes: 2.5,
    vars: [
      { name: 'units', choices: [48, 60, 72] },
      { name: 'price', formula: '=units*405000', format: 'usd' },
      { name: 'cap', choices: [0.051, 0.054, 0.057] },
      { name: 'noi', formula: '=price*cap', format: 'usd' },
      { name: 'rep_pct', choices: [0.01, 0.025, 0.04] },
      { name: 'repairs', formula: '=price*rep_pct', format: 'usd' },
      { name: 'rent_roll', formula: '=units*2450*12', format: 'usd' },
      { name: 'gap_pct', choices: [0.004, 0.008, 0.015] },
      { name: 'gap', formula: '=rent_roll*gap_pct', format: 'usd' },
    ],
    metrics: [
      { label: 'Yield on the all-in basis', value: '=noi/(price+repairs)', format: 'pct2' },
      { label: 'Rent the leases do not support, share of the rent roll', value: '=gap/rent_roll', format: 'pct2' },
      { label: 'Immediate repairs, share of the price', value: '=repairs/price', format: 'pct1' },
    ],
    criteria: [
      { label: 'Yield on the all-in basis of at least 5.0%', pass: '=noi/(price+repairs)>=0.05', note: 'NOI of {noi|usd} on a basis of {=price+repairs|usd} is a {=noi/(price+repairs)|pct2} yield.' },
      { label: 'Unsupported rent no more than 1% of the rent roll', pass: '=gap/rent_roll<=0.01', note: '{gap|usd} a year of rent is not supported by the leases: {=gap/rent_roll|pct2} of the rent roll.' },
      { label: 'Immediate repairs no more than 3% of the price', pass: '=repairs/price<=0.03', note: 'Repairs of {repairs|usd} are {=repairs/price|pct1} of the price.' },
    ],
    hints: ['Take the rules one at a time; one failure means No-go (or a re-trade before the deposit goes hard).'],
    explanation:
      'Each rule guards against a different diligence surprise: paying too much once the repairs are counted, rents that exist on the rent roll but not in the leases, and a building that needs more capital than the plan allows. A No-go here is not necessarily a walk: it is the moment to re-trade, while the deposit is still refundable.',
  },
  {
    id: 'acquisitions-diligence-judgment-phase-one',
    type: 'judgment',
    level: 2,
    topic: 'acquisitions-diligence',
    verifiedAsOf: CHECKED,
    sourceUrl: EPA_AAI,
    title: 'The Phase I recommends sampling',
    prompt:
      'You are buying a mixed-use building in Hillcrest with shops below apartments. The Phase I environmental site assessment reports that a dry cleaner operated in one of the shops for many years, and the environmental professional recommends further investigation. Your deposit goes hard in {days} days; your consultant says a Phase II (sampling) would take about {weeks} weeks. (Fictional facts.) What do you do?',
    tags: ['due diligence', 'Phase I', 'Phase II', 'environmental'],
    estMinutes: 2,
    vars: [
      { name: 'days', choices: [10, 12, 14] },
      { name: 'weeks', choices: [3, 4] },
    ],
    options: [
      {
        text: 'Order the Phase II now and ask the seller to extend the diligence period (or the hard date) until the results are in; if it will not, decide whether the risk is worth the deposit before it goes hard.',
        rating: 'best',
        why: 'A Phase I reviews records, interviews and the site without sampling; sampling is a separate Phase II. You need its results, or a price that reflects not having them, before your money is at risk.',
      },
      {
        text: 'Ask the seller for an environmental indemnity and a price reduction, and let the deposit go hard on schedule.',
        rating: 'acceptable',
        why: 'It shares the risk, but an indemnity is only as good as the seller that gives it, and nobody yet knows what the contamination would cost to clean up.',
      },
      {
        text: 'Proceed: the Phase I is complete, so the environmental box is ticked.',
        rating: 'poor',
        why: 'The Phase I has done its job by flagging the risk. Ignoring its recommendation keeps the paperwork and throws away the warning.',
        category: 'concept',
      },
      {
        text: 'Terminate immediately: any former dry cleaner means the site is contaminated.',
        rating: 'poor',
        why: 'A history of the use is a reason to test, not proof of contamination. Walking without the facts may give up a good deal.',
        category: 'concept',
      },
    ],
    explanation:
      'According to EPA (checked December 2026), All Appropriate Inquiries is the process of evaluating a property’s environmental conditions before acquisition; a Phase I done to the ASTM E1527-21 standard satisfies it, and sampling and analysis (a Phase II) is a separate, additional step. The Phase I’s job is to tell you when that step is needed. The diligence calendar then has to make room for it before the deposit goes hard.',
  },
  {
    id: 'acquisitions-diligence-judgment-lease-audit',
    type: 'judgment',
    level: 2,
    topic: 'acquisitions-diligence',
    title: 'The leases do not match the rent roll',
    prompt:
      'Your lease file audit of a {units}-unit Clairemont building finds {short} leases whose rent is {gap|usd} a month below what the seller’s rent roll shows, and {free} units with free-rent addenda the rent roll leaves out. You underwrote at a {cap|pct2} cap rate on the rent roll. (Illustrative.) What do you do?',
    tags: ['due diligence', 'lease audit', 'rent roll', 're-trade'],
    estMinutes: 2,
    vars: [
      { name: 'units', choices: [48, 60, 72] },
      { name: 'short', choices: [5, 6, 8] },
      { name: 'gap', choices: [125, 150, 175], format: 'usd' },
      { name: 'free', choices: [2, 3] },
      { name: 'cap', choices: [0.05, 0.055], format: 'pct2' },
    ],
    options: [
      {
        text: 'Re-underwrite on the leases, not the rent roll; ask the seller to explain and correct the rent roll; and re-trade the price by the value of the lost income (about {=short*gap*12/cap|usd} for the rent shortfall alone) before the deposit goes hard.',
        rating: 'best',
        why: 'The leases govern what tenants owe. A permanent shortfall of {=short*gap*12|usd} a year is worth that amount divided by the cap rate, and the free-rent addenda are a cost the rent roll hid.',
      },
      {
        text: 'Ask for a closing credit equal to one year of the missing rent.',
        rating: 'acceptable',
        why: 'Better than nothing, but the shortfall continues until those leases turn over: one year of rent is only part of its value.',
      },
      {
        text: 'Ignore it: {short} leases out of {units} is a small difference.',
        rating: 'poor',
        why: 'Small per unit, but capitalised it is worth {=short*gap*12/cap|usd}, and a rent roll that is wrong in one way is often wrong in others.',
        category: 'concept',
      },
      {
        text: 'Terminate the contract: the seller misrepresented the rent roll.',
        rating: 'poor',
        why: 'Possibly justified in the end, but the first step is to ask, correct and re-price. Many errors are clerical, and the deal may still work at the right price.',
        category: 'concept',
      },
    ],
    explanation:
      'A lease audit compares every lease with the rent roll the price was built on. Differences are re-priced at their capitalised value, because a lower rent is lower income for as long as the lease runs. The rent roll representation in the contract and estoppels (where tenants confirm their terms) are the protections for what an audit cannot see.',
  },
  {
    id: 'acquisitions-diligence-flashcard-kinds',
    type: 'flashcard',
    level: 2,
    topic: 'acquisitions-diligence',
    title: 'The kinds of due diligence',
    prompt: 'Due diligence on an apartment acquisition is usually split into four kinds of review. Name them, with an example of what each one checks.',
    tags: ['due diligence', 'physical', 'financial', 'legal', 'environmental'],
    estMinutes: 0.5,
    answer:
      'Physical: the property condition report (roof, structure, building systems, units), with a cost estimate for immediate and future repairs. Financial: the lease file audit, bank statements and utility bills that test the rent roll and the T-12. Legal: title and survey, service contracts, litigation, permits and zoning status. Environmental: the Phase I environmental site assessment, and a Phase II if the Phase I recommends sampling. Insurance quotes and the property tax after the sale sit alongside them.',
    explanation:
      'Each finding gets sorted into one of these, sized in dollars, and turned into a decision: proceed, re-trade (a price reduction, a credit or a seller repair) or walk, all before the deposit goes hard.',
  },
  {
    id: 'acquisitions-diligence-flashcard-phase-one',
    type: 'flashcard',
    level: 2,
    topic: 'acquisitions-diligence',
    verifiedAsOf: CHECKED,
    sourceUrl: EPA_AAI,
    title: 'Phase I and Phase II',
    prompt: 'What is a Phase I environmental site assessment, why does a buyer commission one, and when does a Phase II follow? (As described by the U.S. EPA, checked December 2026.)',
    tags: ['due diligence', 'Phase I', 'Phase II', 'environmental', 'All Appropriate Inquiries'],
    estMinutes: 0.5,
    answer:
      'A Phase I is a review of a property’s environmental condition without sampling: interviews with past and present owners and occupants, historical sources, government records, a visual inspection of the site and its neighbours, and searches for environmental cleanup liens, written up by an environmental professional. EPA’s All Appropriate Inquiries rule recognises the ASTM E1527-21 standard for it. Buyers do it before acquiring to evaluate the risk and to qualify for the federal Superfund liability protections for bona fide prospective purchasers, contiguous owners and innocent landowners. It must be done or updated within one year before the purchase (some parts within 180 days). If it recommends further investigation, a Phase II takes samples of soil, groundwater or air.',
    explanation:
      'A Phase I answers "is there a reason to worry?" and a Phase II answers "is it actually there, and how much?". Because the Phase I must be recent, its timing is part of the diligence calendar too.',
  },
  {
    id: 'acquisitions-diligence-mcq-which-check',
    type: 'mcq',
    level: 2,
    topic: 'acquisitions-diligence',
    title: 'Which report would catch it?',
    prompt: 'A carport and part of the parking lot of the building you are buying turn out to have been built several feet over the boundary, on the neighbour’s land. Which diligence item is designed to catch this before closing?',
    tags: ['due diligence', 'survey', 'title'],
    estMinutes: 1,
    hints: ['Which report draws the boundary and everything built near it?'],
    correct: { text: 'The survey, which maps the boundary lines, easements and improvements and shows any encroachment.' },
    distractors: [
      { text: 'The property condition report.', why: 'It assesses the condition of the roof, structure and systems, not where they sit relative to the boundary.', category: 'concept' },
      { text: 'The Phase I environmental site assessment.', why: 'It looks for environmental risk, not boundary lines.', category: 'concept' },
      { text: 'The lease file audit.', why: 'It tests the rents and lease terms, not the land.', category: 'concept' },
    ],
    explanation:
      'An encroachment can mean losing parking, paying the neighbour, or a dispute the title policy may not cover without a survey. The survey is the diligence item that finds it, and the title review then decides what to do about it.',
  },
  {
    id: 'acquisitions-diligence-numeric-retrade-size',
    type: 'numeric',
    level: 2,
    topic: 'acquisitions-diligence',
    title: 'Sizing a re-trade',
    prompt:
      'Diligence on a Bay Park building finds two things (illustrative figures): other income on the T-12 included {oi|usd} a year of fees that will not continue, and the roof needs replacing now at a cost of {roof|usd}. You priced the deal at a {cap|pct2} cap rate. By how much should the price fall to keep the same going-in yield and pay for the roof?',
    tags: ['due diligence', 're-trade', 'cap rate', 'capex'],
    estMinutes: 2,
    hints: ['A permanent loss of income is worth that income divided by the cap rate.', 'The roof is a one-time cost, taken off in full.'],
    vars: [
      { name: 'oi', choices: [18000, 24000, 30000], format: 'usd' },
      { name: 'cap', choices: [0.05, 0.055], format: 'pct2' },
      { name: 'roof', choices: [250000, 325000, 410000], format: 'usd' },
    ],
    answer: '=oi/cap+roof',
    format: 'usd',
    mistakes: [
      { formula: '=oi+roof', label: 'A permanent loss of income is worth more than one year of it: divide it by the cap rate.', category: 'concept' },
      { formula: '=oi/cap', label: 'The roof is a cost too: take it off in full, on top of the lost income’s value.', category: 'incomplete' },
      { formula: '=roof', label: 'The lost fee income lowers NOI for good. Its value, NOI ÷ cap rate, comes off the price as well.', category: 'incomplete' },
    ],
    explanation:
      'Lost income: {oi|usd} ÷ {cap|pct2} = {=oi/cap|usd}. Roof: {roof|usd}. Price reduction = {=oi/cap+roof|usd}. Recurring changes are capitalised; one-time costs come off dollar for dollar.',
  },
  {
    id: 'acquisitions-diligence-explain-credit-vs-price',
    type: 'explain',
    level: 2,
    topic: 'acquisitions-diligence',
    title: 'Explain: a credit is not a price cut',
    prompt:
      'A seller offers either to cut the price by the cost of a roof the buyer will replace, or to give the buyer a closing credit of the same amount. A colleague says they are the same thing. Explain why they are not.',
    tags: ['due diligence', 'closing credit', 'price reduction', 'loan'],
    estMinutes: 3,
    rubric: [
      'A price cut lowers the price the loan is sized on, so the loan falls with it and the buyer’s cash falls by less than the cut.',
      'A credit leaves the price and the loan unchanged, so it reduces the cash needed at closing by about its full amount.',
      'A lender may limit seller credits (or count them against the loan), so the credit can be capped below the cost.',
      'The seller may prefer a credit because the recorded sale price stays higher.',
      'Either way the buyer still pays for and manages the work after closing, unlike a seller repair.',
    ],
    model:
      'They cost the seller about the same but not the buyer. A price cut lowers the price, and the loan is sized on the price, so the loan shrinks and the buyer’s cash at closing falls by less than the cut. A credit keeps the price and the loan where they were, so it reduces the cash needed by close to its full amount, which is why lenders may cap credits or count them against the loan; above any cap the buyer funds the rest. The seller may like a credit because the recorded price, which later buyers and appraisers see, stays higher. In both cases the buyer still has to fund and manage the roof after closing.',
    trap: 'Saying they are equivalent because the seller gives up the same amount. What matters to the buyer is the loan, the cash at closing and any lender limit.',
  },
]);
