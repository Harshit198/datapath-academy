import {emptyMixed, restoreMixed} from './mixed-practice.js'
import {restoreJourney, studySessionMinutes} from './journey.js'
import {restoreChecks} from './lesson-check.js'
import {restoreCases} from './cases.js'
import {dailyScore} from './mastery.js'
import {questions} from './questions.js'
import {handsOn} from './hands-on.js'
import {studyMinutes} from './study-plan.js'
import {workshop,workshopModes} from './workshop.js'
import {guidedLabs} from './guided-labs.js'
import {studioTopics} from './concept-studio.js'
import {roles, levels, coding, goals, skills, lessons, projects, interview} from './catalog.js'

export const STORAGE = 'datapath-academy'
export const defaults = {role:'data-analyst', level:levels[0], coding:coding[3], goal:goals[1], overrides:{}, job:[], dailyMinutes:60, language:'en', modes:{}}
export const newState = () => ({version:8, preferences:null, progress:{completed:[], bookmarks:[], projects:[], attempts:{}, interviews:{}, activity:[], drills:{}, daily:null, bestDailyScore:0, cases:{}, lessonChecks:{}, journey:{}, journeyWork:{}, labs:{}, workshop:{}, guided:{}, studio:{}, mixed:emptyMixed()}})
const priorities = ['Required','Recommended','Optional','Not prioritized']
const record = value => value && typeof value === 'object' && !Array.isArray(value)
const known = (object, key) => typeof key === 'string' && Object.hasOwn(object,key)
const list = (value, valid) => Array.isArray(value) ? [...new Set(value.filter(valid))] : []
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
const counts = value => Number.isSafeInteger(value) && value >= 0

export function preferences(input) {
  if (!record(input)) return null
  const choice = (choices, value, fallback) => choices.includes(value) ? value : fallback
  return {
    role:known(roles,input.role) ? input.role : defaults.role,
    level:choice(levels,input.level,defaults.level), coding:choice(coding,input.coding,defaults.coding),
    goal:choice(goals,input.goal,defaults.goal),
    dailyMinutes:choice(studyMinutes,Number(input.dailyMinutes),defaults.dailyMinutes),
    language:choice(['en','hi-Latn'],input.language,'en'),
    modes:Object.fromEntries(['excel','sql','python'].filter(kind => known(workshopModes,input.modes?.[kind])).map(kind => [kind,input.modes[kind]])),
    overrides:Object.fromEntries(Object.entries(record(input.overrides) ? input.overrides : {}).filter(([id,value]) => known(skills,id) && ['include','exclude'].includes(value))),
    job:normalizeJob(input.job)
  }
}

