import {salesRows,salesCsv} from './hands-on.js'
import {setupSql} from './sql-labs.js'

async function runExcel(source) {
  const {default: FormulaParser} = await import('./vendor/formulas.js')
  if (!source.startsWith('=')) throw new Error('Start the formula with =.')
  const onCell = ({row,col}) => salesRows[row-1]?.[col-1] ?? null
  const engine = new FormulaParser({
    onCell,
    onRange({from,to}) {
      const rows = []
      for (let row = Math.max(1,from.row); row <= Math.min(to.row,salesRows.length); row++) {
        const values = []
        for (let col = Math.max(1,from.col); col <= Math.min(to.col,salesRows[0].length); col++) values.push(onCell({row,col}))
        rows.push(values)
      }
      return rows
    }
  })
  const result = engine.parse(source.slice(1),{row:5,col:6,sheet:'Sheet1'})
  if (result && typeof result === 'object' && 'message' in result) throw new Error(result.message)
  return result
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

async function runPython(source) {
  const {loadPyodide} = await import('./vendor/pyodide.mjs')
  const python = await loadPyodide({jsglobals:Object.create(null)})
  python.FS.writeFile('/home/pyodide/sales.csv',salesCsv)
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

const routines = {excel:runExcel, sql:runSql, python:runPython}
self.addEventListener('message', async event => {
  const {kind, source} = event.data
  if (!Object.hasOwn(routines,kind) || typeof source !== 'string' || source.length > 10000) return
  try {
    const result = await routines[kind](source.trim())
    self.postMessage({result})
  } catch (error) {
    self.postMessage({error:String(error.message || error).slice(0,2000)})
  }
})
