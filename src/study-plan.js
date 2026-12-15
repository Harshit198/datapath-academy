export const studyMinutes = [15,30,45,60,90]
export const accessDays = 60
export const studySlots = Object.freeze({core:40,project:6,revision:4,flex:10})

export function estimateTopic(lesson) {
  const explanation = lesson.minutes
  const guided = Math.max(8,Math.ceil(explanation/2))
  const independent = Math.max(10,Math.ceil(explanation*0.6))
  return {explanation,guided,independent,total:explanation+guided+independent}
}

export function studyPlan(path,lessons,minutes,done) {
  const budget = minutes*studySlots.core
  const complete = new Set(done)
  const essential = []
  const deferred = []
  let remaining = budget
  for (const id of path.order.filter(id => path.lessonPriority.get(id) === 'Required')) {
    const item = lessons[id]
    const effort = estimateTopic(item).total
    const fits = item.prerequisites.every(key => essential.includes(key) || complete.has(key)) &&
      (complete.has(id) || effort <= remaining)
    if (!fits) {deferred.push(id);continue}
    essential.push(id)
    if (!complete.has(id)) remaining -= effort
  }
  const optional = path.order.filter(id => !essential.includes(id))
  return {
    budget,essential,deferred,optional,
    remaining:essential.filter(id => !complete.has(id)),
    requiredMinutes:essential.reduce((sum,id) => sum+estimateTopic(lessons[id]).total,0),
    coreUsed:budget-remaining,
    projectMinutes:minutes*studySlots.project,
    revisionMinutes:minutes*studySlots.revision
  }
}
