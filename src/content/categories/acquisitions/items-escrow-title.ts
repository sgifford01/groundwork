/**
 * Acquisitions & Closing: escrow and title (subtopic acquisitions-escrow-title).
 *
 * Checked on 2026-12-09:
 * - DFPI's Escrow Law pages: DFPI licenses and regulates escrow agents under the Escrow Law (Financial Code,
 *   Division 6, from section 17000); the definition of an escrow; the four exempt groups. DFPI does not say
 *   that escrow companies customarily close California deals, so no question says so.
 * - CLTA consumer pages (title insurance; preliminary reports) and ALTA's homeclosing101.org owner's policy
 *   page: what a policy covers (defects existing at the policy date, not later ones), owner's vs. lender's
 *   policies, the preliminary report as an offer to insure, Schedule B exceptions.
 * Neither title source describes standard vs. extended coverage, so no question does. Who pays which
 * charge varies by local custom, so amounts here are terms of the fictional deal.
 */
import { categoryItems } from '../define';

const CHECKED = '2026-12-09';
const DFPI_ESCROW_LAW = 'https://dfpi.ca.gov/escrow-and-mortgage-industries-placeholder/about-the-escrow-law/';
const ALTA_OWNERS = 'https://www.homeclosing101.org/protect-your-property-rights/';
const CLTA_PRELIM = 'https://www.clta.org/consumer8.html';

