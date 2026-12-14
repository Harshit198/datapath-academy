// Extend the browser formula engine with the functions used in the practice sheets.
// Multi-condition checks support exact values and the ordinary comparison operators.
const values = argument => Array.isArray(argument.value) ? argument.value.flat() : [argument.value]
const text = value => String(value ?? '').toLowerCase()

function meets(value,criterion) {
  if (typeof criterion !== 'string') return value === criterion
  const [,operator='',operand] = /^(<=|>=|<>|=|<|>)?(.*)$/.exec(criterion)
  if (!operator || operator === '=') return text(value) === text(operand)
  if (operator === '<>') return text(value) !== text(operand)
  const target = operand.trim() ? Number(operand) : NaN
  if (typeof value !== 'number' || !Number.isFinite(target)) return false
  if (operator === '<') return value < target
  if (operator === '<=') return value <= target
  if (operator === '>') return value > target
  return value >= target
}

function matching(totalRows,args) {
  if (args.length < 2 || args.length % 2) throw new Error('Use a range and a condition for each filter.')
  const filters = []
  for (let i=0;i<args.length;i+=2) {
    const range = values(args[i])
    if (range.length !== totalRows) throw new Error('Use the same number of rows in each formula range.')
    filters.push({range,criterion:args[i+1].value})
  }
  return index => filters.every(({range,criterion}) => meets(range[index],criterion))
}

function filteredAmounts(amounts,args) {
  const range = values(amounts)
  const applies = matching(range.length,args)
  return range.filter((value,index) => typeof value === 'number' && applies(index))
}

export const sheetFunctions = {
  SUMIFS: (amounts,...args) => filteredAmounts(amounts,args).reduce((sum,value) => sum+value,0),
  AVERAGEIFS: (amounts,...args) => {
    const matched = filteredAmounts(amounts,args)
    if (!matched.length) throw new Error('No numeric rows match those conditions.')
    return matched.reduce((sum,value) => sum+value,0)/matched.length
  },
  COUNTIFS: (...args) => {
    const range = values(args[0])
    const applies = matching(range.length,args)
    return range.filter((_,index) => applies(index)).length
  },
  MAX: (...args) => {
    const numbers = args.flatMap(values).filter(value => typeof value === 'number')
    return numbers.length ? Math.max(...numbers) : 0
  }
}
