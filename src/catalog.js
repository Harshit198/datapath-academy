import {expandedTopics} from './course-expansion.js'

export const roles = {
  'data-analyst': ['Data Analyst','excel sql sqljoins sqlcte sqlwindow sqlconditional quality powerbi stats eda funnels experiments business projects','query visual comm python'],
  'mis-executive': ['MIS Executive','excel advanced lookup pivots format validation query reporting kpi dashboard quality comm excelcontrols','sql powerbi'],
  'mis-analyst': ['MIS Analyst','excel advanced lookup pivots format validation query reporting kpi dashboard quality comm excelcontrols','sql powerbi'],
  'reporting-analyst': ['Reporting Analyst','advanced sql powerbi query dax automation dashboard kpi quality comm','reporting'],
  'business-analyst': ['Business Analyst','excel requirements process stories documents stakeholders cases comm business processhandoff prioritization acceptance','sql powerbi stats'],
  'associate-analyst': ['Associate Analyst','excel sql interpretation math reporting reasoning comm cases','stats visual'],
  'junior-data-analyst': ['Junior Data Analyst','excel sql sqljoins quality stats eda reporting business','powerbi projects visual sqlcte sqlwindow'],
  'power-bi-analyst': ['Power BI Analyst','powerbi query modeling schema relationships dax sql dashboard rls kpi service','visual comm'],
  'operations-analyst': ['Operations Analyst','excel kpi process reporting interpretation rootcause math inventory','sql powerbi'],
  'visualization-analyst': ['Data Visualization Analyst','visual powerbi dashboard excel storytelling charts accessibility interpretation sql','query comm'],
  unsure: ['Not sure yet','excel interpretation quality business','sql reporting visual']
}

export const levels = ['Complete beginner','Know the basics','Intermediate','Preparing for interviews']
export const coding = ['Prefer roles with minimal coding','Comfortable with SQL and formulas','Comfortable learning programming','No preference']
export const times = [30,60,120,180]
export const goals = ['Learn from scratch','Become job-ready','Prepare for an upcoming interview','Improve existing skills','Build portfolio projects']
export const timeLabel = minutes => ({30:'30 minutes',60:'1 hour',120:'2 hours',180:'3 or more hours'})[minutes]

// One catalog. Multiple skills can point to the same lesson.
export const courses = {
  spreadsheet:'Spreadsheets & reporting', analysis:'Analytics foundations', database:'SQL', bi:'Power BI & visualization',
  business:'Business & operations', programming:'Python'
}
const lesson = (title, course, minutes, prerequisites, content, question, choices, answer) =>
  ({title,course,minutes,prerequisites,content,question,choices,answer})

