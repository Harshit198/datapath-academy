const sqlCustomers = [[1,'Asha'],[2,'Bilal'],[3,'Chitra'],[4,'Dev']]
const sqlOrders = [[101,1,'completed',120],[102,1,'pending',90],[103,2,'completed',80],[104,2,'completed',170],[105,3,'canceled',60]]
const sqlShipments = [[1,101],[2,101],[3,103],[4,104]]

export const sqlGuidedTables = [
  {name:'customers',columns:['customer_id','name'],types:['INTEGER','TEXT'],rows:sqlCustomers,changed:[...sqlCustomers,[5,'Farah']]},
  {name:'orders',columns:['order_id','customer_id','status','amount'],types:['INTEGER','INTEGER','TEXT','INTEGER'],rows:sqlOrders,
    changed:[...sqlOrders,[106,4,'completed',45],[107,2,'completed',50]]},
  {name:'shipments',columns:['shipment_id','order_id'],types:['INTEGER','INTEGER'],rows:sqlShipments,
    changed:[...sqlShipments,[5,106],[6,106]]}
]

export const sqlGuidedSetup = changed => sqlGuidedTables.map(({name,columns,types,rows,changed:alternate}) => {
  const values = (changed ? alternate : rows).map(row => '('+row.map(value => typeof value === 'number' ? value : "'"+value.replaceAll("'","''")+"'").join(',')+')')
  return 'CREATE TABLE '+name+' ('+columns.map((column,index) => column+' '+types[index]+(index === 0 ? ' PRIMARY KEY' : '')).join(', ')+
    '); INSERT INTO '+name+' VALUES '+values.join(',')+';'
}).join('\n')

export const pythonGuidedFiles = [
  `payment,city,status,amount
P01,Delhi,paid,120
P02, Mumbai ,PAID,80
P03,Delhi,pending,30
P04,Pune,paid,
P05,Delhi,paid,invalid
P06,Mumbai,paid,0
P07,Pune,paid,45
`,
  `payment,city,status,amount
Q01,Pune,PAID,60
Q02,Delhi, paid ,0
Q03,Pune,canceled,90
Q04,Mumbai,paid,missing
Q05, Mumbai ,paid,70
Q06,Delhi,paid,
Q07,Pune,paid,15
Q08,Delhi,paid,25
`
]

const activity = (id,title,minutes,concept,flow,task,starter,hint,solution,expected) =>
  ({id,title,minutes,concept,flow,task,starter,hint,solution,expected})
