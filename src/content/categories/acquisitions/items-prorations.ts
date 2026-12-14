/**
 * Acquisitions & Closing: prorations and closing costs (subtopic acquisitions-prorations).
 * The seed grid (closing credits) is in items.ts and sets the conventions: the buyer owns the closing day
 * unless the contract says otherwise, credits to the buyer reduce the cash it brings, and security deposits
 * move to the buyer as a credit.
 *
 * Checked on 2026-12-14 (recorded in section 11 of BUILD_SPEC.md):
 * - San Diego County Recorder/County Clerk fee schedule (rev. 11/18/2026, effective January 1, 2027):
 *   documentary transfer tax $0.55 per $500 or fraction thereof (RTC 11911; county ordinance 9889).
 *   The City of San Diego's own ordinance (Municipal Code section 37.0102) imposes $0.275 per $500, but how a city
 *   tax is credited against the county's is set by state law that could not be opened (leginfo was behind a
 *   browser check), so every transfer tax sum here is on a property in unincorporated San Diego County.
 * - San Diego County Treasurer-Tax Collector: fiscal year July 1 to June 30; the first installment covers
 *   July 1 to December 31, is due November 1 and is delinquent after December 10; the second is due February 1
 *   and delinquent after April 10.
 * - California Attorney General, "Know Your Rights as a California Tenant: Security Deposits": a deposit
 *   belongs to the tenant; if a landlord sells, it must return the deposit or give it to the new owner to hold.
 * Every other rate (title, escrow, lender fees) is an illustrative input; who pays what is a term of the
 * fictional contract, never stated as custom.
 */