export function restore(raw) {
  const input = typeof raw === 'string' ? JSON.parse(raw) : raw
  if (!record(input) || ![1,2,3,4,5,6,7,8].includes(input.version) || !record(input.progress)) throw new Error('Unsupported or invalid backup.')
  const p = input.progress
  const attempts = Object.fromEntries(Object.entries(record(p.attempts) ? p.attempts : {}).filter(([id,v]) =>
    known(lessons,id) && record(v) && counts(v.right) && counts(v.wrong) && typeof v.lastCorrect === 'boolean' && date(v.day)
  ).map(([id,v]) => [id,{right:v.right,wrong:v.wrong,lastCorrect:v.lastCorrect,day:v.day,...([0,1,2].includes(v.difficulty) ? {difficulty:v.difficulty} : {})}]))
  const interviews = Object.fromEntries(Object.entries(record(p.interviews) ? p.interviews : {}).filter(([id,v]) =>
    known(interview,id) && record(v) && typeof v.correct === 'boolean' && date(v.day)
  ).map(([id,v]) => [id,{correct:v.correct,day:v.day,confidentEver:v.correct || v.confidentEver === true,incorrect:counts(v.incorrect) ? v.incorrect : Number(!v.correct)}]))
  const drills = Object.fromEntries(Object.entries(record(p.drills) ? p.drills : {}).filter(([id,v]) =>
    known(questions,id) && record(v) && counts(v.right) && counts(v.wrong) && typeof v.lastCorrect === 'boolean' && date(v.day)
  ).map(([id,v]) => [id,{right:v.right,wrong:v.wrong,lastCorrect:v.lastCorrect,day:v.day}]))
  let daily = null
  if (record(p.daily) && date(p.daily.day)) {
    const ids = list(p.daily.ids,id => known(questions,id))
    if (ids.length === 10) {
      const answers = Object.fromEntries(ids.filter(id => Number.isInteger(p.daily.answers?.[id]) &&
        p.daily.answers[id] >= 0 && p.daily.answers[id] < questions[id].choices.length).map(id => [id,p.daily.answers[id]]))
      daily = {day:p.daily.day,ids,answers}
    }
  }
  const lastDailyScore = daily && Object.keys(daily.answers).length === 10 ? dailyScore(daily) : 0
  const bestDailyScore = counts(p.bestDailyScore) && p.bestDailyScore <= 10 ? p.bestDailyScore : 0
  const journey = restoreJourney(p.journey)
  const journeyWork = Object.fromEntries(Object.entries(record(p.journeyWork) ? p.journeyWork : {}).filter(([day,work]) =>
    Object.hasOwn(journey,day) && typeof work?.source === 'string' && typeof work?.output === 'string'
  ).map(([day,work]) => [day,{source:work.source.slice(0,10000),output:work.output.slice(0,8000)}]))
  const labs = Object.fromEntries(Object.entries(record(p.labs) ? p.labs : {}).filter(([kind]) => Object.hasOwn(handsOn,kind))
    .map(([kind,tasks]) => [kind,list(tasks,index => Number.isInteger(index) && index >= 1 && index <= handsOn[kind].tasks.length)]))
  const workshopEvidence = Object.fromEntries(workshop.flatMap(({id}) => {
    const value = p.workshop?.[id]
    if (!record(value) || !date(value.day)) return []
    return [[id,{day:value.day,assisted:value.assisted === true,
      attempts:counts(value.attempts) ? value.attempts : 0,
      failed:value.failed === true,
      answer:typeof value.answer === 'string' ? value.answer.slice(0,1000) : '',
      note:typeof value.note === 'string' ? value.note.slice(0,1000) : ''}]]
  }))
  const guided = Object.fromEntries(Object.entries(record(p.guided) ? p.guided : {}).filter(([kind]) => Object.hasOwn(guidedLabs,kind))
    .map(([kind,passed]) => [kind,list(passed,id => guidedLabs[kind].activities.some(activity => activity.id === id))]))
  const attempt = value => record(value) && [0,1].includes(value.variant) && typeof value.answer === 'string'
  const studio = Object.fromEntries(Object.entries(record(p.studio) ? p.studio : {}).flatMap(([key,value]) => {
    if (!Object.hasOwn(studioTopics,key) || !attempt(value) || !date(value.day) || !date(value.due) ||
        !['guided','independent','retained','repair'].includes(value.state)) return []
    return [[key,{day:value.day,due:value.due,state:value.state,variant:value.variant,answer:value.answer.slice(0,200),
      stage:counts(value.stage) ? Math.min(3,value.stage) : 0,lastIndependent:date(value.lastIndependent) ? value.lastIndependent : null,
      mistake:attempt(value.mistake) ? {variant:value.mistake.variant,answer:value.mistake.answer.slice(0,200)} : null}]]
  }))
  return {version:8,preferences:preferences(input.preferences),progress:{
    completed:list(p.completed ?? (input.version === 1 ? p.completedLessons : undefined), id => known(lessons,id)),
    bookmarks:list(p.bookmarks,id => known(lessons,id)), projects:list(p.projects,id => known(projects,id)),
    attempts,interviews,activity:list(p.activity,date),drills,daily,bestDailyScore:Math.max(bestDailyScore,lastDailyScore),cases:restoreCases(p.cases),lessonChecks:restoreChecks(p.lessonChecks),journey,journeyWork,labs,workshop:workshopEvidence,guided,studio,mixed:restoreMixed(p.mixed)
  }}
}
export function load(storage) {
  try {
    const raw = storage.getItem(STORAGE)
    return raw ? restore(raw) : newState()
  } catch {
    return newState()
  }
}
export const today = (now = new Date()) => {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0,10)
}
export function dayOffset(day, count) {
  const when = new Date(day + 'T12:00:00Z')
  when.setUTCDate(when.getUTCDate() + count)
  return when.toISOString().slice(0,10)
}
export function streak(days, day = today()) {
  let total = 0
  let current = days.includes(day) ? day : dayOffset(day,-1)
  while (days.includes(current)) {
    total++
    current = dayOffset(current,-1)
  }
  return total
}