export const lessons = {
  excel:lesson('Work with an Excel table','spreadsheet',12,[],
    ['Put one observation on each row and one field in each column. Use one header row and keep totals outside the source data. In Excel, select your data and choose Insert → Table so the range expands as you add rows.',
     'Try a table with columns Region and Revenue and rows North 120, South 80, North 50. Calculate North revenue with =SUMIF(Sales[Region],"North",Sales[Revenue]). The result is 170. Test the formula by adding a North row with 30.'],
    'Which layout is best for analysis?',['One transaction per row','One worksheet per transaction','Totals mixed into source rows'],0),
  lookup:lesson('Look up and summarize records','spreadsheet',18,['excel'],
    ['Use XLOOKUP to look up exact IDs. For example, =XLOOKUP(A2,Products[ID],Products[Name],"Unknown") returns a name or flags a missing match. Product IDs must be unique if you expect one match.',
     'Create a pivot table with Region in Rows and Revenue in Values. Check that the aggregation says Sum. Add a validation list to constrain region entry and use conditional formatting to highlight blank IDs. Neither control repairs old rows, so audit them separately.'],
    'Your pivot displays Count of Revenue. What should you check first?',['Whether Revenue values are stored as text','Whether the workbook has a dark theme','Whether the rows are sorted alphabetically'],0),
  quality:lesson('Audit data before analysis','analysis',14,[],
    ['Write down the expected grain and a key for that grain. Order ID may be unique in an order table, while an order-line table needs Order ID and Line Number together.',
     'Check blanks, invalid values and duplicate keys. Record row counts and totals before and after changes. A missing amount is different from a recorded zero. Review unexpected rows with the data owner before deleting or imputing values.'],
    'Two rows have the same order ID in an order-line table. What should you do?',['Delete both','Check whether their line numbers differ','Replace the amounts with zero'],1),
  reporting:lesson('Build a recurring KPI report','spreadsheet',18,['excel','quality'],
    ['Define each KPI with its numerator, denominator, reporting period and owner. For on-time delivery, divide eligible orders delivered on time by all eligible deliveries. State how canceled orders and missing delivery dates are handled.',
     'Each reporting cycle, import the new period, reconcile counts against the source, refresh summaries and flag exceptions. If regions have rates of 90/100 and 8/10, the combined rate is 98/110, about 89.1%. Include the date range and a brief explanation of material changes.'],
    'How should you roll up on-time rates across regions?',['Average all region percentages','Use total on-time deliveries divided by total eligible deliveries','Use the highest regional rate'],1),
  automation:lesson('Automate a repeatable report refresh','spreadsheet',20,['query','reporting'],
    ['Save daily extracts to a dedicated folder with stable headers. Connect Power Query to that folder, filter to the intended files, then combine their rows. Keep manually edited workbooks outside the input folder.',
     'Add checks for duplicate date and region keys, missing expected dates and control totals. Refresh twice with the same files and verify the totals stay unchanged. Test what happens if a required column is renamed. Keep the prior published report available when a refresh fails.',
     'Use Refresh All in Excel or configure a refresh schedule in Power BI Service when credentials, gateway and licensing permit. Record the report owner and last successful refresh date.'],
    'A refresh runs twice with unchanged input. What should happen to the output totals?',['Double','Remain unchanged','Reset to zero'],1),
  sql:lesson('Filter and aggregate with SQL','database',20,[],
    ['SELECT chooses columns. WHERE filters source rows before GROUP BY aggregates them. HAVING filters the resulting groups.',
     'Try SELECT region, SUM(amount) AS revenue FROM sales WHERE amount IS NOT NULL GROUP BY region HAVING SUM(amount) >= 100;. Predict the output for North 120, South 80 and North 50 before running it in your SQL client. Only North qualifies, with revenue of 170.',
     'When joining tables, check the key on each side. Matching multiple rows on both sides can multiply totals. Compare row counts and sums before and after joining.'],
    'Which clause filters groups based on SUM(amount)?',['WHERE','HAVING','ORDER BY'],1),
  sqljoins:lesson('Join tables without inflating totals','database',24,['sql'],
    ['A join matches rows using a condition, usually a key. INNER JOIN keeps matched pairs. LEFT JOIN keeps every row from the left table and fills unmatched right-side fields with NULL. Describe both tables’ grain before choosing a join.',
     'Suppose Customers has IDs 1, 2 and 3. Orders has two rows for customer 1 and one for customer 2. A left join from Customers to Orders produces four rows: two for customer 1, one for customer 2 and one with no match for customer 3.',
     'If you need one row per customer, aggregate Orders by customer_id before joining. When counting orders after a left join, use COUNT(o.order_id) on the non-null order key. COUNT(*) also counts the placeholder row for an unmatched customer.'],
    'Which join preserves customers with zero orders?',['INNER JOIN starting from Customers','LEFT JOIN starting from Customers','CROSS JOIN with Orders'],1),
  sqlcte:lesson('Break a query into named steps with CTEs','database',22,['sqljoins'],
    ['A common table expression (CTE) names an intermediate result for one SQL statement. Write WITH name AS (query), then reference name in the final SELECT. Use a name that describes the result grain, such as customer_totals.',
     'To find customers above ₹1,000, filter completed orders, group by customer, and compute SUM(amount) inside a customer_totals CTE. In the outer query, filter WHERE revenue > 1000. The outer WHERE can see revenue because it is a column of the CTE result.',
     'Test each CTE independently during debugging by selecting from it. Check distinct keys and control totals before chaining steps. A CTE improves readability and does not, by itself, guarantee faster execution.'],
    'What does a CTE make available to the statement that follows it?',['A named result set','A permanently stored table','A database-wide variable'],0),
  sqlwindow:lesson('Rank and compare rows with window functions','database',25,['sqlcte'],
    ['Window functions calculate across a set of rows while keeping each input row. GROUP BY collapses rows into groups. SUM(amount) OVER (PARTITION BY region) keeps each order and adds its region total.',
     'PARTITION BY decides where the calculation restarts. ORDER BY inside OVER decides the sequence. For a running total, use ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. The order ID breaks date ties deterministically.',
     'ROW_NUMBER gives each row a unique position. RANK shares a rank between ties and leaves a gap. To filter by a window calculation in portable SQL, put it in a CTE and apply WHERE to the resulting column in the outer query.'],
    'Which operation adds a region total to each order without reducing the number of orders?',['GROUP BY region','SELECT DISTINCT region','SUM(amount) OVER (PARTITION BY region)'],2),
  statistics:lesson('Compare groups and explore distributions','analysis',20,['quality'],
    ['Start an exploratory analysis with row counts, missingness and a distribution for each key measure. For 2, 4, 4 and 100, the median is 4 and the mean is 27.5. A histogram can help show the skew.',
     'Use rates with explicit denominators to compare groups. A rate of 1/2 is much less stable than 50/100. A difference in historical data can suggest a hypothesis, but investigate sample size and other explanations before treating it as causal.'],
    'Which statistic better describes a typical value in 2, 4, 4, 100?',['Maximum','Mean','Median'],2),
  interpretation:lesson('Interpret rates and explain a finding','analysis',12,[],
    ['If return rates rise from 4% to 5%, that is a rise of one percentage point or 25% relative to the original rate. Include both the period and denominator.',
     'Present the observation, its likely business effect and the next check. For example, “Returns rose from 4% to 5% in November. Compare order counts and product mix before assigning a cause.”'],
    'A metric increases from 20% to 25%. What is the change in percentage points?',['5','25','125'],0),
  query:lesson('Clean inputs with Power Query','bi',16,['quality'],
    ['In Power Query, connect to the source, inspect inferred types and standardize headers. Set date and numeric types using the source locale. Review errors before deciding whether to correct a source value or quarantine the row.',
     'Append combines rows of aligned tables. Merge joins using keys. When appending monthly tables, verify column names and compare input and output counts. Open Excel or Power BI Desktop to follow these steps.'],
    'Which operation stacks rows from two monthly exports?',['Merge','Append','Pivot'],1),
  modeling:lesson('Build a star schema','bi',25,['query'],
    ['Define a sales fact table at order-line grain. Put descriptive attributes in dimensions such as Product and Date. Use unique dimension keys and many matching fact rows.',
     'In the Power BI Desktop model view, create a one-to-many relationship from Product to Sales on ProductID with single-direction filtering from dimension to fact. Compare subtotals after filtering one product. Avoid bidirectional relationships without a specific, tested reason.'],
    'Where should ProductID be unique?',['In the Product dimension','In the Sales fact','In neither table'],0),
  dax:lesson('Create measures with DAX','bi',20,['modeling'],
    ['Create Revenue = SUM(Sales[Amount]) as a measure. Revenue is evaluated under the current filter context, so each visual cell can show a different total.',
     'Create Revenue All Products = CALCULATE([Revenue], REMOVEFILTERS(Product)) and then Share = DIVIDE([Revenue], [Revenue All Products]). Check whether other filters, such as calendar filters, still affect both measures.'],
    'What changes as a user filters the Product slicer?',['The source rows are permanently removed','The current filter context','The formula text'],1),
  visual:lesson('Design an accessible dashboard','bi',18,['interpretation'],
    ['Use bars to compare categories and a line chart for trends across ordered time. Use a zero baseline for conventional bars. Include units and the reporting period in titles or labels.',
     'Design the reading order around one decision. Use text labels or symbols alongside color, check contrast and provide a concise textual summary for the chart. Test whether a reader can identify the main change without your narration.'],
    'Which chart is a good default for sales over 12 consecutive months?',['A pie chart with 12 slices','A line chart','A scatter plot with no date labels'],1),
  service:lesson('Publish and verify access','bi',18,['dax','visual'],
    ['Use Power BI Desktop to author the model and report. Use Power BI Service to manage the published report, workspace permissions and refresh credentials. Licensing and workspace permissions affect what you can share.',
     'Design a row-level security role with a filter such as Region[Name] = "East". Test the role in Desktop, then verify Service role membership and test with an appropriate Viewer identity. Elevated workspace roles are not constrained by RLS. This lesson is a walkthrough and does not run Power BI.'],
    'Which environment manages workspace permissions for a published report?',['Power BI Service','Power Query Editor','The browser lesson'],0),
  requirements:lesson('Elicit and document requirements','business',18,[],
    ['Start with stakeholders, the business decision and how success will be measured. Ask for a real recent example and document current steps, handoffs and exceptions in a simple process map.',
     'A BRD captures the business problem, scope and objectives. An FRD describes system behavior. A user story can express intent, such as “As a team lead, I want late orders highlighted so I can assign follow-up.” An acceptance criterion makes it testable: given an open order past its promised date, when I view the list, then the row displays a Late label.'],
    'Which statement is testable as an acceptance criterion?',['Make reporting intuitive','When an open order passes its promised date, display a Late label','Improve operational trust'],1),
  cases:lesson('Analyze a process and make a case','business',20,['interpretation'],
    ['Map the current process with steps, decisions and handoffs. Quantify delay or rework at each step. Use repeated “why” questions to generate possible causes and verify those hypotheses against records or observation.',
     'For inventory, compare actual counts to expected stock, then trace variance by item, shift and transaction type. Present options with cost, benefit, risk and a success measure. If a change saves 10 minutes per day for 20 days, it saves 200 minutes per month before implementation costs.'],
    'What should you do before proposing a fix for a recurring bottleneck?',['Confirm the likely cause with evidence','Choose the most expensive option','Remove the step from the report'],0),
  python:lesson('Summarize a CSV with Python','programming',24,['quality'],
    ['Use csv.DictReader when the first row contains field names. Open the file with newline="" and encoding="utf-8". With decimal.Decimal, parse currency amounts without binary floating-point rounding.',
     'Initialize a dictionary of region totals. For each row, validate region and amount, then add the amount to the matching total. Track rejected rows separately and reconcile the total against a known example. Run this exercise in a local Python environment.'],
    'What does csv.DictReader use as keys by default?',['Column header values','Row numbers','The filename'],0),
  ...Object.fromEntries(Object.entries(expandedTopics).map(([id,value]) => {
    const {title,course,minutes,prerequisites,sections,check} = value
    const [first] = check
    return [id,lesson(title,course,minutes,prerequisites,sections.map(([,paragraph]) => paragraph),
      first.prompt,first.choices,first.answer)]
  }))
}

