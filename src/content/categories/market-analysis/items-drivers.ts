/**
 * Market Analysis: demand drivers (subtopic market-analysis-drivers).
 * Every market figure (jobs, household size, renter share, income shares, capture rates, space per worker)
 * is illustrative. Two facts are real and were checked at census.gov on the date in CHECKED:
 * - the Census Bureau's definition of a household ("all the people who occupy a housing unit"): CPS subject definitions page;
 * - households spending more than 30% of income on housing are considered cost burdened: Census story of 2022-12-08.
 * Questions that state either fact carry verifiedAsOf and sourceUrl. See section 11 of BUILD_SPEC.md.
 * Worked examples: mkt-ex-jobs-to-demand, -affordability, -capture-rate, -population-households, -office-demand.
 */
import { across, down, header, input, label, note, sheet, target, title, total } from '../../build';
import { categoryItems } from '../define';

const CHECKED = '2026-12-14';
const CENSUS_HOUSEHOLD = 'https://www.census.gov/programs-surveys/cps/technical-documentation/subject-definitions.html';
const CENSUS_BURDEN = 'https://www.census.gov/library/stories/2022/12/housing-costs-burden.html';
const BURDEN = 'The Census Bureau considers households that spend more than 30% of their income on housing to be cost burdened (checked December 2026)';

// ------------------------------------------------------------------ G2: the demand chain

const CHAIN = {
  sheets: [
    sheet(
      'Demand',
      {
        A1: title('Kearny Mesa apartments: from job growth to the subject’s demand (illustrative)'),
        A3: label('Jobs per household'),
        B3: input(1.4, 'num2', [1.2, 1.5, 0.05]),
        A4: label('Share of new households that rent'),
        B4: input(0.48, 'pct', [0.4, 0.55, 0.01]),
        A5: label('Share of renters whose income qualifies for the subject’s rent'),
        B5: input(0.55, 'pct', [0.4, 0.7, 0.05]),
        A6: label('Capture rate: the subject’s share of qualified renters'),
        B6: input(0.08, 'pct', [0.05, 0.12, 0.01]),
        A8: header('Year', 'left'),
        B8: header('Basis'),
        C8: input(2027, 'general', false),
        D8: input(2028, 'general', false),
        E8: input(2029, 'general', false),
        F8: header('Total'),
        A9: label('New jobs in the market area (forecast)'),
        B9: label('forecast'),
        C9: input(5200, 'int', [4000, 8000, 100]),
        D9: input(6000, 'int', [4000, 8000, 100]),
        E9: input(6800, 'int', [4000, 8000, 100]),
        A10: label('New households'),
        B10: label('jobs / jobs per household'),
        ...across('C10', 3, target('=C9/$B$3', 'int')),
        A11: label('New renter households'),
        B11: label('x renter share'),
        ...across('C11', 3, target('=C10*$B$4', 'int')),
        A12: label('Income-qualified renter households'),
        B12: label('x qualified share'),
        ...across('C12', 3, target('=C11*$B$5', 'int')),
        A13: total('Demand the subject can capture (units)'),
        B13: label('x capture rate'),
        ...across('C13', 3, target('=C12*$B$6', 'num1')),
        ...down('F10', 4, target('=SUM(C10:E10)', 'int')),
        A15: total('Units the subject can capture per month (three-year average)'),
        B15: target('=F13/36', 'num1'),
        A17: note('Illustrative figures for teaching, not a forecast.'),
      },
      { A: 400, B: 170, C: 90, D: 90, E: 90, F: 90 },
    ),
  ],
};

// ------------------------------------------------------------------ error hunt: population to qualified renters

const POPULATION = {
  sheets: [
    sheet(
      'Population',
      {
        A1: title('Chula Vista: new renter demand from population growth (illustrative)'),
        A3: label('Population growth over the period'),
        B3: input(15000, 'int', [10000, 20000, 500]),
        A4: label('Years in the period'),
        B4: input(5, 'int', false),
        A5: label('Average household size (persons)'),
        B5: input(3, 'num1', [2.6, 3.3, 0.1]),
        A6: label('Share of new households that rent'),
        B6: input(0.45, 'pct', [0.38, 0.55, 0.01]),
        A7: label('Target one-bedroom rent per month'),
        B7: input(2600, 'usd', [2300, 3000, 25]),
        A8: label('Rent-to-income limit (the cost-burden threshold)'),
        B8: input(0.3, 'pct', false),
        A9: label('Share of renter households earning at least the required income'),
        B9: input(0.5, 'pct', [0.35, 0.6, 0.01]),
        A11: label('Annual household income required'),
        B11: target('=B7*12/B8', 'usd'),
        A12: label('New households'),
        B12: target('=B3/B5', 'int'),
        A13: label('New renter households'),
        B13: target('=B12*B6', 'int'),
        A14: label('Renter households that qualify'),
        B14: target('=B13*B9', 'int'),
        A15: total('Qualified renter households per year'),
        B15: target('=B14/B4', 'int'),
        A17: note('Illustrative figures for teaching, not real market data.'),
      },
      { A: 430, B: 120 },
    ),
  ],
};

