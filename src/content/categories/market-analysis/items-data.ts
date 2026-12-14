/**
 * Market Analysis: data sources (subtopic market-analysis-data).
 * What each public source publishes was checked on the source's own site on the date in CHECKED
 * (section 11 of BUILD_SPEC.md lists each page and what it says). Questions that state such a fact carry
 * verifiedAsOf and sourceUrl. Every market figure (households, incomes, rents, absorption) is illustrative.
 * Commercial databases (CoStar and others) are described only in general terms: their own pages refused
 * automated fetches, so no definition or method is attributed to any provider.
 */
import { categoryItems } from '../define';

const CHECKED = '2026-12-14';
const ACS_ESTIMATES = 'https://www.census.gov/programs-surveys/acs/guidance/estimates.html';
const ACS_COMPARING = 'https://www.census.gov/programs-surveys/acs/guidance/comparing-acs-data.html';
const ACS_VS_CENSUS = 'https://www.census.gov/programs-surveys/acs/about/acs-and-census.html';
const BLS_QCEW = 'https://www.bls.gov/cew/';

export const ITEMS = categoryItems('market-analysis', [
  {
    id: 'market-analysis-data-flashcard-census-vs-acs',
    type: 'flashcard',
    level: 1,
    topic: 'market-analysis-data',
    verifiedAsOf: CHECKED,
    sourceUrl: ACS_VS_CENSUS,
    title: 'Decennial census vs. American Community Survey',
    prompt: 'How do the decennial census and the American Community Survey (ACS) differ, and which one gives you renter incomes for a market study? (U.S. Census Bureau, checked December 2026.)',
    tags: ['census', 'ACS', 'data sources', 'households'],
    estMinutes: 0.5,
    answer:
      'The decennial census is conducted every ten years and counts every person; it asks a short set of questions (such as age, sex, race, Hispanic origin and whether the home is owned or rented). The ACS is conducted every month, every year, and is sent to a sample of addresses (about 3.5 million); it asks about topics the census does not, such as education, employment, internet access and transportation, and its questions also cover income, rent and where people lived a year ago. It gives current information every year. Incomes, rents paid and moves come from the ACS, so they are estimates from a sample, not counts.',
    explanation: 'Use the census for an exact count at a point in time, and the ACS for characteristics of the people and homes in your market area. Because the ACS is a sample, every ACS figure comes with a margin of error.',
  },
  {
    id: 'market-analysis-data-flashcard-bls-employment',
    type: 'flashcard',
    level: 1,
    topic: 'market-analysis-data',
    verifiedAsOf: CHECKED,
    sourceUrl: BLS_QCEW,
    title: 'Three BLS employment programs',
    prompt: 'The Bureau of Labor Statistics publishes local employment data through several programs. What do CES (State and Metro Area), QCEW and LAUS each give a market analyst? (bls.gov, checked December 2026.)',
    tags: ['BLS', 'employment', 'QCEW', 'CES', 'LAUS', 'data sources'],
    estMinutes: 0.5,
    answer:
      'CES State and Metro Area: monthly estimates of jobs on nonfarm payrolls by industry, for states and metropolitan areas, from a survey of a sample of businesses and government agencies. QCEW: a quarterly count of employment and wages reported by employers, covering more than 95% of U.S. jobs, by industry, at county, metro area, state and national level. LAUS: monthly and annual labour force, employment and unemployment counted where people LIVE, for states, counties, metro areas and many cities.',
    explanation:
      'For job growth by industry, CES is the timely monthly read and QCEW is the near-complete count (by county as well as metro area). LAUS measures residents, not jobs located in the area, so it answers a different question: how many local people are working or looking for work. The CES and LAUS pages are bls.gov/sae and bls.gov/lau.',
  },
  {
    id: 'market-analysis-data-mcq-margin-of-error',
    type: 'mcq',
    level: 1,
    topic: 'market-analysis-data',
    verifiedAsOf: CHECKED,
    sourceUrl: ACS_COMPARING,
    title: 'Reading an ACS margin of error',
    prompt:
      'A demand study for a North Park project quotes an ACS 5-year estimate for the census tracts around the site: {est|int} renter households with incomes above the subject’s required income, margin of error ± {moe|int} (illustrative figures). The Census Bureau publishes a margin of error with every ACS estimate (checked December 2026). How should the study use the figure?',
    tags: ['ACS', 'margin of error', 'small areas', 'data sources'],
    estMinutes: 1.5,
    hints: ['A survey estimate is the middle of a range, not a count.', 'Ask what the demand chain would say at each end of the range.'],
    vars: [
      { name: 'est', min: 1400, max: 2400, step: 50, format: 'int' },
      { name: 'moe', min: 250, max: 450, step: 10, format: 'int' },
    ],
    correct: { text: 'As a range of roughly {=est-moe|int} to {=est+moe|int}: run the demand and capture rates at the low end too, and state the margin beside the estimate. The ACS margin is at 90% confidence, so the true figure can still fall outside the range.' },
    distractors: [
      { text: 'As exactly {est|int} households: the margin of error only matters for national figures.', why: 'The ACS is a sample. Margins are widest for small areas like a few tracts, which is exactly where a project study works.', category: 'concept' },
      { text: 'Switch to the 1-year estimate for the same tracts: it is more current, so it is more precise.', why: 'The 1-year estimates are published only for areas of 65,000 people or more, and they are the least reliable. For a few tracts the 5-year estimate is the right one.', category: 'concept' },
      { text: 'As {=est-moe|int}: the margin of error is the amount by which the estimate is too high.', why: 'The margin runs both ways. The true figure could be above the estimate as well as below it.', category: 'sign' },
    ],
    explanation:
      'The estimate is the centre of a range: {=est-moe|int} to {=est+moe|int} here, a spread of {=2*moe/est|pct} of the estimate. A capture rate computed on {est|int} households looks {=est/(est-moe)-1|pct} better than one computed on the low end, so show both. The Census Bureau also warns against comparing a 1-year estimate with a 5-year one, or two 5-year estimates whose periods overlap.',
  },
  {
    id: 'market-analysis-data-mcq-which-employment-source',
    type: 'mcq',
    level: 1,
    topic: 'market-analysis-data',
    verifiedAsOf: CHECKED,
    sourceUrl: BLS_QCEW,
    title: 'Which source for jobs by industry in the county?',
    prompt:
      'An office developer asks for the most complete count of jobs by industry in San Diego County, with average wages, to see which office-using sectors have grown. Timeliness matters less than completeness. Which source fits best? (bls.gov, checked December 2026.)',
    tags: ['BLS', 'QCEW', 'employment', 'data sources'],
    estMinutes: 1.5,
    hints: ['One program counts the jobs employers report, rather than estimating from a sample.'],
    correct: { text: 'The BLS Quarterly Census of Employment and Wages (QCEW): employer-reported jobs and wages by industry, covering more than 95% of U.S. jobs, published by county.' },
    distractors: [
      { text: 'The BLS Local Area Unemployment Statistics (LAUS).', why: 'LAUS counts employed and unemployed RESIDENTS by where they live. It does not break jobs located in the county down by industry.', category: 'concept' },
      { text: 'The 2020 decennial census.', why: 'The decennial census counts people with a short set of questions; it does not report jobs by industry, and it is years out of date.', category: 'concept' },
      { text: 'The jobs figure in a brokerage’s quarterly office report.', why: 'A broker report is a useful read of the market, but it is marketing material quoting someone else’s data. Go to the primary source and cite it.', category: 'concept' },
    ],
    explanation:
      'QCEW is a count, not a survey estimate, and it has the industry and county detail the question asks for. The monthly CES State and Metro Area estimates are the timelier read of the same trend; use them to update a QCEW baseline, and say which one each number came from.',
  },
  {
    id: 'market-analysis-data-judgment-small-area-income',
    type: 'judgment',
    level: 1,
    topic: 'market-analysis-data',
    verifiedAsOf: CHECKED,
    sourceUrl: ACS_ESTIMATES,
    title: 'Income data for a small trade area',
    prompt:
      'You need the income distribution of renter households in a trade area of {tracts} census tracts around an Otay Mesa site, about {pop|int} people in all (illustrative). The Census Bureau publishes ACS 1-year estimates only for areas of 65,000 people or more; 5-year estimates cover all areas, have the largest samples and are the most reliable, but are the least current (checked December 2026). Which source would you use, and what would you caveat?',
    tags: ['ACS', '1-year vs 5-year', 'small areas', 'income', 'data sources'],
    estMinutes: 2,
    vars: [
      { name: 'tracts', choices: [4, 5, 6] },
      { name: 'pop', min: 18000, max: 32000, step: 1000, format: 'int' },
    ],
    options: [
      {
        text: 'The ACS 5-year estimates for the tracts, quoted with their margins of error, and cross-checked against the 1-year estimate for the City of San Diego to see whether incomes have moved since the 5-year period.',
        rating: 'best',
        why: 'The 5-year data is the only ACS series published for an area this small and the most reliable. The 1-year city figure is a currency check, not a substitute, and the margins show how much to trust each tract.',
      },
      {
        text: 'The ACS 1-year estimate for San Diego County, caveated that the county is a much larger and different area.',
        rating: 'acceptable',
        why: 'Current and honest about its limits, but the county’s incomes may be nothing like the trade area’s. Use it as context beside the tract data, not instead of it.',
      },
      {
        text: 'The ACS 1-year estimates for the tracts themselves, because they are the most current.',
        rating: 'poor',
        why: 'They do not exist: 1-year estimates are published only for areas of 65,000 people or more. With about {pop|int} people, the trade area needs the 5-year data.',
        category: 'concept',
      },
      {
        text: 'The median income quoted in a brokerage’s offering memorandum for a nearby property, since it is already about the neighbourhood.',
        rating: 'poor',
        why: 'An offering memorandum is written to sell a building. Its figure has no stated source, geography or margin of error. Go to the primary data.',
        category: 'concept',
      },
    ],
    explanation:
      'Pick the source by geography first: for a few tracts the ACS 5-year estimates are the only option. Then state the limits: they describe a five-year period, not today, and each figure carries a margin of error that is wide for small areas. A current figure for a larger area can show the direction of change since.',
  },
  {
    id: 'market-analysis-data-judgment-rent-evidence',
    type: 'judgment',
    level: 1,
    topic: 'market-analysis-data',
    title: 'Where should the rent assumption come from?',
    prompt:
      'Your pro forma for a new UTC apartment building uses a one-bedroom rent of {rent|usd} a month (illustrative). The lender’s analyst asks where it came from. You have three things: a brokerage’s free quarterly report with an average asking rent for the submarket, a paid commercial database’s average for comparable buildings, and five comps whose leasing offices you called and toured this month. How do you support the number?',
    tags: ['rent comps', 'broker reports', 'commercial databases', 'shopping comps', 'data sources'],
    estMinutes: 2,
    vars: [{ name: 'rent', min: 2600, max: 3200, step: 25, format: 'usd' }],
    options: [
      {
        text: 'Lead with the five shopped comps, converted to effective rents and adjusted to the subject; show the database average as a cross-check and the broker report as context, each with its date and definitions.',
        rating: 'best',
        why: 'The shopped comps are the most specific and current evidence, including concessions that no published average shows. The other two sources confirm the level and are named for what they are.',
      },
      {
        text: 'Quote the commercial database’s average for comparable buildings, noting the date of the data and which buildings it includes.',
        rating: 'acceptable',
        why: 'A reasonable independent source, but its rents may be asking rents, may lag the market, and its set of buildings may not match your subject. Comps you have checked yourself are stronger.',
      },
      {
        text: 'Quote the broker report’s average asking rent: it is published research and covers the whole submarket.',
        rating: 'poor',
        why: 'A broker report is marketing with useful data in it. A submarket average of asking rents mixes old and new buildings and ignores concessions.',
        category: 'concept',
      },
      {
        text: 'Average the three figures so that no single source dominates.',
        rating: 'poor',
        why: 'Averaging sources with different definitions (asking vs. effective, submarket vs. comparable buildings) produces a number nobody measured. Weight evidence by how comparable and reliable it is.',
        category: 'concept',
      },
    ],
    explanation:
      'Every source has a use and a limit. Paid databases and broker reports give breadth; calling and touring comps gives the effective rent, the concessions, the condition and the unit mix that a published number hides. A defensible rent names its evidence, its date and its definitions.',
  },
  {
    id: 'market-analysis-data-docreview-broker-report',
    type: 'docreview',
    level: 1,
    topic: 'market-analysis-data',
    title: 'Read a broker’s market report critically',
    prompt:
      'A brokerage that is marketing an apartment building for sale has published this year-end report on Mission Valley apartments (fictional, illustrative figures). You want to use it in a market study. Flag every line that makes a claim the report’s own evidence does not support, or that leaves out something a buyer needs.',
    tags: ['broker reports', 'absorption', 'asking rent', 'pipeline', 'data sources'],
    estMinutes: 4,
    hints: [
      'Ask of each claim: what exactly was measured, and does it show what the sentence says?',
      'Compare the outlook with the appendix.',
    ],
    vars: [
      { name: 'inv', min: 14000, max: 20000, step: 250, format: 'int' },
      { name: 'vac', min: 0.055, max: 0.07, step: 0.001, format: 'pct1' },
      { name: 'vac_prev', formula: '=vac+0.004', format: 'pct1' },
      { name: 'gross', min: 3200, max: 4200, step: 50, format: 'int' },
      { name: 'growth', min: 0.035, max: 0.06, step: 0.001, format: 'pct1' },
      { name: 'weeks', choices: [4, 6, 8] },
      { name: 'pipe', min: 1400, max: 2400, step: 100, format: 'int' },
      { name: 'projects', choices: [5, 6, 7] },
    ],
    document: {
      kind: 'Brokerage market report',
      title: 'Mission Valley multifamily: year in review (fictional)',
      columns: ['Section', 'The report says'],
      lines: [
        { id: 'head-market', text: 'Market', cells: [''], heading: true },
        { id: 'inventory', text: 'Inventory', cells: ['{inv|int} units in properties of 50 or more units'] },
        { id: 'vacancy', text: 'Vacancy', cells: ['{vac|pct1} at year end, down from {vac_prev|pct1} a year earlier (vacant units ÷ inventory)'] },
        { id: 'absorption', text: 'Absorption', cells: ['Record absorption: {gross|int} units leased this year, the most in a decade'] },
        { id: 'rents', text: 'Rents', cells: ['Average asking rents rose {growth|pct1} this year, proof of strong renter demand'] },
        { id: 'concessions', text: 'Concessions', cells: ['Up to {weeks} weeks free on new leases at buildings in lease-up'] },
        { id: 'jobs', text: 'Employment', cells: ['Metro payroll jobs grew over the year (BLS State and Metro Area estimates)'] },
        { id: 'outlook', text: 'Outlook', cells: ['With no major new supply on the horizon, rents will keep rising in the year ahead'] },
        { id: 'head-appendix', text: 'Appendix', cells: [''], heading: true },
        { id: 'construction', text: 'Under construction', cells: ['{projects} projects, {pipe|int} units, delivering over the next two years'] },
        { id: 'method', text: 'Method', cells: ['Rents and vacancy from our own survey of properties; definitions in the glossary'] },
        { id: 'disclosure', text: 'Disclosure', cells: ['Prepared by the brokerage marketing a Mission Valley property for sale'] },
      ],
    },
    issues: [
      {
        lines: ['absorption'],
        label: 'Units LEASED is gross leasing: it counts every move, including renters moving between buildings. Absorption is the change in OCCUPIED units, which the report does not give; a fall in vacancy from {vac_prev|pct1} to {vac|pct1} suggests far less than {gross|int} units.',
        category: 'concept',
      },
      {
        lines: ['rents'],
        label: 'Asking rents are not what renters pay. With up to {weeks} weeks free on offer, effective rents may have risen much less, or not at all. Ask for effective rent growth.',
        category: 'concept',
      },
      {
        lines: ['outlook'],
        label: 'The report’s own appendix lists {pipe|int} units under construction, about {=pipe/inv|pct1} of inventory. An outlook that ignores the pipeline is not a forecast; test rents against the new supply.',
        category: 'omitted',
      },
    ],
    explanation:
      'Broker reports are free, quick and often well informed, but they are written by firms that earn fees from transactions, so read them as marketing with useful data in it. Check what each number measures (gross leasing vs. net absorption, asking vs. effective rent), whether the conclusions follow, and what is missing. The inventory, vacancy, concessions, employment source, pipeline list, method and disclosure lines are factual statements you can use with their definitions.',
  },
  {
    id: 'market-analysis-data-explain-shop-the-comps',
    type: 'explain',
    level: 1,
    topic: 'market-analysis-data',
    title: 'Why call and tour the comps?',
    prompt:
      'A paid commercial database already lists rents for the comparable buildings near your Kearny Mesa site. Your manager still wants you to call each leasing office and tour the best three. Explain why.',
    tags: ['shopping comps', 'commercial databases', 'effective rent', 'data sources'],
    estMinutes: 3,
    hints: ['What does a leasing agent tell you that a published rent does not?'],
    rubric: [
      'Published rents are usually asking rents; only the leasing office tells you current concessions, so you can work out the effective rent.',
      'Database figures can lag, and the provider’s coverage and definitions may not match your subject.',
      'A call or tour shows what the rent buys: unit size and mix, finishes, amenities, parking and fees, which the adjustment grid needs.',
      'It shows current conditions: occupancy, traffic, how fast units are leasing.',
      'Record who you spoke to and the date, so the evidence can be cited and refreshed.',
    ],
    model:
      'A database gives breadth, but its rents are often asking rents, may lag and follow the provider’s own definitions. Calling and touring tells you the concessions (so the effective rent), what each unit really offers for the adjustment grid, and how well the building is leasing now. Logged with names and dates, it is the most specific and current evidence a rent conclusion can rest on.',
    trap: 'Saying only “to check the database is right”. The point is the information no database has: concessions, condition, leasing pace and what the rent includes.',
  },
]);
