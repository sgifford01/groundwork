/**
 * Asset & Portfolio Management: leasing strategy (subtopic asset-management-leasing).
 * Renew vs. re-lease economics, rollover schedules and concentration of expiries, tenant retention,
 * leasing approvals and the rent vs. occupancy trade-off. Net effective rent is used as a GIVEN figure:
 * its calculation (and TI, commissions, recoveries) belongs to the argus category. Illustrative figures.
 * Worked examples: am-ex-renew-vs-new and am-ex-rent-occupancy in spec-data.ts.
 */
import { down, fill, given, header, input, label, note, sheet, solved, target, title, total } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ G7: renew vs. re-lease

const RENEW = {
  sheets: [
    sheet(
      'Renew',
      {
        A1: title('Renew or re-lease: expiring leases at a Clairemont apartment community (illustrative)'),
        A3: label('Renewal rent per month'),
        B3: input(2650, 'usd', [2300, 3000, 25]),
        A4: label('New-lease rent per month (market)'),
        B4: input(2800, 'usd', [2400, 3200, 25]),
        A5: label('Months vacant if the tenant leaves'),
        B5: input(1.5, 'num1', [0.5, 2, 0.5]),
        A6: label('Turn cost per unit (paint, cleaning, repairs)'),
        B6: input(1600, 'usd', [800, 2500, 50]),
        A7: label('Free rent on a new lease (months)'),
        B7: input(0.5, 'num2', [0.25, 1, 0.25]),
        A8: label('Leases expiring this quarter'),
        B8: input(24, 'int', [12, 40, 1]),
        A10: header('First year, per unit', 'left'),
        A11: label('Income if renewed'),
        B11: target('=B3*12', 'usd'),
        A12: label('Months of rent collected if re-leased'),
        B12: target('=12-B5-B7', 'num2'),
        A13: label('Income if re-leased'),
        B13: target('=B4*B12-B6', 'usd'),
        A14: total('Renewal advantage per unit'),
        B14: target('=B11-B13', 'usd', { bold: true, border: 'top' }),
        A15: label('Renewal advantage, all expiring leases'),
        B15: target('=B14*B8', 'usd'),
        A16: label('New-lease rent needed to break even'),
        B16: target('=(B11+B6)/B12', 'usd'),
        A17: label('Break-even rent above the renewal rent'),
        B17: target('=B16/B3-1', 'pct1'),
        A19: note('Positive advantage = renewing earns more in year one. No concession on renewals. Illustrative figures.'),
      },
      { A: 330, B: 130 },
    ),
  ],
};

// ------------------------------------------------------------------ G8: rollover schedule

const TENANTS: [string, number, number, number][] = [
  ['Coastal Genomics', 18400, 1104000, 2028],
  ['Torrey Analytics', 9600, 556800, 2027],
  ['Mesa Robotics', 12800, 755200, 2029],
  ['Pacific Claims Services', 6200, 347200, 2027],
  ['Seabright Law', 4800, 283200, 2030],
  ['Harbor Dental Group', 3600, 205200, 2028],
  ['Canyon Software', 14500, 841000, 2028],
  ['Del Mar Biologics', 8800, 519200, 2031],
  ['Point Loma Partners', 5200, 296400, 2029],
  ['Kettner Design', 7300, 416100, 2030],
];
const rollCells: Record<string, ReturnType<typeof input>> = {};
TENANTS.forEach(([name, sf, rent, year], i) => {
  const r = 6 + i;
  rollCells[`A${r}`] = label(name);
  rollCells[`B${r}`] = input(sf, 'int', false);
  rollCells[`C${r}`] = input(rent, 'usd', [Math.round(rent * 0.88), Math.round(rent * 1.12), 100]);
  rollCells[`D${r}`] = input(year, 'general', false);
});
[2027, 2028, 2029, 2030, 2031].forEach((y, i) => (rollCells[`F${6 + i}`] = input(y, 'general', false)));

