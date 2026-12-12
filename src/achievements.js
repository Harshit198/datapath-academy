import {dayOffset} from './core.js'
import {masteryLevels} from './questions.js'
import {currentLevel} from './mastery.js'

const badge = (title,description,icon,target,progress,destination) => ({
  title,description,icon,target,value:Math.min(target,progress),earned:progress >= target,destination
})

function longestStreak(activity) {
  let best = 0
  let running = 0
  let previous
  for (const date of [...new Set(activity)].sort()) {
    running = previous && dayOffset(previous,1) === date ? running+1 : 1
    best = Math.max(best,running)
    previous = date
  }
  return best
}

export function achievements(progress) {
  const mastery = (topic,title,icon) => badge(title,'Complete all three '+title.replace(' Mastery','')+' mastery levels.',icon,
    masteryLevels.length,currentLevel(topic,progress.drills),'practice/mastery-'+topic)
  return [
    mastery('sql','SQL Mastery','code'),
    mastery('excel','Excel Mastery','sign'),
    mastery('reporting','Reporting Mastery','screen'),
    badge('Perfect 10','Score 10 out of 10 in a completed Daily 10.','target',10,progress.bestDailyScore,'practice/daily'),
    badge('On a Roll','Study or practice on 3 consecutive days.','flame',3,longestStreak(progress.activity),'practice'),
    badge('Week of Momentum','Study or practice on 7 consecutive days.','flame',7,longestStreak(progress.activity),'practice'),
    badge('First Steps','Complete your first lesson.','book',1,progress.completed.length,'learning'),
    badge('Project Builder','Complete your first portfolio project.','projects',1,progress.projects.length,'projects'),
    badge('Interview Warmup','Answer 3 different interview questions confidently.','interview',3,
      Object.values(progress.interviews).filter(item => item.confidentEver).length,'interview')
  ]
}
