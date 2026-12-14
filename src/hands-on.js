import {sqlLabs} from './sql-labs.js'
import {excelPractice,sqlPractice,pythonPractice} from './practice-tasks.js'

export const salesRows = [
  ['Region','Status','Amount','Customer ID'],
  ['North','completed',120,1],['South','completed',80,2],['North','canceled',60,1],
  ['North','completed',150,3],['South','completed',170,2],['North','completed',220,1],
  ['North','pending',90,3],['South','canceled',200,5],['North','completed',30,1]
]
export const salesCsv = salesRows.map(row => row.join(',')).join('\n')

export const handsOn = {
  excel: {title:'Excel', tasks:[
    {title:'Reconcile the export',prompt:'Add every amount in C2:C10. Check the total before filtering the data.',starter:'=SUM(',solution:'=SUM(C2:C10)',expected:1120},
    {title:'Count orders in scope',prompt:'Use column B to count the completed orders.',starter:'=COUNTIF(',solution:'=COUNTIF(B2:B10,"completed")',expected:6},
    {title:'Report completed revenue',prompt:'Sum the amounts in column C where the status in column B is completed.',starter:'=SUMIF(',solution:'=SUMIF(B2:B10,"completed",C2:C10)',expected:770},
    {title:'Calculate average completed order value',prompt:'Average amounts in column C for completed orders only.',starter:'=AVERAGEIF(',solution:'=AVERAGEIF(B2:B10,"completed",C2:C10)',expected:770/6},
    ...excelPractice
  ]},
  sql: {title:'SQL', tasks:[...Object.values(sqlLabs).map((lab,i) => ({
    title:lab.title,prompt:lab.challenge,starter:['SELECT customer_id,\nFROM orders','SELECT c.name\nFROM customers AS c','WITH customer_totals AS (\n\n)\nSELECT','WITH ranked_orders AS (\n\n)\nSELECT'][i],
    solution:lab.solution,expected:lab.expected
  })),...sqlPractice]},
  python: {title:'Python', tasks:[
    {title:'Read and count a sales export',prompt:'Use csv.DictReader and print the number of data rows, excluding the header.',starter:'import csv\n\nwith open("sales.csv", newline="") as file:\n    rows = list(csv.DictReader(file))\n\n# Print the number of rows.\n',solution:'import csv\n\nwith open("sales.csv", newline="") as file:\n    rows = list(csv.DictReader(file))\n\nprint(len(rows))',expected:'9'},
    {title:'Total completed revenue',prompt:'Read the CSV, keep completed rows, convert amounts to integers, and print the total.',starter:'import csv\n\nwith open("sales.csv", newline="") as file:\n    rows = list(csv.DictReader(file))\n\n# Print completed revenue.\n',solution:'import csv\n\nwith open("sales.csv", newline="") as file:\n    rows = list(csv.DictReader(file))\n\ntotal = sum(int(row["Amount"]) for row in rows if row["Status"] == "completed")\nprint(total)',expected:'770'},
    {title:'Group revenue by region',prompt:'Group completed revenue by region. Print one line per region in alphabetical order, using the format Region amount.',starter:'import csv\nfrom collections import defaultdict\n\ntotals = defaultdict(int)\n\n# Read sales.csv, then fill and print totals.\n',solution:'import csv\nfrom collections import defaultdict\n\ntotals = defaultdict(int)\nwith open("sales.csv", newline="") as file:\n    for row in csv.DictReader(file):\n        if row["Status"] == "completed":\n            totals[row["Region"]] += int(row["Amount"])\n\nfor region, amount in sorted(totals.items()):\n    print(region, amount)',expected:'North 520\nSouth 250'},
    {title:'Rank customers by revenue',prompt:'Total completed revenue by customer ID. Print the highest-spending customer ID and total, separated by a space. If totals tie, use the lower ID.',starter:'import csv\nfrom collections import defaultdict\n\ntotals = defaultdict(int)\n\n# Build totals by customer ID.\n# Print the top customer ID and amount.\n',solution:'import csv\nfrom collections import defaultdict\n\ntotals = defaultdict(int)\nwith open("sales.csv", newline="") as file:\n    for row in csv.DictReader(file):\n        if row["Status"] == "completed":\n            totals[int(row["Customer ID"])] += int(row["Amount"])\n\ncustomer, total = min(totals.items(), key=lambda pair: (-pair[1], pair[0]))\nprint(customer, total)',expected:'1 370'},
    ...pythonPractice
  ]}
}

export function matchesLabResult(kind, result, expected) {
  if (kind === 'sql') {
    return JSON.stringify(result) === JSON.stringify(expected)
  }
  if (kind === 'python') return result.trim().replace(/[^\S\n]+/g,' ') === expected
  return typeof result === 'number' && Math.abs(result-expected) < 1e-8
}
