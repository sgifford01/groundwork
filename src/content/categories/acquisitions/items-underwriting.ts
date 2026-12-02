/**
 * Acquisitions & Closing: T-12 and rent roll underwriting (subtopic acquisitions-underwriting).
 * Illustrative figures throughout; tax rates are illustrative inputs, never stated as the rule.
 * The one real-world rule used (a California change in ownership generally triggers reassessment
 * to current market value) was checked at the Board of Equalization on the date in CHECKED; the
 * questions that rely on it carry verifiedAsOf and sourceUrl.
 * Worked examples: acq-ex-normalise, -loss-to-lease, -rent-roll-audit, -pricing, -economic-bridge,
 * -ltl-capture and -tax-reset-value in spec-data.ts. The seed docreview is in items.ts.
 */
import { down, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-12-01';
const BOE = 'https://www.boe.ca.gov/proptaxes/faqs/changeinownership.htm';
const RESET = 'In California a change in ownership generally triggers reassessment to current market value (State Board of Equalization, checked December 2026)';

// ------------------------------------------------------------------ G1: T-12 to underwritten NOI

const T12_INCOME: [string, number, [number, number, number], number][] = [
  ['Gross potential rent', 1520000, [1300000, 1750000, 10000], 0],
  ['Vacancy and credit loss', -76000, [-100000, -50000, 1000], 0],
  ['Laundry and parking income', 21900, [15000, 30000, 100], 0],
  ['Insurance settlement (water leak last spring)', 38000, [25000, 60000, 1000], 1],
];
const T12_EXPENSES: [string, number, [number, number, number] | false][] = [
  ['Property taxes (assessment from a 2009 purchase)', 64000, [50000, 80000, 1000]],
  ['Insurance', 29800, [25000, 36000, 100]],
  ['Utilities', 47000, [40000, 56000, 500]],
  ['Repairs and maintenance', 40800, [34000, 48000, 400]],
  ['On-site payroll', 60000, [52000, 70000, 500]],
  ['Management fee (owner self-manages)', 14500, [10000, 18000, 500]],
  ['Replacement reserves', 0, false],
];
const t12Cells: Record<string, ReturnType<typeof input>> = {};
T12_INCOME.forEach(([name, value, range, oneTime], i) => {
  const r = 10 + i;
  t12Cells[`A${r}`] = label(name);
  t12Cells[`B${r}`] = input(value, 'usd', range);
  t12Cells[`C${r}`] = input(oneTime, 'general', false);
});
T12_EXPENSES.forEach(([name, value, range], i) => {
  const r = 16 + i;
  t12Cells[`A${r}`] = label(name);
  t12Cells[`B${r}`] = input(value, 'usd', range);
});

const T12 = {
  sheets: [
    sheet(
      'Underwriting',
      {
        A1: title('T-12 to underwritten NOI: 48 apartments, North Park (illustrative)'),
        A3: label('Units'),
        B3: input(48, 'int', false),
        A4: label('Purchase price'),
        B4: input(21600000, 'usd', [17000000, 26000000, 100000]),
        A5: label('Property tax rate on the price (illustrative)'),
        B5: input(0.012, 'pct2', [0.011, 0.0125, 0.0005]),
        A6: label('Market management fee (% of EGI)'),
        B6: input(0.03, 'pct1', [0.025, 0.04, 0.0025]),
        A7: label('Replacement reserves ($ per unit per year)'),
        B7: input(300, 'usd', [250, 400, 25]),
        A9: header('Line', 'left'),
        B9: header('Seller’s T-12'),
        C9: header('One-time? (1 = yes)'),
        D9: header('Underwritten'),
        ...t12Cells,
        ...down('D10', 4, target('=B10*(1-C10)', 'usd')),
        // the insurance settlement is always flagged one-time, so its underwritten value is always 0
        D13: target('=B13*(1-C13)', 'usd', { allowConstant: true }),
        A14: total('Effective gross income'),
        B14: target('=SUM(B10:B13)', 'usd', { bold: true, border: 'top' }),
        D14: target('=SUM(D10:D13)', 'usd', { bold: true, border: 'top' }),
        D16: target('=$B$4*$B$5', 'usd'),
        ...down('D17', 4, target('=B17', 'usd')),
        D21: target('=$B$6*D14', 'usd'),
        D22: target('=$B$3*$B$7', 'usd'),
        A23: total('Total operating expenses'),
        B23: target('=SUM(B16:B22)', 'usd', { bold: true, border: 'top' }),
        D23: target('=SUM(D16:D22)', 'usd', { bold: true, border: 'top' }),
        A24: total('Net operating income'),
        B24: target('=B14-B23', 'usd', { bold: true }),
        D24: target('=D14-D23', 'usd', { bold: true }),
        A26: label('Cap rate at the price, on the seller’s NOI'),
        B26: target('=B24/B4', 'pct2'),
        A27: label('Cap rate at the price, on underwritten NOI'),
        B27: target('=D24/B4', 'pct2'),
        A28: label('Expense ratio, underwritten (operating expenses / EGI)'),
        B28: target('=D23/D14', 'pct1'),
        A30: note('Illustrative figures; the tax rate is illustrative. Look up the property’s actual rate and any special assessments.'),
      },
      { A: 390, B: 120, C: 120, D: 120 },
    ),
  ],
};

// ------------------------------------------------------------------ G2: rent roll summary

const UNITS: [string, string, string, number, number][] = [
  ['101', '1BR', 'Occupied', 2450, 2325],
  ['102', '1BR', 'Occupied', 2450, 2410],
  ['103', '2BR', 'Occupied', 2950, 2780],
  ['104', '2BR', 'Vacant', 2950, 0],
  ['105', '1BR', 'Occupied', 2450, 2250],
  ['106', '2BR', 'Occupied', 2950, 2875],
  ['201', '1BR', 'Occupied', 2500, 2395],
  ['202', '1BR', 'Occupied', 2500, 2500],
  ['203', '2BR', 'Occupied', 3000, 2840],
  ['204', '2BR', 'Occupied', 3000, 2910],
  ['205', '1BR', 'Occupied', 2500, 2280],
  ['206', '2BR', 'Occupied', 3000, 2725],
];
const unitCells: Record<string, ReturnType<typeof input>> = {};
UNITS.forEach(([unit, type, status, market, lease], i) => {
  const r = 4 + i;
  unitCells[`A${r}`] = label(unit);
  unitCells[`B${r}`] = input(type);
  unitCells[`C${r}`] = input(status);
  unitCells[`D${r}`] = input(market, 'usd', [market - 150, market + 150, 25]);
  unitCells[`E${r}`] = lease === 0 ? input(0, 'usd', false) : input(lease, 'usd', [lease - 150, lease + 100, 5]);
});
const avgByType = (type: string) => `=SUMIFS(E4:E15,B4:B15,"${type}",C4:C15,"Occupied")/COUNTIFS(B4:B15,"${type}",C4:C15,"Occupied")`;

const RENT_ROLL = {
  sheets: [
    sheet(
      'RentRoll',
      {
        A1: title('Rent roll: 12 apartments, Hillcrest (illustrative)'),
        A3: header('Unit', 'left'),
        B3: header('Type', 'left'),
        C3: header('Status', 'left'),
        D3: header('Market rent'),
        E3: header('Lease rent'),
        F3: header('Loss-to-lease'),
        ...unitCells,
        ...down('F4', 12, target('=IF(C4="Vacant",0,D4-E4)', 'usd')),
        // unit 104 is vacant in every tested scenario
        F7: target('=IF(C7="Vacant",0,D7-E7)', 'usd', { allowConstant: true }),
        A18: label('Occupied units'),
        B18: target('=COUNTIF(C4:C15,"Occupied")', 'int'),
        A19: label('Physical occupancy'),
        B19: target('=B18/COUNTA(C4:C15)', 'pct1'),
        A20: label('Monthly in-place rent, occupied units'),
        B20: target('=SUMIFS(E4:E15,C4:C15,"Occupied")', 'usd'),
        A21: label('Monthly market rent, occupied units'),
        B21: target('=SUMIFS(D4:D15,C4:C15,"Occupied")', 'usd'),
        A22: label('Loss-to-lease, monthly'),
        B22: target('=B21-B20', 'usd'),
        A23: label('Loss-to-lease, % of market rent'),
        B23: target('=B22/B21', 'pct1'),
        A24: total('Loss-to-lease, a year'),
        B24: target('=B22*12', 'usd', { bold: true, border: 'top' }),
        A26: label('Average in-place rent, occupied 1BR'),
        B26: target(avgByType('1BR'), 'usd'),
        A27: label('Average in-place rent, occupied 2BR'),
        B27: target(avgByType('2BR'), 'usd'),
        A29: note('Illustrative figures. A vacant unit pays no rent and has no lease to compare with market.'),
      },
      { A: 320, B: 110, C: 110, D: 110, E: 110, F: 120 },
    ),
  ],
};
const RENT_ROLL_EDGES: Record<string, string>[] = [{ C8: 'Vacant' }, { C5: 'Vacant', C14: 'Vacant' }];

export const ITEMS = categoryItems('acquisitions', [
  // ---------------------------------------------------------------- T-12 to underwritten NOI
  {
    id: 'acquisitions-underwriting-grid-t12-to-noi',
    type: 'grid',
    level: 1,
    topic: 'acquisitions-underwriting',
    verifiedAsOf: CHECKED,
    sourceUrl: BOE,
    title: 'From the seller’s T-12 to underwritten NOI',
    prompt: `Restate the seller’s trailing-12 operating statement for a 48-unit North Park building as your first year of ownership (illustrative figures). Remove income flagged one-time; reset property taxes to the purchase price at the illustrative rate (${RESET}); replace the owner’s fee with a market management fee on underwritten EGI; add replacement reserves; keep the other expenses. Then compare the cap rate on each NOI at the same price, and the expense ratio.`,
    tags: ['T-12', 'normalising', 'underwritten NOI', 'property tax', 'management fee', 'reserves', 'cap rate'],
    estMinutes: 8,
    hints: [
      'Ask of each line: will it look the same the day after you buy?',
      'Income lines: T-12 x (1 - one-time flag). Taxes: price x rate. Management: market % x underwritten EGI. Reserves: units x $ per unit.',
      'Cap rate = NOI / price, once for each NOI. Expense ratio = operating expenses / EGI.',
    ],
    workbook: T12,
    mistakes: [
      { label: 'The insurance settlement is one-time income. It will not recur, so it does not belong in underwritten NOI.', category: 'concept', cells: { D13: '=B13' } },
      { label: 'A sale generally resets the assessment in California, so the seller’s old tax bill does not carry over. Underwrite taxes on your price: price x rate.', category: 'wrong-base', cells: { D16: '=B16' } },
      { label: 'The owner self-manages for a below-market fee. You and your lender underwrite a market management fee: market % x underwritten EGI.', category: 'omitted', cells: { D21: '=B21' } },
      { label: 'Charge the management fee on UNDERWRITTEN EGI. The seller’s EGI includes one-time income you have removed.', category: 'wrong-base', cells: { D21: '=$B$6*B14' } },
      { label: 'The T-12 shows no reserves, but the building still wears out. Underwrite them: units x $ per unit.', category: 'omitted', cells: { D22: '=B22' } },
      { label: 'Use the underwritten NOI for the cap rate you will actually earn at this price.', category: 'wrong-base', cells: { B27: '=B24/B4' } },
      { label: 'The expense ratio is measured against effective gross income, not gross potential rent.', category: 'wrong-base', cells: { B28: '=D23/B10' } },
    ],
    explanation:
      'Normalising removes what will not recur (the settlement), resets what a sale changes (taxes), and replaces owner-specific costs with market ones (management, reserves). Each change lowers NOI here, so the same price is a noticeably lower cap rate on your numbers than on the seller’s. That gap is what you would be paying for if you priced off the T-12 as presented.',
  },
  {
    id: 'acquisitions-underwriting-errorhunt-t12',
    type: 'errorhunt',
    level: 1,
    topic: 'acquisitions-underwriting',
    verifiedAsOf: CHECKED,
    sourceUrl: BOE,
    title: 'Fix the underwritten NOI',
    prompt: `A colleague normalised this North Park T-12 (illustrative figures). The rules: remove one-time income; reset property taxes to the purchase price (${RESET}); a market management fee on underwritten EGI; replacement reserves per unit. Three cells are wrong. Find them and fix them.`,
    tags: ['T-12', 'normalising', 'error hunt'],
    estMinutes: 5,
    hints: ['Go line by line down the underwritten column and ask what the rule in the prompt says.', 'Two problems are in expenses, one in income.'],
    workbook: T12,
    bugs: [
      { label: 'The one-time insurance settlement is still in underwritten income. Remove it: B13 x (1 - C13).', category: 'concept', cells: { D13: '=B13' } },
      { label: 'Taxes are left at the seller’s old bill. A sale generally resets the assessment: price x rate, $B$4 x $B$5.', category: 'wrong-base', cells: { D16: '=B16' } },
      { label: 'Replacement reserves are left at zero because the seller had none. Underwrite them: units x $ per unit.', category: 'omitted', cells: { D22: '=B22' } },
    ],
    explanation:
      'These are the two errors the spec warns about (taxes not reset, one-time income kept) plus a missing reserve. All three flatter the NOI, and a flattered NOI capitalised at a market cap rate becomes an overpayment.',
  },

  // ---------------------------------------------------------------- rent roll and occupancy
  {
    id: 'acquisitions-underwriting-grid-rent-roll',
    type: 'grid',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'Rent roll summary and loss-to-lease',
    prompt:
      'Summarise this 12-unit Hillcrest rent roll (illustrative figures): loss-to-lease for each unit, occupancy, in-place and market rent for the occupied units, loss-to-lease in dollars and as a % of market rent, and the average in-place rent by unit type. A vacant unit pays no rent and has no loss-to-lease; loss-to-lease is measured against MARKET rent.',
    tags: ['rent roll', 'loss-to-lease', 'occupancy', 'SUMIFS', 'COUNTIFS'],
    estMinutes: 7,
    hints: [
      'Test the status first: IF(status = "Vacant", 0, market - lease).',
      'SUMIFS(rents, status range, "Occupied") adds only the occupied units. Loss-to-lease % = loss-to-lease / market rent of the same units.',
      'Average by type = SUMIFS(lease rent, type, "1BR", status, "Occupied") / COUNTIFS(type, "1BR", status, "Occupied").',
    ],
    workbook: RENT_ROLL,
    edgeCases: RENT_ROLL_EDGES,
    mistakes: [
      { label: 'A vacant unit has no lease, so it has no loss-to-lease. Counting its whole market rent overstates the upside.', category: 'concept', cells: Object.fromEntries(['F5', 'F7', 'F8', 'F14'].map((c) => [c, `=D${c.slice(1)}-E${c.slice(1)}`])) },
      { label: 'Add only the occupied units’ rent. A unit marked vacant pays nothing, even if an old lease rent is still listed.', category: 'concept', cells: { B20: '=SUM(E4:E15)' } },
      { label: 'Loss-to-lease is measured against MARKET rent: loss-to-lease / market rent of the occupied units.', category: 'wrong-base', cells: { B23: '=B22/B20' } },
      { label: 'Average the OCCUPIED units only; vacant units have no in-place rent.', category: 'concept', cells: { B26: '=SUMIFS(E4:E15,B4:B15,"1BR")/COUNTIF(B4:B15,"1BR")' } },
    ],
    explanation:
      'Loss-to-lease is the gap between what leased units would rent for today and what they pay. It is measured on the occupied units only (a vacant unit is a vacancy problem, not a lease problem) and against market rent. It is upside only as leases turn over, which is why the dollar figure matters less than when the leases expire.',
  },
  {
    id: 'acquisitions-underwriting-errorhunt-rent-roll',
    type: 'errorhunt',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'Fix the rent roll summary',
    prompt:
      'A colleague summarised this 12-unit Hillcrest rent roll (illustrative figures). The rules: a vacant unit pays no rent and has no loss-to-lease; loss-to-lease is measured against market rent. Three things are wrong. Find them and fix them.',
    tags: ['rent roll', 'loss-to-lease', 'error hunt'],
    estMinutes: 5,
    hints: ['Look at the vacant unit’s row, and at what each total adds up.', 'Check the denominator of the percentage.'],
    workbook: RENT_ROLL,
    edgeCases: RENT_ROLL_EDGES,
    bugs: [
      { label: 'The vacant unit is counted as loss-to-lease (its whole market rent). A vacant unit has no lease: IF(C7 = "Vacant", 0, ...).', category: 'concept', cells: { F7: '=D7-E7' } },
      {
        label: 'The in-place rent adds the vacant unit’s MARKET rent as if it were collected. Only occupied units’ lease rents count.',
        category: 'concept',
        cells: { B20: '=SUMIFS(E4:E15,C4:C15,"Occupied")+SUMIFS(D4:D15,C4:C15,"Vacant")' },
      },
      { label: 'Loss-to-lease % divides by IN-PLACE rent. Measure it against market rent: B22 / B21.', category: 'wrong-base', cells: { B23: '=B22/B20' } },
    ],
    explanation:
      'Both vacant-unit errors make the building look better than it is: one counts empty space as collected rent, the other as lease upside. The percentage error inflates the loss-to-lease by measuring it on the smaller, in-place base.',
  },
  {
    id: 'acquisitions-underwriting-grid-economic-occupancy',
    type: 'grid',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'From potential rent to collected rent',
    prompt:
      'Bridge a 60-unit Mission Hills building from potential rent (every unit at market, all year) to rent actually collected (illustrative figures): take off loss-to-lease, vacancy (vacant units at market rent), concessions and bad debt. Then compare economic occupancy (collected / potential) with physical occupancy, and show each item as a % of potential rent.',
    tags: ['economic occupancy', 'physical occupancy', 'loss-to-lease', 'concessions', 'bad debt'],
    estMinutes: 5,
    hints: [
      'Potential rent = units x market rent x 12. Vacancy = vacant units x market rent x 12.',
      'Collected = potential - loss-to-lease - vacancy - concessions - bad debt. Economic occupancy = collected / potential.',
      'Each item’s share = item / potential rent (anchor the potential).',
    ],
    workbook: {
      sheets: [
        sheet(
          'Bridge',
          {
            A1: title('Economic occupancy bridge: 60 apartments, Mission Hills (illustrative)'),
            A3: label('Units'),
            B3: input(60, 'int', false),
            A4: label('Market rent per unit per month'),
            B4: input(2750, 'usd', [2400, 3100, 25]),
            A5: label('Occupied units'),
            B5: input(57, 'int', [52, 59, 1]),
            A7: label('Loss-to-lease (a year)'),
            B7: input(108000, 'usd', [60000, 150000, 1000]),
            A8: label('Concessions (a year)'),
            B8: input(31200, 'usd', [10000, 50000, 500]),
            A9: label('Bad debt (a year)'),
            B9: input(17800, 'usd', [5000, 30000, 500]),
            A11: label('Potential rent at market (a year)'),
            B11: target('=B3*B4*12', 'usd'),
            A12: label('Vacancy (a year)'),
            B12: target('=(B3-B5)*B4*12', 'usd'),
            A13: total('Rent collected'),
            B13: target('=B11-B7-B12-B8-B9', 'usd', { bold: true, border: 'top' }),
            A14: label('Economic occupancy'),
            B14: target('=B13/B11', 'pct1'),
            A15: label('Physical occupancy'),
            B15: target('=B5/B3', 'pct1'),
            A16: label('Gap: physical minus economic'),
            B16: target('=B15-B14', 'pct1'),
            A18: header('Share of potential rent', 'left'),
            A19: label('Loss-to-lease'),
            B19: target('=B7/$B$11', 'pct1'),
            A20: label('Vacancy'),
            B20: target('=B12/$B$11', 'pct1'),
            A21: label('Concessions'),
            B21: target('=B8/$B$11', 'pct1'),
            A22: label('Bad debt'),
            B22: target('=B9/$B$11', 'pct1'),
            A24: note('Illustrative figures.'),
          },
          { A: 330, B: 130 },
        ),
      ],
    },
    mistakes: [
      { label: 'Collected rent misses more than vacancy: loss-to-lease, concessions and bad debt all come off potential rent too.', category: 'omitted', cells: { B13: '=B11-B12' } },
      { label: 'Vacancy here is a year of lost rent: vacant units x market rent x 12.', category: 'units', cells: { B12: '=(B3-B5)*B4' } },
      { label: 'Economic occupancy is measured against FULL potential rent at market, not potential less loss-to-lease.', category: 'wrong-base', cells: { B14: '=B13/(B11-B7)' } },
      { label: 'Show each item as a share of POTENTIAL rent, so the shares and economic occupancy add to 100%.', category: 'wrong-base', cells: { B19: '=B7/B13' } },
    ],
    explanation:
      'Physical occupancy counts units; economic occupancy counts dollars. The gap between them is the rent the building could earn and does not: leases below market, free rent, and tenants who do not pay. Splitting the gap into its parts tells you which problem you are buying, and which one new management can actually fix.',
  },
  {
    id: 'acquisitions-underwriting-grid-pricing',
    type: 'grid',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'Price an offer from a target cap rate',
    prompt:
      'Turn your underwritten NOI for a 60-unit Kensington building into an offer (illustrative figures): the price at your target going-in cap rate, per unit, the discount to the asking price, the cap rate the asking price implies, and the offer if the target cap rate moves 25 basis points either way.',
    tags: ['pricing', 'cap rate', 'offer', 'sensitivity'],
    estMinutes: 4,
    hints: ['Value = NOI / cap rate.', 'Discount to asking = 1 - offer / asking. 25 basis points = 0.0025.'],
    workbook: {
      sheets: [
        sheet(
          'Pricing',
          {
            A1: title('Offer price from a target cap rate (illustrative)'),
            A3: label('Underwritten NOI'),
            B3: input(1085000, 'usd', [800000, 1400000, 5000]),
            A4: label('Target going-in cap rate'),
            B4: input(0.0525, 'pct2', [0.045, 0.06, 0.0025]),
            A5: label('Units'),
            B5: input(60, 'int', false),
            A6: label('Asking price'),
            B6: input(22000000, 'usd', [17000000, 27000000, 100000]),
            A8: total('Offer price'),
            B8: target('=B3/B4', 'usd', { bold: true }),
            A9: label('Offer per unit'),
            B9: target('=B8/B5', 'usd'),
            A10: label('Discount to asking'),
            B10: target('=1-B8/B6', 'pct1'),
            A11: label('Cap rate at the asking price'),
            B11: target('=B3/B6', 'pct2'),
            A13: header('If the target cap rate moves', 'left'),
            A14: label('Offer at a cap rate 25 bps lower'),
            B14: target('=B3/(B4-0.0025)', 'usd'),
            A15: label('Offer at a cap rate 25 bps higher'),
            B15: target('=B3/(B4+0.0025)', 'usd'),
            A17: note('Illustrative figures.'),
          },
          { A: 300, B: 130 },
        ),
      ],
    },
    mistakes: [
      { label: 'Value is NOI DIVIDED by the cap rate. Multiplying gives a tiny number.', category: 'concept', cells: { B8: '=B3*B4' } },
      { label: 'The discount is measured against the ASKING price: 1 - offer / asking.', category: 'wrong-base', cells: { B10: '=B6/B8-1' } },
      { label: 'Price per unit is YOUR offer divided by the units, not the asking price.', category: 'wrong-base', cells: { B9: '=B6/B5' } },
      { label: 'The implied cap rate is NOI / asking price, a yield, not the price over NOI.', category: 'concept', cells: { B11: '=B6/B3' } },
    ],
    explanation:
      'Price follows from NOI and the yield you require. A quarter-point on the cap rate moves the price by about 5% at these levels, which is why two buyers with the same NOI can be far apart on price, and why the NOI you capitalise matters as much as the rate.',
  },

  // ---------------------------------------------------------------- document reviews
  {
    id: 'acquisitions-underwriting-docreview-rent-roll-tieout',
    type: 'docreview',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'Tie the rent roll to the T-12',
    prompt:
      'Before underwriting a University Heights apartment building, you tie the seller’s rent roll to its other documents (fictional, illustrative figures). The model unit and the manager’s unit are occupied but pay no rent. Flag every line that does not tie or is calculated the wrong way.',
    tags: ['rent roll', 'T-12', 'tie-out', 'economic occupancy', 'due diligence'],
    estMinutes: 4,
    hints: ['Compare each figure with the other documents, and check what “occupied” includes.'],
    vars: [
      { name: 'units', choices: [60, 64, 72] },
      { name: 'occ', formula: '=units-3' },
      { name: 'avg', choices: [2480, 2560, 2640], format: 'usd' },
      { name: 'paying', formula: '=occ-2' },
      { name: 'annual', formula: '=paying*avg*12', format: 'usd' },
    ],
    document: {
      kind: 'Rent roll tie-out',
      title: 'Rent roll tie-out (fictional)',
      columns: ['Check', 'Figure', 'Source or note'],
      lines: [
        { id: 'om-units', text: 'Units in the offering memo', cells: ['{=units+2}', 'Offering memo, page 2'] },
        { id: 'rr-units', text: 'Units on the rent roll', cells: ['{units}', 'Rent roll'] },
        { id: 'occupied', text: 'Occupied units', cells: ['{occ}', 'Rent roll; includes the model and manager’s units'] },
        { id: 'monthly', text: 'Monthly rent, paying units', cells: ['{=paying*avg|usd}', 'Rent roll total'] },
        { id: 'average', text: 'Average rent per paying unit', cells: ['{avg|usd}', 'Monthly rent / {paying} paying units'] },
        { id: 'annual', text: 'Rent roll, annualised', cells: ['{annual|usd}', 'Monthly x 12'] },
        { id: 't12-rent', text: 'T-12 rental income', cells: ['{=annual*1.08|usd}', 'Seller: “ties to the rent roll”'] },
        { id: 'economic', text: 'Economic occupancy', cells: ['{=occ/units|pct1}', 'Occupied units / total units'] },
      ],
    },
    issues: [
      { lines: ['om-units'], label: 'The memo says {=units+2} units; the rent roll lists {units}. Find out which is right before you price anything per unit.', category: 'arithmetic' },
      {
        lines: ['t12-rent'],
        label: 'The T-12 rent is {=annual*1.08-annual|usd} (8%) above the annualised rent roll, so it does not tie. Ask why: other income booked as rent, rents that have since fallen, or units that have gone vacant.',
        category: 'arithmetic',
      },
      {
        lines: ['economic'],
        label: 'That is PHYSICAL occupancy, counting two units that pay nothing. Economic occupancy compares rent collected with potential rent.',
        category: 'concept',
      },
    ],
    explanation:
      'A rent roll is only trustworthy once it ties: the unit count to the memo, the annualised rents to the T-12, and occupancy to the dollars. Each break here is a question for the seller, and each answer can change the NOI you underwrite.',
  },
  {
    id: 'acquisitions-underwriting-docreview-assumptions',
    type: 'docreview',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'Review an analyst’s underwriting assumptions',
    prompt:
      'A first-year analyst summarised the underwriting assumptions for a {units}-unit Clairemont building (fictional, illustrative figures). The seller self-manages and the T-12 shows no reserves. Flag every assumption you would send back.',
    tags: ['underwriting', 'assumptions', 'management fee', 'reserves', 'expense ratio'],
    estMinutes: 4,
    hints: ['Ask whether each assumption reflects YOUR ownership or the seller’s.', 'Check what the expense ratio is measured against.'],
    vars: [
      { name: 'units', choices: [48, 60, 72] },
      { name: 'rent', choices: [2400, 2500, 2600], format: 'usd' },
      { name: 'gpr', formula: '=units*rent*12', format: 'usd' },
      { name: 'egi', formula: '=gpr*0.95+units*45*12', format: 'usd' },
      { name: 'opex', formula: '=ROUND(egi*0.34,-3)', format: 'usd' },
      { name: 'rate', choices: [0.0115, 0.012], format: 'pct2' },
    ],
    document: {
      kind: 'Underwriting assumptions',
      title: 'Underwriting assumptions (fictional)',
      columns: ['Assumption', 'Analyst’s figure', 'Basis'],
      lines: [
        { id: 'vacancy', text: 'Vacancy and credit loss', cells: ['5.0% of potential rent', 'Submarket average and the last two years at the property'] },
        { id: 'other', text: 'Other income', cells: ['{=units*45|usd} a month', 'Laundry and parking, per the T-12'] },
        { id: 'taxes', text: 'Property taxes', cells: ['{rate|pct2} of our price', 'Reset to the purchase price (illustrative rate)'] },
        { id: 'insurance', text: 'Insurance', cells: ['{=units*640|usd} a year', 'Quote from our insurance broker'] },
        { id: 'mgmt', text: 'Management fee', cells: ['1.0% of EGI', 'The seller self-manages; we keep his cost'] },
        { id: 'reserves', text: 'Replacement reserves', cells: ['None', 'The T-12 shows no reserves'] },
        { id: 'ratio', text: 'Expense ratio', cells: ['{=opex/gpr|pct1}', 'Operating expenses / gross potential rent'] },
        { id: 'noi', text: 'Underwritten NOI', cells: ['{=egi-opex|usd}', 'EGI less operating expenses'] },
      ],
    },
    issues: [
      { lines: ['mgmt'], label: 'You will not manage it for free. Underwrite a market fee (a few percent of EGI): lenders and buyers will.', category: 'omitted' },
      { lines: ['reserves'], label: 'No reserves in the T-12 does not mean no capital needs. Underwrite reserves per unit per year.', category: 'omitted' },
      { lines: ['ratio'], label: 'The expense ratio is measured against EGI: {=opex/egi|pct1}, not {=opex/gpr|pct1}.', category: 'wrong-base' },
    ],
    explanation:
      'Good underwriting is the buyer’s view of the building: market management, real reserves, taxes on the new price, and ratios measured the standard way. The analyst kept two of the seller’s owner-specific numbers and measured the expense ratio on the wrong base; the vacancy, other income, tax, insurance and NOI lines are fine.',
  },

  // ---------------------------------------------------------------- calculations
  {
    id: 'acquisitions-underwriting-numeric-ltl-captured',
    type: 'numeric',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'Loss-to-lease captured in year 1',
    prompt:
      'A {units}-unit building in Point Loma has an average in-place rent of {in_place|usd} against a market rent of {market|usd} a month (illustrative). You expect {roll|pct} of the leases to turn over in year 1, spread evenly through the year, each moving to today’s market rent. On average each turnover therefore captures half a year of the uplift. How much loss-to-lease does year 1 capture?',
    tags: ['loss-to-lease', 'underwriting', 'lease turnover'],
    estMinutes: 2,
    hints: ['Only the leases that turn over capture anything, and only from the day they turn over.', 'Captured = units x share turning over x (market - in place) x 12 x 0.5.'],
    vars: [
      { name: 'units', choices: [48, 60, 72, 84] },
      { name: 'market', choices: [2600, 2750, 2900], format: 'usd' },
      { name: 'gap', choices: [100, 150, 200] },
      { name: 'in_place', formula: '=market-gap', format: 'usd' },
      { name: 'roll', choices: [0.4, 0.5, 0.6], format: 'pct' },
    ],
    answer: '=units*roll*gap*12*0.5',
    format: 'usd',
    mistakes: [
      { formula: '=units*gap*12', label: 'That is the FULL loss-to-lease, as if every lease moved to market on day one. Only {roll|pct} turn over, and on average halfway through the year.', category: 'timing' },
      { formula: '=units*roll*gap*12', label: 'Turnovers are spread through the year, so on average each captures only half a year of the uplift.', category: 'timing' },
      { formula: '=units*roll*gap*0.5', label: 'The gap is per MONTH. Multiply by 12 for a year before taking half.', category: 'units' },
    ],
    explanation:
      'Full loss-to-lease = {units} x {=gap|usd} x 12 = {=units*gap*12|usd} a year. Year 1 captures {units} x {roll|pct} x {=gap|usd} x 12 x 0.5 = {=units*roll*gap*12*0.5|usd}, about {=roll*0.5|pct} of it. Underwriting the full figure in year 1 overstates NOI; the rest arrives over the following years, and only if market rents hold.',
  },
  {
    id: 'acquisitions-underwriting-numeric-tax-reset-value',
    type: 'numeric',
    level: 1,
    topic: 'acquisitions-underwriting',
    verifiedAsOf: CHECKED,
    sourceUrl: BOE,
    title: 'What the tax reset does to value',
    prompt: `${RESET}. A seller who bought long ago pays {seller|usd} a year in property tax. At your price of {price|usd} and an illustrative tax rate of {rate|pct2}, the bill will be reset to price x rate. How much value does the higher tax bill remove at a {cap|pct2} cap rate?`,
    tags: ['property tax', 'reassessment', 'underwriting', 'cap rate'],
    estMinutes: 2,
    hints: ['First find the increase in the tax bill: that is the fall in NOI.', 'Value lost = fall in NOI / cap rate.'],
    vars: [
      { name: 'price', min: 16500000, max: 24000000, step: 500000, format: 'usd' },
      { name: 'rate', choices: [0.011, 0.0115, 0.012], format: 'pct2' },
      { name: 'seller', min: 58000, max: 92000, step: 2000, format: 'usd' },
      { name: 'cap', choices: [0.05, 0.0525, 0.055], format: 'pct2' },
    ],
    answer: '=(price*rate-seller)/cap',
    format: 'usd',
    mistakes: [
      { formula: '=price*rate-seller', label: 'That is the fall in NOI. Capitalise it: divide by the cap rate to see the effect on value.', category: 'omitted' },
      { formula: '=price*rate/cap', label: 'Only the INCREASE matters: the seller’s bill is already in the NOI. Subtract it first.', category: 'wrong-base' },
      { formula: '=(price*rate-seller)*cap', label: 'Value = NOI / cap rate. Divide, do not multiply.', category: 'concept' },
    ],
    explanation:
      'New bill = {price|usd} x {rate|pct2} = {=price*rate|usd}; increase = {=price*rate-seller|usd}. At {cap|pct2} that is {=(price*rate-seller)/cap|usd} of value, which is why an offer priced on the seller’s NOI overpays by roughly that amount.',
  },
  {
    id: 'acquisitions-underwriting-estimate-offer-price',
    type: 'estimate',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'Estimate a price from NOI and a cap rate',
    prompt: 'Your underwritten NOI for a Bay Park apartment building is {noi|usd} and your target going-in cap rate is {cap|pct2} (illustrative). Estimate the price first, then work it out.',
    tags: ['pricing', 'cap rate', 'mental math'],
    estMinutes: 1.5,
    hints: ['Dividing by a cap rate is multiplying by its inverse: what is 1 / 5%?'],
    vars: [
      { name: 'noi', min: 920000, max: 1380000, step: 5000, format: 'usd' },
      { name: 'cap', choices: [0.045, 0.0475, 0.05, 0.0525, 0.055, 0.0575], format: 'pct2' },
    ],
    answer: '=noi/cap',
    format: 'usd',
    ballpark: 0.1,
    mistakes: [
      { formula: '=noi*cap', label: 'Value is NOI DIVIDED by the cap rate.', category: 'concept' },
      { formula: '=noi/(cap*100)', label: 'The cap rate is already a decimal ({cap|pct2} is {=cap|general}). Divide by it as it is.', category: 'units' },
    ],
    shortcut: 'One divided by the cap rate is the price multiple: 5% is 20 times NOI, 4.5% about 22, 5.5% about 18. Multiply the NOI by that.',
    explanation: '{noi|usd} / {cap|pct2} = {=noi/cap|usd}, or {=1/cap|num1} times NOI. Each quarter-point of cap rate moves that multiple by about one turn at these levels.',
  },
  {
    id: 'acquisitions-underwriting-formula-uw-noi',
    type: 'formula',
    level: 1,
    topic: 'acquisitions-underwriting',
    verifiedAsOf: CHECKED,
    sourceUrl: BOE,
    title: 'Underwritten NOI in one formula',
    prompt: `Write one formula that turns the seller’s NOI into your underwritten NOI (illustrative figures): remove the one-time income, replace the seller’s management fee with a market fee on recurring EGI, and replace the seller’s property taxes with taxes on your price (${RESET}).`,
    tags: ['normalising', 'underwritten NOI', 'property tax', 'management fee'],
    estMinutes: 2.5,
    hints: ['Start from the seller’s NOI and subtract each change: the one-time income, then the INCREASE in each cost.', 'Seller NOI - one-time - (market fee - seller fee) - (new taxes - seller taxes).'],
    workbook: {
      sheets: [
        sheet(
          'NOI',
          {
            A1: title('Seller’s NOI to underwritten NOI (illustrative)'),
            A3: label('Seller’s T-12 NOI'),
            B3: input(1180000, 'usd', [950000, 1400000, 5000]),
            A4: label('One-time income in the T-12'),
            B4: input(45000, 'usd', [20000, 70000, 1000]),
            A5: label('Recurring effective gross income'),
            B5: input(1800000, 'usd', [1500000, 2200000, 10000]),
            A6: label('Seller’s management fee'),
            B6: input(18000, 'usd', [10000, 25000, 500]),
            A7: label('Market management fee (% of EGI)'),
            B7: input(0.03, 'pct1', [0.025, 0.04, 0.0025]),
            A8: label('Seller’s property taxes'),
            B8: input(87000, 'usd', [60000, 110000, 1000]),
            A9: label('Purchase price'),
            B9: input(22000000, 'usd', [18000000, 26000000, 100000]),
            A10: label('Property tax rate on the price (illustrative)'),
            B10: input(0.012, 'pct2', [0.011, 0.0125, 0.0005]),
            A12: label('Underwritten NOI'),
            B12: target('=B3-B4-(B5*B7-B6)-(B9*B10-B8)', 'usd'),
          },
          { A: 330, B: 130 },
        ),
      ],
    },
    mistakes: [
      { label: 'One-time income must be REMOVED from NOI, not added.', category: 'sign', cells: { B12: '=B3+B4-(B5*B7-B6)-(B9*B10-B8)' } },
      { label: 'The taxes also change: a sale generally resets the assessment. Subtract the increase from price x rate.', category: 'omitted', cells: { B12: '=B3-B4-(B5*B7-B6)' } },
      { label: 'The seller’s fee and taxes are already deducted in its NOI. Subtract only the INCREASE in each cost, or you count them twice.', category: 'double-count', cells: { B12: '=B3-B4-B5*B7-B9*B10' } },
    ],
    explanation:
      'Working from the seller’s NOI, each adjustment is a difference: take out income that will not recur, then take out only how much more each cost will be under your ownership. Subtracting the full new cost would count the seller’s old cost twice.',
  },
  {
    id: 'acquisitions-underwriting-explain-occupancy-gap',
    type: 'explain',
    level: 1,
    topic: 'acquisitions-underwriting',
    title: 'Explain: occupied but not collecting',
    prompt: 'A seller’s package shows 96% physical occupancy but only 88% economic occupancy (illustrative). Explain what can cause a gap like that and what you would check in due diligence.',
    tags: ['economic occupancy', 'physical occupancy', 'due diligence'],
    estMinutes: 3,
    hints: ['Economic occupancy counts dollars. Think of every way an occupied unit can pay less than market, or nothing.'],
    rubric: [
      'Loss-to-lease: occupied units paying below market rent.',
      'Concessions: free rent or discounts given to fill units.',
      'Bad debt and delinquency: tenants in place who are not paying.',
      'Non-revenue units: model, manager’s or employee units that count as occupied but pay little or nothing.',
      'What to check: the rent roll against the lease files, the delinquency report, and bank deposits against the rent roll.',
    ],
    model:
      'Physical occupancy counts units; economic occupancy counts the rent actually collected against what the building could earn at market. The gap can come from leases below market, free rent used to fill units, tenants who are behind or not paying, and units that are occupied but earn nothing, such as a model or the manager’s unit. In diligence I would tie the rent roll to the leases, read the delinquency report and match bank deposits to the rent roll, so I know which of these I am buying.',
    trap: 'Treating the gap as ordinary vacancy, or assuming it will close by itself after the purchase.',
  },
]);