const ROLLOVER = {
  sheets: [
    sheet(
      'Rollover',
      {
        A1: title('Lease expiry schedule: Sorrento Valley office building (illustrative)'),
        A3: label('Guideline: most rent that may expire in one year (illustrative)'),
        B3: input(0.25, 'pct', [0.15, 0.35, 0.05]),
        A5: header('Tenant', 'left'),
        B5: header('SF'),
        C5: header('Annual rent'),
        D5: header('Expires'),
        F5: header('Year'),
        G5: header('Leases expiring'),
        H5: header('Rent expiring'),
        I5: header('Share of rent'),
        J5: header('Cumulative share'),
        K5: header('Over guideline? (1 = yes)'),
        ...rollCells,
        A16: total('Total'),
        B16: given('=SUM(B6:B15)', 'int', { border: 'top' }),
        C16: given('=SUM(C6:C15)', 'usd', { border: 'top' }),
        ...down('G6', 5, target('=COUNTIF($D$6:$D$15,F6)', 'int', { allowConstant: true })),
        ...down('H6', 5, target('=SUMIFS($C$6:$C$15,$D$6:$D$15,F6)', 'usd')),
        ...down('I6', 5, target('=H6/$C$16', 'pct1')),
        ...down('J6', 4, target('=SUM($I$6:I6)', 'pct1')),
        J10: target('=SUM($I$6:I10)', 'pct1', { allowConstant: true }),
        ...down('K6', 5, target('=IF(I6>$B$3,1,0)', 'int')),
        A18: label('Largest share of rent expiring in one year'),
        I18: target('=MAX(I6:I10)', 'pct1'),
        A20: note('Every lease expires at the end of the year shown. Illustrative tenants and rents.'),
      },
      { A: 260, B: 80, C: 115, D: 80, E: 20, F: 70, G: 110, H: 120, I: 105, J: 120, K: 150 },
    ),
  ],
};

