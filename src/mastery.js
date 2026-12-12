import {masteryTopics, masteryLevels, questions} from './questions.js'

export const questionsAt = (topic, level) => Object.keys(questions).filter(id =>
  questions[id].topic === topic && questions[id].level === level)

export function currentLevel(topic, drills) {
  const level = masteryLevels.findIndex((_, index) => questionsAt(topic,index).some(id => !drills[id]?.right))
  return level === -1 ? masteryLevels.length : level
}

export function practiceTopics(path) {
  return Object.keys(masteryTopics).sort((a,b) => rank(a)-rank(b))

  function rank(topic) {
    const positions = masteryTopics[topic].lessons.map(id => path.practice.indexOf(id)).filter(index => index >= 0)
    return positions.length ? Math.min(...positions) : Infinity
  }
}

export function dailyQuestions(path, drills, day) {
  const topics = practiceTopics(path)
  // Prefer the first unfinished topic in the role's practice order.
  const focus = topics.find(topic => currentLevel(topic,drills) < masteryLevels.length) || topics[0]
  const active = topic => Math.min(currentLevel(topic,drills),masteryLevels.length-1)
  const pool = Object.keys(questions).filter(id => questions[id].level <= active(questions[id].topic))
  const chosen = new Set()
  const offset = Math.floor(Date.parse(day)/86400000)
  const take = (ids, count) => {
    if (!ids.length) return
    const start = ((offset % ids.length) + ids.length) % ids.length
    for (const id of [...ids.slice(start),...ids.slice(0,start)]) {
      if (count <= 0) break
      if (chosen.has(id)) continue
      chosen.add(id)
      count--
    }
  }

  const missed = pool.filter(id => drills[id]?.lastCorrect === false)
  take(missed,2)
  take(pool.filter(id => questions[id].topic === focus && questions[id].level === active(focus)),5)
  take(pool.filter(id => drills[id]?.right && questions[id].topic !== focus),3)
  for (const topic of topics) take(pool.filter(id => questions[id].topic === topic), Math.min(topic === focus ? 10 : 3,10-chosen.size))
  take(pool,10-chosen.size)
  return [...chosen]
}

export const dailyScore = session => session.ids.filter(id => session.answers[id] === questions[id].answer).length
