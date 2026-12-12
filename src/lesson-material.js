import {expandedTopics} from './course-expansion.js'
import {lessons} from './catalog.js'

const item = (prompt,choices,answer) => ({prompt,choices,answer})

// The first check reuses the lesson question. Two applied questions extend it.
export const material = {
  excel: {
    headings:['Structure an analysis table','Summarize sales by region'],
    worked:'An order export contains a subtotal row of ₹250 under transactions of ₹120, ₹80 and ₹50. Summing the whole Amount column gives ₹500. Remove the subtotal from the source data and calculate it separately. The reconciled total is ₹250.',
    questions:[
      item('Revenue values are 120, 80 and 50. Why should the 250 subtotal stay outside the source table?',['It would be counted again in summaries','It makes the order of rows wrong','Excel only accepts values below 200'],0),
      item('After adding a North sale of 30 to the example table, what should the North SUMIF return?',['170','200','280'],1)
    ]
  },
  lookup: {
    headings:['Find an exact match','Summarize and validate records'],
    worked:'If product P02 is absent, XLOOKUP can return “Unknown”. Filter those results and check whether the product master is up to date before using lookup results to calculate revenue.',
    questions:[
      item('An exact ID lookup returns Unknown. What should you verify first?',['Whether the headers use bold text','Whether the ID is present and consistently formatted in both tables','Whether the workbook has a chart'],1),
      item('You want totals by region. Where does Region go in a pivot table?',['Rows','Values as Count','In a hidden worksheet'],0)
    ]
  },
  quality: {
    headings:['Define the grain and key','Check missing and duplicate data'],
    worked:'Rows O10/1 and O10/2 are legitimate order lines. A second O10/2 needs investigation. Record the initial line count and amount total, resolve the duplicate with the data owner, then reconcile both measures.',
    questions:[
      item('What is a suitable key for one row per order line?',['Order ID alone','Customer name','Order ID plus line number'],2),
      item('A cost is missing. What should you record until the owner confirms it?',['An unknown value','A confirmed zero','An average copied into the raw field'],0)
    ]
  },
  reporting: {
    headings:['Define the KPI','Refresh and reconcile the report'],
    worked:'Team A had 18 on-time deliveries out of 20 and Team B had 5 out of 10. The overall rate is 23 ÷ 30, about 76.7%. List the total eligible deliveries beside the rate so the reader can judge the sample.',
    questions:[
      item('Teams report 18/20 and 5/10 on time. What is the combined rate?',['70%','About 76.7%','90%'],1),
      item('Before publishing a recurring KPI, which check helps prevent a misleading comparison?',['Compare the period and eligibility rules with the previous report','Hide the denominator','Average the rates across all teams'],0)
    ]
  },
  automation: {
    headings:['Set up a repeatable import','Test failure and repeatability','Schedule and assign ownership'],
    worked:'Run the same folder refresh twice. If the first refresh gives 250 rows and the second also gives 250, the repeatability check passes. Then rename a required column in a copy and verify that the validation stops publication.',
    questions:[
      item('A required column is renamed in the source. What is the safest behavior?',['Publish missing values as zero','Fail validation and retain the last verified report','Ignore the change'],1),
      item('What should a refresh owner record?',['Only the report theme','Only the output filename','The time of the last successful refresh and its validation results'],2)
    ]
  },
  sql: {
    headings:['Filter before grouping','Work through a revenue query','Check the effect of a join'],
    worked:'For North 120, North 50 and South 80, WHERE amount >= 100 keeps only the North 120 row. HAVING SUM(amount) >= 100 after grouping all rows keeps North with total 170. Use the clause that matches the business rule.',
    questions:[
      item('Which clause keeps only rows whose status is Completed before SUM(amount)?',['HAVING status = \'Completed\'','WHERE status = \'Completed\'','ORDER BY status'],1),
      item('Amounts are North 120, North 50 and South 80. Without a row filter, which region has a total of at least 100?',['North, total 170','North, total 120','South, total 80'],0)
    ]
  },
  sqljoins: {
    headings:['Choose a join and define grain','Predict matched and unmatched rows','Aggregate before joining'],
    worked:'Customer 1 has two orders and customer 2 has none. A LEFT JOIN emits three rows. Group by customer_id and use COUNT(order_id) to get counts of 2 and 0.',
    questions:[
      item('After a LEFT JOIN, what does COUNT(o.order_id) return for an unmatched customer?',['One','NULL','Zero'],2),
      item('How can you prevent an order total from repeating when an order has several shipments?',['Aggregate shipments by order ID before joining','Use CROSS JOIN','Sum distinct currency amounts'],0)
    ]
  },
  sqlcte: {
    headings:['Name one stage of a query','Filter a named result','Validate intermediate results'],
    worked:'First create customer_totals with customer_id and SUM(amount) AS revenue. Then SELECT customer_id, revenue FROM customer_totals WHERE revenue > 1000. Test the CTE output on its own to verify one row per customer.',
    questions:[
      item('You calculate revenue inside customer_totals. Where can you use WHERE revenue > 1000?',['In the outer SELECT reading customer_totals','Before the aggregate inside the CTE','Nowhere, because aliases are never usable'],0),
      item('Which check is best before joining customer_totals to a customer dimension?',['Check that the CTE name is short','Verify customer_id is unique in the CTE','Sort all rows by revenue'],1)
    ]
  },
  sqlwindow: {
    headings:['Keep row detail with a window','Partition and order a running total','Rank rows and filter results'],
    worked:'For regional sales of 40 and 60 on two different dates, a running SUM produces 40 and 100. Add a unique order ID to the window ordering if two dates tie, so the row sequence is deterministic.',
    questions:[
      item('How do you start a separate running total for each region?',['Use PARTITION BY region','Use LIMIT 1','Use DISTINCT amount'],0),
      item('How can you keep only window-ranked rows with rank 1 in portable SQL?',['Filter on the window calculation directly in WHERE','Filter before computing the rank','Compute rank in a CTE and filter it in the outer query'],2)
    ]
  },
  statistics: {
    headings:['Profile the distribution','Compare rates and samples'],
    worked:'Groups converting at 1/2 and 50/100 both report 50%. A single additional conversion changes the first group’s rate far more. Report the denominators and gather more observations before drawing a comparison.',
    questions:[
      item('Why does one value of 100 affect the mean more than the median in 2, 4, 4, 100?',['The median always uses the maximum','The mean uses the size of every value','The mean ignores the largest value'],1),
      item('What should accompany a conversion rate when comparing audiences?',['The chart font','The raw numerator and denominator','Only the ranking of the audiences'],1)
    ]
  },
  interpretation: {
    headings:['Separate absolute and relative change','Explain the finding and the next check'],
    worked:'A cancellation rate goes from 10% to 12%. Report a rise of 2 percentage points, or 20% relative to the starting rate. Specify the periods and order counts.',
    questions:[
      item('A rate climbs from 10% to 12%. What is the relative increase?',['2%','12%','20%'],2),
      item('A rate changed after a new policy. What can you safely tell stakeholders?',['The rate changed and you’ll investigate likely explanations','The policy caused the change','No analysis is possible'],0)
    ]
  },
  query: {
    headings:['Import and verify types','Append rows or merge by key'],
    worked:'Append the January and February order exports because they share columns. Then merge a product dimension by Product ID to attach names. Check row counts after both steps and review unmatched keys.',
    questions:[
      item('You need each sale to include a product name from a lookup table. Which operation fits?',['Append','Merge','Transpose'],1),
      item('Two suppliers use different date formats. What should you check before appending?',['The order of window tabs','Whether filenames contain a date','That each date was parsed using its source locale'],2)
    ]
  },
  modeling: {
    headings:['Separate facts from dimensions','Set up relationships and test filters'],
    worked:'Sales may contain hundreds of lines for product P02. Products should have one P02 row. Select P02 in a report filter and verify that the displayed amount matches a manually checked total for P02.',
    questions:[
      item('A sales table records one row per order line. Which table is the fact table?',['The product description table','The Sales table','The calendar table'],1),
      item('Which relationship fits a unique product dimension and repeated product keys in Sales?',['One product to many sales rows','Many products to one sales row','One sales row to every product'],0)
    ]
  },
  dax: {
    headings:['Build a measure in filter context','Calculate a share safely'],
    worked:'A West region slicer stays active while a measure removes Product filters. If Product A revenue in West is 30 and West total revenue is 100, DIVIDE returns 30%. The denominator is still scoped to West.',
    questions:[
      item('REMOVEFILTERS(Product) is applied while a Region filter is active. Which filter is removed?',['Both filters','Only the Product filter','Only the Region filter'],1),
      item('Why use DIVIDE for a share measure?',['It can handle a zero denominator with a blank or alternate result','It always rounds to 100%','It removes every slicer'],0)
    ]
  },
  visual: {
    headings:['Match the chart to the task','Make the result accessible'],
    worked:'For regional revenue, use a labelled bar chart with a zero baseline. If one bar highlights the target region, add a text label or symbol so the viewer can identify it without relying on color.',
    questions:[
      item('Which baseline is appropriate for a conventional bar chart comparing revenue?',['Zero','The value of the smallest bar','The value of the largest bar'],0),
      item('Which change makes a color-coded status easier to interpret?',['Remove the labels','Add distinct status labels or symbols','Use two similar shades'],1)
    ]
  },
  service: {
    headings:['Know where authoring and publishing happen','Verify row-level security as a viewer'],
    worked:'Create an East role and test it in Power BI Desktop. After publishing, assign the real account to that role, then verify in Power BI Service with Viewer permissions that West rows are excluded.',
    questions:[
      item('Which permission level should you use to verify row-level security for a normal report reader?',['Workspace Admin','Workspace Viewer','Workspace Member'],1),
      item('After testing the role in Desktop, what remains to verify?',['The published role membership and data visible to the intended Viewer','The wallpaper of the report author','That all rows are visible to every user'],0)
    ]
  },
  requirements: {
    headings:['Interview stakeholders and map the current process','Write a requirement that can be tested'],
    worked:'“Show late orders” becomes testable when you define late as open past the promised date and specify the visible Late label. Include a boundary case where an order is due today.',
    questions:[
      item('What should you ask for during requirements discovery?',['A recent real example of the problem','A preferred background color first','A decision before hearing the workflow'],0),
      item('A BRD primarily records which information?',['Individual log events','The business problem, scope and objectives','Only column names'],1)
    ]
  },
  cases: {
    headings:['Locate the bottleneck and test possible causes','Estimate impact and compare options'],
    worked:'If a handoff introduces 10 minutes of rework each day, 20 working days produce about 200 minutes of monthly rework. Compare that time saving with the cost of changing the workflow.',
    questions:[
      item('A change saves 10 minutes on each of 20 working days. What is the monthly saving before implementation costs?',['20 minutes','100 minutes','200 minutes'],2),
      item('Inventory counts differ from the system. What is a useful first breakdown?',['By item and transaction type','By report font','By alphabetizing supplier names only'],0)
    ]
  },
  python: {
    headings:['Read CSV fields safely','Validate, aggregate and reconcile'],
    worked:'If North rows contain 120 and 50, add each validated value into North’s total and reconcile to 170. Keep bad amounts in a rejection log so the final number can be explained.',
    questions:[
      item('Which Python type is suitable for parsing exact decimal currency from a string?',['bool','decimal.Decimal','set'],1),
      item('What should you do with a row whose amount cannot be parsed?',['Assign it zero without noting it','Stop and delete the file','Record it as rejected and reconcile the remaining data'],2)
    ]
  },
  ...Object.fromEntries(Object.entries(expandedTopics).map(([id,{sections,worked,check}]) => [
    id,{headings:sections.map(([heading]) => heading),worked,questions:check.slice(1)}
  ]))
}

export function lessonQuestions(id) {
  const {question,choices,answer} = lessons[id]
  return [{prompt:question,choices,answer},...material[id].questions]
}
