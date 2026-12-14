/**
 * Market Analysis: research to assumptions (subtopic market-analysis-assumptions). Every rent, vacancy, growth
 * rate, cap rate, spread and expense figure is illustrative; buildings are fictional and never named. No statement
 * is attributed to a data provider, and no market level is presented as real.
 * Worked examples: mkt-ex-rent-growth, mkt-ex-case-sheet, mkt-ex-exit-value and mkt-ex-downside-value in
 * spec-data.ts.
 */
import { across, given, header, input, label, note, sheet, solved, target, title, total } from '../../build';
import { categoryItems } from '../define';

// ------------------------------------------------------------------ G10: trending the rent

const GROWTH: [number, number, number] = [0.02, 0.05, 0.0025];

const RENT_TREND = {
  sheets: [
    sheet(
      'Trend',
      {
        A1: title('Trending the rent: North Park one-bedroom (illustrative)'),
        A3: label('Average effective rent five years ago'),
        B3: input(2150, 'usd', [2050, 2250, 10]),
        A4: label('Average effective rent today'),
        B4: input(2650, 'usd', [2550, 2800, 10]),
        A5: label('Years between the two'),
        B5: input(5, 'int', false),
        A7: header('', 'left'),
        B7: header('Today'),
        C7: header('Year 1'),
        D7: header('Year 2'),
        E7: header('Year 3'),
        F7: header('Year 4'),
        G7: header('Year 5'),
        A8: label('Rent growth assumption for the year'),
        C8: input(0.04, 'pct2', GROWTH),
        D8: input(0.035, 'pct2', GROWTH),
        E8: input(0.03, 'pct2', GROWTH),
        F8: input(0.03, 'pct2', GROWTH),
        G8: input(0.0275, 'pct2', GROWTH),
        A9: label('Rent per month'),
        B9: given('=B4', 'usd'),
        ...across('C9', 5, target('=B9*(1+C8)', 'usd')),
        A11: total('Trailing compound annual growth (the evidence)'),
        B11: target('=(B4/B3)^(1/B5)-1', 'pct2'),
        A12: label('Year-5 rent if the trailing rate simply continued'),
        B12: target('=B4*(1+B11)^5', 'usd'),
        A13: label('Your year-5 rent below that trend (negative = above it)'),
        B13: target('=1-G9/B12', 'pct1'),
        A14: total('Back-check: compound growth of your projection, today to year 5'),
        B14: target('=(G9/B9)^(1/5)-1', 'pct2'),
        A16: note('The growth rates by year are the analyst’s assumptions, each needing a stated reason. Illustrative figures.'),
      },
      { A: 430, B: 100, C: 100, D: 100, E: 100, F: 100, G: 100 },
    ),
  ],
};

// ------------------------------------------------------------------ G11: base, downside and upside cases (shared)