import { dateToSerial } from '../../../engine/format';
import { header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-12-14';
const COUNTY_FEES = 'https://www.sdarcc.gov/content/dam/arcc/recorder-county-clerk/forms/Recorder%20County%20Clerk%20Fee%20Schedule.pdf';
const TTC = 'https://www.sdttc.com/content/ttc/en/tax-collection.html';
const AG_DEPOSITS = 'https://www.oag.ca.gov/system/files/media/Know-Your-Rights-Security-Deposits-English.pdf';

const DEPOSITS_RULE =
  'In California a security deposit belongs to the tenant, and a landlord who sells must either return it or give it to the new owner to hold (California Attorney General’s tenant guide, checked December 2026)';
const INSTALLMENT_RULE =
  'In San Diego County the first installment of the secured property tax bill covers July 1 to December 31; it is due November 1 and delinquent after December 10 (County Treasurer-Tax Collector, checked December 2026)';
const DTT_RULE =
  'The County of San Diego’s documentary transfer tax is $0.55 for each $500 or fraction of $500 (County Recorder’s fee schedule effective January 1, 2027, checked December 2026)';

// ------------------------------------------------------------------ G7: tax proration both ways

const TAX = {
  sheets: [
    sheet(
      'Tax',
      {
        A1: title('Property tax proration: first installment, Normal Heights (illustrative)'),
        A3: label('First installment of the 2027-28 tax bill'),
        B3: input(96400, 'usd', [70000, 130000, 100]),
        A4: label('Installment period starts'),
        B4: input(dateToSerial(2027, 7, 1), 'date', false),
        A5: label('Installment period ends'),
        B5: input(dateToSerial(2027, 12, 31), 'date', false),
        A6: label('Closing date'),
        B6: input(dateToSerial(2027, 11, 16), 'date', [dateToSerial(2027, 10, 12), dateToSerial(2027, 12, 17), 1]),
        A7: label('Has the seller paid the installment? (Paid or Unpaid)'),
        B7: input('Unpaid'),
        A9: header('Proration', 'left'),
        A10: label('Days in the installment period'),
        // the period is always July 1 to December 31
        B10: target('=B5-B4+1', 'int', { allowConstant: true }),
        A11: label('Days the seller owned (the buyer owns the closing day)'),
        B11: target('=B6-B4', 'int'),
        A12: label('Tax per day'),
        B12: target('=B3/B10', 'usd2'),
        A13: label('Seller’s share of the installment'),
        B13: target('=B12*B11', 'usd'),
        A14: label('Buyer’s share of the installment'),
        B14: target('=B12*(B10-B11)', 'usd'),
        A16: total('Credit to the buyer (if the seller has not paid)'),
        B16: target('=IF(B7="Unpaid",B13,0)', 'usd', { bold: true }),
        A17: total('Credit to the seller (if the seller has paid)'),
        B17: target('=IF(B7="Paid",B14,0)', 'usd', { bold: true }),
        A19: note('Illustrative figures. This contract prorates over the actual days of the installment period.'),
      },
      { A: 380, B: 130 },
    ),
  ],
};
const TAX_EDGES: Record<string, string | number>[] = [{ B7: 'Paid' }, { B7: 'Paid', B6: dateToSerial(2027, 12, 3) }];

// ------------------------------------------------------------------ G9: settlement statement

const SETTLEMENT = {
  sheets: [
    sheet(
      'Settlement',
      {
        A1: title('Settlement statement: 60 apartments, City Heights (illustrative)'),
        A3: label('Purchase price'),
        B3: input(24600000, 'usd', [20000000, 28000000, 50000]),
        A4: label('Deposit already in escrow'),
        B4: input(492000, 'usd', [300000, 700000, 1000]),
        A5: label('New loan (the lender funds it into escrow)'),
        B5: input(14760000, 'usd', [11000000, 15000000, 10000]),
        A6: label('Buyer’s closing costs'),
        B6: input(296000, 'usd', [200000, 400000, 1000]),
        A7: label('Rent proration: rent the seller collected for the buyer’s days'),
        B7: input(71400, 'usd', [40000, 110000, 100]),
        A8: label('Security deposits held by the seller'),
        B8: input(118000, 'usd', [80000, 160000, 500]),
        A9: label('Unpaid property tax for the seller’s days'),
        B9: input(84300, 'usd', [40000, 130000, 100]),
        A10: label('Payoff of the seller’s loan'),
        B10: input(9850000, 'usd', [6000000, 12000000, 10000]),
        A11: label('Seller’s closing costs (commission, transfer tax, escrow and title, per this contract)'),
        B11: input(640000, 'usd', [450000, 800000, 1000]),
        A13: header('Line', 'left'),
        B13: header('Buyer'),
        C13: header('Seller'),
        A14: label('Purchase price'),
        B14: target('=B3', 'usd'),
        C14: target('=B3', 'usd'),
        A15: label('Deposit already in escrow'),
        B15: target('=-B4', 'usd'),
        A16: label('New loan'),
        B16: target('=-B5', 'usd'),
        A17: label('Buyer’s closing costs'),
        B17: target('=B6', 'usd'),
        A18: label('Rent proration'),
        B18: target('=-B7', 'usd'),
        C18: target('=-B7', 'usd'),
        A19: label('Security deposits'),
        B19: target('=-B8', 'usd'),
        C19: target('=-B8', 'usd'),
        A20: label('Unpaid property tax, seller’s days'),
        B20: target('=-B9', 'usd'),
        C20: target('=-B9', 'usd'),
        A21: label('Payoff of the seller’s loan'),
        C21: target('=-B10', 'usd'),
        A22: label('Seller’s closing costs'),
        C22: target('=-B11', 'usd'),
        A24: total('Cash the buyer wires to escrow'),
        B24: target('=SUM(B14:B22)', 'usd', { bold: true, border: 'top' }),
        A25: total('Seller’s net proceeds'),
        C25: target('=SUM(C14:C22)', 'usd', { bold: true, border: 'top' }),
        A27: label('Check: money into escrow minus money out (should be 0)'),
        // deposit + loan + wire always equals seller's proceeds + payoff + both sides' costs
        B27: target('=B4+B5+B24-(C25+B10+B11+B6)', 'usd', { allowConstant: true }),
        A29: note('Buyer column: + the buyer pays, − a credit or money already in. Seller column: + the seller receives, − a charge.'),
      },
      { A: 460, B: 130, C: 130 },
    ),
  ],
};

export const ITEMS = categoryItems('acquisitions', [
  // ---------------------------------------------------------------- property tax proration
  {
    id: 'acquisitions-prorations-grid-tax-both-ways',
    type: 'grid',
    level: 2,
    topic: 'acquisitions-prorations',
    verifiedAsOf: CHECKED,
    sourceUrl: TTC,
    title: 'Property tax proration, paid or unpaid',
    prompt: `${INSTALLMENT_RULE}. A Normal Heights apartment building closes during the first installment period (illustrative figures). Prorate the installment by days: the seller owes the tax for the days before closing and the buyer owns the closing day. If the seller has not paid, it credits the buyer for its share, because the buyer will pay the whole bill. If the seller has paid, the buyer credits the seller for the buyer’s share. Show both credit lines; the one that does not apply is 0.`,
    tags: ['prorations', 'property tax', 'installment', 'IF', 'dates'],
    estMinutes: 6,
    hints: [
      'Count the days first: the whole period, then the seller’s part of it.',
      'Days between two dates are a subtraction. The period includes its first and last day; the seller’s days stop the day before closing.',
      'Credit to the buyer: =IF(B7="Unpaid",B13,0). The seller’s credit uses the buyer’s share.',
    ],
    workbook: TAX,
    edgeCases: TAX_EDGES,
    mistakes: [
      { label: 'A period from July 1 to December 31 includes both ends: end minus start, plus one.', category: 'timing', cells: { B10: '=B5-B4' } },
      { label: 'The buyer owns the closing day under this contract, so the seller’s days stop the day before: closing date minus start date.', category: 'timing', cells: { B11: '=B6-B4+1' } },
      { label: 'The installment covers half a year, not a whole one. Divide it by the days in its own period.', category: 'units', cells: { B12: '=B3/365' } },
      { label: 'When the seller has not paid, it owes its OWN days of tax: credit the seller’s share, not the buyer’s.', category: 'wrong-base', cells: { B16: '=IF(B7="Unpaid",B14,0)' } },
      { label: 'The direction is reversed. An unpaid bill means the seller credits the buyer; a paid bill means the buyer credits the seller.', category: 'concept', cells: { B16: '=IF(B7="Paid",B13,0)' } },
      { label: 'When the seller has paid, the buyer repays the days it will own: the buyer’s share, not the seller’s.', category: 'wrong-base', cells: { B17: '=IF(B7="Paid",B13,0)' } },
    ],
    explanation:
      'A proration gives each side the tax for its own days. Who wrote the cheque decides the direction: if the bill is unpaid, the buyer will pay all of it, so the seller hands over its share; if the seller has paid, it has paid for the buyer’s days too, so the buyer repays them. The amount always comes from the days, never from a flat half or a 365-day year when the installment covers six months.',
  },
  {
    id: 'acquisitions-prorations-errorhunt-tax',
    type: 'errorhunt',
    level: 2,
    topic: 'acquisitions-prorations',
    verifiedAsOf: CHECKED,
    sourceUrl: TTC,
    title: 'Fix the property tax proration',
    prompt: `A colleague prorated the first property tax installment for a Normal Heights closing (illustrative figures). ${INSTALLMENT_RULE}. The contract: the buyer owns the closing day; the tax is prorated over the actual days of the installment period; an unpaid installment is credited to the buyer for the seller’s days. Three cells are wrong. Find them and fix them.`,
    tags: ['prorations', 'property tax', 'error hunt'],
    estMinutes: 5,
    hints: ['Check each day count against the contract, then ask whose days each credit should use.', 'One problem is a day count, one is the daily rate, one is a credit.'],
    workbook: TAX,
    edgeCases: TAX_EDGES,
    bugs: [
      { label: 'The closing day is counted as the seller’s. The buyer owns it, so the seller’s days are closing date minus start date.', category: 'timing', cells: { B11: '=B6-B4+1' } },
      { label: 'The daily tax divides a half-year installment by 365. Divide by the days in the installment period, B10.', category: 'units', cells: { B12: '=B3/365' } },
      { label: 'The unpaid credit uses the BUYER’s days. When the seller has not paid, it owes its own share: B13.', category: 'wrong-base', cells: { B16: '=IF(B7="Unpaid",B14,0)' } },
    ],
    explanation:
      'The three slips push in different directions, which is why a proration that "looks about right" still has to be checked line by line: the extra day and the buyer’s days both change whose share is credited, and the 365-day divisor halves the daily tax on a six-month bill.',
  },

  // ---------------------------------------------------------------- closing costs and transfer tax
  {
    id: 'acquisitions-prorations-grid-closing-costs',
    type: 'grid',
    level: 2,
    topic: 'acquisitions-prorations',
    verifiedAsOf: CHECKED,
    sourceUrl: COUNTY_FEES,
    title: 'The buyer’s closing costs',
    prompt: `Estimate the buyer’s closing costs for a 48-unit apartment building in Spring Valley, in unincorporated San Diego County (illustrative figures). ${DTT_RULE}; in this deal it is charged on the full price, and this contract makes the buyer pay it (who pays is negotiable). The title, escrow and lender rates are illustrative inputs: the owner’s title policy and the escrow fee are sized on the price, the lender’s title policy and the lender fee on the loan.`,
    tags: ['closing costs', 'documentary transfer tax', 'title insurance', 'ROUNDUP'],
    estMinutes: 6,
    hints: [
      'Each cost has a base: the price or the loan. Read the label of each rate.',
      'The transfer tax is charged per $500 or part of $500, so count the $500 blocks and round UP: ROUNDUP(price / 500, 0).',
      'B14: =ROUNDUP(B3/500,0)*B5. Total = every cost line; % of price = total / price.',
    ],
    workbook: {
      sheets: [
        sheet(
          'Costs',
          {
            A1: title('Buyer’s closing costs: 48 apartments, Spring Valley (illustrative)'),
            A3: label('Purchase price'),
            B3: input(15400000, 'usd', [12000000, 19000000, 2750]),
            A4: label('New loan'),
            B4: input(9240000, 'usd', [7000000, 11000000, 10000]),
            A5: label('County documentary transfer tax, per $500 or fraction (checked December 2026)'),
            B5: input(0.55, 'usd2', false),
            A6: label('Owner’s title policy (illustrative, % of price)'),
            B6: input(0.0011, 'pct2', [0.0009, 0.0014, 0.0001]),
            A7: label('Lender’s title policy (illustrative, % of loan)'),
            B7: input(0.0006, 'pct2', [0.0004, 0.0008, 0.0001]),
            A8: label('Escrow fee (illustrative, % of price)'),
            B8: input(0.0008, 'pct2', [0.0005, 0.001, 0.0001]),
            A9: label('Lender origination fee (illustrative, % of loan)'),
            B9: input(0.0075, 'pct2', [0.005, 0.01, 0.0025]),
            A10: label('Third-party reports: appraisal, Phase I, property condition, survey'),
            B10: input(38000, 'usd', [30000, 50000, 500]),
            A11: label('Buyer’s legal fees'),
            B11: input(65000, 'usd', [40000, 90000, 1000]),
            A13: header('Closing costs', 'left'),
            A14: label('Documentary transfer tax (the buyer pays, per this contract)'),
            B14: target('=ROUNDUP(B3/500,0)*B5', 'usd'),
            A15: label('Owner’s title policy'),
            B15: target('=B3*B6', 'usd'),
            A16: label('Lender’s title policy'),
            B16: target('=B4*B7', 'usd'),
            A17: label('Escrow fee'),
            B17: target('=B3*B8', 'usd'),
            A18: label('Lender origination fee'),
            B18: target('=B4*B9', 'usd'),
            A19: label('Reports and legal'),
            B19: target('=B10+B11', 'usd'),
            A20: total('Total closing costs'),
            B20: target('=SUM(B14:B19)', 'usd', { bold: true, border: 'top' }),
            A21: label('Closing costs as % of price'),
            B21: target('=B20/B3', 'pct2'),
            A23: note('Rates other than the transfer tax are illustrative. Inside a city with its own transfer tax, more applies.'),
          },
          { A: 470, B: 130 },
        ),
      ],
    },
    mistakes: [
      { label: 'The rate is per $500, not per $1,000: count the $500 blocks in the price.', category: 'units', cells: { B14: '=B3/1000*B5' } },
      { label: 'In this deal the tax is charged on the full price. Your loan does not reduce it: you still pay the whole price for the property.', category: 'wrong-base', cells: { B14: '=ROUNDUP((B3-B4)/500,0)*B5' } },
      { label: 'The lender’s policy insures the loan, so it is sized on the loan amount, not the price.', category: 'wrong-base', cells: { B16: '=B3*B7' } },
      { label: 'A lender’s origination fee is a percentage of the loan, not the price.', category: 'wrong-base', cells: { B18: '=B3*B9' } },
      { label: 'Reports and legal fees are closing costs too. Add every line.', category: 'omitted', cells: { B20: '=SUM(B14:B18)' } },
      { label: 'Closing costs are compared with the price, not the loan.', category: 'wrong-base', cells: { B21: '=B20/B4' } },
    ],
    explanation:
      'Closing costs are a list, and each line has its own base: the transfer tax and the owner’s policy follow the price, the lender’s policy and fee follow the loan, and reports and lawyers are flat amounts. At $0.55 per $500 the county tax is 0.11% of the price, so on an eight-figure deal it is a five-figure line. Who pays it is a term of the contract.',
  },
  {
    id: 'acquisitions-prorations-numeric-transfer-tax',
    type: 'numeric',
    level: 2,
    topic: 'acquisitions-prorations',
    verifiedAsOf: CHECKED,
    sourceUrl: COUNTY_FEES,
    title: 'The county documentary transfer tax',
    prompt: `${DTT_RULE}. A buyer pays {price|usd} for an apartment building in Lakeside, in unincorporated San Diego County (illustrative), with a new loan of {loan|usd}; the seller’s loan is paid off at closing, and in this deal the tax is charged on the full price. How much is the county documentary transfer tax? (Answer to the dollar.)`,
    tags: ['documentary transfer tax', 'closing costs', 'San Diego County'],
    estMinutes: 2,
    hints: ['How many $500 blocks are in the price, counting a part-block as a whole one?', 'Tax = ROUNDUP(price / 500, 0) × $0.55.'],
    vars: [
      { name: 'price', min: 6000100, max: 14000100, step: 2750, format: 'usd' },
      { name: 'loan', formula: '=ROUND(price*0.6,-4)', format: 'usd' },
    ],
    answer: '=ROUNDUP(price/500,0)*0.55',
    format: 'usd',
    tolerance: { abs: 1 },
    mistakes: [
      { formula: '=price/1000*0.55', label: 'The rate is $0.55 per $500, which is $1.10 per $1,000. Count $500 blocks, not $1,000 blocks.', category: 'units' },
      { formula: '=ROUNDUP((price-loan)/500,0)*0.55', label: 'The tax here is on the full price. A new loan does not reduce it.', category: 'wrong-base' },
      { formula: '=price*0.0055', label: 'That reads $0.55 per $100. Per $500 it is 0.11% of the price.', category: 'arithmetic' },
    ],
    explanation:
      '{price|usd} ÷ $500 = {=price/500|num1} blocks. The part-block counts as a whole one, so round up to {=ROUNDUP(price/500,0)|int}. Tax = {=ROUNDUP(price/500,0)|int} × $0.55 = {=ROUNDUP(price/500,0)*0.55|usd2}, about 0.11% of the price. The City of San Diego has its own transfer tax ordinance, so a property inside the city needs that checked as well.',
  },

  // ---------------------------------------------------------------- settlement statement
  {
    id: 'acquisitions-prorations-grid-settlement-statement',
    type: 'grid',
    level: 2,
    topic: 'acquisitions-prorations',
    verifiedAsOf: CHECKED,
    sourceUrl: AG_DEPOSITS,
    title: 'Build the settlement statement',
    prompt: `Lay out the buyer’s and seller’s columns of the settlement statement for a City Heights apartment sale (illustrative figures), then the cash the buyer wires and the seller’s net proceeds. Signs: in the buyer column a charge to the buyer is positive and a credit (or money already in) is negative; in the seller column what the seller receives is positive and a charge is negative. The prorations and deposits are credits to the buyer and charges to the seller. ${DEPOSITS_RULE}; here they pass to the buyer as a credit. Finish with a check that money into escrow equals money out.`,
    tags: ['settlement statement', 'prorations', 'security deposits', 'cash to close', 'net proceeds'],
    estMinutes: 8,
    hints: [
      'Go line by line and ask: does this line cost this party money, or give it money?',
      'The deposit and the loan are money already put in for the buyer: negatives. A proration the seller owes is a credit to the buyer and a charge to the seller.',
      'B24: =SUM(B14:B22). Money in = deposit + loan + wire; money out = seller’s proceeds + payoff + seller’s costs + buyer’s costs.',
    ],
    workbook: SETTLEMENT,
    mistakes: [
      { label: 'Security deposits are the tenants’ money: a credit to the buyer and a charge to the seller, never the other way round.', category: 'sign', cells: { B19: '=B8', C19: '=B8' } },
      { label: 'The deposit already in escrow is part of the buyer’s money. Credit it, or the buyer wires it twice.', category: 'omitted', cells: { B24: '=SUM(B14,B16:B22)' } },
      { label: 'Credits to the buyer REDUCE what it pays: rent and tax prorations are negatives in the buyer column.', category: 'sign', cells: { B18: '=B7', B20: '=B9' } },
      { label: 'The seller collected rent for the buyer’s days, so the proration comes OFF its proceeds.', category: 'sign', cells: { C18: '=B7' } },
      { label: 'The payoff of the seller’s loan comes out of its proceeds. Include every line of the seller column.', category: 'omitted', cells: { C25: '=SUM(C14:C20)+C22' } },
    ],
    explanation:
      'A settlement statement is two ledgers of the same money. Each proration appears twice, as a credit to one side and a charge to the other, so both columns move together; the deposit and the loan are money already in for the buyer, and the payoff and costs come out of the seller’s price. The check row is how escrow knows the statement balances: everything the buyer and lender put in is paid out to the seller, its lender and the people paid for closing.',
  },
  {
    id: 'acquisitions-prorations-errorhunt-settlement',
    type: 'errorhunt',
    level: 2,
    topic: 'acquisitions-prorations',
    verifiedAsOf: CHECKED,
    sourceUrl: AG_DEPOSITS,
    title: 'Fix the settlement statement',
    prompt: `A colleague drafted this settlement statement for a City Heights sale (illustrative figures). Signs: buyer column, + is a charge and − a credit or money already in; seller column, + the seller receives and − a charge. ${DEPOSITS_RULE}; here they pass to the buyer as a credit. Three things are wrong. Find them and fix them.`,
    tags: ['settlement statement', 'security deposits', 'error hunt'],
    estMinutes: 5,
    hints: ['Check that each proration and deposit is a credit to one side and a charge to the other.', 'Then check that the buyer’s total uses every line of its column.'],
    workbook: SETTLEMENT,
    bugs: [
      { label: 'The security deposits are on the wrong side: they are a credit to the buyer (−B8) and a charge to the seller (−B8).', category: 'sign', cells: { B19: '=B8', C19: '=B8' } },
      { label: 'The buyer’s total skips the deposit already in escrow, so the buyer would wire it again. Sum the whole column.', category: 'omitted', cells: { B24: '=SUM(B14,B16:B22)' } },
      { label: 'The rent proration is added to the seller’s proceeds. The seller collected rent for the buyer’s days, so it is a charge: −B7.', category: 'sign', cells: { C18: '=B7' } },
    ],
    explanation:
      'These are the classic settlement statement errors: deposits on the wrong side, the earnest money not credited, and a proration that helps the party it should cost. The check row catches the other two at once, which is why escrow officers always balance the statement before anyone wires. The deposit error moves both columns together, so money in still equals money out and only a line-by-line read finds it.',
  },
  {
    id: 'acquisitions-prorations-formula-cash-to-wire',
    type: 'formula',
    level: 2,
    topic: 'acquisitions-prorations',
    title: 'Cash to wire in one formula',
    prompt:
      'Write one formula for the cash the buyer must wire to escrow for a Kensington apartment purchase (illustrative figures). Uses: the price, the buyer’s closing costs and an initial capital reserve funded at closing. Sources: the new loan, the deposit already in escrow and the proration credits to the buyer.',
    tags: ['sources and uses', 'cash to close', 'prorations'],
    estMinutes: 2,
    hints: ['Which of the items listed are cash you have to find, and which are cash someone else is already supplying?', 'Three uses sit on top of the price, and three sources reduce the cash you wire. Add the first group and take off the second.', 'Wire = price + costs + reserve − loan − deposit − credits.'],
    workbook: {
      sheets: [
        sheet(
          'Wire',
          {
            A1: title('Cash to wire at closing (illustrative)'),
            A3: label('Purchase price'),
            B3: input(20650000, 'usd', [16000000, 26000000, 50000]),
            A4: label('Buyer’s closing costs'),
            B4: input(309975, 'usd', [220000, 420000, 25]),
            A5: label('Initial capital reserve, funded at closing'),
            B5: input(600000, 'usd', [300000, 900000, 10000]),
            A6: label('New loan'),
            B6: input(13400000, 'usd', [9500000, 15500000, 10000]),
            A7: label('Deposit already in escrow'),
            B7: input(413000, 'usd', [250000, 600000, 1000]),
            A8: label('Proration credits to the buyer'),
            B8: input(168548, 'usd', [90000, 250000, 1]),
            A10: total('Cash to wire'),
            B10: target('=B3+B4+B5-B6-B7-B8', 'usd', { bold: true }),
          },
          { A: 320, B: 130 },
        ),
      ],
    },
    mistakes: [
      { label: 'Credits to the buyer REDUCE the cash due. Subtract them.', category: 'sign', cells: { B10: '=B3+B4+B5-B6-B7+B8' } },
      { label: 'The deposit is already in escrow and counts toward the price. Subtract it, or the buyer pays it twice.', category: 'omitted', cells: { B10: '=B3+B4+B5-B6-B8' } },
      { label: 'The reserve is funded at closing, so it is a use of cash too.', category: 'omitted', cells: { B10: '=B3+B4-B6-B7-B8' } },
    ],
    explanation:
      'Sources must equal uses. The uses are the price, the costs and the reserve; the loan, the deposit already in escrow and the credits the seller owes the buyer cover part of them, and the wire covers the rest. Adding the credits instead of subtracting them is the most common slip, and it overstates the wire by twice their amount.',
  },
  {
    id: 'acquisitions-prorations-estimate-rent-credit',
    type: 'estimate',
    level: 2,
    topic: 'acquisitions-prorations',
    title: 'Estimate the rent credit',
    prompt:
      'A Golden Hill apartment building closes on day {close} of a {days}-day month (illustrative). The seller has already collected this month’s rent of {rent|usd}, and this contract makes the buyer owner on the closing day. Estimate the rent credit to the buyer, then work it out.',
    tags: ['prorations', 'rent', 'mental math'],
    estMinutes: 1.5,
    hints: ['What fraction of the month does the buyer own, counting the closing day?'],
    vars: [
      { name: 'rent', min: 90000, max: 160000, step: 1000, format: 'usd' },
      { name: 'days', choices: [30, 31] },
      { name: 'close', choices: [6, 11, 21, 26] },
    ],
    answer: '=rent*(days-close+1)/days',
    format: 'usd',
    ballpark: 0.1,
    mistakes: [
      { formula: '=rent*(close-1)/days', label: 'Those are the seller’s days. The credit pays the buyer for the days IT will own.', category: 'wrong-base' },
      { formula: '=rent*(days-close)/days', label: 'The buyer owns the closing day under this contract, so count it: days in the month − closing day + 1.', category: 'timing' },
      { formula: '=rent', label: 'The seller keeps the rent for its own days. Only the buyer’s share is credited.', category: 'concept' },
    ],
    shortcut: 'Count the buyer’s days and turn them into a simple fraction of the month: 10 days of a 30-day month is a third, 20 is two thirds. Apply that fraction to the rent.',
    explanation:
      'Buyer’s days = {days} − {close} + 1 = {=days-close+1|int}. Credit = {rent|usd} × {=days-close+1|int} ÷ {days} = {=rent*(days-close+1)/days|usd}. The fraction of the month is the whole calculation; the rest is multiplying.',
  },
  {
    id: 'acquisitions-prorations-mcq-security-deposits',
    type: 'mcq',
    level: 2,
    topic: 'acquisitions-prorations',
    verifiedAsOf: CHECKED,
    sourceUrl: AG_DEPOSITS,
    title: 'Whose money are the security deposits?',
    prompt:
      'You are buying an occupied apartment building in California. The seller holds the tenants’ security deposits. How are they handled at closing? (California Attorney General’s tenant guide, checked December 2026.)',
    tags: ['security deposits', 'prorations', 'settlement statement', 'California'],
    estMinutes: 1,
    hints: ['Who will owe the deposits back when the tenants move out?'],
    correct: { text: 'They belong to the tenants. The seller must return them or hand them to the buyer to hold, which is usually done as a credit to the buyer on the settlement statement.' },
    distractors: [
      { text: 'The seller keeps them: they were paid before the sale, so they are the seller’s income.', why: 'A deposit belongs to the tenant, not the landlord. On a sale the seller must return it or pass it to the new owner.', category: 'concept' },
      { text: 'The buyer pays the seller for them, because the buyer will hold them from now on.', why: 'That is backwards. The buyer takes on the duty to return the deposits, so the seller pays the buyer, by a credit.', category: 'sign' },
      { text: 'They are prorated by days, like rent.', why: 'A deposit is not income earned over time. The whole balance moves with the duty to repay it.', category: 'concept' },
    ],
    explanation:
      'The California Attorney General’s guide says a security deposit belongs to the tenant and that a landlord who sells must either return it or give it to the new owner to hold (checked December 2026). In a sale of an occupied building the simple way is a credit to the buyer for the full balance, tied out to the rent roll and the leases.',
  },
]);