export const ITEMS = categoryItems('asset-management', [
  // ---------------------------------------------------------------- concepts
  {
    id: 'asset-management-leasing-flashcard-rollover-exposure',
    type: 'flashcard',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'Rollover exposure',
    prompt: 'What is rollover exposure in a commercial property, and what can an asset manager do about it?',
    tags: ['rollover', 'lease expiries', 'leasing strategy', 'asset management'],
    estMinutes: 0.5,
    answer:
      'It is the share of the property’s rent (or area) whose leases expire in a given year, and so might be lost. When a large share expires in one year, a weak market that year can cut income sharply, and lenders and buyers will price that risk. The asset manager manages it through leasing strategy: starting renewal talks early with the big tenants, setting lease terms on new deals so expiries are staggered rather than stacked, offering early renewals or extensions to the tenants in the heavy year, and planning cash for the downtime and leasing costs that heavy year may bring.',
    explanation:
      'The rollover schedule is the asset manager’s tool here: rent expiring by year, its share of the total and the cumulative share. One heavy year is often a bigger risk than a slightly lower rent on any single lease.',
  },
  {
    id: 'asset-management-leasing-mcq-net-effective',
    type: 'mcq',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'Two proposals for the same suite',
    prompt:
      'Two prospective tenants want the same 9,500 SF suite in a Carlsbad office building, each for five years (illustrative). Proposal A has a face rent of {face_a|usd2} per SF a year (full-service gross, illustrative), with large improvements and several months free; Proposal B has a face rent of {face_b|usd2} with less of both. Your leasing team has worked out the net effective rent of each (the rent after spreading free rent and the owner’s leasing costs over the term): A is {ner_a|usd2} and B is {ner_b|usd2}. Credit and everything else are equal. Which proposal is better for the owner, and why?',
    tags: ['leasing strategy', 'net effective rent', 'proposals', 'asset management'],
    estMinutes: 1.5,
    hints: ['Face rent is what the lease says; net effective rent is what the owner keeps on average once the concessions are paid for.'],
    vars: [
      { name: 'face_a', choices: [43, 44, 45], format: 'usd2' },
      { name: 'gap', choices: [2, 3] },
      { name: 'face_b', formula: '=face_a-gap', format: 'usd2' },
      { name: 'give_b', choices: [3.5, 4] },
      { name: 'ner_b', formula: '=face_b-give_b', format: 'usd2' },
      { name: 'extra', choices: [1.5, 2] },
      { name: 'ner_a', formula: '=ner_b-extra', format: 'usd2' },
    ],
    correct: { text: 'Proposal B: its net effective rent is higher, so it earns the owner more over the term once concessions and leasing costs are counted.' },
    distractors: [
      {
        text: 'Proposal A: its face rent is higher, so the property earns more every year.',
        why: 'The face rent ignores what the owner gives away to get it. Free months and a large improvement package cost more than the higher face rent brings in.',
        category: 'concept',
      },
      {
        text: 'Proposal A: the free rent is over in the first year, after which A pays more.',
        why: 'The free months and the improvements are paid for up front, which is why the net effective rent spreads them over the whole term. Over five years B still comes out ahead.',
        category: 'timing',
      },
      {
        text: 'Neither: a vacant suite keeps the option of a better tenant later.',
        why: 'Every month vacant costs a month of rent with no guarantee of a better offer. With equal credit, the right question is which proposal is worth more, not whether to lease at all.',
        category: 'concept',
      },
    ],
    explanation:
      'Proposal B’s net effective rent of {ner_b|usd2} beats A’s {ner_a|usd2}, even though A’s face rent is {=face_a-face_b|usd2} higher. Asset managers compare proposals on net effective terms because concessions are real money; the Commercial Leases & ARGUS category covers how the net effective rent is calculated. Before approving, the asset manager would also weigh the term, the tenant’s credit and when the lease expires against the rest of the rent roll.',
  },
  {
    id: 'asset-management-leasing-judgment-stacked-expiries',
    type: 'judgment',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'A higher rent that stacks the expiries',
    prompt:
      'You are the asset manager of a Sorrento Valley office building (illustrative). Leases making up {stack|pct} of the building’s rent already expire in 2029. The property manager’s leasing team brings two offers for a vacant 8,000 SF suite: Tenant A, three years from January 2027 (expiring at the end of 2029) at {rent_a|usd2} per SF a year; Tenant B, seven years (expiring at the end of 2033, a light year) at {rent_b|usd2}. Both have similar credit and ask for similar concessions. Leasing approvals for this suite are yours. What do you do?',
    tags: ['leasing strategy', 'rollover', 'lease expiries', 'approvals', 'asset management'],
    estMinutes: 3,
    hints: ['What happens to the building’s income if a weak market arrives in 2029?', 'Is the rent difference large relative to that risk? Can the term be negotiated?'],
    vars: [
      { name: 'stack', choices: [0.32, 0.36, 0.4], format: 'pct' },
      { name: 'rent_b', choices: [48, 50, 52], format: 'usd2' },
      { name: 'premium', choices: [1, 1.5] },
      { name: 'rent_a', formula: '=rent_b+premium', format: 'usd2' },
    ],
    options: [
      {
        text: 'Counter Tenant A with a longer term that expires outside 2029; if it will not move, approve Tenant B, and record for the owners why staggering the expiries is worth the slightly lower rent.',
        rating: 'best',
        why: 'It tries to keep the higher rent while removing the stacking problem, and falls back to the lease that spreads the risk. Writing down the reasoning is part of the asset manager’s approval.',
      },
      {
        text: 'Approve Tenant B straight away.',
        rating: 'acceptable',
        why: 'It is the safer lease for the building, but it gives up the chance that Tenant A would accept a longer term at its higher rent.',
      },
      {
        text: 'Approve Tenant A: {=premium|usd2} per SF more is more rent.',
        rating: 'poor',
        why: 'It adds the suite to a year where {stack|pct} of the rent already expires. A small rent gain is not worth more exposure in a year that could empty a large part of the building.',
        category: 'concept',
      },
      {
        text: 'Let the property manager choose: it runs the leasing.',
        rating: 'poor',
        why: 'The property manager’s team brings the deals in, but which lease fits the business plan and the rollover schedule is the asset manager’s decision, and here the approval is yours.',
        category: 'concept',
      },
    ],
    explanation:
      'Leasing strategy is not only the rent on one deal: it is how the whole rent roll rolls over. With {stack|pct} of the rent already expiring in 2029, another lease ending that year raises the chance of a sharp income drop in one market cycle. The asset manager trades a little rent for a staggered schedule, and tries to get both by negotiating the term.',
  },

  // ---------------------------------------------------------------- calculations
  {
    id: 'asset-management-leasing-numeric-rent-vs-occupancy',
    type: 'numeric',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'Push rents, lose occupancy: the revenue effect',
    prompt:
      'A {units}-unit apartment community in Mission Valley averages {rent|usd} a month in rent at {occ|pct} occupancy (illustrative). The property manager proposes raising rents {inc|pct} across the board and expects occupancy to settle at {=occ-drop|pct}. What is the change in annual rental revenue (positive = more revenue)?',
    tags: ['leasing strategy', 'rent vs. occupancy', 'revenue'],
    estMinutes: 3,
    hints: ['Compare annual revenue before and after: units x occupancy x rent x 12 in each case.', 'The new rent applies only to the units still occupied at the lower occupancy.'],
    vars: [
      { name: 'units', choices: [180, 220, 260] },
      { name: 'rent', min: 2400, max: 3000, step: 50, format: 'usd' },
      { name: 'inc', choices: [0.04, 0.06, 0.08], format: 'pct' },
      { name: 'occ', choices: [0.95, 0.96], format: 'pct' },
      { name: 'drop', choices: [0.01, 0.02, 0.04] },
    ],
    answer: '=units*12*rent*((occ-drop)*(1+inc)-occ)',
    format: 'usd',
    mistakes: [
      { formula: '=units*12*rent*occ*inc', label: 'That counts the rent increase but not the occupancy lost. Fewer units will pay the higher rent.', category: 'omitted' },
      { formula: '=-units*12*rent*drop', label: 'That counts only the units lost. The units that stay pay the higher rent.', category: 'omitted' },
      { formula: '=units*rent*((occ-drop)*(1+inc)-occ)', label: 'That is the monthly change. The question asks for annual revenue: x 12.', category: 'units' },
      { formula: '=units*12*rent*(inc-drop)', label: 'Percent changes in rent and occupancy do not simply subtract. Compute revenue before and after: units x occupancy x rent.', category: 'concept' },
    ],
    explanation:
      'Before: {units} x {occ|pct} x {rent|usd} x 12 = {=units*occ*rent*12|usd}. After: {units} x {=occ-drop|pct} x {=rent*(1+inc)|usd} x 12 = {=units*(occ-drop)*rent*(1+inc)*12|usd}. Change: {=units*12*rent*((occ-drop)*(1+inc)-occ)|usd}. Revenue is not the whole story: lower occupancy also brings more turns, more marketing and possibly concessions, so the asset manager tests the property manager’s occupancy assumption against the market before approving.',
  },
  {
    id: 'asset-management-leasing-estimate-turnover-cost',
    type: 'estimate',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'Estimate the cost of turnover',
    prompt:
      'At a Clairemont apartment community, {leases} leases expire this year and you expect {turnover|pct} of those tenants to leave (illustrative). Each departure costs some vacancy (months vacant: {vacant}) and some free rent on the new lease (months free: {free}), at a market rent of {rent|usd} a month, plus {turn|usd} to turn the unit. Estimate the total first-year cost of the expected move-outs, then work it out.',
    tags: ['tenant retention', 'turnover', 'leasing strategy', 'mental math'],
    estMinutes: 2,
    hints: ['How many tenants actually leave? Each one costs months of rent plus a turn.'],
    vars: [
      { name: 'leases', choices: [40, 60, 80] },
      { name: 'turnover', choices: [0.35, 0.4, 0.45, 0.5], format: 'pct' },
      { name: 'rent', min: 2400, max: 3000, step: 50, format: 'usd' },
      { name: 'vacant', choices: [1, 1.5] },
      { name: 'free', choices: [0.5, 1] },
      { name: 'turn', min: 800, max: 1100, step: 50, format: 'usd' },
    ],
    answer: '=leases*turnover*(rent*(vacant+free)+turn)',
    format: 'usd',
    ballpark: 0.15,
    mistakes: [
      { formula: '=leases*(rent*(vacant+free)+turn)', label: 'Only the tenants who leave cost anything. Multiply by the share expected to move out.', category: 'omitted' },
      { formula: '=leases*turnover*(rent*vacant+turn)', label: 'The free rent on the new lease is also lost income. Count it with the vacant months.', category: 'omitted' },
      { formula: '=leases*turnover*rent*(vacant+free)', label: 'Each departure also needs the unit turned: add the turn cost.', category: 'omitted' },
    ],
    shortcut:
      'Tenants leaving: {leases} x {turnover|pct} = {=leases*turnover}. Cost one departure as months lost ({=vacant+free}) x rent, rounded to about {=ROUND(rent,-2)|usd}, plus the turn, rounded to about {=ROUND(turn,-2)|usd}. Multiply that by the number leaving.',
    explanation:
      'Tenants leaving: {leases} x {turnover|pct} = {=leases*turnover}. One departure costs {=vacant+free} months x {rent|usd} + {turn|usd} = {=rent*(vacant+free)+turn|usd}. Total: {=leases*turnover*(rent*(vacant+free)+turn)|usd}. That is the budget a retention programme competes with: if a modest renewal incentive keeps a few more tenants, it can pay for itself many times over.',
  },

  // ---------------------------------------------------------------- sheets
  {
    id: 'asset-management-leasing-grid-renew-vs-release',
    type: 'grid',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'Renew or re-lease a block of units',
    prompt:
      'You are the asset manager of a Clairemont apartment community (illustrative). A block of leases expires this quarter. Compare first-year income per unit if each tenant renews at the renewal rent with income if the tenant leaves and the unit is re-leased at market, after vacancy, free rent and the turn cost. Then build the renewal advantage per unit and for the whole block, the new-lease rent needed to break even, and how far above the renewal rent that is.',
    tags: ['leasing strategy', 'renewal', 'tenant retention', 'break-even'],
    estMinutes: 7,
    hints: [
      'A re-leased unit earns nothing while vacant or during its free months, and costs a turn.',
      'Months of rent collected = 12 - vacant months - free months. Break-even: the new rent at which re-leased income equals renewal income.',
      'B13: =B4*B12-B6. B16: =(B11+B6)/B12.',
    ],
    workbook: RENEW,
    mistakes: [
      { label: 'A unit earns no rent while it is vacant. Take the vacant months off as well as the free months.', category: 'omitted', cells: { B12: '=12-B7' } },
      { label: 'The free rent is a concession on the NEW lease. A renewing tenant pays all twelve months.', category: 'concept', cells: { B11: '=B3*(12-B7)' } },
      { label: 'Re-leasing also costs the turn: subtract it from the re-leased income.', category: 'omitted', cells: { B13: '=B4*B12' } },
      { label: 'To break even, the new rent must also pay for the turn: (renewal income + turn cost) / months collected.', category: 'omitted', cells: { B16: '=B11/B12' } },
    ],
    explanation:
      'A higher market rent does not make re-leasing better by itself: vacancy, free rent and the turn come first. The break-even rent shows how far above the renewal rent the market would have to be before letting a tenant go makes sense in year one. The asset manager uses this to set renewal guidelines for the property manager, rather than approving each renewal one at a time.',
  },
  {
    id: 'asset-management-leasing-grid-rollover-schedule',
    type: 'grid',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'Rollover schedule and expiry concentration',
    prompt:
      'Build the lease expiry schedule for a ten-tenant Sorrento Valley office building (illustrative). For each year from 2027 to 2031 show the number of leases expiring, the annual rent expiring, its share of total rent, the cumulative share, and a 1/0 flag when that year’s share exceeds the owners’ guideline. Finish with the largest share of rent expiring in any one year.',
    tags: ['rollover', 'lease expiries', 'leasing strategy', 'SUMIFS', 'COUNTIF'],
    estMinutes: 8,
    hints: [
      'Rollover risk is about income: measure the rent that expires, not the area.',
      'SUMIFS adds the rent column where the expiry year matches the year in column F; COUNTIF counts the leases. Anchor the ranges.',
      'H6: =SUMIFS($C$6:$C$15,$D$6:$D$15,F6). J6: =SUM($I$6:I6). K6: =IF(I6>$B$3,1,0).',
    ],
    workbook: ROLLOVER,
    edgeCases: [{ B3: 0.05 }, { B3: 0.5 }],
    mistakes: [
      {
        label: 'Rollover risk is income at risk: sum the RENT expiring, not the square feet.',
        category: 'concept',
        cells: fill('H6', 5, '=SUMIFS($B$6:$B$15,$D$6:$D$15,F6)', 'down'),
      },
      { label: 'The cumulative share adds every year so far: SUM($I$6:I6) filled down.', category: 'concept', cells: fill('J7', 4, '=I7', 'down') },
      {
        label: 'The guideline is a share of total rent. Compare the year’s SHARE with it, not the dollar amount.',
        category: 'wrong-base',
        cells: fill('K6', 5, '=IF(H6>$B$3,1,0)', 'down'),
      },
    ],
    explanation:
      'A rollover schedule turns a rent roll into a risk picture: here one year carries far more of the rent than the others, which is the year to start renewal talks early and to avoid adding to with new leases. The cumulative share shows how quickly the building’s income comes up for renegotiation. Asset managers usually measure it on rent, because that is what the owners stand to lose.',
  },
  {
    id: 'asset-management-leasing-errorhunt-renew-vs-release',
    type: 'errorhunt',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'Fix the renewal analysis',
    prompt:
      'The property manager’s analysis argues that letting tenants go and re-leasing at market beats renewing at a Clairemont apartment community (illustrative). Three things are wrong. Find them and fix them before you decide on the renewal guideline.',
    tags: ['leasing strategy', 'renewal', 'error hunt', 'tenant retention'],
    estMinutes: 5,
    hints: ['Which choice should carry the free rent, and which the vacancy?', 'Check what the break-even rent has to cover.'],
    workbook: RENEW,
    bugs: [
      { label: 'The months collected after re-leasing ignore the vacant months: =12-B5-B7.', category: 'omitted', cells: { B12: '=12-B7' } },
      { label: 'The free rent is charged against the renewal. A renewing tenant pays all twelve months: =B3*12.', category: 'concept', cells: { B11: '=B3*(12-B7)' } },
      { label: 'The break-even rent forgets the turn cost: =(B11+B6)/B12.', category: 'omitted', cells: { B16: '=B11/B12' } },
    ],
    explanation:
      'Each error tilts the analysis the same way, towards re-leasing: the renewal loses rent it would never lose, and the new lease skips the vacancy and the turn. Analyses that favour turnover deserve this check, because turnover is the expensive choice once every cost is counted.',
  },
  {
    id: 'asset-management-leasing-predict-longer-vacancy',
    type: 'predict',
    level: 2,
    topic: 'asset-management-leasing',
    title: 'One more month vacant',
    prompt:
      'Here is a finished renew-or-re-lease analysis for a Clairemont apartment community (illustrative). The leasing team now expects a unit to sit vacant one month longer between tenants. What happens to the renewal advantage per unit?',
    tags: ['leasing strategy', 'renewal', 'sensitivity', 'vacancy'],
    estMinutes: 2,
    hints: ['What does one extra month vacant cost a re-leased unit?', 'Renewal income does not change; re-leased income falls by one month of the new rent.'],
    workbook: solved(RENEW),
    output: { cell: 'B14', label: 'Renewal advantage per unit', format: 'usd' },
    shock: { cell: 'B5', label: 'The unit is vacant one month longer between tenants', add: 1 },
    measure: 'abs',
    explanation:
      'Renewal income is unchanged. Re-leased income loses one more month of rent at the new-lease rate, so the renewal advantage rises by exactly one month of the new rent. Downtime is usually the biggest single cost of turnover, which is why longer expected vacancy makes retention more valuable.',
    trap: 'Thinking vacancy hurts both choices. A renewing tenant never leaves, so only the re-lease option pays for the extra month.',
  },
]);
