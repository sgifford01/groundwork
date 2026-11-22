/**
 * Entitlements & Zoning: inclusionary housing, fees and the City of San Diego's process
 * (subtopic entitlements-local).
 *
 * Every rule and rate here was read at the City's own source on the date in CHECKED and is
 * listed in VERIFICATION_LOG.md (rows 26-30): the Municipal Code PDFs on docs.sandiego.gov,
 * Information Bulletin 532 and the City Planning Department's FY 2027 fee schedule.
 */
import { down, fill, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-11-21';
const SDMC_DECISION = 'https://docs.sandiego.gov/municode/MuniCodeChapter11/Ch11Art02Division05.pdf';
const SDMC_INCLUSIONARY = 'https://docs.sandiego.gov/municode/MuniCodeChapter14/Ch14Art02Division13.pdf';
const SDMC_COMPLETE_COMMUNITIES = 'https://docs.sandiego.gov/municode/MuniCodeChapter14/Ch14Art03Division10.pdf';
const IB_532 = 'https://www.sandiego.gov/development-services/forms-publications/information-bulletins/532';
const FEE_SCHEDULE_FY27 = 'https://www.sandiego.gov/sites/default/files/feeschedule.pdf';

/** FY 2027 Citywide DIF, multi-family, per home (park, fire, library, mobility), from the fee schedule. */
const DIF = {
  '551-600 SF': [11992, 732, 1860, 3594],
  '751-800 SF': [13852, 846, 2149, 4152],
  '1,001-1,050 SF': [15852, 969, 2459, 4752],
} as const;

export const ITEMS = categoryItems('entitlements', [
  // ---------------------------------------------------------------- the City's decision process
  {
    id: 'entitlements-local-order-process-three',
    type: 'order',
    level: 2,
    topic: 'entitlements-local',
    verifiedAsOf: CHECKED,
    sourceUrl: SDMC_DECISION,
    title: 'A San Diego Process Three decision, step by step',
    prompt:
      "Put these steps in order for a City of San Diego Process Three decision (a Hearing Officer decides) in which a neighbour appeals the approval. (San Diego Municipal Code, Decision Process, as of November 2026.)",
    tags: ['San Diego', 'Process Three', 'Hearing Officer', 'appeal', 'Planning Commission'],
    estMinutes: 1.5,
    hints: ['Notice goes out once the City has a complete application to describe.', 'An appeal can only be filed against a decision that has been made.'],
    lines: [
      'The applicant submits the application and plans',
      'The City deems the application complete',
      'The City mails a Notice of Application (no later than 10 business days after completeness)',
      'The Hearing Officer holds a public hearing and approves the permit',
      'A neighbour files an appeal with the City Manager (no later than 10 business days after the decision)',
      'The Planning Commission holds the appeal hearing and affirms the approval',
      'Development under the permit may proceed, now that final action has been taken',
    ],
    trap: 'The Notice of Application goes out after the application is deemed complete, not when it is submitted, and the 10-business-day appeal clock starts at the Hearing Officer\'s decision.',
    explanation:
      "Under the Municipal Code's Decision Process (sections 112.0505, 112.0506 and 112.0511, checked November 2026) the City mails a Notice of Application no later than 10 business days after the application is deemed complete; a Hearing Officer decides at a public hearing; the applicant or an interested person may appeal to the Planning Commission no later than 10 business days after that decision; and no development may occur before the date of final action. One level up, Process Four is decided by the Planning Commission with appeals to the City Council; Process Five is decided by the City Council after a Planning Commission recommendation.",
  },
  {
    id: 'entitlements-local-mcq-complete-communities',
    type: 'mcq',
    level: 2,
    topic: 'entitlements-local',
    verifiedAsOf: CHECKED,
    sourceUrl: SDMC_COMPLETE_COMMUNITIES,
    title: "San Diego's Complete Communities program",
    prompt: "Which statement about the City of San Diego's Complete Communities Housing Solutions program is true under the Municipal Code as of November 2026?",
    tags: ['San Diego', 'Complete Communities', 'local bonus program', 'density bonus'],
    estMinutes: 1.5,
    hints: ['Ask whether the program is optional, and whether it can be combined with another bonus.'],
    correct: { text: "It applies only if the applicant asks for it, and a project cannot use it at the same time as the density bonus in the City's Affordable Housing Regulations" },
    distractors: [
      {
        text: 'It applies automatically to every residential project in a Sustainable Development Area',
        why: 'The regulations apply at the request of the applicant, not automatically (section 143.1002(a)).',
        category: 'concept',
      },
      {
        text: "A project can combine it with the City's density bonus to stack both increases",
        why: "Section 143.1002(b)(4) says the program does not apply to development that concurrently uses the density bonus in the City's Affordable Housing Regulations.",
        category: 'concept',
      },
      {
        text: 'It only requires affordable homes; nothing else is owed in exchange',
        why: 'The project must also include neighbourhood-serving infrastructure amenities (section 143.1020), as well as the affordable homes.',
        category: 'concept',
      },
    ],
    explanation:
      "Section 143.1002 (edition 9-2026, checked November 2026) makes Complete Communities Housing Solutions an option for development in a Sustainable Development Area on qualifying zoning, in exchange for affordable homes and neighbourhood-serving infrastructure amenities. It is one path or the other: a project cannot use it while also using the density bonus in the City's Affordable Housing Regulations. Choosing between them is a pro forma question, not a legal formality.",
  },

  // ---------------------------------------------------------------- inclusionary housing
  {
    id: 'entitlements-local-numeric-inclusionary-fee',
    type: 'numeric',
    level: 2,
    topic: 'entitlements-local',
    verifiedAsOf: CHECKED,
    sourceUrl: IB_532,
    title: 'San Diego inclusionary in-lieu fee',
    prompt:
      "A {units}-home rental project in North Park (outside the Coastal Overlay Zone) was deemed complete in August 2026. The developer will pay the City of San Diego's Inclusionary In Lieu Fee instead of building the inclusionary homes. The homes average {avg} SF of floor area each; corridors, lobbies, stairs and elevators add {common|int} SF; the garage is {garage|int} SF. The rate for applications deemed complete on or after July 1, 2026 is {rate|usd2} per SF of net building area (Information Bulletin 532 and Municipal Code section 142.1306, checked November 2026). What is the fee?",
    tags: ['San Diego', 'inclusionary housing', 'in-lieu fee', 'net building area'],
    estMinutes: 2,
    hints: [
      'The fee is a rate per square foot. Decide which square feet count.',
      'Net building area is the floor area inside the homes only: no common areas, no garage.',
      'Fee = homes x average home SF x rate.',
    ],
    vars: [
      { name: 'units', choices: [48, 64, 86, 120] },
      { name: 'avg', choices: [690, 740, 810, 880] },
      { name: 'net', formula: '=units*avg', format: 'int' },
      { name: 'common_share', choices: [0.15, 0.18, 0.21] },
      { name: 'common', formula: '=ROUND(net*common_share,0)', format: 'int' },
      { name: 'garage', choices: [18000, 24000, 31000], format: 'int' },
      { name: 'rate', formula: '=25.92', format: 'usd2' },
      { name: 'old_rate', formula: '=25', format: 'usd2' },
    ],
    answer: '=rate*net',
    format: 'usd',
    mistakes: [
      { formula: '=rate*(net+common)', label: 'Net building area counts only the floor area inside the homes. Corridors, lobbies, stairs and elevators are excluded.', category: 'wrong-base' },
      { formula: '=rate*(net+common+garage)', label: 'Both the garage and the common areas are excluded from net building area. Only the homes count.', category: 'wrong-base' },
      {
        formula: '=rate*net*0.1',
        label: 'The fee replaces the 10% set-aside, but it is charged on the net building area of ALL the market-rate homes, not on 10% of it.',
        category: 'concept',
      },
      {
        formula: '=old_rate*net',
        label: '{old_rate|usd2} is the rate for applications deemed complete between July 1, 2024 and June 30, 2025. This one was deemed complete after July 1, 2026: {rate|usd2} per SF.',
        category: 'timing',
      },
    ],
    explanation:
      'Net building area = {units} homes x {avg} SF = {net|int} SF; the garage and the common areas are left out. Fee = {net|int} x {rate|usd2} = {=rate*net|usd}, paid on or before the first residential building permit. The rate is the one in effect when the application was deemed complete, which is why that date matters.',
  },
  {
    id: 'entitlements-local-judgment-onsite-or-fee',
    type: 'judgment',
    level: 2,
    topic: 'entitlements-local',
    verifiedAsOf: CHECKED,
    sourceUrl: SDMC_INCLUSIONARY,
    title: 'Build inclusionary homes or pay the fee?',
    prompt:
      "You are developing a {units}-home rental project in Hillcrest (outside the Coastal Overlay Zone), deemed complete in September 2026. The City of San Diego's inclusionary rules (Municipal Code as of November 2026) require {req} homes (10%) to be affordable at 30% of 60% of median income, or the Inclusionary In Lieu Fee of {rate|usd2} per SF of net building area: {fee|usd} for this project (Information Bulletin 532). Your appraiser estimates each restricted home is worth {loss_per|usd} less than at market rent (illustrative). What do you do?",
    tags: ['San Diego', 'inclusionary housing', 'in-lieu fee', 'on-site affordable'],
    estMinutes: 2,
    vars: [
      { name: 'units', choices: [60, 80, 100] },
      { name: 'avg', choices: [760, 820] },
      { name: 'rate', formula: '=25.92', format: 'usd2' },
      { name: 'fee', formula: '=rate*units*avg', format: 'usd' },
      // units are multiples of ten, so dividing by ten is always a whole number of homes
      { name: 'req', formula: '=units/10' },
      { name: 'loss_per', choices: [210000, 240000, 270000], format: 'usd' },
      { name: 'lost', formula: '=req*loss_per', format: 'usd' },
    ],
    options: [
      {
        text: 'Put both on the same basis: the fee of {fee|usd}, due on or before the first residential building permit, against about {lost|usd} of value given up on {req} restricted homes that would have to be built at the same time as the market-rate homes and match them in bedroom mix and quality. Take the cheaper path unless the fee\'s timing breaks the budget.',
        rating: 'best',
        why: 'The rules make this a real choice between two costs with different timing: cash up front for the fee, or value given up for decades on the restricted homes. Comparing them, with the on-site conditions included, is the decision.',
      },
      {
        text: 'Pay the fee, because it is a known number and keeps every home at market rent.',
        rating: 'acceptable',
        why: 'Often right, and simple. But it skips the comparison: the fee is {fee|usd} against about {lost|usd} of value given up on site here, so check which is actually cheaper.',
      },
      {
        text: 'Pay 10% of the fee, since the requirement is 10% of the homes.',
        rating: 'poor',
        why: 'The fee replaces the whole 10% requirement and is charged on the net building area of all the market-rate homes, so the full {fee|usd} is due.',
        category: 'concept',
      },
      {
        text: 'Build the affordable homes later, after the market-rate homes lease up, to protect early cash flow.',
        rating: 'poor',
        why: 'On-site inclusionary homes must be built at the same time as the market-rate homes and pass final inspection no later than they do, unless the City approves another schedule.',
        category: 'timing',
      },
    ],
    explanation:
      'Sections 142.1304 to 142.1306 of the Municipal Code (edition 9-2026, checked November 2026) set the 10% rental requirement at 30% of 60% of median income, let the developer pay the in-lieu fee instead, require on-site homes to be built alongside the market-rate homes, and make the fee due on or before the first residential building permit. Here that is {fee|usd} of cash up front against about {lost|usd} of value given up over time. Put both into the pro forma before choosing.',
  },

  // ---------------------------------------------------------------- fees
  {
    id: 'entitlements-local-grid-fee-estimate',
    type: 'grid',
    level: 2,
    topic: 'entitlements-local',
    verifiedAsOf: CHECKED,
    sourceUrl: FEE_SCHEDULE_FY27,
    title: 'San Diego fee estimate',
    prompt:
      "Estimate the City of San Diego fees for this rental project in University Heights (outside the Coastal Overlay Zone), deemed complete in October 2026. The per-home rates on the sheet are the City's FY 2027 Citywide Development Impact Fees for multi-family homes, by home size (City Planning Department fee schedule, checked November 2026; the site is not in an area the schedule marks as underserved for fire, and no community-specific fee applies). The project will pay the Inclusionary In Lieu Fee per SF of net building area (Information Bulletin 532), which counts only the floor area inside the homes. Fill in the yellow cells.",
    tags: ['San Diego', 'impact fees', 'DIF', 'inclusionary housing', 'SUMPRODUCT'],
    estMinutes: 7,
    hints: [
      'Each home pays four impact fees. Add them, then multiply by the number of homes in that size band.',
      'Net building area is the homes only: SUMPRODUCT(homes, average size). Leave out the common areas and the garage.',
      'All fees = total impact fees + in-lieu fee. Divide by the total number of homes for the figure per home.',
    ],
    workbook: {
      sheets: [
        sheet(
          'Fees',
          {
            A1: title('Fee estimate: City of San Diego, FY 2027 rates (multi-family)'),
            A3: header('Home size', 'left'),
            B3: header('Homes'),
            C3: header('Avg SF'),
            D3: header('Park DIF'),
            E3: header('Fire DIF'),
            F3: header('Library DIF'),
            G3: header('Mobility DIF'),
            H3: header('Impact fees'),
            A4: label('551-600 SF'),
            B4: input(18, 'int', [8, 30, 1]),
            C4: input(575, 'int', false),
            D4: input(DIF['551-600 SF'][0], 'usd', false),
            E4: input(DIF['551-600 SF'][1], 'usd', false),
            F4: input(DIF['551-600 SF'][2], 'usd', false),
            G4: input(DIF['551-600 SF'][3], 'usd', false),
            A5: label('751-800 SF'),
            B5: input(34, 'int', [16, 50, 1]),
            C5: input(775, 'int', false),
            D5: input(DIF['751-800 SF'][0], 'usd', false),
            E5: input(DIF['751-800 SF'][1], 'usd', false),
            F5: input(DIF['751-800 SF'][2], 'usd', false),
            G5: input(DIF['751-800 SF'][3], 'usd', false),
            A6: label('1,001-1,050 SF'),
            B6: input(12, 'int', [4, 20, 1]),
            C6: input(1025, 'int', false),
            D6: input(DIF['1,001-1,050 SF'][0], 'usd', false),
            E6: input(DIF['1,001-1,050 SF'][1], 'usd', false),
            F6: input(DIF['1,001-1,050 SF'][2], 'usd', false),
            G6: input(DIF['1,001-1,050 SF'][3], 'usd', false),
            ...down('H4', 3, target('=B4*SUM(D4:G4)', 'usd')),
            A7: total('Total'),
            B7: target('=SUM(B4:B6)', 'int', { bold: true, border: 'top' }),
            H7: target('=SUM(H4:H6)', 'usd', { bold: true, border: 'top' }),
            A9: label('Corridors, lobbies, stairs, elevators (SF)'),
            B9: input(9800, 'int'),
            A10: label('Garage (SF)'),
            B10: input(24000, 'int'),
            A11: label('In-lieu fee rate, $ per SF of net building area'),
            B11: input(25.92, 'usd2', false),
            A13: header('Inclusionary in-lieu fee', 'left'),
            A14: label('Net building area (SF)'),
            B14: target('=SUMPRODUCT(B4:B6,C4:C6)', 'int'),
            A15: label('Inclusionary In Lieu Fee'),
            B15: target('=B14*B11', 'usd'),
            A17: total('All fees'),
            B17: target('=H7+B15', 'usd', { bold: true, border: 'top' }),
            A18: label('Fees per home'),
            B18: target('=B17/B7', 'usd'),
            A20: note('Rates: FY 2027 Citywide DIF (multi-family) and the in-lieu rate for applications deemed complete on or after July 1, 2026, checked November 2026.'),
          },
          { A: 290, B: 90, C: 80, D: 100, E: 90, F: 100, G: 100, H: 120 },
        ),
      ],
    },
    mistakes: [
      {
        label: 'The Citywide impact fee has four parts per home: park, fire, library and mobility. Add all four before multiplying by the homes.',
        category: 'omitted',
        cells: fill('H4', 3, '=B4*D4', 'down'),
      },
      { label: 'Net building area excludes corridors, lobbies, stairs and elevators. Count only the floor area inside the homes.', category: 'wrong-base', cells: { B14: '=SUMPRODUCT(B4:B6,C4:C6)+B9' } },
      { label: 'Net building area excludes the garage and the common areas. Count only the floor area inside the homes.', category: 'wrong-base', cells: { B14: '=SUMPRODUCT(B4:B6,C4:C6)+B9+B10' } },
      { label: 'The in-lieu fee is per SQUARE FOOT of net building area, not per home.', category: 'units', cells: { B15: '=B7*B11' } },
      {
        label: 'The in-lieu fee replaces the 10% set-aside but is charged on the net building area of all the market-rate homes, not 10% of it.',
        category: 'concept',
        cells: { B15: '=B14*B11*0.1' },
      },
      { label: 'Fees per home should include the inclusionary fee as well as the impact fees.', category: 'omitted', cells: { B18: '=H7/B7' } },
    ],
    explanation:
      'Impact fees in San Diego are charged per home and step up with home size, so the unit mix drives the total: each band pays its four Citywide fees times its number of homes. The inclusionary in-lieu fee is a different kind of charge, per square foot of the homes themselves, so it follows the floor area, not the count. Together they are a real line in the development budget; always quote the fiscal year of the schedule you used.',
  },
  {
    id: 'entitlements-local-docreview-fee-estimate',
    type: 'docreview',
    level: 2,
    topic: 'entitlements-local',
    verifiedAsOf: CHECKED,
    sourceUrl: IB_532,
    title: 'Check the consultant\'s fee estimate',
    prompt:
      "A consultant prepared this fee estimate for a fictional project. Check it against the City of San Diego's FY 2027 Citywide Development Impact Fees for multi-family homes of 751-800 SF (Park {park|usd}, Fire {fire|usd}, Library {library|usd} and Mobility {mobility|usd} per home) and the City's inclusionary rules (Information Bulletin 532 and the Municipal Code, checked November 2026). Flag every line that contains an error.",
    tags: ['San Diego', 'impact fees', 'inclusionary housing', 'fee estimate'],
    estMinutes: 4,
    hints: ['For each fee, check what it is charged on: homes, or square feet.', 'Check the in-lieu rate against the date the application was deemed complete.'],
    vars: [
      { name: 'units', choices: [42, 56, 72] },
      { name: 'avg', formula: '=775', format: 'int' },
      { name: 'net', formula: '=units*avg', format: 'int' },
      { name: 'common', choices: [6400, 8100, 9700], format: 'int' },
      { name: 'gross', formula: '=net+common', format: 'int' },
      { name: 'park', formula: '=13852', format: 'usd' },
      { name: 'fire', formula: '=846', format: 'usd' },
      { name: 'library', formula: '=2149', format: 'usd' },
      { name: 'mobility', formula: '=4152', format: 'usd' },
      { name: 'library_wrong', formula: '=gross*library', format: 'usd' },
      { name: 'old_rate', formula: '=25', format: 'usd2' },
      { name: 'rate', formula: '=25.92', format: 'usd2' },
      { name: 'fee_wrong', formula: '=gross*old_rate', format: 'usd' },
      { name: 'total_wrong', formula: '=units*(park+fire+mobility)+library_wrong+fee_wrong', format: 'usd' },
    ],
    document: {
      kind: 'Fee estimate',
      // document titles are shown as written (no {placeholders}); the numbers live in the lines
      title: 'Fee estimate: rental project in Normal Heights (fictional)',
      columns: ['Item', 'The estimate says'],
      lines: [
        { id: 'project', text: 'Project', cells: ['{units} rental homes of 751-800 SF; outside the Coastal Overlay Zone; deemed complete September 2026'] },
        { id: 'park', text: 'Park DIF', cells: ['{units} homes x {park|usd} = {=units*park|usd}'] },
        { id: 'fire', text: 'Fire DIF', cells: ['{units} homes x {fire|usd} = {=units*fire|usd}'] },
        { id: 'library', text: 'Library DIF', cells: ['{gross|int} SF x {library|usd} = {library_wrong|usd}'] },
        { id: 'mobility', text: 'Mobility DIF', cells: ['{units} homes x {mobility|usd} = {=units*mobility|usd}'] },
        { id: 'nba', text: 'Net building area', cells: ['{gross|int} SF (homes, corridors, lobbies and stairs)'] },
        { id: 'rate', text: 'Inclusionary In Lieu Fee rate', cells: ['{old_rate|usd2} per SF'] },
        { id: 'fee', text: 'Inclusionary In Lieu Fee', cells: ['{gross|int} SF x {old_rate|usd2} = {fee_wrong|usd}'] },
        { id: 'due', text: 'When the in-lieu fee is due', cells: ['On or before the first residential building permit'] },
        { id: 'total', text: 'Total fees', cells: ['{total_wrong|usd}'] },
      ],
    },
    issues: [
      {
        // the total inherits this error, so flagging the total counts as finding it
        lines: ['library', 'total'],
        label: 'The Library DIF is a per-HOME fee, like the other three: {units} x {library|usd} = {=units*library|usd}. Multiplying it by square feet inflates it, and the total with it.',
        category: 'units',
      },
      {
        lines: ['nba'],
        label: 'Net building area counts only the floor area inside the homes ({units} x {avg} SF = {net|int} SF). Corridors, lobbies and stairs are excluded.',
        category: 'wrong-base',
      },
      {
        lines: ['rate', 'fee'],
        label: '{old_rate|usd2} was the rate for applications deemed complete from July 1, 2024 to June 30, 2025. This one was deemed complete in September 2026, so the rate is {rate|usd2}: {net|int} SF x {rate|usd2} = {=net*rate|usd}.',
        category: 'timing',
      },
    ],
    explanation:
      'Three errors. The Library DIF, like every Citywide impact fee on the multi-family schedule, is charged per home, not per square foot. Net building area for the inclusionary fee leaves out common areas. And the in-lieu rate is the one in effect when the application was deemed complete: {rate|usd2} from July 1, 2026, not the older {old_rate|usd2}. The corrected fee is {=net*rate|usd}. The park, fire and mobility lines and the due date are right; the total adds up the lines as written, so it carries the errors.',
  },
]);