// The ranges never cross: every downside input is worse than every base input, and every upside input better,
// so a switch of case always moves the result the same way.
const CASES = {
  sheets: [
    sheet(
      'Cases',
      {
        A1: title('Assumption sheet: 220 apartments, Kearny Mesa (illustrative)'),
        A3: label('Case (1 = base, 2 = downside, 3 = upside)'),
        B3: input(1, 'int', false),
        A5: header('Assumption', 'left'),
        B5: header('Base'),
        C5: header('Downside'),
        D5: header('Upside'),
        E5: header('Selected'),
        A6: label('Market rent per unit per month'),
        B6: input(2750, 'usd', [2650, 2850, 25]),
        C6: input(2600, 'usd', [2500, 2640, 20]),
        D6: input(2900, 'usd', [2860, 2950, 10]),
        E6: target('=INDEX(B6:D6,$B$3)', 'usd'),
        A7: label('Vacancy and credit loss'),
        B7: input(0.05, 'pct1', [0.045, 0.055, 0.0025]),
        C7: input(0.07, 'pct1', [0.065, 0.08, 0.005]),
        D7: input(0.04, 'pct1', [0.035, 0.0425, 0.0025]),
        E7: target('=INDEX(B7:D7,$B$3)', 'pct1'),
        A8: label('Annual NOI growth (rents and expenses together)'),
        B8: input(0.03, 'pct1', [0.025, 0.035, 0.0025]),
        C8: input(0.015, 'pct1', [0.01, 0.02, 0.0025]),
        D8: input(0.04, 'pct1', [0.0375, 0.045, 0.0025]),
        E8: target('=INDEX(B8:D8,$B$3)', 'pct1'),
        A9: label('Exit cap rate'),
        B9: input(0.0525, 'pct2', [0.05, 0.055, 0.0025]),
        C9: input(0.06, 'pct2', [0.0575, 0.065, 0.0025]),
        D9: input(0.0475, 'pct2', [0.045, 0.0475, 0.0025]),
        E9: target('=INDEX(B9:D9,$B$3)', 'pct2'),
        A11: label('Units'),
        B11: input(220, 'int', false),
        A12: label('Operating expenses per unit per year'),
        B12: input(9500, 'usd', [8500, 10500, 250]),
        A13: label('Hold period in years (sale at the end of the last year)'),
        B13: input(5, 'int', { choices: [4, 5, 6, 7] }),
        A15: header('Results for the selected case', 'left'),
        A16: label('Year-1 potential rent'),
        B16: target('=B11*E6*12', 'usd'),
        A17: label('Year-1 effective gross income'),
        B17: target('=B16*(1-E7)', 'usd'),
        A18: label('Year-1 NOI'),
        B18: target('=B17-B11*B12', 'usd'),
        A19: label('NOI in the year after the sale (the buyer’s first year)'),
        B19: target('=B18*(1+E8)^B13', 'usd'),
        A20: total('Exit value'),
        B20: target('=B19/E9', 'usd', { bold: true, border: 'top' }),
        A21: label('Exit value per unit'),
        B21: target('=B20/B11', 'usd'),
        A23: note('Every case is the analyst’s stated view, not a forecast from any provider. Illustrative figures.'),
      },
      { A: 400, B: 110, C: 110, D: 110, E: 110 },
    ),
  ],
};

const CASE_EDGES = [{ B3: 2 }, { B3: 3 }];

