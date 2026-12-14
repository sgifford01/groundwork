/** Machine-checked data for market-analysis/BUILD_SPEC.md. After editing, run `npm run sync-specs`. All market figures are illustrative. */
import type { SpecData } from '../specs';

export const SPEC: SpecData = {
  examples: [
    {
      id: 'mkt-ex-vacancy-absorption',
      title: 'Vacancy rate and net absorption',
      concept:
        'Vacancy rate = vacant units / inventory. Net absorption = change in OCCUPIED units over a period. Deliveries add to inventory. Vacancy can rise even when absorption is positive, if deliveries are larger.',
      given: [
        { name: 'inventory_start', label: 'Inventory at start (units)', value: 8000, format: 'int' },
        { name: 'occupied_start', label: 'Occupied at start', value: 7480, format: 'int' },
        { name: 'deliveries', label: 'Units delivered in the period', value: 300, format: 'int' },
        { name: 'occupied_end', label: 'Occupied at end', value: 7640, format: 'int' },
      ],
      steps: [
        { name: 'vacancy_start', label: 'Vacancy at start', formula: '=(inventory_start-occupied_start)/inventory_start', format: 'pct1' },
        { name: 'net_absorption', label: 'Net absorption (units)', formula: '=occupied_end-occupied_start', format: 'int' },
        { name: 'inventory_end', label: 'Inventory at end', formula: '=inventory_start+deliveries', format: 'int' },
        { name: 'vacancy_end', label: 'Vacancy at end', formula: '=(inventory_end-occupied_end)/inventory_end', format: 'pct1' },
      ],
      note: 'Absorption of 160 units against 300 delivered: demand grew, and vacancy still rose.',
    },
    {
      id: 'mkt-ex-months-of-supply',
      title: 'Months to return to stabilised vacancy',
      concept:
        'Excess vacant units = vacant + pipeline - stabilised vacancy x (inventory + pipeline). Months = excess / monthly net absorption. A market is never absorbed to zero vacancy.',
      given: [
        { name: 'inventory', label: 'Existing inventory (units)', value: 8000, format: 'int' },
        { name: 'vacant', label: 'Vacant units', value: 560, format: 'int' },
        { name: 'pipeline', label: 'Under construction (units)', value: 450, format: 'int' },
        { name: 'stab', label: 'Stabilised vacancy', value: 0.05, format: 'pct' },
        { name: 'absorb', label: 'Net absorption per month', value: 40, format: 'int' },
      ],
      steps: [
        { name: 'vacant_after', label: 'Vacant after delivery', formula: '=vacant+pipeline', format: 'int' },
        { name: 'stab_units', label: 'Vacant units at stabilised vacancy', formula: '=stab*(inventory+pipeline)', format: 'num1' },
        { name: 'excess', label: 'Excess to absorb', formula: '=vacant_after-stab_units', format: 'num1' },
        { name: 'months', label: 'Months to stabilise', formula: '=excess/absorb', format: 'num1' },
      ],
    },
    {
      id: 'mkt-ex-effective-rent',
      title: 'Asking rent vs. effective rent',
      concept:
        'Concessions lower the rent actually collected. Effective rent = asking rent x paid months / lease months. Comps must be compared on effective rent.',
      given: [
        { name: 'asking', label: 'Asking rent per month', value: 2800, format: 'usd' },
        { name: 'lease_months', label: 'Lease term (months)', value: 13, format: 'int' },
        { name: 'free_months', label: 'Free months', value: 1, format: 'int' },
      ],
      steps: [
        { name: 'effective', label: 'Effective rent per month', formula: '=asking*(lease_months-free_months)/lease_months', format: 'usd' },
        { name: 'discount', label: 'Concession as a % of asking', formula: '=1-effective/asking', format: 'pct1' },
      ],
    },
    {
      id: 'mkt-ex-rent-comp',
      title: 'Adjusting one rent comp to the subject',
      concept:
        'Adjust the COMP toward the SUBJECT: adjustment = (subject - comp) x value per unit of the feature. Inferior comp → adjust up. Superior comp → adjust down.',
      given: [
        { name: 'comp_rent', label: 'Comp effective rent', value: 2650, format: 'usd' },
        { name: 'subject_sf', label: 'Subject size (SF)', value: 720, format: 'int' },
        { name: 'comp_sf', label: 'Comp size (SF)', value: 760, format: 'int' },
        { name: 'sf_value', label: 'Value of size ($/SF/month)', value: 1.5, format: 'usd2' },
        { name: 'subject_year', label: 'Subject year built', value: 2026, format: 'general' },
        { name: 'comp_year', label: 'Comp year built', value: 2019, format: 'general' },
        { name: 'year_value', label: 'Value of each year newer ($/month)', value: 15, format: 'usd' },
      ],
      steps: [
        { name: 'size_adj', label: 'Size adjustment', formula: '=(subject_sf-comp_sf)*sf_value', format: 'usd' },
        { name: 'age_adj', label: 'Age adjustment', formula: '=(subject_year-comp_year)*year_value', format: 'usd' },
        { name: 'adjusted', label: 'Adjusted comp rent', formula: '=comp_rent+size_adj+age_adj', format: 'usd' },
        { name: 'net_adj', label: 'Net adjustment as % of comp rent', formula: '=(adjusted-comp_rent)/comp_rent', format: 'pct1' },
      ],
      note: 'A comp needing large net or gross adjustments is a weak comp. Many practitioners distrust a comp once gross adjustments pass roughly a quarter of its rent; treat that as a rule of thumb, not a standard.',
    },
    {
      id: 'mkt-ex-jobs-to-demand',
      title: 'From job growth to apartment demand',
      concept:
        'A simple demand chain: new jobs → new households (jobs / jobs per household) → renter households (x renter share) → demand the subject can capture (x capture rate). Every link is an assumption to source and defend.',
      given: [
        { name: 'new_jobs', label: 'New jobs per year in the market area', value: 6000, format: 'int' },
        { name: 'jobs_per_hh', label: 'Jobs per household', value: 1.4, format: 'num2' },
        { name: 'renter_share', label: 'Share of households that rent', value: 0.48, format: 'pct' },
        { name: 'capture', label: 'Capture rate for the subject', value: 0.03, format: 'pct' },
      ],
      steps: [
        { name: 'households', label: 'New households', formula: '=new_jobs/jobs_per_hh', format: 'int' },
        { name: 'renters', label: 'New renter households', formula: '=households*renter_share', format: 'int' },
        { name: 'subject_demand', label: 'Units the subject can lease per year', formula: '=renters*capture', format: 'num1' },
      ],
    },
    {
      id: 'mkt-ex-affordability',
      title: 'Income needed to afford a rent',
      concept: 'A common screen is that rent should not exceed a stated share of gross income (30% is the usual convention). Required income = annual rent / share.',
      given: [
        { name: 'rent', label: 'Rent per month', value: 2800, format: 'usd' },
        { name: 'share', label: 'Maximum share of income on rent', value: 0.3, format: 'pct' },
        { name: 'median_income', label: 'Area median household income (illustrative)', value: 105000, format: 'usd' },
      ],
      steps: [
        { name: 'required_income', label: 'Income required', formula: '=rent*12/share', format: 'usd' },
        { name: 'vs_median', label: 'Required income as % of the median', formula: '=required_income/median_income', format: 'pct' },
        { name: 'affordable_rent', label: 'Rent the median household can afford', formula: '=median_income*share/12', format: 'usd' },
      ],
    },
    {
      id: 'mkt-ex-capture-rate',
      title: 'Capture and penetration rates',
      concept:
        'Capture rate = the subject’s units / qualified demand. Penetration rate = (subject + competing units) / qualified demand. High rates mean the project needs an unrealistic share of the market.',
      given: [
        { name: 'subject_units', label: 'Subject units', value: 250, format: 'int' },
        { name: 'competing_units', label: 'Competing new units', value: 900, format: 'int' },
        { name: 'qualified', label: 'Income-qualified renter households in the area', value: 9500, format: 'int' },
      ],
      steps: [
        { name: 'capture', label: 'Capture rate', formula: '=subject_units/qualified', format: 'pct1' },
        { name: 'penetration', label: 'Penetration rate', formula: '=(subject_units+competing_units)/qualified', format: 'pct1' },
      ],
    },
    {
      id: 'mkt-ex-sale-comp',
      title: 'Sale comp metrics',
      concept: 'Sale comps are compared on price per unit, price per SF and cap rate (NOI / price). State whether the NOI is trailing or forward and whether taxes are reassessed.',
      given: [
        { name: 'price', label: 'Sale price', value: 42000000, format: 'usd' },
        { name: 'units', label: 'Units', value: 120, format: 'int' },
        { name: 'net_sf', label: 'Net rentable area (SF)', value: 102000, format: 'int' },
        { name: 'noi', label: 'NOI at sale', value: 2100000, format: 'usd' },
      ],
      steps: [
        { name: 'per_unit', label: 'Price per unit', formula: '=price/units', format: 'usd' },
        { name: 'per_sf', label: 'Price per SF', formula: '=price/net_sf', format: 'usd' },
        { name: 'cap', label: 'Cap rate', formula: '=noi/price', format: 'pct2' },
      ],
    },
    {
      id: 'mkt-ex-value-from-comps',
      title: 'Reconciling a value from sale comps',
      concept: 'Apply the concluded cap rate to the subject’s NOI, and cross-check with price per unit. Two methods that disagree by more than about 10% need explaining.',
      given: [
        { name: 'subject_noi', label: 'Subject NOI', value: 1800000, format: 'usd' },
        { name: 'cap', label: 'Concluded cap rate', value: 0.0525, format: 'pct2' },
        { name: 'subject_units', label: 'Subject units', value: 96, format: 'int' },
        { name: 'comp_per_unit', label: 'Concluded price per unit', value: 345000, format: 'usd' },
      ],
      steps: [
        { name: 'by_cap', label: 'Value by cap rate', formula: '=subject_noi/cap', format: 'usd' },
        { name: 'by_unit', label: 'Value by price per unit', formula: '=subject_units*comp_per_unit', format: 'usd' },
        { name: 'gap', label: 'Difference between methods', formula: '=by_cap/by_unit-1', format: 'pct1' },
      ],
    },
    {
      id: 'mkt-ex-lease-up',
      title: 'Lease-up period for a new building',
      concept: 'Months to stabilise = (units at stabilised occupancy - pre-leased units) / units leased per month. Pace comes from comparable lease-ups, not from hope.',
      given: [
        { name: 'units', label: 'Units', value: 250, format: 'int' },
        { name: 'stab_occ', label: 'Stabilised occupancy', value: 0.95, format: 'pct' },
        { name: 'preleased', label: 'Pre-leased at opening', value: 30, format: 'int' },
        { name: 'pace', label: 'Net leases per month', value: 18, format: 'int' },
      ],
      steps: [
        { name: 'stab_units', label: 'Occupied units at stabilisation', formula: '=units*stab_occ', format: 'num1' },
        { name: 'to_lease', label: 'Units still to lease', formula: '=stab_units-preleased', format: 'num1' },
        { name: 'months', label: 'Months to stabilise', formula: '=to_lease/pace', format: 'num1' },
      ],
    },
    {
      id: 'mkt-ex-rent-growth',
      title: 'Compound annual rent growth',
      concept: 'CAGR = (end / start)^(1 / years) - 1. Never divide the total change by the number of years.',
      given: [
        { name: 'rent_then', label: 'Average rent five years ago', value: 2150, format: 'usd' },
        { name: 'rent_now', label: 'Average rent now', value: 2650, format: 'usd' },
        { name: 'years', label: 'Years', value: 5, format: 'int' },
      ],
      steps: [
        { name: 'cagr', label: 'Compound annual growth', formula: '=(rent_now/rent_then)^(1/years)-1', format: 'pct2' },
        { name: 'simple', label: 'TRAP: total change / years', formula: '=(rent_now/rent_then-1)/years', format: 'pct2' },
        { name: 'projected', label: 'Rent in 3 years at the CAGR', formula: '=rent_now*(1+cagr)^3', format: 'usd' },
      ],
    },
    {
      id: 'mkt-ex-pipeline',
      title: 'Pipeline pressure',
      concept: 'Two quick gauges of supply risk: pipeline as a share of inventory, and years of supply = pipeline / annual net absorption.',
      given: [
        { name: 'inventory', label: 'Inventory (units)', value: 8000, format: 'int' },
        { name: 'pipeline', label: 'Under construction (units)', value: 600, format: 'int' },
        { name: 'annual_absorption', label: 'Trailing annual net absorption', value: 480, format: 'int' },
      ],
      steps: [
        { name: 'pipeline_share', label: 'Pipeline as % of inventory', formula: '=pipeline/inventory', format: 'pct1' },
        { name: 'years_of_supply', label: 'Years of supply', formula: '=pipeline/annual_absorption', format: 'num2' },
      ],
    },
    {
      id: 'mkt-ex-hold-vacancy',
      title: 'Net absorption needed to hold vacancy flat',
      concept:
        'New units add to inventory, units removed (demolished or converted, empty when removed) take away from it. To keep the vacancy rate unchanged, occupied stock must grow by the net new supply x (1 - vacancy). Anything less and vacancy rises, even with positive absorption.',
      given: [
        { name: 'deliveries', label: 'Units delivered in the year', value: 500, format: 'int' },
        { name: 'removed', label: 'Units removed (empty when removed)', value: 100, format: 'int' },
        { name: 'vacancy', label: 'Vacancy rate to hold', value: 0.06, format: 'pct1' },
      ],
      steps: [
        { name: 'net_supply', label: 'Net new supply', formula: '=deliveries-removed', format: 'int' },
        { name: 'needed', label: 'Net absorption needed', formula: '=net_supply*(1-vacancy)', format: 'int' },
      ],
    },
    {
      id: 'mkt-ex-population-households',
      title: 'From population growth to qualified renter households',
      concept:
        'Housing is occupied by households, not people: new households = population growth / average household size. Then keep the share that rents and the share whose income qualifies for the rent (income required = rent x 12 / the rent-to-income limit).',
      given: [
        { name: 'pop_growth', label: 'Population growth over five years', value: 15000, format: 'int' },
        { name: 'hh_size', label: 'Average household size (persons)', value: 3, format: 'num1' },
        { name: 'renter_share', label: 'Share of new households that rent', value: 0.45, format: 'pct' },
        { name: 'rent', label: 'Target rent per month', value: 2600, format: 'usd' },
        { name: 'limit', label: 'Rent-to-income limit', value: 0.3, format: 'pct' },
        { name: 'qualify', label: 'Share of renters earning at least the income required', value: 0.5, format: 'pct' },
      ],
      steps: [
        { name: 'income_required', label: 'Annual income required', formula: '=rent*12/limit', format: 'usd' },
        { name: 'households', label: 'New households', formula: '=pop_growth/hh_size', format: 'int' },
        { name: 'renters', label: 'New renter households', formula: '=households*renter_share', format: 'int' },
        { name: 'qualified', label: 'Renter households that qualify', formula: '=renters*qualify', format: 'int' },
        { name: 'per_year', label: 'Qualified renter households per year', formula: '=qualified/5', format: 'int' },
      ],
    },
    {
      id: 'mkt-ex-office-demand',
      title: 'Office demand from job growth',
      concept:
        'Office demand = new jobs x the share of them in office-using work x space per office worker. Space per worker is an assumption that has to be sourced, and it changes with hybrid work.',
      given: [
        { name: 'new_jobs', label: 'New jobs in the market area', value: 6000, format: 'int' },
        { name: 'office_share', label: 'Share of new jobs that use office space', value: 0.32, format: 'pct' },
        { name: 'sf_per_worker', label: 'Office space per worker (SF)', value: 180, format: 'int' },
      ],
      steps: [
        { name: 'office_jobs', label: 'New office workers', formula: '=new_jobs*office_share', format: 'int' },
        { name: 'demand_sf', label: 'Office demand (SF)', formula: '=office_jobs*sf_per_worker', format: 'int' },
      ],
    },
    {
      id: 'mkt-ex-paired-comps',
      title: 'Deriving an adjustment from a paired comparison',
      concept:
        'Two comps that differ in one feature price that feature. Take the rent gap, remove the part explained by any other difference (here size), and what is left is the implied value of the feature. Derive it from several pairs and check how far they spread.',
      given: [
        { name: 'rent_with', label: 'Rent of the unit WITH in-unit laundry', value: 2640, format: 'usd' },
        { name: 'sf_with', label: 'Its size (SF)', value: 720, format: 'int' },
        { name: 'rent_without', label: 'Rent of the unit WITHOUT in-unit laundry', value: 2520, format: 'usd' },
        { name: 'sf_without', label: 'Its size (SF)', value: 700, format: 'int' },
        { name: 'sf_value', label: 'Value of size ($/SF/month)', value: 1.5, format: 'usd2' },
      ],
      steps: [
        { name: 'raw_gap', label: 'Raw rent gap', formula: '=rent_with-rent_without', format: 'usd' },
        { name: 'size_part', label: 'Part of the gap explained by size', formula: '=(sf_with-sf_without)*sf_value', format: 'usd' },
        { name: 'feature_value', label: 'Implied value of in-unit laundry', formula: '=raw_gap-size_part', format: 'usd' },
      ],
    },
    {
      id: 'mkt-ex-rent-per-sf',
      title: 'Rent per SF falls as units get larger',
      concept:
        'The kitchen and bathroom cost the same whatever the size of the unit, so each extra square foot adds less rent than the average. Adjust for size at a marginal value per SF; never scale a comp’s rent by its average rent per SF.',
      given: [
        { name: 'comp_rent', label: 'Comp one-bedroom rent', value: 2450, format: 'usd' },
        { name: 'comp_sf', label: 'Comp size (SF)', value: 650, format: 'int' },
        { name: 'subject_sf', label: 'Subject size (SF)', value: 800, format: 'int' },
        { name: 'marginal', label: 'Value of each extra SF ($/month)', value: 1.5, format: 'usd2' },
      ],
      steps: [
        { name: 'comp_per_sf', label: 'Comp rent per SF', formula: '=comp_rent/comp_sf', format: 'usd2' },
        { name: 'by_marginal', label: 'Subject rent: marginal value of size', formula: '=comp_rent+(subject_sf-comp_sf)*marginal', format: 'usd' },
        { name: 'subject_per_sf', label: 'Subject rent per SF', formula: '=by_marginal/subject_sf', format: 'usd2' },
        { name: 'by_average', label: 'TRAP: comp rent per SF x subject size', formula: '=comp_per_sf*subject_sf', format: 'usd' },
      ],
    },
    {
      id: 'mkt-ex-weighted-reconciliation',
      title: 'Weighted reconciliation of adjusted comps',
      concept:
        'Do not average adjusted comps blindly. Give the most weight to the comp that needed the smallest gross adjustments (the most similar), state the weights, and compare the result with the simple average.',
      given: [
        { name: 'adj_a', label: 'Comp A adjusted rent (smallest adjustments)', value: 2710, format: 'usd' },
        { name: 'adj_b', label: 'Comp B adjusted rent', value: 2655, format: 'usd' },
        { name: 'adj_c', label: 'Comp C adjusted rent (largest adjustments)', value: 2780, format: 'usd' },
        { name: 'weight_a', label: 'Weight on comp A', value: 0.5, format: 'pct' },
        { name: 'weight_b', label: 'Weight on comp B', value: 0.3, format: 'pct' },
        { name: 'weight_c', label: 'Weight on comp C', value: 0.2, format: 'pct' },
      ],
      steps: [
        { name: 'weighted', label: 'Weighted conclusion', formula: '=adj_a*weight_a+adj_b*weight_b+adj_c*weight_c', format: 'usd' },
        { name: 'simple', label: 'Simple average, for comparison', formula: '=(adj_a+adj_b+adj_c)/3', format: 'usd' },
        { name: 'gap', label: 'Weighted less simple', formula: '=weighted-simple', format: 'usd' },
      ],
    },
    {
      id: 'mkt-ex-reassessed-cap',
      title: 'Restating a sale comp’s cap rate for reassessed taxes',
      concept:
        'A seller’s trailing NOI carries the seller’s property tax. Where a sale resets the assessed value (in California the assessor reassesses to current fair market value on a change in ownership), add back the old tax and deduct the tax at the sale price before using the cap rate. The tax rate here is illustrative.',
      given: [
        { name: 'price', label: 'Sale price', value: 36000000, format: 'usd' },
        { name: 'noi', label: 'Trailing NOI (on the seller’s old taxes)', value: 1800000, format: 'usd' },
        { name: 'old_tax', label: 'Old property tax', value: 160000, format: 'usd' },
        { name: 'tax_rate', label: 'Tax rate on the price (illustrative)', value: 0.011, format: 'pct2' },
      ],
      steps: [
        { name: 'reported', label: 'Reported cap rate', formula: '=noi/price', format: 'pct2' },
        { name: 'new_tax', label: 'New tax at the sale price', formula: '=price*tax_rate', format: 'usd' },
        { name: 'restated_noi', label: 'NOI with taxes reassessed', formula: '=noi+old_tax-new_tax', format: 'usd' },
        { name: 'restated_cap', label: 'Restated cap rate', formula: '=restated_noi/price', format: 'pct2' },
      ],
    },
    {
      id: 'mkt-ex-weighted-pipeline',
      title: 'Probability-weighted pipeline',
      concept:
        'Weight each pipeline project by a probability for its stage (under construction, approved, proposed): the analyst’s stated judgement, not a standard. Weighted pipeline = SUMPRODUCT(units, probabilities); years of supply = weighted pipeline / annual net absorption.',
      given: [
        { name: 'under_construction', label: 'Units under construction', value: 580, format: 'int' },
        { name: 'approved', label: 'Units approved, not started', value: 320, format: 'int' },
        { name: 'proposed', label: 'Units proposed', value: 640, format: 'int' },
        { name: 'prob_approved', label: 'Probability for approved projects', value: 0.5, format: 'pct' },
        { name: 'prob_proposed', label: 'Probability for proposed projects', value: 0.2, format: 'pct' },
        { name: 'annual_absorption', label: 'Trailing annual net absorption', value: 520, format: 'int' },
      ],
      steps: [
        { name: 'full_list', label: 'Full pipeline list', formula: '=under_construction+approved+proposed', format: 'int' },
        { name: 'weighted', label: 'Probability-weighted pipeline', formula: '=under_construction+approved*prob_approved+proposed*prob_proposed', format: 'int' },
        { name: 'years', label: 'Years of supply', formula: '=weighted/annual_absorption', format: 'num2' },
      ],
    },
    {
      id: 'mkt-ex-comp-pace',
      title: 'Lease-up pace from comparable buildings',
      concept:
        'A comparable building’s pace is what it leased after opening: (occupied later - pre-leased at opening) / months. Average the comps’ paces, then months for the subject = (units x stabilised occupancy - its pre-leases) / pace. Adjust the pace for competing deliveries and concessions before relying on it.',
      given: [
        { name: 'pre_a', label: 'Comp A pre-leased at opening', value: 20, format: 'int' },
        { name: 'occ_a', label: 'Comp A occupied later', value: 220, format: 'int' },
        { name: 'months_a', label: 'Comp A months', value: 12, format: 'int' },
        { name: 'pre_b', label: 'Comp B pre-leased at opening', value: 35, format: 'int' },
        { name: 'occ_b', label: 'Comp B occupied later', value: 170, format: 'int' },
        { name: 'months_b', label: 'Comp B months', value: 9, format: 'int' },
        { name: 'units', label: 'Subject units', value: 240, format: 'int' },
        { name: 'pre', label: 'Subject pre-leases', value: 30, format: 'int' },
        { name: 'stab', label: 'Stabilised occupancy', value: 0.95, format: 'pct' },
      ],
      steps: [
        { name: 'pace_a', label: 'Comp A pace per month', formula: '=(occ_a-pre_a)/months_a', format: 'num1' },
        { name: 'pace_b', label: 'Comp B pace per month', formula: '=(occ_b-pre_b)/months_b', format: 'num1' },
        { name: 'pace', label: 'Average pace', formula: '=(pace_a+pace_b)/2', format: 'num1' },
        { name: 'months', label: 'Subject months to stabilise', formula: '=(units*stab-pre)/pace', format: 'num1' },
      ],
    },
    {
      id: 'mkt-ex-case-sheet',
      title: 'Base, downside and upside on one switch',
      concept:
        'One switch (1 = base, 2 = downside, 3 = upside) picks each assumption with INDEX(row, switch) or CHOOSE, and every result reads only the selected values. Here the downside is selected. NOI in the year after the sale = year-1 NOI x (1 + growth)^hold; exit value = that NOI / exit cap.',
      given: [
        { name: 'chosen', label: 'Case selected (2 = downside)', value: 2, format: 'int' },
        { name: 'rent_base', label: 'Base rent per unit per month', value: 2750, format: 'usd' },
        { name: 'rent_down', label: 'Downside rent per unit per month', value: 2600, format: 'usd' },
        { name: 'vac_base', label: 'Base vacancy and credit loss', value: 0.05, format: 'pct1' },
        { name: 'vac_down', label: 'Downside vacancy and credit loss', value: 0.07, format: 'pct1' },
        { name: 'growth_down', label: 'Downside NOI growth', value: 0.015, format: 'pct1' },
        { name: 'cap_down', label: 'Downside exit cap', value: 0.06, format: 'pct2' },
        { name: 'units', label: 'Units', value: 220, format: 'int' },
        { name: 'opex', label: 'Operating expenses per unit per year', value: 9500, format: 'usd' },
        { name: 'hold', label: 'Hold (years)', value: 5, format: 'int' },
      ],
      steps: [
        { name: 'rent', label: 'Selected rent', formula: '=CHOOSE(chosen,rent_base,rent_down)', format: 'usd' },
        { name: 'vacancy', label: 'Selected vacancy', formula: '=CHOOSE(chosen,vac_base,vac_down)', format: 'pct1' },
        { name: 'noi', label: 'Year-1 NOI', formula: '=units*rent*12*(1-vacancy)-units*opex', format: 'usd' },
        { name: 'exit_noi', label: 'NOI in the year after the sale', formula: '=noi*(1+growth_down)^hold', format: 'usd' },
        { name: 'exit_value', label: 'Exit value', formula: '=exit_noi/cap_down', format: 'usd' },
      ],
    },
    {
      id: 'mkt-ex-exit-value',
      title: 'Exit value with an exit cap spread',
      concept:
        'The buyer at the exit prices the NOI of the year after the sale, so year-1 NOI grows for the whole hold. The exit cap is commonly set above the going-in cap from the sale comps (the building is older and the future less certain); the spread is the analyst’s stated judgement.',
      given: [
        { name: 'noi', label: 'Year-1 NOI', value: 2200000, format: 'usd' },
        { name: 'growth', label: 'NOI growth a year', value: 0.025, format: 'pct1' },
        { name: 'hold', label: 'Hold (years)', value: 7, format: 'int' },
        { name: 'going_in', label: 'Going-in cap from the sale comps', value: 0.05, format: 'pct2' },
        { name: 'spread', label: 'Exit cap spread', value: 0.005, format: 'pct2' },
      ],
      steps: [
        { name: 'exit_noi', label: 'NOI in the year after the sale', formula: '=noi*(1+growth)^hold', format: 'usd' },
        { name: 'exit_cap', label: 'Exit cap', formula: '=going_in+spread', format: 'pct2' },
        { name: 'exit_value', label: 'Exit value', formula: '=exit_noi/exit_cap', format: 'usd' },
        { name: 'no_spread', label: 'TRAP: exit value at the going-in cap', formula: '=exit_noi/going_in', format: 'usd' },
      ],
    },
    {
      id: 'mkt-ex-downside-value',
      title: 'How far value falls in a downside',
      concept:
        'A downside that cuts NOI and raises the cap rate lowers value by 1 - (1 - NOI cut) x base cap / downside cap. The two effects multiply; adding the percentages overstates the fall.',
      given: [
        { name: 'noi', label: 'Base NOI', value: 2500000, format: 'usd' },
        { name: 'cap', label: 'Base cap rate', value: 0.05, format: 'pct2' },
        { name: 'cut', label: 'Downside NOI cut', value: 0.12, format: 'pct' },
        { name: 'bump', label: 'Downside cap rate increase', value: 0.005, format: 'pct2' },
      ],
      steps: [
        { name: 'base_value', label: 'Base value', formula: '=noi/cap', format: 'usd' },
        { name: 'down_value', label: 'Downside value', formula: '=noi*(1-cut)/(cap+bump)', format: 'usd' },
        { name: 'fall', label: 'Fall in value', formula: '=1-down_value/base_value', format: 'pct1' },
        { name: 'added', label: 'TRAP: the two percentages added', formula: '=cut+bump/cap', format: 'pct1' },
      ],
    },
  ],
  typeMix: {
    flashcard: 10,
    mcq: 10,
    numeric: 12,
    estimate: 3,
    grid: 12,
    formula: 3,
    errorhunt: 4,
    predict: 3,
    order: 2,
    explain: 3,
    docreview: 4,
    judgment: 3,
    timed: 1,
  },
  chunks: [
    { title: 'Chunk 0: seeds (done)', items: 2, scope: 'market-analysis-rent-comps-grid-adjustments, market-analysis-absorption-numeric-months-to-stabilise' },
    { title: 'Chunk 1', items: 18, scope: 'market-analysis-supply-demand (9) and market-analysis-drivers (9)' },
    { title: 'Chunk 2', items: 19, scope: 'market-analysis-data (8) and market-analysis-rent-comps (11 more)' },
    { title: 'Chunk 3', items: 19, scope: 'market-analysis-sale-comps (9) and market-analysis-absorption (10 more)' },
    { title: 'Chunk 4', items: 12, scope: 'market-analysis-assumptions (11) and the capstone market-analysis-case (1); set status to built' },
  ],
};