const split = value => value.split(' ').filter(Boolean)
export function pathFor(pref, progress = newState().progress) {
  const [role, required, recommended] = roles[pref.role]
  const flags = Object.fromEntries(Object.keys(skills).map(id => [id,'Not prioritized']))
  for (const id of split(required)) flags[id] = 'Required'
  for (const id of split(recommended)) flags[id] = 'Recommended'
  if (flags.python !== 'Required') {
    flags.python = pref.role === 'data-analyst' && [coding[2],coding[3]].includes(pref.coding)
      ? 'Recommended' : 'Optional'
  }
  for (const item of pref.job) {
    if (!item.id) continue
    const priority = item.priority === 'Mandatory' ? 'Required' : 'Recommended'
    if (priorities.indexOf(priority) < priorities.indexOf(flags[item.id])) flags[item.id] = priority
  }
  const lessonPriority = new Map()
  const add = (id, priority) => {
    if (!id || (lessonPriority.has(id) && priorities.indexOf(lessonPriority.get(id)) <= priorities.indexOf(priority))) return
    lessonPriority.set(id,priority)
    for (const prerequisite of lessons[id].prerequisites) add(prerequisite,priority)
  }
  const projectRanks = Object.entries(projects).map(([id,value]) => ({
    id, score:value.lessons.reduce((score,lesson) => score + Object.entries(skills).some(([key,s]) =>
      s.lessonId === lesson && flags[key] === 'Required'),0)
  })).filter(item => item.score).sort((a,b) => b.score - a.score)
  const recommendedProjects = projectRanks.map(item => item.id)
  for (const id of [...split(required),...split(recommended),...Object.keys(skills)]) {
    if (pref.overrides[id] === 'exclude' || flags[id] === 'Not prioritized' && pref.overrides[id] !== 'include') continue
    const priority = pref.overrides[id] === 'include' && flags[id] !== 'Required' ? 'Recommended' : flags[id]
    add(skills[id].lessonId,priority)
  }
  const done = new Set(progress.completed)
  const lessonsLeft = new Set(lessonPriority.keys())
  const order = []
  const score = id => {
    const item = lessons[id]
    const weakness = progress.attempts[id]?.lastCorrect === false
    const interviewBoost = pref.goal === goals[2] && known(interview,id)
    const projectBoost = pref.goal === goals[4] && projects[recommendedProjects[0]]?.lessons.includes(id)
    const beginner = pref.level === levels[0]
    return (3 - priorities.indexOf(lessonPriority.get(id))) * 100
      + (weakness ? 25 : 0) + (interviewBoost || projectBoost ? 10 : 0)
      + (beginner ? -item.prerequisites.length * 4 : item.prerequisites.length * 4)
  }
  while (lessonsLeft.size) {
    const available = [...lessonsLeft].filter(id => lessons[id].prerequisites.every(key => !lessonsLeft.has(key)))
    if (!available.length) throw new Error('Curriculum prerequisite cycle')
    available.sort((a,b) => score(b) - score(a))
    order.push(available[0])
    lessonsLeft.delete(available[0])
  }
  const requiredLessons = order.filter(id => lessonPriority.get(id) === 'Required')
  const next = order.find(id => ['Required','Recommended'].includes(lessonPriority.get(id)) && !done.has(id))
  const recommendationSet = new Set(order.filter(id => ['Required','Recommended'].includes(lessonPriority.get(id))))
  const practice = [...recommendationSet].sort((a,b) => score(b) - score(a))
  const interviewIds = Object.keys(interview).filter(id => recommendationSet.has(id) || ['hr','interpretation','quality','requirements','reporting'].includes(id))
  let used = 0
  const session = []
  for (const id of order.filter(id => recommendationSet.has(id) && !done.has(id))) {
    if (used + lessons[id].minutes > (pref.dailyMinutes || studySessionMinutes) && session.length) break
    used += lessons[id].minutes
    session.push(id)
  }
  return {role,flags,lessonPriority,order,requiredLessons,next,practice,interviewIds,recommendedProjects,session,
    completed:requiredLessons.filter(id => done.has(id)).length,
    gaps:Object.keys(skills).filter(id => flags[id] === 'Required' && !skills[id].lessonId && id !== 'projects')}
}