export const ITEMS = categoryItems('market-analysis', [
  {
    id: 'market-analysis-assumptions-flashcard-trend-vs-forecast',
    type: 'flashcard',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Trend vs. forecast',
    prompt: 'Rents in a submarket grew at a compound 4% a year over the last five years (illustrative). Why is that not, by itself, a rent growth assumption for the next five?',
    tags: ['rent growth', 'trend', 'forecast', 'assumptions'],
    estMinutes: 0.5,
    answer:
      'A trend is evidence of what happened, not a reason it will continue. The past five years may include a recovery from a downturn, a period of little new supply or unusually strong job growth. A forecast needs a reason for each year: the pipeline delivering against your lease-up, the expected job and household growth, where the market sits in its cycle, and how far rents can rise before renters cannot afford them. Use the trend as one input, say why you expect more or less, and test a downside with slower growth.',
    explanation: 'Write the assumption with its reason beside it: "3% a year, below the 4% trailing rate because a large pipeline delivers in years 1 and 2."',
  },
  {
    id: 'market-analysis-assumptions-mcq-stabilised-vacancy',
    type: 'mcq',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Which vacancy for the stabilised year?',
    prompt:
      'You are setting the vacancy for the first stabilised year of a new Mission Valley building. Submarket vacancy today is {vac|pct1}, raised by several new buildings still leasing up. Your four stabilised comparable buildings run at {comp_vac|pct1} vacancy, and the owner’s records show credit loss (rent billed but never collected) of about {credit|pct1} of rent (all illustrative). What vacancy and credit loss assumption is best supported?',
    tags: ['vacancy', 'credit loss', 'stabilisation', 'assumptions'],
    estMinutes: 1.5,
    hints: ['Which buildings are most like yours once it is stabilised: the whole submarket, or stabilised comps?'],
    vars: [
      { name: 'vac', min: 0.075, max: 0.095, step: 0.005, format: 'pct1' },
      { name: 'comp_vac', min: 0.045, max: 0.055, step: 0.005, format: 'pct1' },
      { name: 'credit', choices: [0.005, 0.01], format: 'pct1' },
    ],
    correct: { formula: '=comp_vac+credit' },
    format: 'pct1',
    distractors: [
      { formula: '=vac+credit', why: 'Today’s submarket figure includes buildings in lease-up, which a stabilised building is not. Use it to test the downside, not as the stabilised assumption.', category: 'wrong-base' },
      { formula: '=comp_vac', why: 'Vacancy alone leaves out rent that is billed and never collected. Add the credit loss.', category: 'omitted' },
      { formula: '=credit', why: 'Even a full building loses rent between one tenant leaving and the next moving in. Stabilised vacancy is never zero.', category: 'concept' },
    ],
    explanation:
      'Stabilised comparable buildings show what a building like yours runs at once leased: {comp_vac|pct1}. Add the {credit|pct1} credit loss for {=comp_vac+credit|pct1}. The submarket’s {vac|pct1} reflects buildings still leasing up; if it stays high because of the pipeline, that belongs in the downside case and in a slower lease-up, not in the stabilised year.',
  },
  {
    id: 'market-analysis-assumptions-numeric-rent-cagr',
    type: 'numeric',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Compound growth from two rents',
    prompt:
      'The average effective one-bedroom rent in a Chula Vista submarket was {rent_then|usd} a month {years} years ago and is {rent_now|usd} today (illustrative). What was the compound annual growth rate over those {years} years?',
    tags: ['rent growth', 'CAGR', 'assumptions'],
    estMinutes: 2,
    hints: [
      'Growth compounds: each year’s increase is on a higher rent than the last.',
      'Raise the ratio of the two rents to the power of one over the number of years.',
      'CAGR = (rent today / rent then)^(1 / years) - 1.',
    ],
    vars: [
      { name: 'rent_then', min: 2000, max: 2300, step: 10, format: 'usd' },
      { name: 'rent_now', min: 2500, max: 2900, step: 10, format: 'usd' },
      { name: 'years', choices: [4, 5, 6, 7] },
    ],
    answer: '=(rent_now/rent_then)^(1/years)-1',
    format: 'pct2',
    mistakes: [
      { formula: '=(rent_now/rent_then-1)/years', label: 'Dividing the total change by {years} ignores compounding and overstates the annual rate. Take the {years}th root of the ratio.', category: 'concept' },
      { formula: '=rent_now/rent_then-1', label: 'That is the total change over {years} years. Annualise it with the root.', category: 'incomplete' },
      { formula: '=(rent_now/rent_then)^(1/(years+1))-1', label: 'There are {years} years of growth between the two rents, not {years} plus one: count the gaps between the dates, not the dates.', category: 'timing' },
    ],
    explanation:
      'The rent grew by a factor of {=rent_now/rent_then|num2} in {years} years, so the compound rate is {=rent_now/rent_then|num2}^(1/{years}) - 1 = {=(rent_now/rent_then)^(1/years)-1|pct2}. The simple average, {=(rent_now/rent_then-1)/years|pct2}, is higher because it ignores growth on growth. Either way, it describes the past: a growth assumption still needs a reason.',
  },
  {
    id: 'market-analysis-assumptions-numeric-exit-value',
    type: 'numeric',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Exit value with an exit cap spread',
    prompt:
      'A UTC apartment building has a year-1 NOI of {noi|usd}, growing {growth|pct1} a year. You plan to sell at the end of year {hold}, priced on the NOI of the following year (the buyer’s first year). The sale comps support a going-in cap rate of {cap|pct2}, and your firm sets the exit cap {spread|pct2} (percentage points) above the going-in cap, because the building will be older and the future less certain. What is the exit value? (Illustrative figures.)',
    tags: ['exit cap', 'going-in cap', 'exit value', 'assumptions'],
    estMinutes: 2.5,
    hints: [
      'Two steps: the NOI the buyer prices, then the cap rate the buyer uses.',
      'The buyer’s first year is the year after the sale, so year-1 NOI grows for as many years as the hold. The exit cap is the going-in cap plus the spread.',
      'Exit value = NOI x (1 + growth)^hold / (going-in cap + spread).',
    ],
    vars: [
      { name: 'noi', min: 1800000, max: 2600000, step: 50000, format: 'usd' },
      { name: 'growth', choices: [0.02, 0.025, 0.03], format: 'pct1' },
      { name: 'hold', choices: [5, 7, 10] },
      { name: 'cap', min: 0.0475, max: 0.055, step: 0.0025, format: 'pct2' },
      { name: 'spread', choices: [0.0025, 0.005, 0.0075], format: 'pct2' },
    ],
    answer: '=noi*(1+growth)^hold/(cap+spread)',
    format: 'usd',
    mistakes: [
      { formula: '=noi*(1+growth)^hold/cap', label: 'That prices the sale at today’s going-in cap. Add the {spread|pct2} spread: an older building in an uncertain future sells at a higher cap rate.', category: 'omitted' },
      { formula: '=noi/(cap+spread)', label: 'That capitalises year-1 NOI. A buyer in year {hold} pays for the NOI it will earn then: grow it first.', category: 'timing' },
      { formula: '=noi*(1+growth)^(hold-1)/(cap+spread)', label: 'That is the NOI of year {hold}, the last year you own it. The buyer prices the next year: grow year 1 for {hold} years.', category: 'timing' },
    ],
    explanation:
      'NOI in year {=hold+1}: {noi|usd} x (1 + {growth|pct1})^{hold} = {=noi*(1+growth)^hold|usd}. Exit cap: {cap|pct2} + {spread|pct2} = {=cap+spread|pct2}. Exit value: {=noi*(1+growth)^hold/(cap+spread)|usd}. Without the spread it would be {=noi*(1+growth)^hold/cap|usd}: a small change in the exit cap moves the value a lot, which is why it needs its own support.',
  },
  {
    id: 'market-analysis-assumptions-numeric-downside-value',
    type: 'numeric',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'How far value falls in the downside',
    prompt:
      'In your base case a Carlsbad apartment building earns a stabilised NOI of {noi|usd} and is valued at a {cap|pct2} cap rate, {=noi/cap|usd}. In the downside case lower rents and higher vacancy cut NOI by {drop|pct}, and the cap rate is {bump|pct2} (percentage points) higher. By what percentage is the downside value below the base value? (Illustrative figures.)',
    tags: ['downside case', 'cap rate', 'sensitivity', 'assumptions'],
    estMinutes: 2.5,
    hints: [
      'Work out the downside value, then compare it with the base value.',
      'Downside value = base NOI x (1 - the NOI cut) / (base cap + the increase).',
      'Fall = 1 - downside value / base value = 1 - (1 - cut) x base cap / downside cap.',
    ],
    vars: [
      { name: 'noi', min: 2000000, max: 3000000, step: 50000, format: 'usd' },
      { name: 'cap', min: 0.0475, max: 0.055, step: 0.0025, format: 'pct2' },
      { name: 'drop', choices: [0.1, 0.12, 0.14, 0.16], format: 'pct' },
      { name: 'bump', choices: [0.0025, 0.005], format: 'pct2' },
    ],
    answer: '=1-(1-drop)*cap/(cap+bump)',
    format: 'pct1',
    mistakes: [
      { formula: '=drop+bump/cap', label: 'Percentage changes do not add: the lower NOI is divided by the higher cap rate, so the two effects multiply. Compute the downside value and compare.', category: 'arithmetic' },
      { formula: '=drop', label: 'That is the NOI cut alone. The higher cap rate lowers the value as well.', category: 'omitted' },
      { formula: '=bump/(cap+bump)', label: 'That is the cap rate effect alone. The downside NOI is {drop|pct} lower as well.', category: 'omitted' },
    ],
    explanation:
      'Downside value: {noi|usd} x (1 - {drop|pct}) / {=cap+bump|pct2} = {=noi*(1-drop)/(cap+bump)|usd}, against {=noi/cap|usd} in the base. That is {=1-(1-drop)*cap/(cap+bump)|pct1} lower. Show the lender or investment committee both numbers side by side: the size of the gap is what tells them how much the deal depends on your base case.',
  },
  {
    id: 'market-analysis-assumptions-grid-rent-trending',
    type: 'grid',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Trend the rent and back-check it',
    prompt:
      'Turn the evidence into a five-year rent projection for a North Park one-bedroom (illustrative figures). Compute the trailing compound annual growth from the two rents. Grow today’s rent by each year’s assumption (fill right). Then compare: the year-5 rent if the trailing rate simply continued, how far your year-5 rent sits below that trend (1 - yours / trend), and the compound growth your projection implies.',
    tags: ['rent growth', 'CAGR', 'trending', 'assumptions'],
    estMinutes: 7,
    hints: [
      'Each year’s rent is the year before times one plus that year’s growth. Write it once and fill right.',
      'Compound growth is the ratio of end to start, to the power of one over the years, less one.',
      'Trailing: =(B4/B3)^(1/B5)-1. Year 1 rent: =B9*(1+C8).',
    ],
    workbook: RENT_TREND,
    mistakes: [
      { label: 'Dividing the total change by the years ignores compounding. Use (end / start)^(1 / years) - 1.', category: 'concept', cells: { B11: '=(B4/B3-1)/B5' } },
      { label: 'That is the total change over five years, not an annual rate. Annualise it with the root.', category: 'incomplete', cells: { B11: '=B4/B3-1' } },
      { label: 'Multiply by ONE PLUS the growth rate: rent times the rate alone is only the increase.', category: 'concept', cells: { C9: '=B9*C8', D9: '=C9*D8', E9: '=D9*E8', F9: '=E9*F8', G9: '=F9*G8' } },
      { label: 'Growing at a rate for five years compounds: (1 + rate)^5, not 1 + 5 x rate.', category: 'concept', cells: { B12: '=B4*(1+B11*5)' } },
      { label: 'The back-check must compound too: (year-5 rent / today’s rent)^(1/5) - 1, not the total change divided by five.', category: 'concept', cells: { B14: '=(G9/B9-1)/5' } },
    ],
    explanation:
      'The trailing rate is the evidence; the year-by-year assumptions are your view, and the back-check shows the single rate they add up to. If your projection sits below the trend, say why (the pipeline, the cycle, affordability). If it sits above, you need a very good reason: the trend already captured the past good years.',
  },
  {
    id: 'market-analysis-assumptions-grid-case-sheet',
    type: 'grid',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Base, downside and upside on one switch',
    prompt:
      'Build an assumption sheet that runs base, downside and upside cases from one switch in B3 (1, 2 or 3) for 220 Kearny Mesa apartments (illustrative figures). In column E, pick each assumption for the selected case with INDEX or CHOOSE. Then: year-1 potential rent (units x rent x 12), EGI (after vacancy and credit loss), NOI (EGI less operating expenses per unit x units), the NOI in the year after the sale (year-1 NOI grown at the selected rate for the whole hold period), the exit value at the selected exit cap, and the value per unit.',
    tags: ['base case', 'downside case', 'INDEX', 'CHOOSE', 'exit cap', 'assumptions'],
    estMinutes: 8,
    hints: [
      'INDEX(B6:D6,$B$3) returns the first, second or third cell of the row, as the switch says. Anchor the switch and fill down.',
      'The buyer prices the year after the sale, so year-1 NOI grows for the full hold period.',
      'NOI after the sale: =B18*(1+E8)^B13. Exit value: =B19/E9.',
    ],
    workbook: CASES,
    mistakes: [
      { label: 'The selected column must follow the switch in B3, or every case shows the base. Use =INDEX(B6:D6,$B$3) or =CHOOSE($B$3,B6,C6,D6).', category: 'reference', cells: { E6: '=B6', E7: '=B7', E8: '=B8', E9: '=B9' } },
      { label: 'NOI starts from EGI, after vacancy and credit loss, not from potential rent.', category: 'omitted', cells: { B18: '=B16-B11*B12' } },
      { label: 'Growth compounds: (1 + growth)^years, not 1 + growth x years.', category: 'concept', cells: { B19: '=B18*(1+E8*B13)' } },
      { label: 'That is the NOI of the last year you own it. The buyer prices the next year, so grow year 1 for the whole hold period.', category: 'timing', cells: { B19: '=B18*(1+E8)^(B13-1)' } },
      { label: 'A buyer at the exit pays for the NOI it will earn then, not your year-1 NOI. Capitalise the NOI after the sale.', category: 'timing', cells: { B20: '=B18/E9' } },
    ],
    edgeCases: CASE_EDGES,
    explanation:
      'One switch and one selected column keep the cases honest: every formula below reads only column E, so a case cannot be half-switched. A downside that moves rent, vacancy, growth and exit cap together shows how much of the value rests on the base case; state the evidence for each number in all three columns.',
  },
  {
    id: 'market-analysis-assumptions-errorhunt-case-sheet',
    type: 'errorhunt',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Fix the case sheet',
    prompt:
      'An analyst built this base, downside and upside sheet for 220 Kearny Mesa apartments (illustrative figures). The rules: column E picks each assumption for the case in B3; NOI = EGI after vacancy less operating expenses; the exit value capitalises the NOI of the year after the sale at the selected exit cap. The investment committee noticed the downside value barely moves. Three things are wrong. Find them and fix them.',
    tags: ['base case', 'downside case', 'INDEX', 'error hunt', 'assumptions'],
    estMinutes: 5,
    hints: ['Switch B3 to 2 and watch which selected assumptions change.', 'Check what each result is built from: potential rent or EGI, year-1 NOI or the NOI after the sale.'],
    workbook: CASES,
    bugs: [
      { label: 'The selected exit cap is wired to the base column, so the downside never sells at a higher cap rate. Use =INDEX(B9:D9,$B$3).', category: 'reference', cells: { E9: '=B9' } },
      { label: 'NOI is taken from potential rent, so vacancy and credit loss never come off. Use =B17-B11*B12.', category: 'omitted', cells: { B18: '=B16-B11*B12' } },
      { label: 'The exit value capitalises year-1 NOI instead of the NOI in the year after the sale. Use =B19/E9.', category: 'timing', cells: { B20: '=B18/E9' } },
    ],
    edgeCases: CASE_EDGES,
    explanation:
      'Each bug hides part of the downside. A selected cell wired to the base column silently ignores the switch; NOI before vacancy ignores the case’s higher vacancy; capitalising year-1 NOI ignores the slower growth. Test any case sheet by switching it and checking that every selected assumption moves.',
  },
  {
    id: 'market-analysis-assumptions-predict-downside-switch',
    type: 'predict',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Switch to the downside: what happens to exit value?',
    prompt:
      'Here is a finished base, downside and upside sheet for 220 Kearny Mesa apartments, set to the base case (illustrative). Switch B3 to the downside case (2): lower rent, higher vacancy, slower NOI growth and a higher exit cap, all at once. What happens to the exit value?',
    tags: ['downside case', 'exit value', 'sensitivity', 'assumptions'],
    estMinutes: 2,
    hints: ['List the four changes and say which way each moves the exit value.', 'NOI falls by more than the rent does, because the operating expenses do not fall with it.'],
    workbook: solved(CASES),
    output: { cell: 'B20', label: 'Exit value', format: 'usd' },
    shock: { cell: 'B3', label: 'The case switch moves from base (1) to downside (2)', set: 2 },
    measure: 'pct',
    explanation:
      'All four changes push the same way, and they multiply. Lower rent and higher vacancy cut EGI, and because the expenses stay the same, NOI falls by a larger percentage than EGI. Slower growth compounds that over the hold. A higher exit cap then divides a smaller NOI by a bigger number. The result is a much larger fall than any one assumption suggests.',
    trap: 'Thinking a higher exit cap rate means a higher value. The cap rate is the divisor: a higher cap and a lower NOI both cut the value.',
  },
  {
    id: 'market-analysis-assumptions-explain-support-growth',
    type: 'explain',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Write the support for a growth assumption',
    prompt:
      'Your pro forma for a new Mission Valley building assumes rents grow 3% a year, below the submarket’s trailing compound rate of about 4.5% (illustrative). The investment committee asks you to justify the number in a few sentences. Explain what the support should contain.',
    tags: ['rent growth', 'trend vs forecast', 'assumptions', 'investment committee'],
    estMinutes: 3,
    hints: ['Name the evidence, the reasons you differ from it, and what happens if you are wrong.'],
    rubric: [
      'States the evidence: the trailing compound rate, its period and source, measured on effective rents.',
      'Explains why the future differs from the trend: the pipeline delivering, the point in the cycle, job and household growth, affordability.',
      'Treats the trend as evidence, not a forecast, and computes growth as a compound rate.',
      'Gives a downside: what growth would have to be for the deal to miss its target, and a case run at that rate.',
      'Says how confident the assumption is and what would change it.',
    ],
    model:
      'Effective one-bed rents in the submarket grew at a compound 4.5% a year over the last five years. That period began from a low point and saw little new supply. We assume 3% because the pipeline adds new units in our first two years, job growth has slowed, and rents are now close to what the typical renter household can afford. The downside case uses 1.5%, at which the deal still meets its return target only just. We would revisit the number if the pipeline shrinks or concessions spread.',
    trap: 'Quoting the trailing rate, or a broker’s forecast, as if it were the answer. The committee wants the reasons, the source and what happens if you are wrong.',
  },
  {
    id: 'market-analysis-assumptions-judgment-exit-cap',
    type: 'judgment',
    level: 2,
    topic: 'market-analysis-assumptions',
    title: 'Setting the exit cap',
    prompt:
      'Three recent sales of stabilised Kearny Mesa apartment buildings closed at cap rates on trailing NOI of about {cap|pct2} (illustrative). Your new building will be sold in year {hold}. The model you inherited sets the exit cap equal to the going-in cap. What should the exit cap be?',
    tags: ['exit cap', 'going-in cap', 'sale comps', 'assumptions'],
    estMinutes: 2,
    vars: [
      { name: 'cap', min: 0.0475, max: 0.055, step: 0.0025, format: 'pct2' },
      { name: 'hold', choices: [5, 7, 10] },
    ],
    options: [
      {
        text: 'Start from the sale comps’ {cap|pct2}, add a stated spread because the building will be {hold} years older and the future rate uncertain, apply it to the NOI of the year after the sale, and test a higher exit cap in the downside.',
        rating: 'best',
        why: 'It ties the number to evidence on the same NOI basis, explains the spread, and shows what happens if cap rates move against you.',
      },
      {
        text: 'Keep the exit cap at {cap|pct2}: the comps are the best evidence of what buyers pay.',
        rating: 'acceptable',
        why: 'The comps are the right starting point, but they price buildings as they are today. A building {hold} years older, sold into an unknown market, usually needs a higher cap, and the model should show that risk.',
      },
      {
        text: 'Set the exit cap below {cap|pct2}, because the building will be newer and better than the comps.',
        rating: 'poor',
        why: 'By the sale it will be {hold} years old, and a lower exit cap inflates the value at the very end of the model, where it carries the most weight. That needs exceptional evidence.',
        category: 'concept',
      },
      {
        text: 'Use the cap rate the comps’ buyers quoted on their pro forma (forward) NOI, which is lower and closer to where the market is heading.',
        rating: 'poor',
        why: 'A cap rate on forward NOI is not comparable with one on trailing NOI. Mixing the bases makes the exit cap look better than the evidence supports.',
        category: 'wrong-base',
      },
    ],
    explanation:
      'The exit cap is one of the most powerful numbers in the model, and the least certain. Anchor it in the sale comps on a consistent NOI basis, add a stated spread for age and uncertainty, and show a downside with a higher cap. Then the committee can see how much of the return depends on it.',
  },
]);
