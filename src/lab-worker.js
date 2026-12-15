import {handsOn,salesRows,salesCsv} from './hands-on.js'
import {setupSql} from './sql-labs.js'
import {sheetFunctions} from './sheet-functions.js'
import {journeyPhases} from './journey.js'
import {firstReport,firstReportNextShift,practiceData,practiceSetupSql,rowsToCsv} from './practice-data.js'
import {demoOrders,transferOrders,transferChanged,transferTotals} from './workshop.js'
import {guidedLabs,pythonGuidedFiles,sqlGuidedSetup} from './guided-labs.js'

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

async function runSalesReport(source,transfer=false) {
  const {sales,orders,average} = JSON.parse(source)
  const formulas = [sales,orders,average]
  const calculate = sheet => Promise.all(formulas.map(formula => runExcel(formula,sheet)))
  const [today,next] = await Promise.all((transfer ? [transferOrders,transferChanged] : [firstReport,firstReportNextShift]).map(calculate))
  const expected = transfer ? transferTotals.flat() : [3490,5,698,4030,6,4030/6]
  const actual = [...today,...next]
  const money = new Intl.NumberFormat('en-IN',{maximumFractionDigits:2,minimumFractionDigits:2})
  return {
    rows:[
      ['Metric','Current shift',transfer ? 'After order 804 is paid' : 'After order 105 is paid'],
      ['Paid sales',money.format(today[0]),money.format(next[0])],
      ['Paid orders',today[1],next[1]],
      ['Average paid order',money.format(today[2]),money.format(next[2])]
    ],
    valid:expected.every((value,index) => typeof actual[index] === 'number' && Math.abs(value-actual[index]) < 1e-8),
    includedUnpaid:!transfer && today[0] === firstReport.slice(1).reduce((sum,row) => sum+row[3],0),
    actual
  }
}

async function runWorkshopFormula(source) {
  const {formula,id,value} = JSON.parse(source)
  const sheet = [['Order','Status','Amount'],...demoOrders.map((row,i) => i === 0 ? [...row.slice(0,2),value] : row)]
  const expectations = {addition:[value+300,value+350],sum:[value+500,value+550],sumif:[value+300,value+350],countif:[2,3]}
  const changed = sheet.map((row,i) => id === 'countif' && i === 2 ? [row[0],'Paid',row[2]] :
    id !== 'countif' && i === 3 ? [row[0],row[1],350] : row)
  const current = await runExcel(formula,sheet)
  const alternate = await runExcel(formula,changed)
  const [expected,other] = expectations[id]
  return {actual:current,expected,valid:current === expected && alternate === other}
}

async function openSql() {
  const {default: initSqlJs} = await import('./vendor/sql.js')
  const response = await fetch(new URL('./vendor/sql-wasm.wasm',import.meta.url))
  if (!response.ok) throw new Error('The SQLite runtime could not be loaded.')
  return initSqlJs({wasmBinary:new Uint8Array(await response.arrayBuffer())})
}

async function runSql(source,verifyChangedOrder=false) {
  const sqlite = await openSql()
  const setup = setupSql+practiceSetupSql
  const result = querySql(sqlite,source,setup)
  if (verifyChangedOrder) result.changedRows = querySql(sqlite,source,setup+"UPDATE orders SET status = 'completed' WHERE order_id = 107;").rows
  return result
}

function querySql(sqlite,source,setup) {
  const db = new sqlite.Database()
  try {
    db.run(setup)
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
  return executePython(python,source)
}

function executePython(python,source) {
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

async function runGuided(payload) {
  const {tool,id,code} = JSON.parse(payload)
  const activity = Object.hasOwn(guidedLabs,tool) && guidedLabs[tool].activities.find(item => item.id === id)
  if (!activity || typeof code !== 'string' || code.length > 7000) throw new Error('Open a guided activity and enter your code.')
  if (tool === 'sql') {
    const sqlite = await openSql()
    const results = [false,true].map(changed => querySql(sqlite,code,sqlGuidedSetup(changed)))
    const passed = results.map(({rows},i) => JSON.stringify(rows) === JSON.stringify(activity.expected[i]))
    return {passed,outputs:results.map(({columns,rows}) => [columns,...rows].map(row => row.map(value => value ?? 'NULL').join(' | ')).join('\n'))}
  }
  const {loadPyodide} = await import('./vendor/pyodide.mjs')
  const python = await loadPyodide({jsglobals:Object.create(null)})
  const outputs = pythonGuidedFiles.map((csv,index) => {
    const directory = '/guided-'+index
    python.FS.mkdir(directory)
    python.FS.chdir(directory)
    python.FS.writeFile('payments.csv',csv)
    const stdout = executePython(python,code)
    if (!activity.outputFile) return stdout
    const file = directory+'/'+activity.outputFile
    if (!python.FS.analyzePath(file).exists) return 'No '+activity.outputFile+' was created.'
    if (python.FS.stat(file).size > 8000) return activity.outputFile+' is too large for this exercise.'
    return python.FS.readFile(file,{encoding:'utf8'}).trim().replaceAll('\r\n','\n')
  })
  return {passed:outputs.map((value,i) => value === activity.expected[i]),outputs,file:activity.outputFile}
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

const routines = {excel:runSheet, sql:source => runSql(source), aiSql:source => runSql(source,true), python:runPython,
  salesReport:source => runSalesReport(source), transfer:source => runSalesReport(source,true), workshopFormula:runWorkshopFormula,guided:runGuided}
self.addEventListener('message', async event => {
  const {kind, source, journey,taskIndex} = event.data
  if (!Object.hasOwn(routines,kind) || typeof source !== 'string' || source.length > (kind === 'guided' ? 45000 : 10000)) return
  try {
    const result = await routines[kind](source.trim(),kind === 'excel' ? taskIndex : journey)
    self.postMessage({result})
  } catch (error) {
    self.postMessage({error:String(error.message || error).slice(0,2000)})
  }
})