export const ITEMS = categoryItems('market-analysis', [
  {
    id: 'market-analysis-drivers-flashcard-households',
    type: 'flashcard',
    level: 1,
    topic: 'market-analysis-drivers',
    verifiedAsOf: CHECKED,
    sourceUrl: CENSUS_HOUSEHOLD,
    title: 'Households, not people',
    prompt: 'What is a household in census terms, and why do apartment analysts watch household formation rather than population growth? (U.S. Census Bureau definition, checked December 2026.)',
    tags: ['households', 'household formation', 'population', 'census'],
    estMinutes: 0.5,
    answer:
      'The Census Bureau defines a household as all the people who occupy a housing unit. Each household occupies one home, so demand for units follows the number of households, not the number of people. New households = population growth / average household size, but household size moves too: when young adults move out of their parents’ homes or more people live alone, households form with no population growth at all, and when people double up, population can grow with few new households.',
    explanation: 'A demand study that stops at population growth skips the step that actually turns people into units. State the household size you assume and where it came from.',
  },
  {
    id: 'market-analysis-drivers-flashcard-capture-penetration',
    type: 'flashcard',
    level: 1,
    topic: 'market-analysis-drivers',
    title: 'Capture rate vs. penetration rate',
    prompt: 'What is the difference between a capture rate and a penetration rate in a housing demand study?',
    tags: ['capture rate', 'penetration rate', 'demand'],
    estMinutes: 0.5,
    answer:
      'Capture rate = the subject’s units / the qualified demand in the market area: the share of qualified households the subject alone must win. Penetration rate = (the subject’s units + competing new units) / the same qualified demand: the share that all the new supply together must win. A modest capture rate can hide a high penetration rate when a lot of competing supply is coming.',
    explanation: 'Both are tests of realism. If the new projects together need an implausible share of the households who can afford them, someone’s lease-up will be slow, and it may be yours.',
  },
  {
    id: 'market-analysis-drivers-mcq-household-size',
    type: 'mcq',
    level: 1,
    topic: 'market-analysis-drivers',
    title: 'Flat population, smaller households',
    prompt:
      'In a North Park market area (illustrative), population was flat at about {pop|int} over five years, but average household size fell from {hh_then|num2} to {hh_now|num2} persons. Assume everyone lives in households (ignore group quarters such as dorms and barracks). What happened to the number of households, and what does it mean for apartment demand?',
    tags: ['households', 'household size', 'population'],
    estMinutes: 1.5,
    hints: ['Households = population / average household size. What happens to the result when the divisor falls?'],
    vars: [
      { name: 'pop', min: 60000, max: 90000, step: 5000, format: 'int' },
      { name: 'hh_then', min: 2.4, max: 2.6, step: 0.05, format: 'num2' },
      { name: 'hh_now', min: 2.2, max: 2.35, step: 0.05, format: 'num2' },
    ],
    correct: { text: 'Households rose: the same people now live in more, smaller households, so more homes are needed even with no population growth.' },
    distractors: [
      { text: 'Households were flat, because population was flat, so there is no new demand.', why: 'Homes are occupied by households, not people. With smaller households the same population needs more homes.', category: 'concept' },
      { text: 'Households fell, because each household now holds fewer people.', why: 'Fewer people per household means MORE households for the same population: households = population / household size.', category: 'sign' },
      { text: 'Nothing can be said without knowing the renter share.', why: 'The renter share tells you how the new households split between renting and owning. The number of households is known from population and household size alone.', category: 'concept' },
    ],
    explanation:
      'Households went from about {=pop/hh_then|int} to about {=pop/hh_now|int}, roughly {=pop/hh_now-pop/hh_then|int} more homes needed with no population growth. Falling household size is a demand driver in its own right; rising household size (doubling up when rents are high) works the other way.',
  },
  {
    id: 'market-analysis-drivers-estimate-required-income',
    type: 'estimate',
    level: 1,
    topic: 'market-analysis-drivers',
    verifiedAsOf: CHECKED,
    sourceUrl: CENSUS_BURDEN,
    title: 'Estimate the income a rent requires',
    prompt: `${BURDEN}. A new one-bedroom in Carlsbad will rent for {rent|usd} a month (illustrative). Using {share|pct} of gross income as the screen, estimate the annual household income needed to rent it without being cost burdened, then work it out.`,
    tags: ['affordability', 'income', 'cost burden', 'mental math'],
    estMinutes: 1.5,
    hints: ['Turn the rent into a year first, then ask what income that is 30% of.'],
    vars: [
      { name: 'rent', min: 2200, max: 3200, step: 25, format: 'usd' },
      { name: 'share', formula: '=0.3', format: 'pct' },
    ],
    answer: '=rent*12/share',
    format: 'usd',
    ballpark: 0.1,
    mistakes: [
      { formula: '=rent/share', label: 'That is a MONTHLY income. Income is usually quoted per year: multiply the rent by 12 first.', category: 'units' },
      { formula: '=rent*12*share', label: 'Rent is {share|pct} OF income, so income = annual rent / {share|pct}. Divide, do not multiply.', category: 'concept' },
    ],
    shortcut: 'Annual rent divided by 30% is the monthly rent x 12 / 0.3, which is the monthly rent x 40. So $2,500 a month needs about $100,000 a year.',
    explanation:
      '{rent|usd} x 12 = {=rent*12|usd} a year; divided by {share|pct}, {=rent*12/share|usd}. Compare that with the incomes of renter households in the market area to see how many can afford the subject: that share is the income-qualified link in the demand chain.',
  },
  {
    id: 'market-analysis-drivers-estimate-office-demand',
    type: 'estimate',
    level: 1,
    topic: 'market-analysis-drivers',
    title: 'Estimate office demand from job growth',
    prompt:
      'A forecast for the Kearny Mesa office market (illustrative) expects {jobs|int} new jobs over the next three years. You assume {sh|pct} of them are in office-using work and that each office worker takes {sf|int} SF. Estimate the new office demand in square feet, then work it out.',
    tags: ['office demand', 'space per worker', 'employment', 'mental math'],
    estMinutes: 1.5,
    hints: ['Not every new job needs an office. Find the office workers first, then give each one space.'],
    vars: [
      { name: 'jobs', min: 4000, max: 9000, step: 250, format: 'int' },
      { name: 'sh', min: 0.25, max: 0.4, step: 0.01, format: 'pct' },
      { name: 'sf', min: 150, max: 250, step: 10, format: 'int' },
    ],
    answer: '=jobs*sh*sf',
    format: 'int',
    unit: 'SF',
    ballpark: 0.15,
    mistakes: [
      { formula: '=jobs*sf', label: 'Only office-using jobs need office space: multiply by the {sh|pct} share first.', category: 'omitted' },
      { formula: '=jobs/sh*sf', label: 'The office workers are {sh|pct} OF the new jobs: multiply by the share, do not divide.', category: 'concept' },
    ],
    shortcut: 'Round the share to a simple fraction (about a third, about a quarter) and the space per worker to a round hundred or two. Office workers first, then multiply by the space each one takes.',
    explanation:
      '{jobs|int} x {sh|pct} = {=jobs*sh|int} office workers; x {sf|int} SF = {=jobs*sh*sf|int} SF. Space per worker is the weakest link: it has to be sourced for the market and the tenant type, and it has moved with hybrid work, so test a lower figure too.',
  },
  {
    id: 'market-analysis-drivers-grid-demand-chain',
    type: 'grid',
    level: 1,
    topic: 'market-analysis-drivers',
    title: 'Demand chain: jobs to the subject’s share',
    prompt:
      'Turn a three-year job forecast for Kearny Mesa into demand for a new apartment project (illustrative figures). For each year: new households (jobs / jobs per household), new renter households, income-qualified renters and the units the subject can capture. Then total each row and work out the units the subject can capture per month on average over the three years.',
    tags: ['demand chain', 'households', 'capture rate', 'SUM'],
    estMinutes: 6,
    hints: [
      'Every link multiplies or divides by one assumption in B3 to B6. Those cells must stay put when you fill right.',
      'A household often has more than one worker, so you DIVIDE jobs by jobs per household.',
      '2027 households: =C9/$B$3. The monthly figure spreads the three-year total over 36 months.',
    ],
    workbook: CHAIN,
    mistakes: [
      { label: 'Jobs per household is above 1 because many households have more than one worker: divide jobs by it, do not multiply.', category: 'concept', cells: { C10: '=C9*$B$3', D10: '=D9*$B$3', E10: '=E9*$B$3' } },
      { label: 'The renter share applies to HOUSEHOLDS, not to jobs. Convert jobs to households first.', category: 'wrong-base', cells: { C11: '=C9*$B$4', D11: '=D9*$B$4', E11: '=E9*$B$4' } },
      { label: 'The capture rate is a share of the INCOME-QUALIFIED renters. Applying it to all renters counts households who cannot afford the rent.', category: 'omitted', cells: { C13: '=C11*$B$6', D13: '=D11*$B$6', E13: '=E11*$B$6' } },
      { label: 'The total covers three years: divide by 36 months, not 12.', category: 'timing', cells: { B15: '=F13/12' } },
    ],
    explanation:
      'Each link narrows the demand: households, then renters, then renters who can afford the rent, then the share the subject can realistically win. Every assumption needs a source and a stated confidence. The monthly figure is the number to set against the pace you expect in lease-up.',
  },
  {
    id: 'market-analysis-drivers-errorhunt-population-chain',
    type: 'errorhunt',
    level: 1,
    topic: 'market-analysis-drivers',
    verifiedAsOf: CHECKED,
    sourceUrl: CENSUS_BURDEN,
    title: 'Fix the population demand sheet',
    prompt: `A colleague turned Chula Vista population growth into qualified renter demand (illustrative figures). The rules: households = population growth / average household size; renters = households x renter share; qualified = renters x the share earning at least the required income; the required income is the annual rent / the rent-to-income limit. ${BURDEN}. Three cells are wrong. Find them and fix them.`,
    tags: ['households', 'affordability', 'renter share', 'error hunt'],
    estMinutes: 5,
    hints: ['Check the units of the income line: is it a year or a month?', 'Follow the chain down one line at a time: does each line start from the line above it?'],
    workbook: POPULATION,
    bugs: [
      { label: 'The required income compares a MONTHLY rent with an annual income. Annualise the rent: =B7*12/B8.', category: 'units', cells: { B11: '=B7/B8' } },
      { label: 'Population is multiplied by household size. Each household holds several people, so divide: =B3/B5.', category: 'concept', cells: { B12: '=B3*B5' } },
      { label: 'The qualified share is applied to ALL new households, skipping the renter share. Start from the renter households: =B13*B9.', category: 'omitted', cells: { B14: '=B12*B9' } },
    ],
    explanation:
      'Each bug distorts a different link: one makes the rent look affordable to almost everyone, one multiplies households instead of dividing, and one counts buyers as renters. A demand chain is only as good as its weakest link, so check each line against the one above it.',
  },
  {
    id: 'market-analysis-drivers-formula-penetration',
    type: 'formula',
    level: 1,
    topic: 'market-analysis-drivers',
    title: 'Penetration rate in one formula',
    prompt:
      'A 220-unit project in Otay Mesa competes with other new projects now under construction (illustrative figures). Write one formula for the penetration rate: the share of income-qualified renter households that the subject and the competing new units together must win.',
    tags: ['penetration rate', 'capture rate', 'qualified demand'],
    estMinutes: 1.5,
    hints: ['Penetration counts ALL the new supply, not just the subject.', 'Divide by the households who can afford the rent, not by every renter household.'],
    workbook: {
      sheets: [
        sheet(
          'Penetration',
          {
            A1: title('Penetration rate: Otay Mesa (illustrative)'),
            A3: label('Subject units'),
            B3: input(220, 'int', [150, 300, 10]),
            A4: label('Competing new units under construction'),
            B4: input(900, 'int', [500, 1200, 50]),
            A5: label('All renter households in the market area'),
            B5: input(28000, 'int', [22000, 34000, 500]),
            A6: label('Income-qualified renter households'),
            B6: input(9500, 'int', [7000, 12000, 250]),
            A8: label('Penetration rate'),
            B8: target('=(B3+B4)/B6', 'pct1'),
          },
          { A: 330, B: 120 },
        ),
      ],
    },
    mistakes: [
      { label: 'That is the capture rate: the subject alone. Penetration adds the competing new units.', category: 'concept', cells: { B8: '=B3/B6' } },
      { label: 'Measure against the households who can afford the rent, not every renter household.', category: 'wrong-base', cells: { B8: '=(B3+B4)/B5' } },
      { label: 'Penetration includes the subject as well as the competitors: add B3 to B4.', category: 'omitted', cells: { B8: '=B4/B6' } },
    ],
    explanation:
      'Penetration rate = (subject + competing new units) / qualified renter households. It asks whether the market can absorb all the new supply at once. Dividing by all renters makes it look small by counting households who cannot afford the rents.',
  },
  {
    id: 'market-analysis-drivers-order-demand-chain',
    type: 'order',
    level: 1,
    topic: 'market-analysis-drivers',
    title: 'The steps of a housing demand chain',
    prompt: 'Put the steps of a jobs-based apartment demand estimate in order, from the first number you need to the last.',
    tags: ['demand chain', 'households', 'capture rate'],
    estMinutes: 1,
    lines: [
      'Forecast job growth in the market area',
      'Convert new jobs to new households (divide by jobs per household)',
      'Keep the share of new households that rent',
      'Keep the renters whose income qualifies for the subject’s rent',
      'Apply a capture rate for the subject’s share of qualified renters',
    ],
    trap: 'Applying the capture rate before the income screen, so the subject is credited with households who cannot afford it.',
    explanation:
      'Each step narrows the number before it: people working, then homes, then rented homes, then renters who can pay this rent, then the share one project can win. Done in this order, each assumption applies to the right base.',
  },
]);
