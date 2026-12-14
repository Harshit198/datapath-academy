// Each day has a model to follow, a changed input to try, and an independent check.
export const journeyWorkbook = [
  [
    'Open the CSV in Excel or Sheets. Think of each order as a basket and each line as an item in that basket. A10 lines 1 and 2 are two separate purchases on the same order. Create a Key column with =A2&"/"&B2 and fill down. Next to it use =COUNTIF($F$2:$F$9,F2) to see how often that key occurs. Keep the original eight rows in a Raw tab; build your checks on a copy.',
    'Make a copy of your working tab and add A10, line 3, North, complete, 15. Extend the COUNTIF search range through row 10, then rerun the key check. Write a two-line note explaining when two rows with the same order ID are legitimate.',
    'The new line gives A10 a third valid key. Distinct keys rise from seven to eight, and A14/1 is still the only key repeated.'
  ],
  [
    'On a copy of the source, create Clean region with =PROPER(TRIM(C2)) and Clean status with =LOWER(TRIM(D2)). Fill both formulas down. The spaces around the raw value for A11 disappear and the result is South. Keep the original columns so each change can be checked against the source.',
    'Add a row whose region is written as "  north  ". Compare the new raw category to the cleaned list and record which fields you changed.',
    'The new raw spelling maps to North. The cleaned region list still has three values.'
  ],
  [
    'First keep one copy of A14/1. On the clean copy, use =IF(ISBLANK(E2),"Missing",IF(E2=0,"Zero","Positive")) for the amount. A blank means the amount is unknown. A zero is a recorded value and belongs in a known-amount report.',
    'In a copy, replace A13’s blank with 25 as if Finance confirmed the amount. Update your quality report and compare it to the original.',
    'The missing count drops from one to zero. The explicit zero stays, and known completed revenue increases by 25.'
  ],
  [
    'Build a simple row ledger before calculating revenue. Start with eight source rows. Removing one confirmed duplicate leaves seven. Canceled, pending and blank-amount rows go into an exclusions table. The remaining amounts are 120, 30, 80 and 0. Add them by hand once before using a spreadsheet total.',
    'Imagine Finance confirms A13 should be 25. Update your exclusions table, eligible row count and revenue without changing the raw snapshot.',
    'One row moves into the reporting set. Eligible rows rise from four to five and known completed revenue rises to 255.'
  ],
  [
    'Write your report in three sentences: "Known completed revenue is 230. One completed line has an unknown amount, so this figure may change. Finance should confirm A13/1 before we publish a final total." Put the number and the caveat together wherever the total is shown.',
    'In a copy, treat A15 as newly completed. Update the report and explain what would still stop you from calling the total final.',
    'Known completed revenue becomes 320. The unresolved A13/1 means the same caveat still applies.'
  ],
  [
    'Import the CSV into Excel, select a cell in the data and choose Insert → Table. Keep the headers and name the table Orders under Table Design. In a separate cell use =SUM(Orders[amount]). Table references grow as you add rows; a fixed range such as D2:D10 may omit them.',
    'Append a first new order with amount 10 and a second with amount 20. Compare the table-based total to a fixed D2:D10 formula.',
    'The table total increases by 30. The fixed range still reports the original 1,120 when the rows were appended below it.'
  ],
  [
    'Put completed, canceled and pending in three separate cells. Next to the first use =COUNTIF(Orders[status],A2), changing A2 to the cell next to your formula. Fill down, then compare the sum of these counts with =ROWS(Orders[status]). The difference tells you how many rows use a status outside the list.',
    'Add a row with the status "completedd" to a working copy. Check the exception count, fix the spelling and check it again.',
    'The unexpected-status count becomes one, then returns to zero when corrected. Existing completed orders are counted separately from the typo.'
  ],
  [
    'Insert a PivotTable from Orders. Drag region into Rows and amount into Values, confirm the calculation is Sum, then add status as a filter and choose completed. Independently check one entry with =SUMIFS(Orders[amount],Orders[region],"North",Orders[status],"completed").',
    'In a copy, change order 207 from pending to completed. Refresh the pivot and compare its result with the formula.',
    'North increases from 520 to 610 after refresh. South is unchanged.'
  ],
  [
    'Put P1, P2 and P3 in the first column of a sheet named Products, with their labels in the next column. Add a calculated column to Orders using =XLOOKUP([@product],Products!$A$2:$A$4,Products!$B$2:$B$4,"Unmapped"). An exact match makes P4 show up as an exception.',
    'Add P4 to the lookup as Accessory and expand the lookup range or convert it to a table. Document how you would catch a repeated P4.',
    'Order 208 changes from Unmapped to Accessory. A COUNTIF on the lookup ID identifies duplicates before the lookup runs.'
  ],
  [
    'Put completed revenue, completed order count and average order value in three adjacent cells. Divide the first by the second, guarding against a zero count. Chart the regional totals from Day 8. Give the chart a title that names the measure and its completed-only scope.',
    'In a copy where no orders are completed, test how the scorecard looks. Choose a clear way to represent an unavailable average.',
    'Count and revenue can be zero. Average order value is unavailable because there are no orders to average.'
  ],
  [
    'In Excel choose Data → From Text/CSV → Transform Data. In Power Query, set order to Text and amount to Whole Number using the icon in each column header. Use Home → Group By on file to count rows and sum amounts. Keep a separate raw query so future comparisons have a baseline.',
    'Change a test order ID to 0301 in a copy. Import once as a number and once as text. Compare the ID before using it as a key.',
    'Text preserves 0301. A numeric conversion drops the leading zero and can make different identifiers collide.'
  ],
  [
    'With the supplied practice CSV, the three file names are already stacked in one table. Filter this table to november.csv and december.csv to simulate approving inputs. In a real folder import, apply the same allowlist before combining. Compare December and its copy on order, region and amount first.',
    'Pretend the duplicate file is renamed december-final.csv. Refresh your filtered query and verify the result still follows the allowlist.',
    'An explicit allowlist still returns six approved rows. A rule that only excludes names containing "copy" would let the renamed file through.'
  ],
  [
    'Create a two-column region mapping with one row per region. In Power Query choose Merge Queries, select Region in both tables, and choose Left Outer. Expand only Market. If a region appears twice on the lookup side, the merge creates two output rows for each matching order.',
    'Duplicate North in the lookup on a working copy. Refresh, then compare the before and after row counts and totals.',
    'The merge adds three rows and repeats 310 of North revenue. Remove the duplicate lookup row before publishing.'
  ],
  [
    'Enter Region, November and December as three columns with the values in the brief. Select the month columns and choose Transform → Unpivot Columns. Rename Attribute to Month and Value to Target. You can now add months as rows and join on both region and month.',
    'Add January targets of 200 for North, 180 for South and 80 for East. Use Unpivot Other Columns with Region selected and refresh.',
    'The result contains nine rows, one for each region and month. January totals 460.'
  ],
  [
    'Set a release check beside the combined table. For this exercise the approved total is 570 across six distinct orders. If a refresh returns nine rows and six distinct IDs, stop and compare file-level counts before changing any data.',
    'Run the refresh check with and without the copied file. Write a short message to the data owner that includes the source file and observed difference.',
    'The bad refresh produces nine rows, six distinct IDs and a total of 860. Removing the extra input returns the original six rows and 570.'
  ],
  [
    "In the SQL lab use SELECT order_id, order_date, amount FROM orders WHERE status = 'completed' ORDER BY order_date, order_id; to list completed orders in a stable sequence. WHERE decides which rows are included. ORDER BY decides their display order. The order ID sorts orders that share the same date.",
    "Run that query for November 8 first. Then return all November 8 orders and include the status column so you can explain which row the completed-only report leaves out.",
    'The all-status report returns 106, 107 and 109. Only 106 and 109 are completed.'
  ],
  [
    "Think of GROUP BY as putting all completed rows for each customer into a separate pile. Try SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS revenue FROM orders WHERE status = 'completed' GROUP BY customer_id. Add HAVING SUM(amount) >= 200 before sorting. WHERE filters input rows; HAVING filters the finished piles.",
    'Change the group threshold to 300. Compare the result with applying an individual-order threshold of 300 using WHERE.',
    'Customer 1 passes at 370. No individual order is worth 300.'
  ],
  [
    "Start with customers c LEFT JOIN orders o ON c.customer_id = o.customer_id AND o.status = 'completed'. A left join keeps every customer, even when no order qualifies. Group by the customer key, and use COUNT(o.order_id) so an empty match is counted as zero.",
    'Move the completed condition from ON to WHERE in a temporary copy. Compare the rows against the original query and explain why the dashboard would be misleading.',
    'Dev and Esha disappear from the temporary query. Keeping the condition in ON retains both with zero completed orders.'
  ],
  [
    'Draw the joined output before writing SQL. If order 101 has two shipments, its amount appears on two rows. First group shipments by order_id and use COUNT(*) to create a shipment count. Join that one-row-per-order result back to the order table, then sum order amounts.',
    'Imagine a third shipment is added to order 101. Calculate the raw joined total and the safe total after grouping shipments first.',
    'The raw join reports 440. The grouped join reports 200, with a shipment count of three on order 101.'
  ],
  [
    "Use COUNT(*) for eligible orders and SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) for the completed numerator. Calculate 100.0 times the numerator divided by NULLIF(COUNT(*),0). Keep canceled and pending orders in the input when they belong in the denominator.",
    'Pretend a tenth order is still pending. Recompute the metric and explain why completed order volume and completion rate move differently.',
    'Completed count stays six. The denominator rises to ten, so the completion rate is 60%.'
  ],
  [
    'A common table expression (CTE) is a named result inside one query. Write WITH customer_totals AS (...) SELECT * FROM customer_totals; first. Verify the customer rows before changing the outer query to join Customers and roll up to regions.',
    'Find the difference between North and South using your region result. Cross-check against the intermediate customer table.',
    'North is 520, South is 250, and the difference is 270. The customer-level rows show where each total comes from.'
  ],
  [
    'Join from Customers to the completed totals, using Customers on the left. A customer can have no matching completed total. Use COALESCE(SUM(revenue),0) at the regional reporting level when the business meaning is genuinely zero activity.',
    'Filter to East after creating the regional summary. Compare the result with an inner join, and describe which one is useful for a region list.',
    'The left join reports an East row with zero. The inner join returns no East row.'
  ],
  [
    'Use SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_date, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW). The running total restarts for each customer and builds up one order at a time. Keep the final ORDER BY visible so you can trace your result.',
    'Write down Asha’s running totals in order, then temporarily use descending order ID on ties and compare the intermediate results.',
    'The original totals are 120, 340 and 370. Reversing the tie changes the middle result to 150, while the final total remains 370.'
  ],
  [
    'In a CTE, assign ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) to completed rows. The outer query keeps row number 1. Sort both columns descending so there is a stable winner when dates tie.',
    'In a test copy, make order 109 pending. Predict which order replaces it and verify the expected status rule.',
    'Order 106 is now Asha’s latest completed order. Using all statuses would wrongly keep 109.'
  ],
  [
    'Write a small review table with one line per report and columns for expected rows, actual rows and expected totals. For the latest-order output, compare COUNT(*) with COUNT(DISTINCT customer_id). Compare customer and region revenue before joining to any optional fields.',
    'Suppose the latest-order output contains four rows but only three distinct customers. Show how you would find the duplicate key and which part of your query to inspect.',
    'GROUP BY customer_id HAVING COUNT(*) > 1 identifies the extra key. Check the rank filter, date ties and any join added after ranking.'
  ],
  [
    'Download payments.csv to your working folder. In Python, use import csv followed by with open("payments.csv", newline="") as file: and indent rows = list(csv.DictReader(file)) under it. Then print len(rows), rows[0], and type(rows[0]["amount"]). In the browser lab, paste this lesson’s CSV into a triple-quoted string named text and read csv.DictReader(io.StringIO(text)) after importing io.',
    'Print just the payment ID and raw amount for P04 and P07. Explain why converting all amounts without checking errors would stop the script.',
    'P04 contains the string invalid, which int() cannot parse. P07 contains the string 0, which converts to the valid number zero.'
  ],
  [
    'For each row, try int(row["amount"]). Catch ValueError and record the payment ID and raw value in a rejected list. For converted amounts, check if status equals complete before adding to the reporting list. Print the three list sizes to see that every source row went somewhere.',
    'In a copy, replace P04’s amount with 45 and run again. Compare the rejection count, accepted count and accepted total.',
    'The rejected count becomes zero, accepted rows rise to six, and the accepted amount increases by 45.'
  ],
  [
    'After the validation from Day 27, create totals = {}. For each accepted row, get its region and use totals[region] = totals.get(region, 0) + amount. Assigning a valid zero creates a region entry you can display. Compare sum(totals.values()) with the sum of the accepted rows directly.',
    'In a copy, add another valid completed payment for East worth 20. Check whether East remains in the report and how the overall total changes.',
    'East rises from zero to 20 and the accepted total rises from 590 to 610.'
  ],
  [
    'Use sorted(totals.items(), key=lambda pair: (-pair[1], pair[0])). The negative amount sorts highest first; the label sorts A to Z within a tie. Look at the first row only after checking that the sorted output contains a row.',
    'Set South to the same value as North in a copy. Then try an empty dictionary. Record how your report behaves in both cases.',
    'North sorts first in the tie. Empty input should produce a message such as "No valid payments" rather than an index error.'
  ],
  [
    'Split your script into read_payments, classify_payments and summarize_by_region. Give each function a clear input and return value. A report that prints accepted, rejected and excluded row counts can be checked without a debugger.',
    'Add a completed row with a blank amount to a test file and rerun the script without editing its code. Save the before and after logs.',
    'The rejection count rises by one. The accepted amounts and accepted row count stay the same.'
  ],
  [
    'Before the campaign, New visitors had 800 visits, 100 checkouts and 40 orders. Visit-to-checkout is 100/800 = 12.5%. Checkout-to-order is 40/100 = 40%. Overall order conversion is 40/800 = 5%. Label each column so a reader knows exactly what the denominator is.',
    'Calculate all three rates for Returning visitors before the campaign. Which segment had a higher visit-to-checkout rate?',
    'Returning had 40% visit-to-checkout, 50% checkout-to-order and 20% visit-to-order. Its visit-to-checkout rate exceeded New’s 12.5%.'
  ],
  [
    'Write the before and after rates for New and Returning side by side. New stays at 5% and Returning stays at 20%. The returning share rises from 20% to 70%. Weight the after rates by the original shares: 0.8 × 5% + 0.2 × 20% = 8%.',
    'Imagine the same rates with a visitor mix that is half New and half Returning. Estimate the overall rate without changing either segment.',
    'The overall rate would be 12.5%. A change in the visitor mix can move the headline rate even when segment rates stay fixed.'
  ],
  [
    'A percentage point is the difference between two percentages. One lost order changes the New rate by 1/300 × 100, about 0.33 percentage points. Apply the same calculation to Returning visitors using 700 as the denominator.',
    'Run a two-order drop for each after-period segment. Report the original rate, revised rate and change next to the visitor count.',
    'New drops from 5.00% to 4.33%. Returning drops from 20.00% to 19.71%. The smaller group moves further.'
  ],
  [
    'A holdout group is a set of eligible people who do not receive the campaign during the test. Assign people randomly and keep the assignment fixed so repeat visitors do not switch groups. For each group, divide orders by assigned eligible users, using the same time window.',
    'Create a copy of the result table where the control group gets 42 orders instead of 36. Write the new decision summary in one sentence.',
    'Both rates are 14%, so the measured lift is zero. The result gives no positive evidence to expand in that scenario.'
  ],
  [
    'Lead with what you can defend: overall orders per visit increased, while each segment stayed flat. Put both segment rates and visitor counts in the same visual so the reader can see the mix change. Recommend a small controlled test before expanding spend.',
    'Write a three-sentence update to Marketing with the headline, the segment evidence and what you would measure next.',
    'A defensible update includes 8% to 15.5% overall, stable 5% and 20% segment rates, and a randomized test as the next evidence to collect.'
  ],
  [
    'Think of Sales as the table of things that happened, with one row per order. A dimension is a unique list used to filter those rows. In Power Query duplicate Sales, keep just product, and remove duplicates. In Model view connect Product[product] (one) to Sales[product] (many). Repeat for Region and Date.',
    'Use a Product slicer to select P1 and check the order rows against the CSV. Clear the slicer and compare the row count.',
    'P1 returns orders 801 and 803. Clearing the filter restores all six orders.'
  ],
  [
    'In Power BI choose New measure and enter Revenue = SUM(Sales[amount]). Add it to a card. Use the Region dimension field in a slicer rather than putting a second, separate filter on the fact table. A measure recalculates for the rows visible under the current filters.',
    'Select East and November 2 together. Record the card value and trace it to the CSV.',
    'The card should show 70, from order 804. Clearing the date filter while keeping East raises it to 100.'
  ],
  [
    'A share compares the selected region’s revenue to all regions over the same dates. Create Region share = DIVIDE([Revenue], CALCULATE([Revenue], REMOVEFILTERS(Region))). Use your actual dimension table name, keep the date slicer in place, and format the measure as a percentage.',
    'Clear the date slicer with East selected, then pick November 3. Write the numerator and denominator you expect for each.',
    'Across all dates East is 100/600, or 16.67%. On November 3 it is 30/200, or 15%.'
  ],
  [
    'Use a bar chart for regions and a date-ordered chart for the three days. Put Revenue in the title and label the currency or amount unit used in the file. Add a short note that North and South tie; use labels so the reader can get the answer without reading colors.',
    'Ask a reviewer to find the highest day and tied regions, or check the page yourself at phone width. Make one adjustment based on what is hard to read.',
    'North and South tie at 250. November 2 is highest at 220. A reader should be able to find both facts without guessing the legend.'
  ],
  [
    'In Power BI Desktop choose Modeling → Manage roles and create an East role with a Region filter such as [region] = "East". Use View as to test it. This is row-level security: the role limits which data rows the viewer can see.',
    'While viewing as East, select November 1. Then clear that date and compare the result with the unfiltered reviewer view.',
    'East has no revenue on November 1. Clearing the date shows 100 under the East role and 600 as the unrestricted reviewer.'
  ],
  [
    'Draw four boxes: ticket opens, ticket enters a queue, someone takes ownership, and the target is checked. In the supplied CSV, D holds hours waited and E holds the target. Add a Late column and use =D2>E2. Check one row by hand before filling down.',
    'Add a High ticket waiting exactly eight hours and decide what the report should say. Write this example into your definition.',
    'Exactly eight hours is within target. A strictly greater-than comparison marks a ticket late only after it crosses the limit.'
  ],
  [
    'Write the rule in full: late-ticket rate is the number of tickets past their own target divided by the number of eligible tickets in the snapshot. A High ticket uses eight hours and a Low ticket uses 24. Include the snapshot time and who owns the metric.',
    'Add an on-time High ticket to a copy. Recalculate the High rate and explain why the numerator stays fixed.',
    'Two of four High tickets are late, or 50%. Previously it was two of three, about 66.67%.'
  ],
  [
    'Make a two-row queue table with total tickets, late tickets and late rate. Billing is 3/3 and Support is 0/3. Use that difference to choose where to investigate first. Ask for arrival times, reassignment counts or staffing data before naming a cause.',
    'Suppose Billing adds three on-time tickets in the next snapshot. Recalculate and write what this changes about your next action.',
    'Billing becomes 3/6, or 50%. It is still worth checking, and both the sample size and the change belong in the discussion.'
  ],
  [
    'Write: "As a queue lead, I want an alert after a ticket exceeds its own target so I can assign help before it waits longer." Format each test with the starting ticket, what happens, and the visible result. For a High ticket at exactly eight hours, the expected result is no alert.',
    'Add a test at nine hours, a retry test for the same ticket and a missing-priority test. Specify one clear outcome for each.',
    'Send an alert at nine hours, avoid a duplicate alert on retry, and flag the missing priority for review instead of inventing a threshold.'
  ],
  [
    'Compare a small alert pilot with changing how every ticket is routed. A pilot proposal should name the owner, queue, dates and a measure. For example, track the percent of eligible Billing tickets late for two weeks and guard against rising duplicate alerts.',
    'Write a stop condition and explain how you would tell whether alerts are helping rather than adding work.',
    'A useful pilot compares the late rate against a baseline and also tracks alert volume or duplicate alerts. A clear stop condition states when the queue lead pauses the trial.'
  ],
  [
    'Use a short project brief: Leadership needs known completed revenue by month to decide what to review. Each source row is one order line. Your outputs are a clean table, an exceptions list and a one-page report. Build an issue log with the row key, issue, action and owner.',
    'Suppose a second C05/1 has a different amount. Describe how your issue log and deduplication rule should handle it.',
    'Conflicting rows for the same key need review. Keep both source rows in the audit trail and resolve the conflict before including the amount.'
  ],
  [
    'Build your pipeline in the tool you can explain best. Keep a Raw input, produce a clean table, and send exclusions to a separate output with reasons. With this file, 10 raw rows become 9 after deduplication, and six known completed lines remain after excluding canceled, pending and missing amounts.',
    'In a copy, confirm the missing C06 amount as 40. Rerun your steps from raw input and reconcile the result.',
    'The pipeline returns seven known completed lines and 690 known completed revenue after resolving the amount.'
  ],
  [
    'Create a table with Region, November, December, and Change. For North, November is 150 and December is 250, giving +100. For South, 80 and 170 give +90. Record the unknown East amount in a separate flag so a blank does not turn into a proven zero.',
    'Calculate the overall percentage change using November as the baseline. Write a note explaining why the East result still needs investigation.',
    'Known revenue rose about 82.61%. One December East amount is still unresolved, so the figure describes known completed revenue.'
  ],
  [
    'Place the monthly totals at the top of one page. Use a labelled chart and a small region table. Below the December figure, put the exception in plain language. Pick one value and point from the chart to the summary table and then to its original rows.',
    'Set the report to South and check how it renders in a narrow window. Trace both monthly values and check that the filter is obvious.',
    'South shows November 80 and December 170. The report should name the selected region and make clearing the filter easy.'
  ],
  [
    'Use this order for your walkthrough: the business question, your result, the checks that support it, and the next decision. Include a short README with the exact steps to rerun the work. Have a reviewer start from the raw file and reproduce a total without your help.',
    'Write the opening and closing sentences of a two-minute walkthrough. Then role-play a reviewer asking whether the figure can be called final.',
    'A strong answer names the known 190 increase, points to the unresolved C06/1 line, and asks Finance to confirm that value before treating the result as final.'
  ]
]

export const journeyStarters = {
  1: 'F2  =A2&"/"&B2\nG2  =COUNTIF($F$2:$F$9,F2)',
  16: `SELECT order_id, order_date, amount
FROM orders
WHERE status = 'completed'
ORDER BY order_date, order_id;`,
  17: `SELECT customer_id, COUNT(*) AS orders, SUM(amount) AS revenue
FROM orders
WHERE status = 'completed'
GROUP BY customer_id;`,
  18: `SELECT c.name, COUNT(o.order_id) AS completed_orders
FROM customers AS c
LEFT JOIN orders AS o
  ON c.customer_id = o.customer_id AND o.status = 'completed'
GROUP BY c.customer_id, c.name;`,
  26: `import csv

with open("payments.csv", newline="") as file:
    rows = list(csv.DictReader(file))

print(len(rows))
print(rows[0])
print(type(rows[0]["amount"]))`
}