const read = 'import csv\n\nwith open("payments.csv", newline="") as file:\n    rows = list(csv.DictReader(file))\n'
const normalize = 'paid = [r for r in rows if r["status"].strip().lower() == "paid"]\n'
const parse = `accepted = []
rejected = []
for row in paid:
    try:
        amount = int(row["amount"])
    except ValueError:
        rejected.append(row["payment"])
    else:
        accepted.append((row["city"].strip(), amount))
`
const summarize = `totals = {}
for city, amount in accepted:
    totals[city] = totals.get(city, 0) + amount
`
const exportCsv = `with open("summary.csv", "w", newline="") as file:
    writer = csv.writer(file)
    writer.writerow(["city", "paid_amount"])
    writer.writerows(sorted(totals.items()))
`
const sql = [
  activity('keys','Match an order to its customer',6,
    'A customer ID connects the two tables. A customer may place multiple orders, so one customer name can appear on several order rows.',
    ['Order 101 has customer ID 1','Match customer ID 1 in customers','Order 101 belongs to Asha'],
    'Return order ID and customer name for every order. Sort by order ID.',
    'SELECT o.order_id, c.name\nFROM orders AS o\nJOIN customers AS c ON \nORDER BY o.order_id;',
    'Use o.customer_id = c.customer_id after ON. Order ID identifies a purchase, not a person.',
    'SELECT o.order_id, c.name FROM orders o JOIN customers c ON o.customer_id = c.customer_id ORDER BY o.order_id;',
    [[[101,'Asha'],[102,'Asha'],[103,'Bilal'],[104,'Bilal'],[105,'Chitra']],[[101,'Asha'],[102,'Asha'],[103,'Bilal'],[104,'Bilal'],[105,'Chitra'],[106,'Dev'],[107,'Bilal']]]),
  activity('left','Keep customers with no orders',7,
    'Start from customers to keep everyone in the output. LEFT JOIN keeps customers with no matching order. COUNT(order_id) skips their NULL order ID, while COUNT(*) counts the output row.',
    ['Dev is listed but has no order','LEFT JOIN from customers','Dev appears with an order count of 0'],
    'Return customer name and order count. Include customers with no orders and sort by customer name.',
    'SELECT c.name, COUNT(?) AS order_count\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name\nORDER BY c.name;',
    'Replace ? with o.order_id. On the validation dataset Dev has an order and Farah has none.',
    'SELECT c.name, COUNT(o.order_id) FROM customers c LEFT JOIN orders o ON o.customer_id=c.customer_id GROUP BY c.customer_id,c.name ORDER BY c.name;',
    [[['Asha',2],['Bilal',2],['Chitra',1],['Dev',0]],[['Asha',2],['Bilal',3],['Chitra',1],['Dev',1],['Farah',0]]]),
  activity('conditions','Filter matches without dropping customers',8,
    'A condition in ON decides which orders match a customer. A condition in WHERE filters the rows produced by the join. Applying completed status in WHERE here would remove people with no completed order.',
    ['Chitra has only a canceled order','Match completed orders in ON','Chitra stays with zero completed orders'],
    'Return customer name and number of completed orders. Include all customers and sort by name.',
    'SELECT c.name, COUNT(o.order_id)\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\n-- Add the status condition here.\nGROUP BY c.customer_id,c.name\nORDER BY c.name;',
    "Add AND o.status = 'completed' to ON. Check that Chitra is still in the result.",
    "SELECT c.name, COUNT(o.order_id) FROM customers c LEFT JOIN orders o ON o.customer_id=c.customer_id AND o.status='completed' GROUP BY c.customer_id,c.name ORDER BY c.name;",
    [[['Asha',1],['Bilal',2],['Chitra',0],['Dev',0]],[['Asha',1],['Bilal',3],['Chitra',0],['Dev',1],['Farah',0]]]),
  activity('grain','Stop split shipments from doubling sales',10,
    'Order 101 has two shipments. Joining raw shipments to orders repeats the order amount. Group shipments by order ID before joining so each order amount appears only once.',
    ['Order 101 is ₹120 and ships twice','First count shipments per order','One order row: ₹120 and 2 shipments'],
    'Return completed order ID, amount and shipment count. Keep completed orders even when they have no shipments, and sort by order ID.',
    'WITH per_order AS (\n  SELECT order_id, COUNT(*) AS shipments_count\n  FROM shipments\n  GROUP BY order_id\n)\nSELECT o.order_id, o.amount, COALESCE(p.shipments_count, 0)\nFROM orders o\n-- Join per_order and filter to completed orders.\nORDER BY o.order_id;',
    'Join per_order AS p with LEFT JOIN and join on p.order_id. Filter o.status after the join since orders is the preserved table.',
    "WITH per_order AS (SELECT order_id, COUNT(*) AS shipments_count FROM shipments GROUP BY order_id) SELECT o.order_id,o.amount,COALESCE(p.shipments_count,0) FROM orders o LEFT JOIN per_order p ON p.order_id=o.order_id WHERE o.status='completed' ORDER BY o.order_id;",
    [[[101,120,2],[103,80,1],[104,170,1]],[[101,120,2],[103,80,1],[104,170,1],[106,45,2],[107,50,0]]]),
  activity('reconcile','Reconcile the sales total after the join',8,
    'An audit compares the source total with the total after joining. If the joined result is higher, check whether one order matched multiple rows.',
    ['Sum completed orders at source','Join to one shipment summary per order','Both revenue totals should agree'],
    'Return one row with the source completed revenue and completed revenue after a safe shipment join, in that order.',
    'WITH per_order AS (SELECT order_id, COUNT(*) AS n FROM shipments GROUP BY order_id)\nSELECT\n  (SELECT SUM(amount) FROM orders WHERE status = \'completed\'),\n  -- Calculate the joined completed revenue here.\n;',
    'Use a second scalar subquery with SUM(o.amount) from orders left joined to per_order. Avoid SUM(DISTINCT amount): two valid orders can have the same amount.',
    "WITH per_order AS (SELECT order_id,COUNT(*) AS n FROM shipments GROUP BY order_id) SELECT (SELECT SUM(amount) FROM orders WHERE status='completed'), (SELECT SUM(o.amount) FROM orders o LEFT JOIN per_order p ON p.order_id=o.order_id WHERE o.status='completed');",
    [[[370,370]],[[465,465]]]),
  activity('handoff','Deliver a customer report with zeroes',12,
    'The lead needs a complete list of customers and their paid totals. Start by writing the rule for which orders contribute and what zero represents.',
    ['Customers plus completed orders','Preserve all customers and sum eligible amounts','One row per customer, including zero revenue'],
    'Return customer name, completed order count and completed revenue. Include customers with no completed orders at zero and sort by name.',
    '',
    'Keep the status rule in ON. COUNT the matching order ID, and use COALESCE around SUM so unmatched customers show zero.',
    "SELECT c.name,COUNT(o.order_id),COALESCE(SUM(o.amount),0) FROM customers c LEFT JOIN orders o ON o.customer_id=c.customer_id AND o.status='completed' GROUP BY c.customer_id,c.name ORDER BY c.name;",
    [[['Asha',1,120],['Bilal',2,250],['Chitra',0,0],['Dev',0,0]],[['Asha',1,120],['Bilal',3,300],['Chitra',0,0],['Dev',1,45],['Farah',0,0]]])
]