const skill = (label, lessonId, aliases = [], type = 'Business knowledge') => ({label, lessonId, aliases, type})
const tool = (label, id, aliases = []) => skill(label,id,aliases,'Tools and technologies')
export const skills = {
  excel:tool('Excel','excel',['spreadsheet','spreadsheets']),
  advanced:tool('Advanced Excel','lookup'), lookup:tool('Lookup functions','lookup',['xlookup','vlookup']),
  pivots:tool('Pivot tables','lookup',['pivot table']), format:tool('Conditional formatting','lookup'),
  validation:skill('Data validation','lookup'), query:tool('Power Query','query'),
  reporting:skill('Recurring reporting','reporting',['reporting','monthly reports','weekly reports']),
  kpi:skill('KPI analysis and tracking','reporting',['kpi','kpis','key performance indicators']),
  dashboard:skill('Dashboard design','visual',['dashboards','dashboard creation']),
  quality:skill('Data quality and cleaning','quality',['data quality','data cleaning','data accuracy']),
  comm:skill('Business communication','interpretation',['communication','presentation skills','stakeholder communication'],'Communication skills'),
  sql:tool('SQL','sql',['structured query language']),
  sqljoins:tool('SQL joins','sqljoins',['left join','inner join']), sqlcte:tool('Common table expressions','sqlcte',['ctes','cte']),
  sqlwindow:tool('Window functions','sqlwindow',['window function','row_number']),
  sqlconditional:tool('Conditional aggregation','sqlconditional'), excelcontrols:skill('Spreadsheet reconciliation','excelcontrols'),
  funnels:skill('Funnel analysis','funnels'), experiments:skill('Experiment design','experiments',['a/b testing']),
  processhandoff:skill('Process handoffs','processhandoff'), prioritization:skill('Requirements prioritization','prioritization'),
  acceptance:skill('Acceptance testing','acceptance'), powerbi:tool('Power BI','modeling',['powerbi','power bi desktop']),
  stats:skill('Statistics','statistics',['statistical analysis']), eda:skill('Exploratory data analysis','statistics',['eda']),
  business:skill('Business problem-solving','cases',['problem solving','problem-solving']),
  projects:skill('Portfolio projects',null,['portfolio']),
  python:tool('Python','python',['python programming']), dax:tool('DAX','dax',['data analysis expressions']),
  automation:skill('Reporting automation','automation',['automated reporting']),
  requirements:skill('Requirements gathering','requirements',['business requirements','requirement gathering']),
  process:skill('Process mapping and analysis','cases',['process mapping','process analysis','business process analysis']),
  stories:skill('User stories and acceptance criteria','requirements',['user stories','acceptance criteria']),
  documents:skill('BRD and FRD','requirements',['brd','frd','business requirements document','functional requirements document']),
  stakeholders:skill('Stakeholder management','requirements',['stakeholder engagement'],'Communication skills'),
  cases:skill('Business cases','cases',['business case']), reasoning:skill('Analytical reasoning','cases'),
  interpretation:skill('Data interpretation','interpretation'), math:skill('Business mathematics','interpretation',['business math']),
  modeling:skill('Data modeling','modeling',['data modelling']), schema:skill('Star schema','modeling'),
  relationships:skill('Model relationships','modeling',['table relationships']),
  rls:skill('Row-level security','service',['rls','row level security']), service:tool('Power BI Service','service'),
  rootcause:skill('Root cause analysis','cases'), inventory:skill('Inventory analysis','cases',['inventory']),
  visual:skill('Data visualization','visual',['data visualisation']), storytelling:skill('Data storytelling','visual'),
  charts:skill('Chart selection','visual'), accessibility:skill('Dashboard accessibility','visual',['accessibility']),
  tableau:tool('Tableau',null), snowflake:tool('Snowflake',null), sas:tool('SAS',null), r:tool('R',null,['r programming']),
  spark:tool('Apache Spark',null,['spark','pyspark']), alteryx:tool('Alteryx',null), looker:tool('Looker',null),
  sap:tool('SAP',null), vba:tool('VBA',null,['macros']), dbt:tool('dbt',null)
}

