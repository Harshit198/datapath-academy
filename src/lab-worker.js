var S=`CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
  order_date TEXT NOT NULL,
  status TEXT NOT NULL,
  amount INTEGER NOT NULL
);

INSERT INTO customers VALUES
  (1, 'Asha', 'North'),
  (2, 'Bilal', 'South'),
  (3, 'Chitra', 'North'),
  (4, 'Dev', 'East'),
  (5, 'Esha', 'South');

INSERT INTO orders VALUES
  (101, 1, '2026-11-01', 'completed', 120),
  (102, 2, '2026-11-01', 'completed', 80),
  (103, 1, '2026-11-04', 'canceled', 60),
  (104, 3, '2026-11-05', 'completed', 150),
  (105, 2, '2026-11-05', 'completed', 170),
  (106, 1, '2026-11-08', 'completed', 220),
  (107, 3, '2026-11-08', 'pending', 90),
  (108, 5, '2026-11-09', 'canceled', 200),
  (109, 1, '2026-11-08', 'completed', 30);
`,E={sql:{title:"Find the sales that belong in the report",task:"Finance asks how much revenue came from completed orders and how many such orders were recorded. Canceled and pending orders are excluded.",query:`SELECT COUNT(*) AS orders, SUM(amount) AS revenue
FROM orders
WHERE status = 'completed';`,results:[[6,770]],why:"WHERE keeps the six completed rows before COUNT and SUM run. If the filter is removed, pending and canceled amounts enter the total.",challenge:"Group completed orders by customer ID and return customers whose completed revenue is at least \u20B9200. Sort by customer ID.",solution:`SELECT customer_id, SUM(amount) AS revenue
FROM orders
WHERE status = 'completed'
GROUP BY customer_id
HAVING SUM(amount) >= 200
ORDER BY customer_id;`,expected:[[1,370],[2,250]],review:"Customer 3 has \u20B9150 in completed revenue. Adding the pending \u20B990 would incorrectly qualify that customer."},sqljoins:{title:"Find the customers who never completed an order",task:"Build a customer-level report that retains people with no orders, including people who only have canceled orders.",query:`SELECT c.name, COUNT(o.order_id) AS completed_orders
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.customer_id AND o.status = 'completed'
GROUP BY c.customer_id, c.name
ORDER BY c.customer_id;`,results:[["Asha",3],["Bilal",2],["Chitra",1],["Dev",0],["Esha",0]],why:"Put the status condition in ON so unmatched customers remain. COUNT(o.order_id) counts matched order IDs and returns zero for an unmatched customer.",challenge:"Return only the names of customers with no completed orders. Sort them by customer ID.",solution:`SELECT c.name
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.customer_id AND o.status = 'completed'
WHERE o.order_id IS NULL
ORDER BY c.customer_id;`,expected:[["Dev"],["Esha"]],review:"Dev has no orders at all. Esha has an order, but it was canceled. Both meet the actual definition."},sqlcte:{title:"Build a summary that is easy to audit",task:"Find how much each region\u2019s customers spent on completed orders. First compute one row per customer, then aggregate those customer totals.",query:`WITH customer_totals AS (
  SELECT customer_id, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'completed'
  GROUP BY customer_id
)
SELECT c.region, SUM(t.revenue) AS revenue
FROM customer_totals AS t
JOIN customers AS c ON c.customer_id = t.customer_id
GROUP BY c.region
ORDER BY c.region;`,results:[["North",520],["South",250]],why:"Run SELECT * FROM customer_totals as the final statement first to verify the intermediate totals of \u20B9370, \u20B9250, and \u20B9150. The regional result should reconcile to \u20B9770.",challenge:"Use the same CTE to report every region, including regions with zero completed revenue. Sort by region.",solution:`WITH customer_totals AS (
  SELECT customer_id, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'completed'
  GROUP BY customer_id
)
SELECT c.region, COALESCE(SUM(t.revenue), 0) AS revenue
FROM customers AS c
LEFT JOIN customer_totals AS t ON t.customer_id = c.customer_id
GROUP BY c.region
ORDER BY c.region;`,expected:[["East",0],["North",520],["South",250]],review:"East appears because the customer table drives the left join. COALESCE changes a group with no completed revenue from NULL to zero."},sqlwindow:{title:"Track running customer revenue",task:"Show each completed order next to the customer\u2019s total through that order. Two of Asha\u2019s orders share a date, so the query needs a stable tie-breaker.",query:`SELECT order_id, customer_id, amount,
  SUM(amount) OVER (
    PARTITION BY customer_id
    ORDER BY order_date, order_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_revenue
FROM orders
WHERE status = 'completed'
ORDER BY customer_id, order_date, order_id;`,results:[[101,1,120,120],[106,1,220,340],[109,1,30,370],[102,2,80,80],[105,2,170,250],[104,3,150,150]],why:"The partition restarts for each customer. Ordering by date and order ID makes orders 106 and 109 accumulate in a predictable order.",challenge:"Return each customer\u2019s most recent completed order ID and amount. For orders on the same date, choose the larger order ID.",solution:`WITH ranked_orders AS (
  SELECT customer_id, order_id, amount,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id
      ORDER BY order_date DESC, order_id DESC
    ) AS position
  FROM orders
  WHERE status = 'completed'
)
SELECT customer_id, order_id, amount
FROM ranked_orders
WHERE position = 1
ORDER BY customer_id;`,expected:[[1,109,30],[2,105,170],[3,104,150]],review:"The ranking is over completed orders only. Filtering the ranking in the outer query keeps the first row per customer."}};var w=[["Region","Status","Amount","Customer ID"],["North","completed",120,1],["South","completed",80,2],["North","canceled",60,1],["North","completed",150,3],["South","completed",170,2],["North","completed",220,1],["North","pending",90,3],["South","canceled",200,5],["North","completed",30,1]],k=w.map(r=>r.join(",")).join(`
`),C={excel:{title:"Excel",tasks:[{title:"Reconcile the export",prompt:"Add every amount in C2:C10. Check the total before filtering the data.",starter:"=SUM(",solution:"=SUM(C2:C10)",expected:1120},{title:"Count orders in scope",prompt:"Use column B to count the completed orders.",starter:"=COUNTIF(",solution:'=COUNTIF(B2:B10,"completed")',expected:6},{title:"Report completed revenue",prompt:"Sum the amounts in column C where the status in column B is completed.",starter:"=SUMIF(",solution:'=SUMIF(B2:B10,"completed",C2:C10)',expected:770},{title:"Calculate average completed order value",prompt:"Average amounts in column C for completed orders only.",starter:"=AVERAGEIF(",solution:'=AVERAGEIF(B2:B10,"completed",C2:C10)',expected:770/6}]},sql:{title:"SQL",tasks:Object.values(E).map((r,n)=>({title:r.title,prompt:r.challenge,starter:[`SELECT customer_id,
FROM orders`,`SELECT c.name
FROM customers AS c`,`WITH customer_totals AS (

)
SELECT`,`WITH ranked_orders AS (

)
SELECT`][n],solution:r.solution,expected:r.expected}))},python:{title:"Python",tasks:[{title:"Read and count a sales export",prompt:"Use csv.DictReader and print the number of data rows, excluding the header.",starter:`import csv

with open("sales.csv", newline="") as file:
    rows = list(csv.DictReader(file))

# Print the number of rows.
`,solution:`import csv

with open("sales.csv", newline="") as file:
    rows = list(csv.DictReader(file))

print(len(rows))`,expected:"9"},{title:"Total completed revenue",prompt:"Read the CSV, keep completed rows, convert amounts to integers, and print the total.",starter:`import csv

with open("sales.csv", newline="") as file:
    rows = list(csv.DictReader(file))

# Print completed revenue.
`,solution:`import csv

with open("sales.csv", newline="") as file:
    rows = list(csv.DictReader(file))

total = sum(int(row["Amount"]) for row in rows if row["Status"] == "completed")
print(total)`,expected:"770"},{title:"Group revenue by region",prompt:"Group completed revenue by region. Print one line per region in alphabetical order, using the format Region amount.",starter:`import csv
from collections import defaultdict

totals = defaultdict(int)

# Read sales.csv, then fill and print totals.
`,solution:`import csv
from collections import defaultdict

totals = defaultdict(int)
with open("sales.csv", newline="") as file:
    for row in csv.DictReader(file):
        if row["Status"] == "completed":
            totals[row["Region"]] += int(row["Amount"])

for region, amount in sorted(totals.items()):
    print(region, amount)`,expected:`North 520
South 250`},{title:"Rank customers by revenue",prompt:"Total completed revenue by customer ID. Print the highest-spending customer ID and total, separated by a space. If totals tie, use the lower ID.",starter:`import csv
from collections import defaultdict

totals = defaultdict(int)

# Build totals by customer ID.
# Print the top customer ID and amount.
`,solution:`import csv
from collections import defaultdict

totals = defaultdict(int)
with open("sales.csv", newline="") as file:
    for row in csv.DictReader(file):
        if row["Status"] == "completed":
            totals[int(row["Customer ID"])] += int(row["Amount"])

customer, total = min(totals.items(), key=lambda pair: (-pair[1], pair[0]))
print(customer, total)`,expected:"1 370"}]}};var e=(r,n,d,s,i,l,c)=>({title:r,brief:n,tasks:d,question:s,answer:i,explanation:l,resource:c}),m=(r,n,d,s)=>({title:r,file:n,csv:d,days:s}),y=[m("Read the data before you trust it","raw-sales.csv",`order,line,region,status,amount
A10,1,North,complete,120
A10,2,North,complete,30
A11,1, south ,Complete,80
A12,1,North,Canceled,60
A13,1,East,complete,
A14,1,East,complete,0
A14,1,East,complete,0
A15,1,South,pending,90`,[e("What does one row represent?","Your manager sends you a store export and asks for a sales total. Before you add anything, check which rows are separate items and which ones might have been copied twice.",["Make a working copy. Write a short description of each column: order ID, item line number, region, status and amount. Note which column has a blank.","Fill in the Key and COUNTIF formulas from the example. Find the two A10 items and the repeated A14 item. Highlight the repeated key without deleting anything from the original file.","Count each order-and-line key once. Save your working sheet and write one question you would ask the person who sent the file."],"How many distinct order-line keys are present?",7,"Eight raw rows include a repeated A14/1 key. The remaining seven keys are distinct.","lesson/quality"),e("Standardize labels without losing the source","A dashboard split South into separate categories because one file has extra spaces and inconsistent case.",["Keep the raw sheet or file untouched. Add cleaned columns that trim the region and normalize region and status to a consistent case.","Compare the raw and cleaned category lists. Use the row ID to trace every changed label.","Create a small mapping table and record which rows changed."],"How many distinct region labels remain after cleaning?",3,"North, South and East remain. Trimming and case normalization merge the two South spellings.","lesson/query"),e("Missing is different from zero","An East row has no amount. Another East row has an explicitly recorded zero. The report needs to distinguish them.",["Separate blank amounts, valid zeros, and valid positive amounts. Avoid replacing a blank with zero.","After removing the repeated A14/1 row, make a mini quality report with counts for each category.","Draft a decision on whether the blank row should be quarantined for revenue calculations."],"How many rows have an unknown amount after removing the duplicate?",1,"A13/1 is the single unknown. A14/1 is an explicit zero.","lesson/quality"),e("Build the first clean sales file","Finance needs a sales total it can trace back to the export. Keep a clean copy for reporting and a short list of everything you left out.",["Clean up the region and status labels. Keep one copy of A14/1 and list A13/1 as an order line with a missing amount.","Filter the clean copy to completed rows with known amounts. Sum those amounts, then add the eligible rows by hand from the raw file to check that both totals agree.","Write down the starting row count, which rows you removed or excluded, and the final amount. A teammate should be able to explain every row."],"What is the verified known completed revenue?",230,"A10 contributes 120 + 30, A11 contributes 80, and A14 contributes 0. The blank, canceled, and pending amounts do not contribute.","lesson/excelcontrols"),e("Explain what the clean file can tell you","The manager wants one revenue figure and a decision on whether it can be published.",["Create a one-row control summary and a separate list of exclusions. Identify the unknown row that may change revenue later.","Compare known completed revenue with all known amounts across all statuses after deduplication.","Write a three-sentence handoff with the reported figure, the limitation, and the next check."],"What is the difference between all known amounts and known completed revenue?",150,"The gap is 60 canceled plus 90 pending. The unknown amount remains outside both sums.","cases/missing-revenue")]),m("Build useful Excel workbooks","store-orders.csv",`order,region,status,amount,product
201,North,completed,120,P1
202,South,completed,80,P2
203,North,canceled,60,P1
204,North,completed,150,P3
205,South,completed,170,P2
206,North,completed,220,P1
207,North,pending,90,P3
208,South,canceled,200,P4
209,North,completed,30,P1`,[e("Make a source table that survives new rows","Create a tidy Excel table for the store\u2019s sales export.",["Import the CSV into Excel, inspect the numeric Amount column, and convert the range into a named table.","Add a total outside the source rows and reconcile it to a manually checked calculation.","Add a temporary row with a 10 amount and check that the table and total update. Remove the test row."],"What is the amount total before any status filter or temporary row?",1120,"All nine source amounts sum to 1,120.","labs/excel/1"),e("Make status counts that update","Operations needs completed-order counts and wants an easy way to spot an unexpected status.",["Use COUNTIF for completed, canceled, and pending. Check that the three counts add to the table row count.","Add a validation list to a status input cell and test whether it rejects a spelling error.","Build a small exception counter for entries outside the allowed status list."],"How many source rows are completed?",6,"Rows 201, 202, 204, 205, 206 and 209 are completed.","labs/excel/2"),e("Summarize completed revenue by region","Prepare a two-line report for the regional leads.",["Build a pivot with Region in Rows, Amount in Values set to Sum, and Status filtered to completed.","Cross-check pivot numbers with SUMIFS using both region and status criteria.","Change the status filter to include canceled orders and explain the difference, then restore the correct scope."],"What is completed revenue for North?",520,"North has four completed sales worth 120, 150, 220 and 30.","lesson/lookup"),e("Join a product label with an exact lookup","The product owner gives you a short lookup table: P1 Hardware, P2 Service, P3 Hardware. P4 is absent.",["Create the three-row product lookup table. Use XLOOKUP or an exact-match equivalent to add a product category.","Give unmatched IDs a visible Unmapped label and inspect the affected orders.","Write a control for duplicate or missing lookup IDs before distributing the workbook."],"What amount belongs to the order with the unmapped product ID?",200,"Order 208 uses P4 and has a recorded amount of 200. Its canceled status does not repair the missing lookup.","lesson/lookup"),e("Publish a compact Excel performance card","Build a mini scorecard with completed revenue, completed orders, and average completed order value.",["Calculate the three measures using your table and confirm the average independently with AVERAGEIF.","Show North and South completed revenue in a labelled bar chart with a zero baseline.","Add the scope and one line explaining why canceled and pending rows were excluded."],"What is average completed order value rounded to two decimals?",128.33,"Completed revenue 770 divided by 6 completed orders is 128.333\u2026, or 128.33 rounded.","labs/excel/4")]),m("Transform recurring data with Power Query","monthly-exports.csv",`file,order,region,amount
november.csv,301,North,100
november.csv,302,South,120
november.csv,303,North,60
december.csv,304,South,90
december.csv,305,North,150
december.csv,306,East,50
december-copy.csv,304,South,90
december-copy.csv,305,North,150
december-copy.csv,306,East,50`,[e("Set types before combining files","Prepare a repeatable import of monthly order extracts in Power Query in Excel or Power BI Desktop.",["Load the practice CSV and inspect inferred column types. Set Order to text and Amount to a whole number.","Group by File and record counts and totals. Identify which source names represent the same period.","Save the first input profile so you can compare later refreshes."],"How many rows are in the unfiltered file?",9,"Each of the three source names contributes three rows.","lesson/query"),e("Append verified monthly records","The folder includes a copied December extract. Confirm that it is the same data before excluding it.",["Compare December and its copy by order, region and amount. Restrict approved files before stacking rows.","Append November and December and confirm that every order ID appears once.","Compare the combined count with the source-file control totals."],"How many rows belong in the verified combined dataset?",6,"Each approved month contributes three rows. The copied December rows are excluded.","lesson/automation"),e("Merge a region dimension safely","A lookup sheet maps North to City, South to City, and East to Rural.",["Make the region lookup as a separate table. Verify that Region is unique in the lookup.","Merge the six verified order rows to the lookup using a left join and expand the Market column.","Check the row count and amount total before and after expansion."],"What is the total revenue for the City market?",520,"North contributes 310 and South contributes 210. East\u2019s 50 belongs to Rural.","lesson/query"),e("Unpivot a target workbook","Assume targets are North 150 in November and 180 in December, South 130 and 160, East 20 and 70.",["Create a three-row target table with November and December in separate columns. Unpivot those month columns.","Name the resulting fields Region, Month and Target. Verify one row per region-month.","Check December\u2019s targets against the original wide table."],"What is December\u2019s total target?",410,"December targets add to 180 + 160 + 70 = 410.","lesson/query"),e("Run a failure drill before publishing","A second copy of December drops into the refresh folder just before the review.",["Refresh using the approved input rule. Add distinct-order and per-period total controls.","Test with the copied file included and compare it against the verified scenario.","Write a short runbook describing how to stop release, alert an owner and replay the refresh."],"How much would the unfiltered copy overstate revenue?",290,"The extra December file repeats 90 + 150 + 50 = 290.","cases/refresh-failure")]),m("Query data with SQL","sql-orders.csv",`order_id,customer_id,date,status,amount
101,1,2026-11-01,completed,120
102,2,2026-11-01,completed,80
103,1,2026-11-04,canceled,60
104,3,2026-11-05,completed,150
105,2,2026-11-05,completed,170
106,1,2026-11-08,completed,220
107,3,2026-11-08,pending,90
108,5,2026-11-09,canceled,200
109,1,2026-11-08,completed,30`,[e("Filter, sort and inspect orders","Write a query for completed orders and make its output reproducible.",["Run SELECT for order ID, date and amount, filter status with WHERE, and sort by date then order ID.","Run a second SELECT just for rows on November 8 and compare it with the raw CSV.","Save both queries and a sentence explaining why order ID is used as a tie-breaker."],"How many completed orders occurred on November 8?",2,"Orders 106 and 109 are completed. Order 107 is pending.","labs/sql/1"),e("Aggregate customer revenue","Give Finance one row per customer with completed order count and total.",["Write a GROUP BY query after filtering to completed orders. Predict the output before running it.","Apply HAVING to keep customers with at least 200 revenue. Compare this with filtering individual orders above 200.","Save the results and explain why these filters answer different questions."],"How many customers have at least 200 in total completed revenue?",2,"Customer 1 has 370 and customer 2 has 250. Customer 3 has only 150.","labs/sql/1"),e("Keep customers with no completed orders","The customer table in the SQL lab includes five people. Find those without completed orders without losing people with no orders.",["Draft a left join with Customers on the left. Put the completed-status condition in ON.","Compare COUNT(*) and COUNT(order_id) for people with no matches. Check their names and explain the discrepancy.","Return the unmatched customers using an IS NULL check on the right-side key."],"How many customers have no completed orders?",2,"Dev has no orders and Esha only has a canceled order, so both have zero completed orders.","labs/sql/2"),e("Stop a join from multiplying money","Imagine a shipment table has two shipment rows for order 101 and one for order 102.",["Draw the expected joined rows for the two orders. Calculate the inflated amount if you sum after a raw join.","Design a query that groups shipments by order ID before joining the results back to Orders.","Write two assertions: one row per order after joining and total revenue equal to the source."],"What is the inflated total after joining these two orders to their shipments?",320,"The join repeats order 101\u2019s 120 twice and adds order 102\u2019s 80 once. The correct order-grain total is 200.","cases/duplicate-join"),e("Build a conditional KPI in SQL","Use one grouped query to report every order and its completed share.",["Write COUNT(*) and SUM(CASE WHEN status = ... THEN 1 ELSE 0 END) in the same SELECT.","Divide by the eligible count using decimal arithmetic and compare with a spreadsheet result.","Explain why filtering the input to completed rows yields the wrong denominator for this KPI."],"What is the completed share as a percentage rounded to two decimals?",66.67,"Six out of nine rows are completed, or 66.666\u2026%.","lesson/sqlconditional")]),m("Build advanced SQL reports","customer-totals.csv",`customer_id,name,region,completed_revenue
1,Asha,North,370
2,Bilal,South,250
3,Chitra,North,150
4,Dev,East,0
5,Esha,South,0`,[e("Break a report into CTEs","Work from orders to customer revenue to region revenue without getting lost in one large query.",["Use a CTE to return one row per customer with completed revenue.","Select from the CTE on its own and compare its output with the provided customer totals.","Join to Customers, group by region, and reconcile the resulting totals."],"What is North\u2019s completed revenue?",520,"Asha contributes 370 and Chitra contributes 150.","labs/sql/3"),e("Show zero-activity regions","The report must include regions with no completed sales, even when orders are absent.",["Start the outer query from Customers and left join the CTE of completed order totals.","Replace NULL sums with zero only after confirming that the join absence means zero activity.","Compare the result with an inner join and explain which region disappears."],"What revenue should be reported for East?",0,"East\u2019s customer has no completed activity and is retained by the left join.","labs/sql/3"),e("Compute a running total","Finance wants each completed order with the customer\u2019s revenue through that point.",["Partition an ordered SUM window by customer ID. Add an explicit ROWS frame and a stable ordering.","Trace Asha\u2019s rows by hand and compare with the query output.","Swap the order of the two November 8 IDs in a temporary query to see how peer order affects intermediate values."],"What is Asha\u2019s running revenue immediately after order 106?",340,"Order 101 adds 120 and order 106 adds 220. Order 109\u2019s 30 is added next.","labs/sql/4"),e("Pick the latest completed order per customer","Use ranking to build a follow-up report with one order per customer.",["Filter completed orders before ranking. Use ROW_NUMBER partitioned by customer and order date descending.","Use order ID descending as a tie-breaker, and select rank 1 from an outer query.","Check that each output customer appears once, and compare the two same-date orders for Asha."],"Which order ID is selected as Asha\u2019s latest completed order?",109,"Orders 106 and 109 share a date; the tie rule chooses the larger ID.","labs/sql/4"),e("Validate a SQL report before handing it over","Build an audit tab for your CTE and window queries.",["Add row counts and distinct key counts for each output. Confirm eligible customers match the window-query output.","Reconcile customer totals to region totals and insert an explicit row for each zero-activity region.","Write two tests for an empty source and for two orders with an identical timestamp."],"How many customers should the latest-completed-order query return?",3,"Only Asha, Bilal and Chitra have completed orders. The zero-activity region report has a different scope.","lesson/sqlcte")]),m("Automate repeatable analysis with Python","payments.csv",`payment,region,status,amount
P01,North,complete,120
P02,South,complete,80
P03,North,canceled,60
P04,East,complete,invalid
P05,North,complete,220
P06,South,complete,170
P07,East,complete,0
P08,North,pending,90`,[e("Read a CSV and inspect its fields","Open the provided file in Python, or paste its content into csv.DictReader(io.StringIO(text)) in the browser lab.",["Read the file with DictReader and print the headers, first two rows, and number of records.","Print the type of Amount before parsing. Compare numeric-looking values, a zero and invalid.","Save a short profile with header names and any values that deserve validation."],"How many payment records are present, excluding the header?",8,"The data contains payments P01 through P08.","labs/python/1"),e("Separate bad rows from good rows","Convert amounts using an explicit check so malformed data stays visible.",["Parse valid integer amounts and capture failures with payment ID and a reason. Retain zero as a valid amount.","Filter valid rows to status complete, recording excluded canceled and pending payments.","Reconcile input rows to accepted, out-of-scope, and rejected rows."],"How many valid complete rows remain after rejecting malformed amounts?",5,"P01, P02, P05, P06 and P07 pass. P04 is malformed and P03 and P08 are out of scope.","labs/python/2"),e("Group payments by region","Make a reproducible summary that retains East\u2019s explicit zero.",["Use defaultdict(int) or an ordinary dictionary to accumulate valid completed amounts by region.","Print the results sorted by region. Reconcile group totals to a separate sum of complete rows.","Write one assertion that includes East with a zero total."],"What is North\u2019s verified completed amount?",340,"P01 and P05 contribute 120 + 220. Canceled and pending rows are excluded.","labs/python/3"),e("Rank regions with deterministic ties","Management wants the highest region and a repeatable sort order when values tie.",["Sort the region totals by amount descending and region name ascending. Return the top row.","Temporarily set South\u2019s amount equal to North\u2019s in a copy and verify the tie rule.","Add a test for an empty input and a fixture for two equal revenue values."],"How much higher is North than South on the original data?",90,"North totals 340 and South totals 250, for a difference of 90.","labs/python/4"),e("Turn the analysis into a repeatable script","Package your conversion, grouping and checks so someone can rerun them next month.",["Separate reading, validation and reporting into small functions with clear inputs.","Run a normal case, malformed amount case, empty input case, and explicit zero case. Record pass/fail outcomes.","Write a short run command and include the accepted totals and rejection count in the output."],"What is the final valid completed revenue total?",590,"North 340 plus South 250 plus East 0 equals 590.","lesson/pythonvalidate")]),m("Investigate patterns and test explanations","campaign-funnel.csv",`period,segment,visits,checkout,orders
Before,New,800,100,40
Before,Returning,200,80,40
After,New,300,40,15
After,Returning,700,280,140`,[e("Build a funnel with honest denominators","Marketing needs a baseline before it decides whether to scale a campaign.",["Compute visit-to-checkout, checkout-to-order, and visit-to-order conversion for each period and segment.","Label every denominator. Decide what a row represents and whether users are unique within the time window.","Highlight one stage where the volume of lost visits justifies further investigation."],"What is the all-visitor order conversion percentage before the campaign?",8,"80 orders divided by 1,000 visits is 8%.","lesson/funnels"),e("Catch an audience-mix effect","The headline says conversion improved, but the new and returning segments may tell a different story.",["Calculate before and after conversion by segment. Compare the shares of returning visitors.","Use the before-period visitor mix with after-period segment rates to build a like-for-like comparison.","Write one sentence distinguishing an observed change from a causal claim."],"What is the after-period conversion percentage for returning visitors?",20,"140 orders divided by 700 visits is 20%, the same as before.","cases/campaign-lift"),e("Use a simple sensitivity check","A small input change can matter disproportionately in a smaller group.",["Change one after-period new-visitor order to a non-order in a copy. Recalculate the conversion rate.","Repeat for returning visitors and compare the percentage-point changes.","Revert the test edits and describe why sample size should accompany rates."],"After removing one order from the new-visitor count, what is its rate as a percentage rounded to two decimals?",4.67,"14 / 300 is 4.666\u2026%, which rounds to 4.67%.","lesson/statistics"),e("Plan a holdout test","The campaign runs alongside other changes. Design a fairer comparison before authorizing more spend.",["Define the eligible population, random assignment rule, primary metric, and observation window.","Write a result table template with eligible counts and completed orders for treatment and control.","Suppose treatment gets 42 orders out of 300, and control gets 36 out of 300. Calculate the absolute lift and discuss uncertainty."],"What is that absolute lift in percentage points?",2,"Treatment is 14% and control is 12%, a two-point difference before considering uncertainty.","lesson/experiments"),e("Give a decision with a limit","Write the shortest clear answer to \u201CDid it work?\u201D using the data you have.",["Make a chart comparing the two segment conversion rates before and after. Include sample counts.","Show the overall change alongside the segmented rates. Flag the audience shift.","Draft a recommendation on whether to expand and what evidence would change your mind."],"What is the overall conversion rate after the campaign as a percentage?",15.5,"155 orders divided by 1,000 visits gives 15.5%; the change is consistent with audience mix.","lesson/interpretation")]),m("Build a dashboard people can use","bi-sales.csv",`order,date,product,region,amount
801,2026-11-01,P1,North,100
802,2026-11-01,P2,South,80
803,2026-11-02,P1,North,150
804,2026-11-02,P3,East,70
805,2026-11-03,P2,South,170
806,2026-11-03,P3,East,30`,[e("Design a small star schema","Open Power BI Desktop for this phase. Sketch sales at order grain and separate Product, Region, and Date dimensions.",["Import the CSV and create unique dimension lists. Mark the order ID as a fact key.","Create one-to-many, single-direction relationships into Sales where appropriate.","Validate that a dimension filter reduces the correct fact rows."],"How many unique products should the Product dimension contain?",3,"P1, P2 and P3 are unique dimension members.","lesson/modeling"),e("Write a measure and prove it responds to filters","Make a Revenue measure and compare outputs under two selections.",["Add Revenue = SUM(Sales[amount]) and display it in a card.","Add a Region slicer. Check North, South, and the unfiltered result against the CSV.","Write down which filter context each value represents."],"What should the unfiltered Revenue measure show?",600,"The six amounts sum to 600. North and South each contribute 250, and East contributes 100.","lesson/dax"),e("Show share without wiping out the date filter","Build a regional share measure using DIVIDE and a denominator that clears only Region.",["Create a measure that removes the Region dimension filter and retains the active date context.","Compare East share with no date filter and with November 2 selected. Reconcile both independently.","Add an explanation of why the denominator changes when the date changes."],"What is East\u2019s share on November 2 as a percentage rounded to two decimals?",31.82,"East has 70 of the 220 total on November 2, yielding about 31.82%.","lesson/dax"),e("Design an accessible report page","Make a dashboard that answers one decision: which region should be discussed first in the sales review?",["Create a labelled bar chart for region comparisons and a line chart for the three days.","Add units, a date range and a short takeaway. Verify that highlights can be understood without color.","Ask someone to identify a tied region and the highest-revenue date without explaining the charts."],"What was revenue on the highest-revenue day?",220,"November 2 totals 150 + 70 = 220, above November 1 at 180 and November 3 at 200.","lesson/visual"),e("Check view permissions before sharing","Prepare an East-only view. Use Desktop to test and Power BI Service only if you have access.",["Define a role that filters the Region dimension to East. Test it with View As in Desktop.","If you have Service access, verify Viewer role membership and refresh credentials. Otherwise document the future checks.","Capture an expected-visibility table for East viewers and an unfiltered reviewer."],"What revenue should the East-only role see with all dates selected?",100,"East sees 70 + 30. The unfiltered total remains 600.","lesson/service")]),m("Turn analysis into an operating decision","tickets.csv",`ticket,priority,queue,hours_waited,target_hours
T1,High,Billing,11,8
T2,Low,Support,4,24
T3,High,Billing,18,8
T4,High,Support,6,8
T5,Low,Billing,30,24
T6,Low,Support,12,24`,[e("Map the work before measuring it","A support team says tickets are late. First agree on what a late ticket means and where it waits.",["Map intake, routing, ownership, service target and escalation. Label the handoffs.","Define late as hours_waited strictly greater than target_hours. Calculate the count from the CSV.","List a question for each of the intake, queue, and escalation owners."],"How many tickets are late?",3,"T1, T3 and T5 have waited longer than their targets.","lesson/processhandoff"),e("Write a KPI that survives edge cases","Define a late-ticket rate for the weekly report without merging different priority thresholds.",["Write the numerator, denominator, cutoff and owner. Calculate rates for High and Low separately.","Add a boundary example with a High ticket at exactly eight hours and confirm whether it is late.","Reconcile total queue count and late count to the source."],"How many High-priority tickets are late?",2,"T1 and T3 are late. T4 is at six hours, within target.","lesson/reporting"),e("Find where to investigate first","Compare queues, but distinguish a clustering of overdue tickets from proof of a root cause.",["Calculate count and late rate by queue. Verify volumes before assigning a problem to one team.","List plausible causes such as staffing, routing, or missing information. Name evidence needed to test each.","Prioritize one interview and one additional field to collect."],"What is the late rate in the Billing queue as a percentage?",100,"All three Billing tickets are late. The sample is too small to establish why.","lesson/cases"),e("Write a user story and acceptance tests","Propose an alert when a ticket crosses its priority-specific threshold.",["Write a story with an actor, action and business outcome. State the scope and thresholds.","Create tests for past threshold, exactly at threshold, and missing priority. Make expected behavior observable.","Check your examples against a High ticket with a wait time of eight hours."],"On the first run, how many distinct tickets should generate an alert in this snapshot?",3,"T1, T3 and T5 each qualify for one alert. Running the same check again on this snapshot should generate no duplicate alerts.","lesson/acceptance"),e("Choose a practical fix and defend it","Two changes are proposed: an alert and a routing redesign. Make a case for what gets tested first.",["Compare expected impact, effort, dependencies and uncertainty. Specify a decision owner.","Estimate the scale of the current problem using the data, then define a success metric and measurement window.","Write a short handoff with a proposed pilot, stop condition, and one guardrail metric."],"How many tickets were within their allowed wait time?",3,"The three non-late tickets are T2, T4 and T6.","lesson/prioritization")]),m("Deliver a portfolio-ready capstone","capstone-orders.csv",`order,line,month,region,status,amount
C01,1,November,North,Complete,120
C01,2,November,North,Complete,30
C02,1,November,South,Complete,80
C03,1,November,East,Canceled,60
C04,1,December,North,Complete,220
C05,1,December,South,Complete,170
C05,1,December,South,Complete,170
C06,1,December,East,Complete,
C07,1,December,East,Pending,90
C08,1,December,North,Complete,30`,[e("Scope the capstone and audit the source","Leadership wants to know how known completed revenue changed month to month, and whether the data is ready to share.",["Write a one-paragraph brief defining the audience, grain, measure, exclusions and deliverables.","Profile duplicate keys, missing values, invalid labels and month coverage. Make an issue log.","Decide which rows can be resolved now and which missing values should be disclosed."],"How many distinct order-line keys are present?",9,"There are ten source rows and one duplicated key, C05/1.","lesson/quality"),e("Build and reproduce the clean view","Create the clean data pipeline as Power Query steps, Python code, or SQL views. Keep the input available for comparison.",["Deduplicate by verified order-line key, normalize status, and keep a separate unresolved-amount list.","Produce eligible completed rows grouped by month and region. Compare an independent calculation in a different tool.","Record raw count, removed rows, exclusions and known completed revenue with rerun instructions."],"What is the known completed revenue across both months?",650,"November contributes 230 and December contributes 420. The missing East amount stays unresolved.","lesson/automation"),e("Investigate the change and challenge your first answer","Build a month-over-month comparison and identify where the known change comes from.",["Compare each region\u2019s known completed revenue month to month. Note where zero activity and missing values differ.","Calculate absolute and relative totals. Identify the largest known regional contribution to the absolute change.","Write two competing explanations and one additional field or report that could distinguish them."],"How much did known completed revenue rise between months?",190,"The difference is December 420 minus November 230. North adds 100 and South adds 90; East remains unresolved.","lesson/interpretation"),e("Build the report and verify it like a reviewer","Create a one-page dashboard or workbook with monthly revenue, regional comparisons and a data-quality note.",["Show monthly totals with a simple visual, and a table with regional changes and counts.","Add a clear caveat for the unresolved East row. Test filters and compare against your independent controls.","Ask a reviewer to trace one number from the report to the raw file and record what was confusing."],"What should the report show for known completed revenue in December?",420,"December\u2019s known amounts are 220, 170 and 30. The blank completed amount is flagged separately.","lesson/visual"),e("Deliver the recommendation and defend your work","Present the finished project as if a hiring manager or team lead were reviewing it.",["Package the original sample, cleaned data, transformation steps, checks, and report together. Include instructions to reproduce the result.","Write a brief recommendation with the result, key caveat, next step, and one additional data request.","Rehearse a two-minute walkthrough, then review your work against grain, reconciliation, accessibility and reproducibility."],"How many completed order lines still have an unresolved amount?",1,"C06/1 is the only completed line with a blank amount. Mention it before presenting the known revenue as final.","projects")])],I=y.flatMap((r,n)=>r.days.map(d=>({...d,phaseIndex:n}))).map((r,n)=>({...r,number:n+1}));async function f(r,n=w,d={row:5,col:6,sheet:"Sheet1"}){let{default:s}=await import("./vendor/formulas.js");if(!r.startsWith("="))throw new Error("Start the formula with =.");let i=({row:h,col:u})=>n[h-1]?.[u-1]??null,c=new s({onCell:i,onRange({from:h,to:u}){let p=[];for(let t=Math.max(1,h.row);t<=Math.min(u.row,n.length);t++){let a=[];for(let o=Math.max(1,h.col);o<=Math.min(u.col,n[0].length);o++)a.push(i({row:t,col:o}));p.push(a)}return p}}).parse(r.slice(1),d);if(c&&typeof c=="object"&&"message"in c)throw new Error(c.message);return c}async function N(r){let{key:n,count:d}=JSON.parse(r),s=y[0].csv.split(`
`).map(t=>t.split(",")),i=t=>t[0]+"/"+t[1],l=(t,a)=>t.replace(/"(?:""|[^"])*"|\b(\$?[A-Z]{1,3})(\$?)(\d+)\b/gi,(o,g,v,b)=>!g||v?o:g+(Number(b)+a)),c=async t=>{let a=t.map(o=>[...o]);a[0].push("Key","Copies");for(let o=1;o<a.length;o++)a[o].push(await f(l(n,o-1),a,{row:o+1,col:6,sheet:"Sheet1"}));for(let o=1;o<a.length;o++)a[o].push(await f(l(d,o-1),a,{row:o+1,col:7,sheet:"Sheet1"}));return a},h=(t,a)=>t.slice(1).every((o,g)=>{let v=i(a[g+1]);return o[5]===v&&o[6]===a.slice(1).filter(b=>i(b)===v).length}),u=await c(s),p=s.map((t,a)=>a===7?[t[0],"2",...t.slice(2)]:t);return{rows:u,valid:h(u,s)&&h(await c(p),p)}}async function T(r){let{default:n}=await import("./vendor/sql.js"),d=await fetch(new URL("./vendor/sql-wasm.wasm",import.meta.url));if(!d.ok)throw new Error("The SQLite runtime could not be loaded.");let s=await n({wasmBinary:new Uint8Array(await d.arrayBuffer())}),i=new s.Database;try{i.run(S),i.run("PRAGMA query_only = ON;");let l=i.prepare(r);try{let c=l.getColumnNames();if(!c.length)throw new Error("Write a query that returns rows.");let h=[];for(;l.step()&&h.length<=100;)h.push(l.get());if(h.length>100)throw new Error("The result exceeds 100 rows.");return{columns:c,rows:h}}finally{l.free()}}finally{i.close()}}async function A(r,n=!1){let{loadPyodide:d}=await import("./vendor/pyodide.mjs"),s=await d({jsglobals:Object.create(null)});s.FS.writeFile("/home/pyodide/sales.csv",k),n&&s.FS.writeFile("/home/pyodide/payments.csv",y[5].csv);let i="",l=h=>{i.length<8e3&&(i+=h.slice(0,8e3-i.length)+`
`)};s.setStdout({batched:l}),s.setStderr({batched:l});let c=s.toPy(new Map);try{return s.runPython(r,{globals:c})?.destroy?.(),i.trim()}finally{c.destroy()}}async function x(r,n){let{formula:d,values:s}=JSON.parse(r),i=t=>[w[0],...w.slice(1).map((a,o)=>[a[0],t[o*2],t[o*2+1]===""?null:Number(t[o*2+1]),a[3]])],l=C.excel.tasks[n]?.solution,c=i(s),h=i(s.map((t,a)=>a===0&&n===1?t==="completed"?"pending":"completed":a%2===1?String(Number(t)+75):t)),u=await f(d,c),p=async(t,a)=>{let o=await f(l,t);return typeof a=="number"&&Math.abs(a-o)<1e-8};return{actual:u,valid:await p(c,u)&&await p(h,await f(d,h))}}var R={excel:x,sql:T,python:A,audit:N};self.addEventListener("message",async r=>{let{kind:n,source:d,journey:s,taskIndex:i}=r.data;if(!(!Object.hasOwn(R,n)||typeof d!="string"||d.length>1e4))try{let l=await R[n](d.trim(),n==="excel"?i:s);self.postMessage({result:l})}catch(l){self.postMessage({error:String(l.message||l).slice(0,2e3)})}});