const python = [
  activity('read','Open a CSV and count the records',6,
    'A CSV is a text file with a header and data rows. DictReader uses the header for dictionary keys. The with block closes the file after reading.',
    ['payments.csv has a header and data rows','Read rows with csv.DictReader','Count the dictionary records, excluding the header'],
    'Print the number of payment records as one number.',
    read+'\n# Print the number of records.\n',
    'len(rows) counts the records that DictReader actually returned.',
    read+'print(len(rows))','7|8'),
  activity('normalize','Make status labels consistent',7,
    'CSV fields are strings. Spaces and capitalisation can hide matches. Normalize a label before comparing it to the business rule.',
    ['"PAID" and " paid " appear in the file','Use strip() and lower()','Both become "paid"'],
    'Print the count of paid rows after cleaning the status. Amount errors still count as paid rows at this stage.',
    read+'\n# Build a list of paid rows, then print its length.\n',
    'Use row["status"].strip().lower() == "paid" as the condition.',
    read+normalize+'print(len(paid))','6|7'),
  activity('validate','Separate missing and invalid amounts from real zeroes',9,
    'A paid row can contain an invalid amount. Keep its ID so someone can trace the problem. The string "0" converts to a valid integer and must not be dropped.',
    ['Paid amounts: "0", "", "invalid"','Convert inside try/except ValueError','Keep 0; record the two rejected IDs'],
    'Print the IDs of paid rows with blank or invalid amounts. Print one ID per line in file order.',
    read+normalize+'\n# Try to convert each paid amount. Print the rejected IDs.\n',
    'Wrap int(row["amount"]) in a try block. Print row["payment"] only inside except ValueError.',
    read+normalize+parse+'for payment in rejected:\n    print(payment)','P04\nP05|Q04\nQ06'),
  activity('group','Build a city summary from accepted payments',10,
    'A dictionary can hold one running total per city. Strip spaces from city names and add only accepted amounts. A city with a valid zero still belongs in the report.',
    ['" Mumbai " ₹80 and Mumbai ₹0','Normalize the city and add accepted payments','Mumbai ₹80'],
    'Print each city and its accepted paid amount, separated by a comma. Sort the cities alphabetically, one row per line.',
    read+normalize+parse+'\n# Build city totals, then print City,amount in alphabetical order.\n',
    'Use totals.get(city, 0) + amount, then loop over sorted(totals.items()).',
    read+normalize+parse+summarize+'for city, amount in sorted(totals.items()):\n    print(f"{city},{amount}")',
    'Delhi,120\nMumbai,80\nPune,45|Delhi,25\nMumbai,70\nPune,75'),
  {...activity('export','Write the summary to a fresh CSV',10,
    'The input CSV should remain available for an audit. Write a separate output file with a stable header and city sort order.',
    ['Validated totals','Use csv.writer on summary.csv','A file the next analyst can open'],
    'Create summary.csv with header city,paid_amount and city totals in alphabetical order. The checker reads the file you create.',
    read+normalize+parse+summarize+'\n# Write summary.csv with csv.writer.\n',
    'Open summary.csv with mode "w" and newline="". Write the header once, then the sorted city totals.',
    read+normalize+parse+summarize+exportCsv,
    'city,paid_amount\nDelhi,120\nMumbai,80\nPune,45|city,paid_amount\nDelhi,25\nMumbai,70\nPune,75'),outputFile:'summary.csv'},
  activity('handoff','Verify the export before handing it over',12,
    'For a trustworthy handoff, reconcile the output to accepted payment rows and tell Finance which paid records were rejected.',
    ['Source file plus validation rules','Count accepted and rejected rows; sum accepted amounts','Three numbers you can verify on a second file'],
    'Print accepted paid count,rejected paid count,accepted paid total as one comma-separated line. Count a valid zero as an accepted payment.',
    read+'\n# Build the checks and print the three values on one line.\n',
    'Normalize status first, then convert amounts. The accepted and rejected counts should add up to the number of paid rows.',
    read+normalize+parse+'print(f"{len(accepted)},{len(rejected)},{sum(amount for _, amount in accepted)}")',
    '4,2,245|5,2,170')
].map(item => ({...item,expected:item.expected.split('|')}))

export const guidedLabs = {
  sql:{title:'SQL Joins Workshop',intro:'Build a customer sales report, including customers without orders, without counting split shipments twice.',activities:sql},
  python:{title:'Python File Handling Workshop',intro:'Turn a messy payments CSV into a clean, auditable report using Python’s standard library.',activities:python}
}
