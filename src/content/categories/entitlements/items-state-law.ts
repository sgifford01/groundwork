/**
 * Entitlements & Zoning: state housing laws (subtopic entitlements-state-law).
 *
 * Every rule here was read at leginfo.legislature.ca.gov on the date in CHECKED and
 * is listed in VERIFICATION_LOG.md (rows 16-25). Base densities come from hypothetical
 * zones; the statute's percentages, tables and rounding rules are real.
 *
 * The share choices on the density bonus sheets leave out 7% and 14%: the engine rounds
 * up the float error in products such as 100 x 7% (see the builder note in the log).
 */
import { header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-11-21';
const GOV = (section: string) => `https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=GOV&sectionNum=${section}.`;

/** The statute's tables, § 65915(f)(1) and (f)(2), as [share, bonus] pairs. */
const VERY_LOW_TABLE: [number, number][] = [
  [0.05, 0.2],
  [0.06, 0.225],
  [0.07, 0.25],
  [0.08, 0.275],
  [0.09, 0.3],
  [0.1, 0.325],
  [0.11, 0.35],
  [0.12, 0.3875],
  [0.13, 0.425],
  [0.14, 0.4625],
  [0.15, 0.5],
];
const LOWER_TABLE: [number, number][] = [
  [0.1, 0.2],
  [0.11, 0.215],
  [0.12, 0.23],
  [0.13, 0.245],
  [0.14, 0.26],
  [0.15, 0.275],
  [0.16, 0.29],
  [0.17, 0.305],
  [0.18, 0.32],
  [0.19, 0.335],
  [0.2, 0.35],
  [0.21, 0.3875],
  [0.22, 0.425],
  [0.23, 0.4625],
  [0.24, 0.5],
];

/** The table as fixed blue inputs in columns D and E, starting on row 4. */
function tableCells(rows: [number, number][]) {
  const cells: Record<string, ReturnType<typeof input>> = {};
  rows.forEach(([share, bonus], i) => {
    cells[`D${4 + i}`] = input(share, 'pct', false);
    cells[`E${4 + i}`] = input(bonus, 'pct2', false);
  });
  return cells;
}

/** Base densities never give a whole number of units with these du/ac values and lot steps, so rounding is never a float accident. */
const DUAC_CHOICES = [29, 35, 43, 54, 58, 65, 73];

function bonusSheet(kind: 'very low' | 'lower') {
  const veryLow = kind === 'very low';
  const rows = veryLow ? VERY_LOW_TABLE : LOWER_TABLE;
  const last = 3 + rows.length;
  return sheet(
    'Bonus',
    {
      A1: title(`Density bonus: ${kind} income homes (California Density Bonus Law)`),
      A3: label('Lot area (SF)'),
      B3: veryLow ? input(26000, 'int', [15000, 60000, 500]) : input(34000, 'int', [15000, 60000, 500]),
      A4: label('Base density, du/ac (hypothetical zone)'),
      B4: input(veryLow ? 43 : 58, 'int', { choices: DUAC_CHOICES }),
      A5: label(`${veryLow ? 'Very low' : 'Lower'} income share of base units`),
      B5: veryLow
        ? input(0.11, 'pct', { choices: [0.05, 0.06, 0.08, 0.09, 0.1, 0.11, 0.12, 0.13, 0.15] })
        : input(0.17, 'pct', { choices: [0.1, 0.12, 0.13, 0.15, 0.17, 0.19, 0.2, 0.22, 0.24] }),
      D2: header('Statute table', 'left'),
      D3: header('Share'),
      E3: header('Bonus'),
      ...tableCells(rows),
      A7: header('Results', 'left'),
      A8: label('Base density (homes)'),
      B8: target('=ROUNDUP(B3/43560*B4,0)', 'int'),
      A9: label(`${veryLow ? 'Very low' : 'Lower'} income homes required`),
      B9: target('=ROUNDUP(B8*B5,0)', 'int'),
      A10: label('Density bonus'),
      B10: target(`=VLOOKUP(B5,D4:E${last},2,FALSE)`, 'pct2'),
      A11: label('Bonus homes'),
      B11: target('=ROUNDUP(B8*B10,0)', 'int'),
      A12: total('Total homes'),
      B12: target('=B8+B11', 'int', { bold: true, border: 'top' }),
      A13: label('Market-rate homes'),
      B13: target('=B12-B9', 'int'),
      A14: label('Incentives or concessions'),
      B14: target(veryLow ? '=IF(B5>=0.15,3,IF(B5>=0.1,2,1))' : '=IF(B5>=0.24,3,IF(B5>=0.17,2,1))', 'int'),
      [`A${last + 2}`]: note('Base density is from a hypothetical zone. The table and rules are Government Code section 65915 as of November 2026.'),
    },
    { A: 300, B: 110, C: 24, D: 80, E: 80 },
  );
}

export const ITEMS = categoryItems('entitlements', [
  // ---------------------------------------------------------------- Density Bonus Law
  {
    id: 'entitlements-state-law-grid-density-bonus',
    type: 'grid',
    level: 2,
    topic: 'entitlements-state-law',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV('65915'),
    title: 'Density bonus calculator',
    prompt:
      "A developer will set aside homes for very low income households to earn a density bonus under California's Density Bonus Law (Government Code section 65915, as of November 2026). The statute's table is copied on the sheet. The share is measured on the BASE units, excluding bonus units, and every density calculation that gives a fraction of a unit, including base density and bonus density, is rounded up. The incentives are one at 5%, two at 10% and three at 15% very low income. The base density comes from a HYPOTHETICAL zone (invented for practice). Fill in the yellow cells.",
    tags: ['density bonus', 'Density Bonus Law', 'very low income', 'VLOOKUP', 'ROUNDUP', 'incentives'],
    estMinutes: 8,
    hints: [
      'Every density figure on this sheet rounds a fraction up, starting with the base units.',
      'The share applies to the BASE units. Find the bonus by looking the share up in the statute table: VLOOKUP(share, table, 2, FALSE).',
      'Bonus homes = ROUNDUP(base x bonus, 0). Total = base + bonus. Market-rate = total - very low income homes.',
    ],
    workbook: { sheets: [bonusSheet('very low')] },
    edgeCases: [{ B5: 0.13 }, { B5: 0.09 }, { B5: 0.05 }, { B5: 0.15 }, { B3: 30000, B4: 35 }],
    mistakes: [
      {
        label: 'Under the Density Bonus Law every density calculation rounds a fraction UP, base density included, even where the zone itself would round down.',
        category: 'function',
        cells: { B8: '=ROUNDDOWN(B3/43560*B4,0)' },
      },
      {
        label: 'The share is measured on the base units, excluding the bonus units. Applying it to the total overstates the affordable homes needed.',
        category: 'wrong-base',
        cells: { B9: '=ROUNDUP(B12*B5,0)' },
      },
      {
        label: 'The bonus climbs 2.5 points per point of share only up to 11%. From 12% the table steps 3.75 points, so look the share up rather than extending the line.',
        category: 'concept',
        cells: { B10: '=0.2+2.5*(B5-0.05)' },
      },
      { label: 'Bonus homes are a density calculation too, so a fraction rounds up to the next whole home.', category: 'function', cells: { B11: '=ROUNDDOWN(B8*B10,0)' } },
      { label: 'Bonus homes are added on top of the base. Market-rate homes = total homes - affordable homes.', category: 'omitted', cells: { B13: '=B8-B9' } },
      {
        label: 'Those are the steps for LOWER income homes (10%, 17%, 24%). For very low income homes the incentives step up at 5%, 10% and 15%.',
        category: 'concept',
        cells: { B14: '=IF(B5>=0.24,3,IF(B5>=0.17,2,1))' },
      },
    ],
    explanation:
      "Three rules from section 65915 drive the sheet. The affordable share is measured on the base units, excluding the bonus. The bonus comes from the statute's table, which is not one straight line: 2.5 points per point of very low income share up to 11% (35%), then 3.75 points per point up to the 50% maximum at 15%. And every fraction of a unit rounds up, separately for the base and the bonus. The bonus homes are added on top, so the affordable homes are a smaller share of the finished building than the share you chose.",
  },
  {
    id: 'entitlements-state-law-errorhunt-density-bonus',
    type: 'errorhunt',
    level: 2,
    topic: 'entitlements-state-law',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV('65915'),
    title: 'Fix the density bonus sheet',
    prompt:
      "A colleague built this density bonus check for a project with lower income homes under California's Density Bonus Law (Government Code section 65915, as of November 2026). The statute's lower income table is on the sheet; the share is measured on the base units, every fraction of a unit rounds up, and the incentives are one at 10%, two at 17% and three at 24% lower income. The base density is from a HYPOTHETICAL zone. Four cells are wrong. Find them and fix them.",
    tags: ['density bonus', 'Density Bonus Law', 'lower income', 'error hunt', 'ROUNDUP', 'incentives'],
    estMinutes: 5,
    hints: [
      'Check which number each percentage is applied to.',
      'Check every rounding function and every count of homes against the rules in the prompt.',
      'Look at the lower income homes, the bonus homes, the market-rate homes and the incentives.',
    ],
    workbook: { sheets: [bonusSheet('lower')] },
    edgeCases: [{ B5: 0.24 }, { B5: 0.1 }, { B5: 0.13 }],
    bugs: [
      {
        label: 'The lower income homes are worked out on the TOTAL homes. The share is measured on the base units, excluding the bonus: ROUNDUP(B8*B5,0).',
        category: 'wrong-base',
        cells: { B9: '=ROUNDUP(B12*B5,0)' },
      },
      { label: 'Bonus homes are rounded down. Every density calculation rounds a fraction up: ROUNDUP(B8*B10,0).', category: 'function', cells: { B11: '=ROUNDDOWN(B8*B10,0)' } },
      {
        label: 'Market-rate homes subtract the affordable homes from the base and forget the bonus homes added on top. Use total homes - affordable homes: B12-B9.',
        category: 'omitted',
        cells: { B13: '=B8-B9' },
      },
      {
        label: 'The incentive steps are the very low income ones (5%, 10%, 15%). For lower income homes they are 10%, 17% and 24%.',
        category: 'concept',
        cells: { B14: '=IF(B5>=0.15,3,IF(B5>=0.1,2,1))' },
      },
    ],
    explanation:
      'Two of the errors understate the building (rounding the bonus down, dropping the bonus homes from the market-rate count) and one overstates the obligation (the set-aside measured on the total). The fourth borrows the wrong table. Under section 65915 the lower income and very low income tracks have different tables and different incentive steps, so check which track a project is on before reading any number.',
  },

  // ---------------------------------------------------------------- SB 9
  {
    id: 'entitlements-state-law-numeric-sb9-lot-split',
    type: 'numeric',
    level: 2,
    topic: 'entitlements-state-law',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV('66411.7'),
    title: 'SB 9 lot split: the larger parcel',
    prompt:
      'The owner of a {lot|int} SF lot in a single-family zone in a California city plans an SB 9 urban lot split (Government Code section 66411.7, as of November 2026). The statute allows two parcels of approximately equal area, provided neither is smaller than 40% of the original lot, and both must be at least 1,200 SF (this city has not adopted a smaller minimum). The owner wants to keep the existing house on the larger parcel. How large can that parcel be?',
    tags: ['SB 9', 'urban lot split', 'MAX'],
    estMinutes: 2,
    hints: [
      'Two limits apply to the smaller parcel. The larger parcel is whatever is left.',
      'Smaller parcel = the larger of 40% of the lot and 1,200 SF.',
      'Largest parcel = lot - MAX(0.4 x lot, 1200).',
    ],
    vars: [{ name: 'lot', choices: [4800, 5000, 5500, 6000, 6250, 7000, 7500], format: 'int' }],
    answer: '=lot-MAX(0.4*lot,1200)',
    format: 'int',
    unit: 'SF',
    tolerance: { abs: 1 },
    mistakes: [
      {
        formula: '=lot-1200',
        label: 'The 1,200 SF floor is not the only limit: neither parcel may be smaller than 40% of the original lot, so the smaller parcel is at least {=0.4*lot|int} SF.',
        category: 'concept',
      },
      { formula: '=lot/2', label: 'Approximately equal does not mean exactly half. The statute allows a split as uneven as 60/40.', category: 'concept' },
      { formula: '=0.4*lot', label: 'That is the smallest parcel allowed. The larger parcel is what is left: the lot minus the smaller parcel.', category: 'concept' },
    ],
    explanation:
      'The smaller parcel must be at least MAX(40% x {lot|int}, 1,200) = {=MAX(0.4*lot,1200)|int} SF, so the larger can be at most {lot|int} - {=MAX(0.4*lot,1200)|int} = {=lot-MAX(0.4*lot,1200)|int} SF. On lots under 3,000 SF the 1,200 SF floor binds instead. Section 66411.7 (checked November 2026) also lets the city cap each new parcel at two homes, requires an affidavit that the owner will live in one of the homes for three years, and sets a 60-day decision clock.',
  },
  {
    id: 'entitlements-state-law-mcq-sb9-duplex',
    type: 'mcq',
    level: 2,
    topic: 'entitlements-state-law',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV('65852.21'),
    title: 'What stops an SB 9 duplex?',
    prompt:
      'An owner wants to build two homes on a lot in a single-family zone in a California city under SB 9 (Government Code section 65852.21, as of November 2026). The site is not excluded for any other reason. Which fact, on its own, stops the project from being approved ministerially?',
    tags: ['SB 9', 'ministerial', 'tenant protection'],
    estMinutes: 1.5,
    hints: ['SB 9 protects existing tenants. Ask which option touches housing someone rents.'],
    correct: { text: 'The second home requires demolishing a house that a tenant rented two years ago' },
    distractors: [
      {
        text: 'The owner lives elsewhere and will rent out both homes',
        why: 'The two-home section has no owner-occupancy requirement. The three-year owner affidavit belongs to SB 9 lot splits, which are a different section.',
        category: 'concept',
      },
      {
        text: 'The design uses 4-foot side and rear setbacks where the zone requires 10 feet',
        why: 'For an SB 9 project a city may require a setback of no more than 4 feet from the side and rear lot lines, so 4 feet complies.',
        category: 'concept',
      },
      {
        text: "The zone's other standards would leave room for only two 700 SF homes",
        why: 'A city may not apply standards that would keep either home from being at least 800 SF. It has to relax them, not deny the project.',
        category: 'concept',
      },
    ],
    explanation:
      'Section 65852.21 (checked November 2026) makes up to two homes in a single-family zone a ministerial approval, without discretionary review or a hearing, unless the site is excluded. One exclusion: the project may not demolish or alter housing that a tenant has occupied in the last three years. The same section stops the city from requiring more than 4-foot side and rear setbacks or from applying standards that prevent two homes of at least 800 SF.',
  },

  // ---------------------------------------------------------------- SB 35 / SB 423
  {
    id: 'entitlements-state-law-flashcard-sb423-streamlining',
    type: 'flashcard',
    level: 2,
    topic: 'entitlements-state-law',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV('65913.4'),
    title: 'What SB 423 streamlining gives a project',
    prompt:
      'Under SB 35 as amended by SB 423 (Government Code section 65913.4, as of November 2026), what does a qualifying multifamily project get, and how fast must the city act?',
    tags: ['SB 35', 'SB 423', 'streamlining', 'ministerial'],
    estMinutes: 0.5,
    answer:
      'A streamlined, ministerial approval: no conditional use permit or other discretionary approval, and review only against objective standards. If the project conflicts with a standard, the city must say which, in writing, within 60 days of submittal for 150 homes or fewer (90 days above 150); if it does not, the project is deemed consistent. Approval, including any design review, must follow within 90 days for 150 homes or fewer (180 days above 150). In return the project includes affordable homes, in a share that depends on how far the city is behind on its housing targets. The section is repealed on January 1, 2036.',
    explanation:
      "Because the approval is ministerial, CEQA does not apply to it (Public Resources Code section 21080(b)(1)). That removes the environmental review and the lawsuit window that come with a discretionary approval, which is most of the schedule risk.",
  },
  {
    id: 'entitlements-state-law-explain-streamlining-value',
    type: 'explain',
    level: 2,
    topic: 'entitlements-state-law',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV('65913.4'),
    title: 'Explain: why streamlining can pay for itself',
    prompt:
      'A developer can seek a discretionary approval for an apartment project of 150 homes or fewer, or redesign it to qualify for SB 423 streamlining (Government Code section 65913.4, as of November 2026), which means including affordable homes. Explain why the streamlined path can be worth more than the affordable homes cost.',
    tags: ['SB 423', 'streamlining', 'ministerial', 'entitlement risk', 'carry cost'],
    estMinutes: 3,
    hints: ['Think about what the city can still say no to on each path, and how long each takes.'],
    rubric: [
      'Ministerial approval: if the project meets the objective standards, the city must approve it, so nobody can deny or condition it at a hearing.',
      'Because it is ministerial, CEQA does not apply: no environmental review and no CEQA lawsuit window.',
      'The statute sets deadlines (conflicts in writing within 60 days, approval within 90 days at this size), so the timeline is short and predictable.',
      'Less time and less risk mean lower carry costs and a land value that is easier to finance.',
      'The trade-off still has to be priced: the value given up on the affordable homes against the carry saved and the approval risk removed.',
    ],
    model:
      'Streamlining turns a decision someone could refuse into one the city must make once the project meets its objective standards. Because the approval is ministerial, CEQA does not apply, so there is no environmental review and no lawsuit window, and the statute sets the clock: any conflicts in writing within 60 days and approval within 90 days for a project of this size. Months of carry and the chance of a denial or an appeal disappear, and that can be worth more than the rent given up on the affordable homes. Price both paths before choosing.',
    trap: 'Treating the affordable homes as pure cost and ignoring what certainty and speed are worth, or assuming the city can still hold a discretionary hearing on a streamlined project.',
  },

  // ---------------------------------------------------------------- ADU law
  {
    id: 'entitlements-state-law-flashcard-adu-approval',
    type: 'flashcard',
    level: 2,
    topic: 'entitlements-state-law',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV('66317'),
    title: 'How a city must process an ADU permit',
    prompt:
      'How must a California city process a permit application for an accessory dwelling unit (ADU) on a lot that already has a home (Government Code section 66317, as of November 2026)?',
    tags: ['ADU', 'ministerial', 'permit timeline'],
    estMinutes: 0.5,
    answer:
      'Ministerially, without discretionary review or a hearing. The city has 15 business days to say whether the application is complete, with a list of anything missing; if it does not answer in time, the application is deemed complete. It must then approve or deny the complete application within 60 days, or the application is deemed approved.',
    explanation:
      'A short, known timeline with no hearing is what makes adding ADUs to an existing property a low-risk way to add homes. The deemed-complete and deemed-approved rules put the delay risk on the city, not the applicant.',
  },
  {
    id: 'entitlements-state-law-mcq-adu-standards',
    type: 'mcq',
    level: 2,
    topic: 'entitlements-state-law',
    verifiedAsOf: CHECKED,
    sourceUrl: GOV('66321'),
    title: 'Which ADU rule may a city adopt?',
    prompt: 'Which of these rules may a California city put in its ADU ordinance (Government Code section 66321, as of November 2026)?',
    tags: ['ADU', 'local standards'],
    estMinutes: 1.5,
    hints: ['State law sets floors: the smallest maximum size, setback and height a city may impose.'],
    correct: { text: 'A maximum size of 850 SF for a studio or one-bedroom ADU' },
    distractors: [
      { text: 'A maximum size of 600 SF for every ADU', why: 'A city may not set a maximum below 850 SF, or 1,000 SF for an ADU with more than one bedroom.', category: 'concept' },
      {
        text: 'A 10-foot rear setback that leaves no room for an 800 SF ADU',
        why: 'Local standards may not prevent an ADU of at least 800 SF with 4-foot side and rear setbacks.',
        category: 'concept',
      },
      {
        text: 'A 12-foot height limit for a detached ADU behind a house',
        why: 'A city must allow at least 16 feet for a detached ADU on a lot with a home, and more in some locations.',
        category: 'concept',
      },
    ],
    explanation:
      'Section 66321 (checked November 2026) lets a city set minimum and maximum ADU sizes, but the maximum may not be below 850 SF (1,000 SF for more than one bedroom), standards may not prevent an 800 SF ADU with 4-foot side and rear setbacks, and a detached ADU on a lot with a home must be allowed at least 16 feet of height. An 850 SF cap on a one-bedroom ADU is exactly the floor, so it is allowed.',
  },
]);
