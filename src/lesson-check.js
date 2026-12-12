import {lessons} from './catalog.js'
import {lessonQuestions} from './lesson-material.js'

export const attemptLimit = 2

export function restoreChecks(input) {
  if (!input || typeof input !== 'object') return {}
  return Object.fromEntries(Object.entries(input).filter(([id,check]) =>
    Object.hasOwn(lessons,id) && check &&
    Number.isInteger(check.index) && check.index >= 0 && check.index < lessonQuestions(id).length &&
    Number.isInteger(check.misses) && check.misses >= 0 && check.misses <= attemptLimit
  ).map(([id,{index,misses}]) => [id,{index,misses}]))
}

export function submitLessonAnswer(id,check,choice) {
  if (!check || check.misses >= attemptLimit) return null
  const questions = lessonQuestions(id)
  const question = questions[check.index]
  if (!question || !Number.isInteger(choice) || choice < 0 || choice >= question.choices.length) return null
  if (choice !== question.answer) return {index:check.index,misses:check.misses+1}
  return {index:check.index+1,misses:0,passed:check.index+1 === questions.length}
}