const kinds = ['Mandatory','Preferred']
const categories = ['Tools and technologies','Business knowledge','Experience requirements','Communication skills']
function normalizeJob(input) {
  if (!Array.isArray(input)) return []
  return input.slice(0,100).filter(item => record(item) && typeof item.label === 'string' && item.label.trim()).map(item => {
    const id = known(skills,item.id) ? item.id : null
    return {id,label:id ? skills[id].label : item.label.trim().slice(0,160),
      category:id ? skills[id].type : categories.includes(item.category) ? item.category : 'Business knowledge',
      priority:kinds.includes(item.priority) ? item.priority : 'Preferred'}
  })
}
const escapeRegex = part => part.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
export function parseJob(text) {
  const matches = new Map()
  let priority = 'Mandatory'
  const add = entry => {
    const key = entry.id || entry.label.toLowerCase()
    if (!matches.has(key) || entry.priority === 'Mandatory') matches.set(key,entry)
  }
  for (const line of text.slice(0,30000).split(/\n|;|(?<=\.)\s+/)) {
    const heading = line.trim()
    if (/^(preferred|nice.to.have|desirable|bonus)/i.test(heading)) priority = 'Preferred'
    if (/^(required|mandatory|minimum|must.have|responsibilities|qualifications)/i.test(heading)) priority = 'Mandatory'
    const importance = /\b(preferred|nice.to.have|desirable|bonus)\b/i.test(line) ? 'Preferred'
      : /\b(required|mandatory|must have)\b/i.test(line) ? 'Mandatory' : priority
    const years = line.match(/\b\d+\s*(?:[-–]\s*\d+|\+)?\s*years?\b[^.;\n]*/i)
    if (years) add({id:null,label:years[0],category:'Experience requirements',priority:importance})
    for (const [id,skill] of Object.entries(skills)) {
      if (!id || id === 'r' && !/\bR\b/.test(line)) continue
      const names = [skill.label,...skill.aliases]
      if (names.some(name => {
        if (name === 'R') return /(?:^|[,/ (])R(?=$|[,/ )])/.test(line)
        const match = new RegExp('(^|[^a-z0-9])' + escapeRegex(name) + '($|[^a-z0-9])','i').exec(line)
        return match && !/\b(?:no|without)\s*$/.test(line.slice(0,match.index + match[1].length).toLowerCase())
      })) add({id,label:skill.label,category:skill.type,priority:importance})
    }
  }
  return normalizeJob([...matches.values()])
}
export function customJobSkill(label, priority) {
  const match = Object.entries(skills).find(([,s]) => [s.label,...s.aliases].some(name => name.toLowerCase() === label.trim().toLowerCase()))
  return normalizeJob([{id:match?.[0],label,priority}])[0]
}
export const isCovered = item => item.id && Boolean(skills[item.id].lessonId || item.id === 'projects')
export function revisions(path, progress, day = today()) {
  const items = []
  for (const [id, attempt] of Object.entries(progress.attempts)) {
    if (attempt.lastCorrect && dayOffset(attempt.day,7) > day) continue
    items.push({id,type:'practice',reason:attempt.lastCorrect ? 'Scheduled review' : 'Previous incorrect answer',score:(attempt.lastCorrect ? 0 : 10) + Number(path.requiredLessons.includes(id)) * 5 + Math.min(attempt.wrong,4)})
  }
  for (const [id, item] of Object.entries(progress.interviews)) {
    if (!item.correct || dayOffset(item.day,7) <= day) items.push({id,type:'interview',reason:item.correct ? 'Scheduled review' : 'Needs interview review',score:item.correct ? 0 : 10})
  }
  if (path.next) items.push({id:path.next,type:'lesson',reason:'Incomplete path lesson',score:1})
  return items.sort((a,b) => b.score - a.score)
}
