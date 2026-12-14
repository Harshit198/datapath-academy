// Input, operation and output are rendered as a small diagram for every lesson.
const lesson = (title,why,flow,example,check,answer,task) => ({title,why,flow,example,check,answer,task})

export const toolFoundations = {
  excel:{
    title:'Excel Foundations',
    intro:'Start with cells and ranges, then build a report that updates when the data changes.',
    lessons:[
      lesson('Read a sheet and write your first formula',
        'A cell address combines its column and row. C2:C4 is a range, from C2 through C4. Start a formula with = so the sheet evaluates it instead of storing text.',
        ['C2: 120 · C3: 80 · C4: 60','Add the range with SUM','Result: 260'],
        '=SUM(C2:C4)',
        'If C3 changes from 80 to 100, what should the same formula show?',
        '280. The reference still includes C3, so the total changes without editing the formula.',1),
      lesson('Count rows and total values that match',
        'COUNTIF counts the rows that match a condition. SUMIF adds the amounts on matching rows. Use the same row boundaries for the status column and the amount column.',
        ['Completed ₹120 · Pending ₹80','Keep completed rows','1 completed order · ₹120'],
        '=COUNTIF(B2:B3,"completed")\n=SUMIF(B2:B3,"completed",C2:C3)',
        'If a ₹50 pending order is added inside the selected range, does completed revenue rise?',
        'No. The matching rows still contribute ₹120. Extend the ranges or use a growing table when new rows are appended.',3),
      lesson('Combine filters without counting the wrong orders',
        'SUMIFS starts with the amounts to add, then takes pairs of ranges and conditions. Each row must meet every condition. COUNTIFS uses the same pairs but returns a count.',
        ['South completed ₹80 · South canceled ₹60 · North completed ₹120','Keep South AND completed','₹80'],
        '=SUMIFS(C2:C4,A2:A4,"South",B2:B4,"completed")',
        'What would go wrong if you filtered only for South?',
        'You would report ₹140 and include the canceled ₹60. Watch the order of arguments: SUMIFS takes the amount range first.',6),
      lesson('Distinguish a real zero from a blank',
        'A zero means there is a value and it is zero. A blank may mean the value has not been entered yet. Check the field before you average it or use it in a decision.',
        ['Delivery times: 30, blank, 40','Average the recorded times','35 minutes, with one missing time'],
        '=COUNT(C2:C4)\n=AVERAGE(C2:C4)',
        'What happens if you replace the blank with a zero?',
        'The average becomes about 23.3 minutes. That change says a delivery took zero minutes, which was never recorded.',13),
      lesson('Calculate before making an inventory decision',
        'Available units are a count. Unit cost is rupees per unit. Calculate value per item first, then add item values. SUMPRODUCT performs both steps for aligned ranges.',
        ['2 bottles at ₹240 · 3 notebooks at ₹45','2 × ₹240 and 3 × ₹45','Inventory value: ₹615'],
        '=SUMPRODUCT(D2:D3,F2:F3)',
        'If the bottle stock doubles, what changes in the formula?',
        'The formula stays the same. The bottle value increases by ₹480 because it reflects the new quantity.',17)
    ]
  },
  sql:{
    title:'SQL Foundations',
    intro:'Learn to read a table, choose the right rows, and turn them into an answer a teammate can check.',
    lessons:[
      lesson('Read columns from a table',
        'A table stores rows. SELECT chooses which columns to see, and FROM names the source table. Start by reading a few rows and checking column names.',
        ['orders has order_id, status, amount','SELECT order_id, amount','Your result has two columns'],
        'SELECT order_id, amount\nFROM orders\nLIMIT 5;',
        'Does this query guarantee the five newest orders?',
        'No. LIMIT sets the number of results. Use ORDER BY order_date DESC, order_id DESC before LIMIT if you need the newest orders.',5),
      lesson('Filter the rows before calculating',
        'WHERE applies a test to every source row. Use quotes around text values such as completed. Add AND when two conditions must both be true.',
        ['Completed ₹120 · Canceled ₹60','WHERE status = completed','Only ₹120 is in scope'],
        "SELECT order_id, amount\nFROM orders\nWHERE status = 'completed';",
        'What happens if WHERE is missing from a total of completed orders?',
        'The total also includes pending and canceled orders. Check the rows you kept before adding SUM.',7),
      lesson('Summarise with GROUP BY',
        'Grouping puts rows with the same category together. COUNT counts rows and SUM adds a numeric column within each group. WHERE filters individual rows. HAVING filters the result of a group.',
        ['North: ₹120 + ₹30 · South: ₹80','Group by region and sum','North ₹150 · South ₹80'],
        'SELECT status, COUNT(*) AS orders, SUM(amount) AS total\nFROM orders\nGROUP BY status;',
        'To show only groups with at least two orders, do you use WHERE or HAVING?',
        'HAVING COUNT(*) >= 2. The count does not exist until the grouping runs.',6),
      lesson('Join on a key and check the row count',
        'A key is a field used to match rows. Join orders to customers with customer_id. A LEFT JOIN keeps records from the left side even when no related row exists on the right.',
        ['Customer 4 exists · no orders for customer 4','LEFT JOIN on customer_id','Customer 4 stays; order_id is NULL'],
        'SELECT c.name, COUNT(o.order_id) AS order_count\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.customer_id\nGROUP BY c.customer_id, c.name;',
        'Why can COUNT(*) give an empty customer a count of 1 here?',
        'The left join creates one output row for the customer. COUNT(o.order_id) skips the NULL order ID and returns 0.',2),
      lesson('Rank within a group',
        'ROW_NUMBER assigns 1, 2, 3 and so on within each partition. Add a tie-breaker such as order ID so the chosen row is stable.',
        ['Delhi: 55 min, 26 min · Mumbai: 31 min, 25 min','Partition by city and sort slowest first','Keep row number 1 in each city'],
        'SELECT city, order_id, actual,\n       ROW_NUMBER() OVER (PARTITION BY city ORDER BY actual DESC, order_id) AS rn\nFROM deliveries\nWHERE status = \'Delivered\';',
        'What changes if you omit PARTITION BY city?',
        'The numbers rank all rows together. Filtering to rank 1 gives one delivery across all cities.',15)
    ]
  },
  python:{
    title:'Python Foundations',
    intro:'Read a file, work with values safely, then write a repeatable check instead of doing the same calculation by hand.',
    lessons:[
      lesson('Use variables, lists and a first calculation',
        'A variable names a value. A list holds values in order. print displays a result so you can verify how the program ran.',
        ['[120, 80, 60]','sum adds the list','print displays 260'],
        'amounts = [120, 80, 60]\nprint(sum(amounts))',
        'How do you check how many values are in this list?',
        'print(len(amounts)) displays 3. Use len for the count and sum for the total.',1),
      lesson('Read a CSV and inspect one row',
        'DictReader uses the header as keys for each row. A dictionary lets you request a field by name. CSV values arrive as text, even if they look like numbers.',
        ['CSV header: Status, Amount','DictReader reads a row','row["Amount"] gives text "120"'],
        'import csv\n\nwith open("sales.csv", newline="") as file:\n    rows = list(csv.DictReader(file))\n\nprint(rows[0]["Amount"])',
        'Why do we need int(row["Amount"]) before adding whole rupee values?',
        'The string "120" is text. int converts it to the number 120 so arithmetic works.',1),
      lesson('Filter, convert and handle blanks',
        'Use a condition to decide whether a row belongs in the result. Check for blanks before converting numbers. Keep rejected rows visible when the value is missing or invalid.',
        ['Completed "120" · Completed "" · Canceled "60"','Check status and nonblank value','120 known; one completed amount missing'],
        'known = []\nmissing = 0\nfor row in rows:\n    if row["Status"] == "completed":\n        if row["Amount"].strip():\n            known.append(int(row["Amount"]))\n        else:\n            missing += 1\nprint(sum(known), missing)',
        'Does the string "0" count as a missing amount?',
        'No. It is nonblank and converts to a valid zero. A malformed value such as "unknown" still needs a separate error check.',2),
      lesson('Make one total per category',
        'Keep a dictionary of totals. For each eligible row, find its category, read the previous total, and add the new amount.',
        ['North ₹120 · South ₹80 · North ₹30','Add each amount to its region','North ₹150 · South ₹80'],
        'totals = {}\nfor region, amount in [("North", 120), ("South", 80), ("North", 30)]:\n    totals[region] = totals.get(region, 0) + amount\nprint(totals)',
        'Why use get(region, 0) the first time a region appears?',
        'That region is not in the dictionary yet. The zero gives you a starting balance.',3),
      lesson('Sort a result and define tie-breaks',
        'A sort key tells Python which values to compare. Using a tuple gives a second rule when the first values tie.',
        ['Order 307 → 25 min late · 302 → 13 min · 309 → 25 min','Most late first, then lower order ID','307, 309, 302'],
        'late = [(307, 25), (302, 13), (309, 25)]\nprint(sorted(late, key=lambda row: (-row[1], row[0])))',
        'Why is the number of minutes negated in the sort key?',
        'Python sorts in ascending order by default. A larger delay becomes a smaller negative value and appears first.',15)
    ]
  }
}

const skillByTask = {
  excel:[0,1,1,1,1,2,2,0,1,1,1,1,3,2,0,1,4,3,1,0],
  sql:[2,3,2,4,1,2,1,3,3,2,1,2,2,2,4,1,2,1,2,4],
  python:[1,2,3,4,2,3,2,2,2,4,2,2,2,3,4,2,0,3,2,3]
}

export function labFoundation(kind,index) {
  return toolFoundations[kind].lessons[skillByTask[kind][index-1] ?? 0]
}