export const ITEMS = categoryItems('acquisitions', [
  {
    id: 'acquisitions-escrow-title-flashcard-escrow',
    type: 'flashcard',
    level: 2,
    topic: 'acquisitions-escrow-title',
    verifiedAsOf: CHECKED,
    sourceUrl: DFPI_ESCROW_LAW,
    title: 'What an escrow is, and who licenses it',
    prompt: 'What is an escrow in a property sale, and in California who licenses independent escrow agents? (California DFPI, checked December 2026.)',
    tags: ['escrow', 'closing', 'California'],
    estMinutes: 0.5,
    answer:
      'An escrow is an arrangement in which a neutral third party holds the documents and money of a transaction until the conditions in the buyer’s and seller’s instructions are met; then title passes to the buyer and the seller receives its funds. In California, escrow agents are licensed and regulated by the Department of Financial Protection and Innovation under the Escrow Law (Financial Code, Division 6, from section 17000). Some are exempt from that licence, for example banks and insurance companies doing business under their own laws, attorneys acting for a client in the transaction, businesses that search title for title insurance, and real estate brokers acting in a transaction they are part of.',
    explanation:
      'The point of escrow is that neither side has to trust the other with money or a deed: the escrow holder releases each only when every instruction is satisfied. That is why closings run on escrow instructions, and why anything not in them (a credit, a holdback, a payoff) does not happen.',
  },
  {
    id: 'acquisitions-escrow-title-flashcard-title-insurance',
    type: 'flashcard',
    level: 2,
    topic: 'acquisitions-escrow-title',
    verifiedAsOf: CHECKED,
    sourceUrl: ALTA_OWNERS,
    title: 'Owner’s and lender’s title policies',
    prompt: 'What does title insurance protect against, and how does an owner’s policy differ from a lender’s policy? (ALTA and CLTA consumer guides, checked December 2026.)',
    tags: ['title insurance', 'owner’s policy', 'lender’s policy'],
    estMinutes: 0.5,
    answer:
      'Title insurance protects against claims arising from defects in title that exist on the date of the policy, such as forgery or fraud in an earlier deed, unpaid liens, missing heirs or easements the search missed, and pays to defend the insured’s title. It does not cover problems created after the policy date. An owner’s policy protects the buyer for as long as the buyer or its heirs have an interest in the property, and is usually issued in the amount of the purchase. A lender’s policy protects the lender’s lien and its priority, not the buyer, and its amount falls as the loan is paid off.',
    explanation:
      'Title insurance looks backwards: it insures the past, as of the policy date. A lender will insist on its own policy; the buyer’s protection comes only from an owner’s policy.',
  },
  {
    id: 'acquisitions-escrow-title-flashcard-preliminary-report',
    type: 'flashcard',
    level: 2,
    topic: 'acquisitions-escrow-title',
    verifiedAsOf: CHECKED,
    sourceUrl: CLTA_PRELIM,
    title: 'The preliminary report and its exceptions',
    prompt: 'What is a preliminary title report, and what are the "exceptions" in it? (CLTA consumer guide, checked December 2026.)',
    tags: ['preliminary report', 'title', 'exceptions', 'Schedule B'],
    estMinutes: 0.5,
    answer:
      'A preliminary report is prepared before a title policy is issued. It shows who owns the property and the liens and encumbrances on it that the policy would not cover; those recorded matters are listed as numbered exceptions (in a policy, on Schedule B). It is an offer to insure on those terms, not a complete history of the property and not a statement of the condition of title. Typical exceptions include property taxes, easements, use restrictions and deeds of trust; some must be cleared before closing (an old deed of trust, a lien), and some are routine.',
    explanation:
      'The buyer’s job is to read every exception and decide which ones are acceptable and which must be removed, paid off or insured over before closing. Anything left on the list is something the policy will not pay for.',
  },
  {
    id: 'acquisitions-escrow-title-mcq-what-is-covered',
    type: 'mcq',
    level: 2,
    topic: 'acquisitions-escrow-title',
    verifiedAsOf: CHECKED,
    sourceUrl: ALTA_OWNERS,
    title: 'Which loss does the owner’s policy cover?',
    prompt: 'You bought an apartment building with an owner’s title policy. Which of these losses is the policy designed to cover?',
    tags: ['title insurance', 'owner’s policy', 'coverage'],
    estMinutes: 1,
    hints: ['When did the problem come into existence: before or after the policy date? And is it listed as an exception?'],
    correct: { text: 'A year after closing, a deed in the chain of title from years before your purchase turns out to have been forged, and the true owner’s heir claims the property.' },
    distractors: [
      { text: 'A contractor you hired after closing records a lien for an unpaid invoice.', why: 'That defect was created after the policy date. Title insurance covers defects that existed when the policy was issued.', category: 'timing' },
      { text: 'A utility exercises an easement that the policy lists as an exception.', why: 'Exceptions are exactly what the policy says it will not cover. That is why they must be reviewed before closing.', category: 'concept' },
      { text: 'The city rezones the land next door for a taller building.', why: 'Zoning changes nearby are not a defect in your title. Title insurance is about ownership and liens, not neighbourhood changes.', category: 'concept' },
    ],
    explanation:
      'Title insurance covers defects that already existed on the policy date and were not listed as exceptions, such as forgery in an earlier deed (ALTA’s consumer guide, checked December 2026). It does not cover what happens afterwards, or what the policy excepted.',
  },
  {
    id: 'acquisitions-escrow-title-mcq-lender-policy',
    type: 'mcq',
    level: 2,
    topic: 'acquisitions-escrow-title',
    verifiedAsOf: CHECKED,
    sourceUrl: ALTA_OWNERS,
    title: 'Does the lender’s policy protect you?',
    prompt: 'Your closing statement already includes a lender’s title policy, which your lender requires. A colleague says that is enough title insurance. Is it?',
    tags: ['title insurance', 'lender’s policy', 'owner’s policy'],
    estMinutes: 1,
    hints: ['Whose interest does each policy insure?'],
    correct: { text: 'No. The lender’s policy protects only the lender’s lien. The buyer needs an owner’s policy, usually issued in the amount of the purchase price.' },
    distractors: [
      { text: 'Yes. A lender’s policy covers the borrower’s ownership as well.', why: 'It insures the lender’s interest and the priority of its lien. A title claim against the owner is not the lender’s policy’s problem.', category: 'concept' },
      { text: 'Only if the preliminary report shows exceptions.', why: 'The owner’s policy exists for the defects the search did NOT find. Exceptions are what no policy covers.', category: 'concept' },
      { text: 'No, but an owner’s policy only needs to cover the equity, not the price.', why: 'Owner’s policies are usually issued for the purchase price: a title defect can cost the whole property, not just the equity.', category: 'concept' },
    ],
    explanation:
      'Two policies, two insureds. The lender’s policy protects the loan and shrinks as it is repaid; the owner’s policy protects the buyer for as long as it or its heirs have an interest (ALTA and CLTA consumer guides, checked December 2026).',
  },
  {
    id: 'acquisitions-escrow-title-numeric-payoff',
    type: 'numeric',
    level: 2,
    topic: 'acquisitions-escrow-title',
    title: 'The seller’s loan payoff',
    prompt:
      'Escrow will pay off the seller’s loan so its deed of trust can be reconveyed and removed from title. The lender’s payoff demand (fictional): principal balance {bal|usd}; interest at {rate|pct2} a year for the {days} days not yet paid, on a 365-day year; and a {fee|usd} reconveyance fee. How much must escrow send the lender? (Answer to the dollar.)',
    tags: ['payoff', 'deed of trust', 'escrow', 'per diem interest'],
    estMinutes: 2,
    hints: ['Interest for a few days: balance × rate ÷ 365 per day.', 'Payoff = balance + per diem × days + fee.'],
    vars: [
      { name: 'bal', min: 7000000, max: 16000000, step: 25000, format: 'usd' },
      { name: 'rate', choices: [0.0425, 0.0475, 0.0525], format: 'pct2' },
      { name: 'days', choices: [9, 14, 18, 23] },
      { name: 'fee', choices: [150, 250, 400], format: 'usd' },
    ],
    answer: '=bal+bal*rate/365*days+fee',
    format: 'usd',
    tolerance: { abs: 1 },
    mistakes: [
      { formula: '=bal+fee', label: 'The demand includes interest for the days not yet paid: balance × rate ÷ 365 × days.', category: 'omitted' },
      { formula: '=bal+bal*rate/365*days', label: 'The reconveyance fee is part of the demand. Escrow pays exactly what the demand says.', category: 'omitted' },
      { formula: '=bal+bal*rate/360*days+fee', label: 'This lender counts interest on a 365-day year, as the demand says.', category: 'units' },
      { formula: '=bal+bal*rate*days+fee', label: 'The rate is per year: divide by 365 for a day’s interest.', category: 'units' },
    ],
    explanation:
      'Per diem = {bal|usd} × {rate|pct2} ÷ 365 = {=bal*rate/365|usd2} a day. Interest = {=bal*rate/365*days|usd2}. Payoff = {bal|usd} + {=bal*rate/365*days|usd2} + {fee|usd} = {=bal+bal*rate/365*days+fee|usd}. A closing that slips a day adds a day of interest, which is why payoff demands are good only through a stated date.',
  },
  {
    id: 'acquisitions-escrow-title-numeric-release',
    type: 'numeric',
    level: 2,
    topic: 'acquisitions-escrow-title',
    title: 'What escrow releases to the seller',
    prompt:
      'Escrow holds the full price of {price|usd} for a Normal Heights sale (illustrative). Before releasing the seller’s proceeds it must pay off the seller’s loan ({payoff|usd}) and the seller’s closing costs ({costs|usd}). A roofing contractor has recorded a {lien|usd} mechanics’ lien that the seller disputes; the title company will insure over it only if escrow holds back {mult} times the claimed amount until it is resolved (its requirement in this fictional deal). How much does escrow release to the seller at closing? (Answer to the dollar.)',
    tags: ['escrow', 'holdback', 'mechanics’ lien', 'title', 'proceeds'],
    estMinutes: 2,
    hints: ['Everything paid out of the price, or held back, reduces what the seller receives today.', 'Release = price − payoff − costs − holdback.'],
    vars: [
      { name: 'price', min: 12000000, max: 26000000, step: 250000, format: 'usd' },
      { name: 'payoff', formula: '=ROUND(price*0.52,-3)', format: 'usd' },
      { name: 'costs', formula: '=ROUND(price*0.018,-2)', format: 'usd' },
      { name: 'lien', choices: [38500, 64000, 87250], format: 'usd' },
      { name: 'mult', choices: [1.5, 2] },
    ],
    answer: '=price-payoff-costs-lien*mult',
    format: 'usd',
    tolerance: { abs: 1 },
    mistakes: [
      { formula: '=price-payoff-costs-lien', label: 'The title company wants {mult} times the claimed amount held back, not just the claim.', category: 'arithmetic' },
      { formula: '=price-payoff-costs', label: 'The holdback stays in escrow until the lien is resolved, so it is not released at closing.', category: 'omitted' },
      { formula: '=price-payoff-lien*mult', label: 'The seller’s closing costs come out of its proceeds too.', category: 'omitted' },
    ],
    explanation:
      'Release = {price|usd} − {payoff|usd} payoff − {costs|usd} costs − {=lien*mult|usd} holdback = {=price-payoff-costs-lien*mult|usd}. The holdback is still the seller’s money: it is paid out once the lien is released, or used to pay the contractor if the seller loses the dispute.',
  },
  {
    id: 'acquisitions-escrow-title-docreview-prelim',
    type: 'docreview',
    level: 2,
    topic: 'acquisitions-escrow-title',
    title: 'Read the exceptions in a preliminary report',
    prompt:
      'These are the exceptions in a preliminary title report for a {units}-unit apartment building in University Heights you are buying (fictional, written for this app). Flag every exception that needs action before closing, as opposed to the ones that are routine for a property like this.',
    tags: ['preliminary report', 'title', 'exceptions', 'easement', 'deed of trust', 'mechanics’ lien'],
    estMinutes: 4,
    hints: [
      'Routine: matters every similar property has, or that this closing already deals with.',
      'Look for an old loan that was never cleared, a right that affects how the property is used, and a new claim against it.',
    ],
    vars: [
      { name: 'units', choices: [32, 44, 56] },
      { name: 'seller_loan', formula: '=units*230000', format: 'usd' },
      { name: 'old_loan', choices: [1850000, 2400000], format: 'usd' },
      { name: 'lien', choices: [42500, 67800], format: 'usd' },
    ],
    document: {
      kind: 'Preliminary report',
      title: 'Preliminary report: exceptions (fictional)',
      columns: ['No.', 'Exception'],
      lines: [
        { id: 'taxes', text: '1', cells: ['Property taxes for the current fiscal year, a lien not yet due or payable'] },
        { id: 'utility', text: '2', cells: ['An easement for public utilities over the easterly 5 feet of the lot, recorded 1964'] },
        { id: 'ccrs', text: '3', cells: ['Covenants, conditions and restrictions for the tract, recorded 1979'] },
        { id: 'seller-dot', text: '4', cells: ['A deed of trust securing a loan of {seller_loan|usd} to the current owner, recorded 2019; the payoff demand is in escrow and the loan will be paid off at closing'] },
        { id: 'old-dot', text: '5', cells: ['A deed of trust securing a loan of {old_loan|usd}, recorded 1997, in favour of a lender no longer in business; no reconveyance of record'] },
        { id: 'access', text: '6', cells: ['An easement for access in favour of the adjoining parcel over the westerly 24 feet of the lot, across the parking area, recorded 2004'] },
        { id: 'lien', text: '7', cells: ['A mechanics’ lien for {lien|usd} recorded this year by a plumbing contractor'] },
        { id: 'tenants', text: '8', cells: ['Rights of tenants in possession under unrecorded residential leases, as tenants only'] },
      ],
    },
    issues: [
      {
        lines: ['old-dot'],
        label: 'An old deed of trust with no reconveyance still clouds title. Get proof it was paid and a reconveyance recorded, or the title company’s agreement to remove it, before closing.',
        category: 'omitted',
      },
      {
        lines: ['access'],
        label: 'A neighbour’s access easement across the parking area can cost stalls and limit how the lot is used. Check it against the survey and the parking count, and price it or negotiate it before the deposit goes hard.',
        category: 'concept',
      },
      {
        lines: ['lien'],
        label: 'A recorded mechanics’ lien must be paid, released or insured over (often with a holdback) before closing, or the policy will except it.',
        category: 'omitted',
      },
    ],
    explanation:
      'Most exceptions are routine: current taxes, an old utility easement, the tract’s restrictions, the tenants’ rights under their leases, and the seller’s loan this escrow is paying off. Three are not: a loan from decades ago that was never cleared from the record, a recorded right for the neighbour to cross your parking, and a new lien. Each must be cleared, priced or insured over, because whatever stays on the list is something the policy will not cover.',
  },
  {
    id: 'acquisitions-escrow-title-order-closing',
    type: 'order',
    level: 2,
    topic: 'acquisitions-escrow-title',
    title: 'A closing through escrow',
    prompt: 'Put these steps of a typical commercial closing through escrow in order, from opening escrow to the policies.',
    tags: ['escrow', 'closing', 'title', 'recording'],
    estMinutes: 1.5,
    hints: ['Nothing is recorded until everything is in, and nobody is paid until it is recorded.'],
    lines: [
      'Open escrow and deposit the earnest money',
      'Order and review the preliminary title report',
      'Clear the exceptions that must go: payoffs, reconveyances, lien releases',
      'Both sides sign their escrow instructions and closing documents, including the deed',
      'The buyer and its lender deposit the balance of the funds',
      'The title company confirms it will issue the policies',
      'Record the deed and the new deed of trust',
      'Disburse the funds: pay off the seller’s loan, pay the costs, release the seller’s proceeds',
      'Issue the owner’s and lender’s title policies',
    ],
    trap: 'Paying out before recording. Escrow releases money only once the deed is recorded, so neither side is left holding the other’s funds or title.',
    explanation:
      'Escrow is a sequence of conditions: money and documents come in, title is cleared and insured, the transfer is recorded, and only then does money go out. Firms and counties differ in details, but the logic of the order does not.',
  },
]);
