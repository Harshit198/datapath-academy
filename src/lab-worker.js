import {handsOn,salesRows,salesCsv} from './hands-on.js'
import {setupSql} from './sql-labs.js'
import {sheetFunctions} from './sheet-functions.js'
import {journeyPhases} from './journey.js'
import {firstReport,firstReportNextShift,practiceData,practiceSetupSql,rowsToCsv} from './practice-data.js'

async function runExcel(source,rows=salesRows,position={row:5,col:6,sheet:'Sheet1'}) {
  const {default: FormulaParser} = await import('./vendor/formulas.js')
  if (!source.startsWith('=')) throw new Error('Start the formula with =.')
  const onCell = ({row,col}) => rows[row-1]?.[col-1] ?? null
  const engine = new FormulaParser({
    functions:sheetFunctions,
    onCell,
    onRange({from,to}) {
      const range = []
      for (let row = Math.max(1,from.row); row <= Math.min(to.row,rows.length); row++) {
        const values = []
        for (let col = Math.max(1,from.col); col <= Math.min(to.col,rows[0].length); col++) values.push(onCell({row,col}))
        range.push(values)
      }
      return range
    }
  })
  const result = engine.parse(source.slice(1),position)
  if (result && typeof result === 'object' && 'message' in result) throw new Error(result.message)
  return result
}

async function runSalesReport(source) {
  const {sales,orders,average} = JSON.parse(source)
  const formulas = [sales,orders,average]
  const calculate = sheet => Promise.all(formulas.map(formula => runExcel(formula,sheet)))
  const [today,next] = await Promise.all([calculate(firstReport),calculate(firstReportNextShift)])
  const money = new Intl.NumberFormat('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2})
  return {
    rows:[
      ['Metric','Current shift','After order 105 is paid'],
      ['Paid sales',money.format(today[0]),money.format(next[0])],
      ['Paid orders',today[1],next[1]],
      ['Average paid order',money.format(today[2]),money.format(next[2])]
    ],
    valid:[3490,5,698,4030,6,4030/6].every((expected,index) =>
      Math.abs(expected-[...today,...next][index]) < 1e-8)
  }
}

async function runSql(source,verifyChangedOrder=false) {
  const {default: initSqlJs} = await import('./vendor/sql.js')
  const response = await fetch(new URL('./vendor/sql-wasm.wasm',import.meta.url))
  if (!response.ok) throw new Error('The SQLite runtime could not be loaded.')
  const sqlite = await initSqlJs({wasmBinary:new Uint8Array(await response.arrayBuffer())})
  const result = querySql(sqlite,source)
  if (verifyChangedOrder) result.changedRows = querySql(sqlite,source,true).rows
  return result
}

function querySql(sqlite,source,changed=false) {
  const db = new sqlite.Database()
  try {
    db.run(setupSql+practiceSetupSql)
    if (changed) db.run("UPDATE orders SET status = 'completed' WHERE order_id = 107;")
    db.run('PRAGMA query_only = ON;')
    const statement = db.prepare(source)
    try {
      const columns = statement.getColumnNames()
      if (!columns.length) throw new Error('Write a query that returns rows.')
      const rows = []
      while (statement.step() && rows.length <= 100) rows.push(statement.get())
      if (rows.length > 100) throw new Error('The result exceeds 100 rows.')
      return {columns,rows}
    } finally {
      statement.free()
    }
  } finally {
    db.close()
  }
}

async function runPython(source,isJourney=false) {
  const {loadPyodide} = await import('./vendor/pyodide.mjs')
  const python = await loadPyodide({jsglobals:Object.create(null)})
  python.FS.writeFile('/home/pyodide/sales.csv',salesCsv)
  for (const [name,dataset] of Object.entries(practiceData)) {
    python.FS.writeFile('/home/pyodide/'+name+'.csv',rowsToCsv(dataset.rows))
  }
  if (isJourney) python.FS.writeFile('/home/pyodide/payments.csv',journeyPhases[5].csv)
  let output = ''
  const append = line => {
    if (output.length < 8000) output += line.slice(0,8000-output.length)+'\n'
  }
  python.setStdout({batched:append})
  python.setStderr({batched:append})
  const globals = python.toPy(new Map())
  try {
    const result = python.runPython(source,{globals})
    result?.destroy?.()
    return output.trim()
  } finally {
    globals.destroy()
  }
}

async function runSheet(source,taskIndex) {
  const {formula,values} = JSON.parse(source)
  const task = handsOn.excel.tasks[taskIndex]
  const original = practiceData[task.dataset]?.rows || salesRows
  let cursor = 0
  const rows = [original[0],...original.slice(1).map(row => row.map((cell,col) => {
    if (!col) return cell
    const value = values[cursor++]
    return typeof cell === 'number' || cell === null ? (value === '' ? null : Number(value)) : value
  }))]
  const changed = rows.map((row,i) => i === 1 ? row.map((value,col) => {
    if (!col) return value
    return typeof value === 'number' ? value+1 : rows[2][col]
  }) : row)
  const expected = task.solution
  const actual = await runExcel(formula,rows)
  const matches = async (input,result) => {
    const target = await runExcel(expected,input)
    return typeof result === 'number' && Math.abs(result-target) < 1e-8
  }
  return {actual,valid:await matches(rows,actual) && await matches(changed,await runExcel(formula,changed))}
}

const routines = {excel:runSheet, sql:source => runSql(source), aiSql:source => runSql(source,true), python:runPython, salesReport:runSalesReport}
self.addEventListener('message', async event => {
  const {kind, source, journey,taskIndex} = event.data
  if (!Object.hasOwn(routines,kind) || typeof source !== 'string' || source.length > 10000) return
  try {
    const result = await routines[kind](source.trim(),kind === 'excel' ? taskIndex : journey)
    self.postMessage({result})
  } catch (error) {
    self.postMessage({error:String(error.message || error).slice(0,2000)})
  }
})
