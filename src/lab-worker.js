import {handsOn,salesRows,salesCsv} from './hands-on.js'
import {setupSql} from './sql-labs.js'
import {journeyPhases} from './journey.js'

async function runExcel(source,rows=salesRows,position={row:5,col:6,sheet:'Sheet1'}) {
  const {default: FormulaParser} = await import('./vendor/formulas.js')
  if (!source.startsWith('=')) throw new Error('Start the formula with =.')
  const onCell = ({row,col}) => rows[row-1]?.[col-1] ?? null
  const engine = new FormulaParser({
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

async function runAudit(source) {
  const {key,count} = JSON.parse(source)
  const raw = journeyPhases[0].csv.split('\n').map(line => line.split(','))
  const expectedKey = row => row[0]+'/'+row[1]
  // Shift relative row references when filling formulas down. Leave quoted text and absolute rows alone.
  const fill = (formula,offset) => formula.replace(/"(?:""|[^"])*"|\b(\$?[A-Z]{1,3})(\$?)(\d+)\b/gi,
    (token,col,locked,row) => !col || locked ? token : col+(Number(row)+offset))
  const run = async input => {
    const sheet = input.map(row => [...row])
    sheet[0].push('Key','Copies')
    for (let i=1;i<sheet.length;i++) {
      sheet[i].push(await runExcel(fill(key,i-1),sheet,{row:i+1,col:6,sheet:'Sheet1'}))
    }
    for (let i=1;i<sheet.length;i++) {
      sheet[i].push(await runExcel(fill(count,i-1),sheet,{row:i+1,col:7,sheet:'Sheet1'}))
    }
    return sheet
  }
  const valid = (sheet,input) => sheet.slice(1).every((row,i) => {
    const expected = expectedKey(input[i+1])
    return row[5] === expected && row[6] === input.slice(1).filter(item => expectedKey(item) === expected).length
  })
  const rows = await run(raw)
  const changed = raw.map((row,i) => i === 7 ? [row[0],'2',...row.slice(2)] : row)
  return {rows,valid:valid(rows,raw) && valid(await run(changed),changed)}
}

async function runSql(source) {
  const {default: initSqlJs} = await import('./vendor/sql.js')
  const response = await fetch(new URL('./vendor/sql-wasm.wasm',import.meta.url))
  if (!response.ok) throw new Error('The SQLite runtime could not be loaded.')
  const sqlite = await initSqlJs({wasmBinary:new Uint8Array(await response.arrayBuffer())})
  const db = new sqlite.Database()
  try {
    db.run(setupSql)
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
  const makeRows = data => [salesRows[0],...salesRows.slice(1).map((row,i) => [
    row[0], data[i*2], data[i*2+1] === '' ? null : Number(data[i*2+1]), row[3]
  ])]
  const expected = handsOn.excel.tasks[taskIndex]?.solution
  const rows = makeRows(values)
  const changed = makeRows(values.map((value,i) => i === 0 && taskIndex === 1 ? (value === 'completed' ? 'pending' : 'completed') :
    i % 2 === 1 ? String(Number(value)+75) : value))
  const actual = await runExcel(formula,rows)
  const matches = async (input,result) => {
    const target = await runExcel(expected,input)
    return typeof result === 'number' && Math.abs(result-target) < 1e-8
  }
  return {actual,valid:await matches(rows,actual) && await matches(changed,await runExcel(formula,changed))}
}

const routines = {excel:runSheet, sql:runSql, python:runPython, audit:runAudit}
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
