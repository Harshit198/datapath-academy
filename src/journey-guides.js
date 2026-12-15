export const journeyGuides = [
  {
    concept: 'Decide which records count',
    example: ['₹120 Complete + ₹80 Pending', 'Keep only Complete', '₹120 reported revenue'],
    check: 'Keep the original export. Count excluded records separately so the difference can be explained.',
    route: 'studio/data/duplicates'
  },
  {
    concept: 'Choose the formula by the question',
    example: ['Paid ₹100 · Cancelled ₹50 · Paid ₹200', 'SUMIF adds the two Paid amounts', '₹300 total · 2 paid orders'],
    check: 'Add one test row. If the formula excludes the new row, check whether the range expanded.',
    route: 'foundations/excel'
  },
  {
    concept: 'Make a cleaning step repeatable',
    example: ['January: “ north ” · February: “NORTH”', 'Trim spaces and standardise case', 'Both months group under NORTH'],
    check: 'Refresh the query after adding a new file. Confirm that the same steps run and that matching columns have the same types.',
    route: 'lesson/query'
  },
  {
    concept: 'Filter rows before calculating totals',
    example: ['Paid ₹120 · Pending ₹80 · Paid ₹30', 'WHERE status = Paid keeps two rows', 'SUM returns ₹150'],
    check: 'Preview the filtered rows with SELECT before adding SUM. Use the exact status stored in the table.',
    route: 'foundations/sql'
  },
  {
    concept: 'Check the level of detail before joining',
    example: ['One customer has two orders', 'Join on customer ID', 'Two order rows still belong to one customer'],
    check: 'If a join adds rows you did not expect, check whether the lookup table has repeated IDs before trusting the totals.',
    route: 'guided/sql/keys'
  },
  {
    concept: 'Separate data cleaning from the calculation',
    example: ['“ paid ” · “PAID” · “pending”', 'Strip spaces and use one case', 'Both paid records match the same condition'],
    check: 'Tally rows before and after filtering. A surprising drop may indicate inconsistent labels or missing values.',
    route: 'guided/python/normalize'
  },
  {
    concept: 'Compare rates using the right denominator',
    example: ['Group A: 45 orders / 500 visits', 'Group B: 60 orders / 1,000 visits', 'A converts 9% · B converts 6%'],
    check: 'A conversion rate alone does not explain what caused the difference. Compare time periods and customer mix before recommending action.',
    route: 'studio/maths/rates'
  },
  {
    concept: 'Make a chart answer one business question',
    example: ['Manager asks which region sold more', 'Group revenue by region', 'Use labelled bars with a zero baseline'],
    check: 'Apply one filter and verify the labels, units, and totals against the filtered data.',
    route: 'studio/powerbi'
  },
  {
    concept: 'Turn a metric into a next action',
    example: ['Queue A has 8 late tickets out of 20', '40% exceed the target', 'Review routing and measure the same rate next week'],
    check: 'Name who will act, what they will change, and which number will tell them whether it helped.',
    route: 'studio/business'
  },
  {
    concept: 'Make a report someone else can reproduce',
    example: ['Raw orders plus a list of exclusions', 'Document cleaning, checks, and scope', 'Share the verified result and its limitation'],
    check: 'Ask someone to reproduce one number from the source. Include the date range, filter, and calculation they need.',
    route: 'studio/data'
  }
]