export const projects = {
  sales: {title:'Daily sales reporting', lessons:['reporting','lookup'], brief:'Build a repeatable daily report for a sales manager.', data:'Date,Region,Revenue\n2026-11-01,North,120\n2026-11-01,South,80\n2026-11-02,North,50', tasks:['Create a table and pivot revenue by date and region.','Reconcile the total to 250 and write a short handover for refreshing tomorrow.']},
  ecommerce: {title:'E-commerce sales analysis', lessons:['sql','statistics'], brief:'Find the strongest sales region and explain what the sample can tell you.', data:'OrderID,Region,Amount\n1,North,120\n2,South,80\n3,North,50', tasks:['Load the CSV locally and write a query for order count and sales by region.','Verify North revenue is 170 and explain the limits of a three-order sample.']},
  brd: {title:'Business requirements document', lessons:['requirements','cases'], brief:'Reduce delays when a support ticket moves between teams.', data:'Ticket,Queue,HoursWaiting\n101,Billing,11\n102,Support,4\n103,Billing,18', tasks:['Map intake, routing and escalation. Identify the people to interview.','Write requirements, exclusions, a measurable outcome and two acceptance criteria.']},
  dashboard: {title:'Sales performance dashboard', lessons:['modeling','dax','visual'], brief:'Model regional sales and build a simple dashboard in Power BI Desktop.', data:'Date,Region,Amount\n2026-11-01,North,120\n2026-11-01,South,80\n2026-11-02,North,50', tasks:['Create a date dimension and relate it to sales. Create a Revenue measure.','Build a regional bar chart and date trend, then verify the unfiltered total is 250.']}
}

