import {lessons} from './catalog.js'
import {practiceQuestion} from './adaptive-practice.js'

const numeric = (prompt,result,explanation,level) => ({prompt,result,explanation,difficulty:level})
const values = seed => [12+seed%89,18+Math.floor(seed/89)%83,7+Math.floor(seed/7387)%71]

function sumQuestion(label,a,b,c,level) {
  if (level === 0) return numeric(`${label} shows amounts of ${a}, ${b}, and ${c}. What is the total?`,a+b+c,'Add the three amounts.',level)
  if (level === 1) return numeric(`${label} shows completed amounts of ${a} and ${b}, plus one canceled amount of ${c}. What is completed revenue?`,a+b,'Exclude the canceled amount before summing.',level)
  return numeric(`${label} has two completed orders worth ${a} and ${b}. The first order appears twice after a join. How much would summing the joined rows overstate revenue?`,a,'The first amount would be counted one extra time.',level)
}

function rateQuestion(label,a,b,c,level) {
  const eligible = a+b+c
  const percent = Math.round(10000*a/eligible)/100
  if (level === 0) return numeric(`${label} has ${a} successful and ${b+c} unsuccessful records. How many are eligible in total?`,eligible,'Add the successful and unsuccessful records.',level)
  if (level === 1) return numeric(`${label} shows ${a} successes out of ${eligible} eligible records. What is the success rate as a percentage, rounded to two decimals?`,percent,`Divide ${a} by ${eligible} and multiply by 100.`,level)
  return numeric(`Two teams report successes: ${a} out of ${a+b} for the first, and ${c} out of ${c+b} for the second. What is the combined count of eligible records?`,a+c+2*b,`Add the two denominators, ${a+b} and ${c+b}; team percentages must not be averaged without weights.`,level)
}

const generators = {
  excel:(...args) => sumQuestion('An Excel table',...args),
  excelcontrols:(...args) => sumQuestion('A reconciliation extract',...args),
  sql:(...args) => sumQuestion('A SQL result',...args),
  sqlcte:(...args) => sumQuestion('A CTE output',...args),
  sqlconditional:(...args) => rateQuestion('An order report',...args),
  python:(...args) => sumQuestion('A CSV export',...args),
  pythongroup:(...args) => sumQuestion('A Python aggregation',...args),
  dax:(...args) => sumQuestion('A visual filter context',...args),
  reporting:(...args) => rateQuestion('A weekly report',...args),
  statistics:(...args) => rateQuestion('A sample',...args),
  funnels:(...args) => rateQuestion('A checkout funnel',...args),
  interpretation:(...args) => rateQuestion('A KPI snapshot',...args),
  cases:(...args) => rateQuestion('A service desk review',...args),
  query:(a,b,c,level) => {
    if (level === 0) return numeric(`Append an extract with ${a} rows to one with ${b} rows. How many rows should result?`,a+b,'Append stacks the rows from both inputs.',level)
    if (level === 1) return numeric(`After appending files of ${a} and ${b} rows, an audit identifies ${Math.min(a,b,c)} duplicated rows. How many rows should remain after removing those duplicates?`,a+b-Math.min(a,b,c),'Add both inputs and subtract the confirmed duplicate rows only.',level)
    return numeric(`A refresh adds ${a} valid rows to ${b} existing rows. A retry collects the same ${a} rows again. What is the correct final row count?`,a+b,'The retry must not double-count rows that were already ingested.',level)
  },
  sqljoins:(a,b,c,level) => level === 0
    ? numeric(`Two orders are worth ${a} and ${b}. What is their total before a join?`,a+b,'Sum each order once.',level)
    : numeric(`Order A is worth ${a} and matches ${level+1} shipment records. Order B is worth ${b} and matches once. What total would a raw join incorrectly report?`,a*(level+1)+b,'Each raw shipment match repeats its order amount.',level)
}

export const emptyMixed = () => ({count:0,correct:0,recent:[]})

export function restoreMixed(input) {
  const valid = n => Number.isSafeInteger(n) && n >= 0
  if (!input || !valid(input.count) || !valid(input.correct) || input.correct > input.count) return emptyMixed()
  const recent = Array.isArray(input.recent) ? input.recent.filter(id => typeof id === 'string' && Object.hasOwn(lessons,id)).slice(-6) : []
  return {count:input.count,correct:input.correct,recent}
}

export function mixedQuestion(path,progress,level) {
  const {count,recent} = progress.mixed
  const all = Object.keys(lessons)
  const remaining = all.filter(id => !recent.includes(id))
  const relevant = remaining.filter(id => path.practice.includes(id))
  const missed = remaining.filter(id => progress.attempts[id]?.lastCorrect === false)
  const generated = remaining.filter(id => Object.hasOwn(generators,id))
  const slot = count%5
  const preferred = slot === 2 ? missed : slot === 4 ? remaining : relevant
  const pool = preferred.length ? preferred : generated.length ? generated : remaining
  const index = Math.floor(count/5)%pool.length
  const topic = pool[index]
  const bank = practiceQuestion(topic,progress.attempts[topic],level)
  const generator = generators[topic]
  const seed = (Math.imul(count+1,1597334677) + index*101) >>> 0
  const question = generator && (slot !== 2 || count%2 === 0)
    ? generator(...values(seed),bank.difficulty)
    : bank
  return {topic,key:count, ...question}
}

export function answerMixed(question,raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null
  const value = Number(raw)
  if (!Number.isFinite(value)) return null
  if (question.choices) {
    if (!Number.isInteger(value) || value < 0 || value >= question.choices.length) return null
    return value === question.answer
  }
  return Math.abs(value-question.result) < 0.00001
}
