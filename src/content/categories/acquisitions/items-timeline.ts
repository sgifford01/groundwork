/**
 * Acquisitions & Closing: the closing timeline and commercial vs. residential closings
 * (subtopic acquisitions-timeline). General practice on illustrative figures; every deadline is a term of
 * a fictional contract and durations are described as typical ranges (spec section 10), never as law.
 * Worked example: acq-ex-deal-calendar in spec-data.ts.
 */
import { dateToSerial } from '../../../engine/format';
import { header, input, label, note, sheet, target, title } from '../../build';
import { categoryItems } from '../define';

export const ITEMS = categoryItems('acquisitions', [
  {
    id: 'acquisitions-timeline-grid-deal-calendar',
    type: 'grid',
    level: 2,
    topic: 'acquisitions-timeline',
    title: 'Build the deal calendar',
    prompt:
      'Turn the key terms of a fictional purchase agreement for a 56-unit Clairemont apartment building into dates. Day counts are calendar days from the event named in each label. The deposit goes hard when the diligence period ends. Closing may be pushed back once by the extension, and only if it is used. The outside date, the last day closing can happen, is a number of months after signing. Then measure the cushion before the outside date and how long the deposit is hard before closing.',
    tags: ['deal calendar', 'dates', 'EDATE', 'due diligence', 'closing'],
    estMinutes: 6,
    hints: [
      'A date plus a number of days is a later date. Watch which event each count starts from.',
      'Closing counts from the end of diligence, not from signing. Months are not all the same length: EDATE(start, months) adds calendar months.',
      'B19: =B18+IF(B10="Yes",B9,0). B20: =EDATE(B3,B11).',
    ],
    workbook: {
      sheets: [
        sheet(
          'Calendar',
          {
            A1: title('Deal calendar: 56 apartments, Clairemont (illustrative)'),
            A3: label('Purchase agreement signed'),
            B3: input(dateToSerial(2027, 3, 8), 'date', false),
            A4: label('Initial deposit due (days after signing)'),
            B4: input(3, 'int', [2, 5, 1]),
            A5: label('Due diligence period (days after signing)'),
            B5: input(30, 'int', [21, 45, 1]),
            A6: label('Additional deposit due (days after diligence ends)'),
            B6: input(2, 'int', [1, 3, 1]),
            A7: label('Financing contingency (days after signing)'),
            B7: input(45, 'int', [40, 60, 1]),
            A8: label('Closing (days after diligence ends)'),
            B8: input(30, 'int', [15, 45, 1]),
            A9: label('Extension (days)'),
            B9: input(15, 'int', [10, 30, 5]),
            A10: label('Is the extension used? (Yes or No)'),
            B10: input('Yes'),
            A11: label('Outside date (months after signing)'),
            B11: input(4, 'int', { choices: [4, 5, 6] }),
            A13: header('Key dates', 'left'),
            A14: label('Initial deposit due'),
            B14: target('=B3+B4', 'date'),
            A15: label('Diligence ends; the deposit goes hard'),
            B15: target('=B3+B5', 'date'),
            A16: label('Additional deposit due'),
            B16: target('=B15+B6', 'date'),
            A17: label('Financing contingency ends'),
            B17: target('=B3+B7', 'date'),
            A18: label('Scheduled closing'),
            B18: target('=B15+B8', 'date'),
            A19: label('Closing, with the extension if used'),
            B19: target('=B18+IF(B10="Yes",B9,0)', 'date'),
            A20: label('Outside date'),
            B20: target('=EDATE(B3,B11)', 'date'),
            A22: label('Days of cushion before the outside date (negative = past it)'),
            B22: target('=B20-B19', 'int'),
            A23: label('Days the deposit is hard before closing'),
            B23: target('=B19-B15', 'int'),
            A25: note('A fictional agreement. Real contracts also say what happens when a date falls on a weekend or holiday.'),
          },
          { A: 420, B: 130 },
        ),
      ],
    },
    edgeCases: [{ B10: 'No' }],
    mistakes: [
      { label: 'The additional deposit is due a number of days after diligence ENDS, not after signing.', category: 'timing', cells: { B16: '=B3+B6' } },
      { label: 'Closing is counted from the end of diligence, not from signing.', category: 'timing', cells: { B18: '=B3+B8' } },
      { label: 'The extension has been left out. Add its days when it is used.', category: 'omitted', cells: { B19: '=B18' } },
      { label: 'The extension counts only if it is used: add it with IF(B10="Yes", days, 0).', category: 'concept', cells: { B19: '=B18+B9' } },
      { label: 'Months are not all 30 days long. EDATE(start, months) lands on the same day of the month.', category: 'function', cells: { B20: '=B3+B11*30' } },
      { label: 'The deposit is at risk from the day it goes hard, when diligence ends, not from signing.', category: 'wrong-base', cells: { B23: '=B19-B3' } },
    ],
    explanation:
      'A deal calendar is a chain: each date hangs off an earlier event, so one wrong anchor moves everything after it. The two numbers at the bottom are the ones a buyer watches: how much room is left before the outside date, and how long its deposit is hard while the loan and closing documents come together.',
  },
  {
    id: 'acquisitions-timeline-order-deal-calendar',
    type: 'order',
    level: 2,
    topic: 'acquisitions-timeline',
    title: 'The milestones after the LOI',
    prompt: 'Put the milestones of a typical apartment acquisition in order, from the signed letter of intent to the recorded deed.',
    tags: ['deal calendar', 'LOI', 'PSA', 'due diligence', 'closing'],
    estMinutes: 1.5,
    hints: ['Nothing is binding until the purchase agreement, and objections must be made while the buyer can still walk.'],
    lines: [
      'Sign the letter of intent',
      'Sign the purchase agreement and open escrow',
      'Post the initial deposit in escrow',
      'Receive the third-party reports: title, survey, Phase I, property condition, appraisal',
      'Send title and survey objections; the seller responds',
      'Diligence period ends: the deposit goes hard and the additional deposit is posted',
      'Sign the closing documents and wire the balance of the funds',
      'Record the deed: the deal has closed',
    ],
    trap: 'Treating objections as something to raise after the deposit goes hard. Once diligence ends the buyer has lost its easy way out, so every report must be back and read before then.',
    explanation:
      'The calendar is built backwards from the day the deposit goes hard: reports have to be ordered early enough to come back, be read and turn into objections while the buyer can still walk away. Typical ranges in this category’s examples are 21 to 45 days of diligence and 15 to 45 days more to close, but every deal sets its own.',
  },
  {
    id: 'acquisitions-timeline-mcq-commercial-vs-house',
    type: 'mcq',
    level: 2,
    topic: 'acquisitions-timeline',
    title: 'Commercial closing or house purchase?',
    prompt: 'A friend who has bought a house says buying a 60-unit apartment building "is the same process, just bigger". Which difference is the most important to explain?',
    tags: ['commercial closing', 'residential closing', 'timeline'],
    estMinutes: 1,
    hints: ['Think about who the buyer is, how the contract is written, and what the lender asks for.'],
    correct: {
      text: 'The commercial deal is usually bought by an entity under a negotiated contract, with a longer diligence period on leases, operations and the building, and lender requirements such as third-party reports and an entity structure.',
    },
    distractors: [
      { text: 'A commercial deal closes faster because there is no lender.', why: 'Most commercial purchases are financed, and the lender’s reports and approvals are often what sets the closing date.', category: 'concept' },
      { text: 'There is no escrow or title insurance in a commercial deal.', why: 'Commercial deals use escrow and title insurance too, usually with more attention to the survey and the exceptions.', category: 'concept' },
      { text: 'The only real difference is the size of the deposit.', why: 'The deposit is larger, but the bigger differences are the negotiated contract, the entity buyer, the diligence on income and the lender’s requirements.', category: 'concept' },
    ],
    explanation:
      'A house purchase runs on standard forms with a short inspection window. An income property is bought by an entity for its income, so the contract is negotiated, diligence covers leases, the T-12 and the building, and the lender has its own list. That is why the deal calendar is longer and why each date is negotiated.',
  },
  {
    id: 'acquisitions-timeline-numeric-order-appraisal',
    type: 'numeric',
    level: 2,
    topic: 'acquisitions-timeline',
    title: 'Work back from closing',
    prompt:
      'A fictional purchase agreement for a Mission Valley apartment building: diligence ends {dd} days after signing and closing is {close_after} days after that. Your lender (illustrative) needs the appraisal in hand {lender_days} days before closing to approve the loan, and the appraiser needs {appraisal_days} days from the order to deliver. By how many days after signing must you order the appraisal at the latest?',
    tags: ['deal calendar', 'appraisal', 'lender', 'working backwards'],
    estMinutes: 2,
    hints: ['Find the closing day counted from signing, then step back through each task.', 'Subtract both waiting periods from the closing day.', 'Latest order day = closing day − lender’s review − appraiser’s time.'],
    vars: [
      { name: 'dd', min: 30, max: 45, step: 1 },
      { name: 'close_after', min: 21, max: 45, step: 1 },
      { name: 'lender_days', min: 10, max: 20, step: 1 },
      { name: 'appraisal_days', min: 14, max: 28, step: 1 },
    ],
    answer: '=dd+close_after-lender_days-appraisal_days',
    format: 'int',
    tolerance: { abs: 0.4 },
    mistakes: [
      { formula: '=dd+close_after-appraisal_days', label: 'The lender also needs time to review the appraisal before closing. Step back through its review too.', category: 'omitted' },
      { formula: '=close_after-lender_days-appraisal_days', label: 'That counts from the end of diligence. Closing is diligence days plus closing days after signing.', category: 'timing' },
    ],
    explanation:
      'Closing falls on day {dd} + {close_after} = {=dd+close_after|int} after signing. The lender needs the appraisal by day {=dd+close_after-lender_days|int}, so it must be ordered by day {=dd+close_after-lender_days-appraisal_days|int}. Ordering on that latest day means the appraisal arrives on day {=dd+close_after-lender_days|int}, after the deposit goes hard on day {dd}. In practice buyers order it earlier, so a low appraisal is known before the deposit goes hard.',
  },
]);