export const interview = {
  sql: ['Technical','How do WHERE and HAVING differ?','WHERE filters rows before grouping. HAVING filters grouped results.'],
  reporting: ['Practical scenario','A weekly total fell after a refresh. How do you investigate?','Verify the date range, row counts, input file completeness, and filters. Reconcile against the source before sharing.'],
  requirements: ['Business','How do you handle conflicting stakeholder requirements?','Clarify the business outcomes and constraints, document trade-offs, agree on a decision owner and record the resolution.'],
  interpretation: ['Communication','How would you explain a change from 4% to 5%?','Give one percentage point and 25% relative change. Include the period and denominator and avoid inferring a cause without evidence.'],
  dax: ['Technical','Why can the same DAX measure return different values in different visual cells?','Each cell evaluates the measure under its filter context, which can vary by category, slicer or page filter.'],
  quality: ['Project discussion','Describe how you verified the numbers in a project.','Name the source, grain and expected totals. Describe checks performed, discrepancies found and what you changed.'],
  hr: ['HR','Tell me about a time you received difficult feedback.','Explain the situation, what you changed and the outcome. Use an example you can discuss in detail.'],
  python: ['Technical','How would you avoid binary rounding in a Python report of currency totals?','Parse currency strings with decimal.Decimal and apply the business rounding rule at the appropriate step.']
}
