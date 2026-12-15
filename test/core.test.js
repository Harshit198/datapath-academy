import {test} from 'node:test'
import assert from 'node:assert/strict'
import {roles, skills, lessons, courses, coding, goals} from '../src/catalog.js'
import {defaults, newState, preferences, pathFor, restore, load, parseJob, isCovered, customJobSkill, revisions, streak} from '../src/core.js'

const pref = (role, extra = {}) => preferences({...defaults,role,...extra})

test('first-time state supports onboarding and default path', () => {
  assert.equal(load({getItem:() => null}).preferences,null)
  assert.equal(pathFor(defaults).role,'Data Analyst')
})

test('MIS Executive emphasizes spreadsheet reporting and keeps programming optional', () => {
  const path = pathFor(pref('mis-executive',{coding:coding[0]}))
  assert.equal(path.flags.python,'Optional')
  assert.equal(path.flags.query,'Required')
  assert.equal(path.flags.sql,'Recommended')
  assert.equal(path.next,'excel')
  assert.ok(path.practice.includes('reporting'))
  assert.ok(!path.practice.includes('python'))
  assert.ok(!path.interviewIds.includes('python'))
})

test('Data Analysts get SQL, data quality and exploratory analysis', () => {
  const path = pathFor(pref('data-analyst'))
  for (const id of ['sql','quality','statistics']) assert.ok(path.requiredLessons.includes(id))
  assert.equal(path.flags.python,'Recommended')
  assert.equal(pathFor(pref('data-analyst',{coding:coding[0]})).flags.python,'Optional')
})

test('Power BI includes required Query, modeling and DAX with prerequisite ordering', () => {
  const path = pathFor(pref('power-bi-analyst'))
  for (const id of ['query','modeling','dax']) assert.ok(path.practice.includes(id))
  assert.ok(path.order.indexOf('query') < path.order.indexOf('modeling'))
  assert.ok(path.order.indexOf('modeling') < path.order.indexOf('dax'))
})

test('every configured role yields an ordered path with known skills and lessons', () => {
  for (const [role,[label,required,recommended]] of Object.entries(roles)) {
    const path = pathFor(pref(role))
    assert.equal(path.role,label)
    for (const id of (required+' '+recommended).split(' ')) assert.ok(Object.hasOwn(skills,id))
    for (const id of path.order) {
      for (const prerequisite of lessons[id].prerequisites) {
        assert.ok(path.order.indexOf(prerequisite) >= 0)
        assert.ok(path.order.indexOf(prerequisite) < path.order.indexOf(id))
      }
    }
  }
})

test('role changes preserve records and optional completion leaves required ratio unchanged', () => {
  const s = newState()
  s.preferences = pref('mis-analyst')
  s.progress.completed.push('excel','python')
  s.progress.bookmarks.push('excel')
  s.progress.projects.push('sales')
  const before = structuredClone(s.progress)
  assert.equal(pathFor(s.preferences,s.progress).completed,1)
  s.preferences = pref('data-analyst')
  const path = pathFor(s.preferences,s.progress)
  assert.equal(path.completed,1)
  assert.notEqual(path.next,'excel')
  assert.deepEqual(s.progress,before)
})

test('optional exclusions remove recommendations while the catalog remains accessible', () => {
  const path = pathFor(pref('data-analyst',{overrides:{python:'exclude'}}))
  assert.ok(!path.order.includes('python'))
  assert.ok(lessons.python)
  assert.equal(pathFor(pref('mis-executive',{overrides:{sql:'exclude'}})).lessonPriority.has('sql'),false)
})

test('optional lesson sessions fit the fixed hour without granting completion', () => {
  const p = newState().progress
  const result = pathFor(pref('data-analyst',{goal:goals[4]}),p)
  assert.ok(result.session.length > 0)
  assert.ok(result.session.reduce((minutes,id) => minutes+lessons[id].minutes,0) <= 60)
  assert.equal(result.completed,0)
  assert.deepEqual(p.completed,[])
})

test('normalizes invalid fields and migrates version 1 completion data', () => {
  const restored = restore({version:1,preferences:{role:'__proto__',time:'no'},progress:{completedLessons:['excel','bogus','excel'],bookmarks:['excel'],projects:['sales']}})
  assert.equal(restored.version,8)
  assert.equal(restored.preferences.role,defaults.role)
  assert.equal(Object.hasOwn(restored.preferences,'time'),false)
  assert.deepEqual(restored.progress.completed,['excel'])
  assert.deepEqual(restored.progress.bookmarks,['excel'])
  assert.deepEqual(restored.progress.projects,['sales'])
  assert.deepEqual(load({getItem:() => 'bad json'}),newState())
  assert.throws(() => restore({version:300,progress:{}}))
})

test('parses job text with categories and preferred and mandatory sections', () => {
  const job = parseJob('Required:\nSQL and Tableau\n3+ years of analyst experience\nPreferred:\nPower BI and communication')
  assert.equal(job.find(x => x.id === 'sql').priority,'Mandatory')
  assert.equal(job.find(x => x.id === 'powerbi').priority,'Preferred')
  assert.ok(job.some(x => x.category === 'Experience requirements'))
  assert.equal(job.find(x => x.id === 'comm').category,'Communication skills')
  assert.equal(isCovered(job.find(x => x.id === 'tableau')),false)
  assert.ok(pathFor(pref('data-analyst',{job})).gaps.includes('tableau'))
  assert.ok(!isCovered(customJobSkill('Custom tool','Preferred')))
  assert.ok(!parseJob('No Python needed').some(x => x.id === 'python'))
})

test('backups round-trip practice, interview and activity and drive revision', () => {
  const s = newState()
  s.preferences = pref('data-analyst')
  s.progress.attempts.sql = {right:0,wrong:2,lastCorrect:false,day:'2026-12-10'}
  s.progress.interviews.hr = {correct:true,day:'2026-12-01',incorrect:1,confidentEver:true}
  s.progress.activity = ['2026-12-09','2026-12-10']
  assert.deepEqual(restore(JSON.stringify(s)),s)
  const items = revisions(pathFor(s.preferences,s.progress),s.progress,'2026-12-11')
  assert.equal(items[0].id,'sql')
  assert.ok(items.some(x => x.id === 'hr' && x.reason === 'Scheduled review'))
  assert.equal(streak(s.progress.activity,'2026-12-11'),2)
})

test('Daily 10 is repeatable, unique, rotates, and starts at unlocked levels', async () => {
  const {dailyQuestions,currentLevel,questionsAt} = await import('../src/mastery.js')
  const {questions} = await import('../src/questions.js')
  const path = pathFor(pref('mis-executive'))
  const day = '2026-12-12'
  const first = dailyQuestions(path,{},day)
  assert.equal(new Set(first).size,10)
  assert.deepEqual(first,dailyQuestions(path,{},day))
  assert.notDeepEqual(new Set(first),new Set(dailyQuestions(path,{},'2026-12-13')))
  assert.ok(first.every(id => questions[id].level === 0))
  assert.equal(first.filter(id => questions[id].topic === 'excel').length,5)
  const drills = { [first[0]]:{right:0,lastCorrect:false} }
  assert.equal(dailyQuestions(path,drills,day)[0],first[0])
  assert.equal(currentLevel('excel',drills),0)
  for (const id of questionsAt('excel',0)) drills[id] = {right:1,lastCorrect:true}
  assert.equal(currentLevel('excel',drills),1)
})

test('mastery history and in-progress sets survive backup validation', async () => {
  const {dailyQuestions} = await import('../src/mastery.js')
  const s = newState()
  const day = '2026-12-12'
  const ids = dailyQuestions(pathFor(defaults),{},day)
  s.progress.daily = {day,ids,answers:{[ids[0]]:1}}
  s.progress.drills[ids[0]] = {day,right:0,wrong:1,lastCorrect:false}
  assert.deepEqual(restore(JSON.stringify(s)),s)
  s.progress.daily.answers[ids[1]] = -1
  assert.deepEqual(restore(s).progress.daily.answers,{[ids[0]]:1})
  const migrated = restore({version:2,progress:{completed:['excel']}})
  assert.deepEqual(migrated.progress.completed,['excel'])
  assert.deepEqual(migrated.progress.drills,{})
})

test('achievements recognize mastery and best historical streak, without inflating progress', async () => {
  const {achievements} = await import('../src/achievements.js')
  const {questionsAt} = await import('../src/mastery.js')
  const p = newState().progress
  const badge = title => achievements(p).find(item => item.title === title)
  assert.ok(achievements(p).every(item => !item.earned && item.value === 0))
  for (let level = 0; level < 3; level++) {
    for (const id of questionsAt('sql',level)) p.drills[id] = {right:1}
  }
  p.completed.push('excel')
  p.activity.push('2026-12-08','2026-11-03','2026-11-01','2026-11-02')
  assert.equal(badge('SQL Mastery').earned,true)
  assert.equal(badge('Excel Mastery').earned,false)
  assert.equal(badge('On a Roll').earned,true)
  assert.equal(badge('Week of Momentum').earned,false)
  assert.equal(badge('First Steps').earned,true)
  assert.equal(badge('Perfect 10').earned,false)
})

test('last completed Daily 10 in a version 3 backup earns a persistent badge', async () => {
  const {dailyQuestions} = await import('../src/mastery.js')
  const {questions} = await import('../src/questions.js')
  const day = '2026-12-12'
  const ids = dailyQuestions(pathFor(defaults),{},day)
  const answers = Object.fromEntries(ids.map(id => [id,questions[id].answer]))
  const state = restore({version:3,progress:{daily:{day,ids,answers}}})
  assert.equal(state.progress.bestDailyScore,10)
  state.progress.daily = null
  assert.equal(restore(JSON.stringify(state)).progress.bestDailyScore,10)
  delete answers[ids[0]]
  assert.equal(restore({version:3,progress:{daily:{day,ids,answers}}}).progress.bestDailyScore,0)
})

test('case progress preserves typed answers and stops at invalid imported steps', async () => {
  const {caseAnswer,analystCases} = await import('../src/cases.js')
  const [,numeric,,written] = analystCases['missing-revenue'].steps
  assert.equal(caseAnswer(numeric,' 400 '),400)
  assert.equal(caseAnswer(numeric,'0x190'),null)
  assert.equal(caseAnswer(written,'  Here is the cause.  '),'Here is the cause.')
  assert.equal(caseAnswer(written,'   '),null)
  const state = restore({version:4,progress:{completed:['excel'],cases:{'missing-revenue':[1,'400',2,'Example'],stockout:[8,5],unknown:[0]}}})
  assert.deepEqual(state.progress.completed,['excel'])
  assert.deepEqual(state.progress.cases,{'missing-revenue':[1,400,2,'Example']})
  assert.deepEqual(restore(JSON.stringify(state)),state)
})

test('every lesson has structured content and a valid three-question check', async () => {
  const {material,lessonQuestions} = await import('../src/lesson-material.js')
  for (const [id,lesson] of Object.entries(lessons)) {
    assert.equal(material[id].headings.length,lesson.content.length)
    assert.ok(material[id].worked)
    const questions = lessonQuestions(id)
    assert.equal(questions.length,3)
    assert.ok(questions.every(question => question.choices[question.answer]))
  }
  const path = pathFor(pref('data-analyst'))
  const ordered = ['sql','sqljoins','sqlcte','sqlwindow']
  assert.deepEqual(path.order.filter(id => ordered.includes(id)),ordered)
})

test('lesson checks persist a two-miss lock and pass only after every question', async () => {
  const {submitLessonAnswer} = await import('../src/lesson-check.js')
  const {lessonQuestions} = await import('../src/lesson-material.js')
  const id = 'excel'
  const initial = {index:0,misses:0}
  const once = submitLessonAnswer(id,initial,1)
  assert.deepEqual(once,{index:0,misses:1})
  const twice = submitLessonAnswer(id,once,2)
  assert.deepEqual(twice,{index:0,misses:2})
  const restored = restore({version:6,progress:{lessonChecks:{excel:twice,lookup:{index:8,misses:0}}}})
  assert.deepEqual(restored.progress.lessonChecks,{excel:twice})
  assert.equal(submitLessonAnswer(id,restored.progress.lessonChecks.excel,0),null)
  let result = initial
  for (const [index,question] of lessonQuestions(id).entries()) {
    result = submitLessonAnswer(id,result,question.answer)
    assert.equal(result.passed,index === 2)
  }
})

test('SQL lab queries and challenge solutions return their documented results', async () => {
  const {DatabaseSync} = await import('node:sqlite')
  const {setupSql,sqlLabs} = await import('../src/sql-labs.js')
  const db = new DatabaseSync(':memory:')
  try {
    db.exec(setupSql)
    for (const [id,lab] of Object.entries(sqlLabs)) {
      assert.deepEqual(db.prepare(lab.query).all().map(Object.values),lab.results,id+' worked query')
      assert.deepEqual(db.prepare(lab.solution).all().map(Object.values),lab.expected,id+' challenge')
    }
  } finally {
    db.close()
  }
})

test('topic practice has independent prompts and adapts after a right or wrong answer', async () => {
  const {practiceBank,practiceQuestion,updatePractice} = await import('../src/adaptive-practice.js')
  const {lessonQuestions} = await import('../src/lesson-material.js')
  for (const course of Object.keys(courses)) {
    assert.equal(Object.values(lessons).filter(item => item.course === course).length,5)
  }
  for (const id of Object.keys(lessons)) {
    const checkPrompts = new Set(lessonQuestions(id).map(question => question.prompt))
    assert.equal(practiceBank[id].length,3)
    assert.ok(practiceBank[id].every(question => !checkPrompts.has(question.prompt) && question.choices[question.answer]))
  }
  const day = '2026-12-12'
  const started = practiceQuestion('excel',undefined,'Intermediate')
  assert.equal(started.difficulty,2)
  const missed = updatePractice(undefined,started.difficulty,false,day)
  assert.equal(practiceQuestion('excel',missed,'Intermediate').difficulty,1)
  const recovered = updatePractice(missed,1,true,day)
  const state = restore({version:6,progress:{attempts:{excel:recovered}}})
  assert.equal(state.progress.attempts.excel.difficulty,2)
})

test('the 50-day journey has ten complete phases and only unlocks in order', async () => {
  const {journeyDays,journeyPhases,nextJourneyDay,submitJourneyWork,studySessionMinutes} = await import('../src/journey.js')
  assert.equal(journeyDays.length,50)
  assert.equal(studySessionMinutes*journeyDays.length,3000)
  assert.equal(journeyPhases.length,10)
  assert.ok(journeyPhases.every(phase => phase.days.length === 5 && phase.csv.split('\n').length >= 5))
  assert.equal(new Set(journeyDays.map(item => item.title)).size,50)
  assert.ok(journeyDays.every(item => item.tasks.length === 3 && Number.isFinite(item.answer)))
  for (const day of journeyDays.filter(item => item.resource.startsWith('lesson/'))) assert.ok(lessons[day.resource.slice(7)])
  const p = newState().progress
  const notes = 'I checked the total and reconciled the source.'
  assert.equal(nextJourneyDay(p.journey).number,1)
  const work = {source:'=SUM(C2:C10)',output:'1120'}
  assert.ok(submitJourneyWork(p.journey,2,notes,work).error)
  assert.ok(submitJourneyWork(p.journey,1,notes,null).error)
  assert.ok(submitJourneyWork(p.journey,1,' ',work).error)
  for (const item of journeyDays) {
    const answer = submitJourneyWork(p.journey,item.number,notes,work)
    assert.equal(answer.notes,notes)
    p.journey[item.number] = answer.notes
    p.journeyWork[item.number] = answer.work
  }
  assert.equal(nextJourneyDay(p.journey),undefined)
  const migrated = restore({version:6,preferences:{role:'data-analyst',time:120},progress:{completed:['excel']}})
  assert.deepEqual(migrated.progress.completed,['excel'])
  assert.deepEqual(migrated.progress.journey,{})
  assert.equal(Object.hasOwn(migrated.preferences,'time'),false)
  assert.deepEqual(restore({version:7,progress:{journey:{1:notes,3:notes}}}).progress.journey,{1:notes})
  assert.equal(Object.keys(restore({version:7,progress:p}).progress.journey).length,50)
  assert.deepEqual(restore({version:8,progress:p}).progress.journeyWork[1],work)
})

test('mixed practice streams new role-aware questions, revisits mistakes and adapts', async () => {
  const {mixedQuestion,answerMixed} = await import('../src/mixed-practice.js')
  const {updatePractice} = await import('../src/adaptive-practice.js')
  const p = newState().progress
  const path = pathFor(pref('mis-executive'),p)
  const seen = new Set()
  const generated = new Set()
  for (let i=0;i<250;i++) {
    const question = mixedQuestion(path,p,defaults.level)
    assert.equal(question.key,i)
    assert.ok(!p.mixed.recent.includes(question.topic))
    assert.equal(answerMixed(question,String(question.choices ? question.answer : question.result)),true)
    assert.equal(answerMixed(question,''),null)
    if (!question.choices) generated.add(question.prompt)
    seen.add(question.topic)
    p.attempts[question.topic] = updatePractice(p.attempts[question.topic],question.difficulty,true,'2026-12-12')
    p.mixed.count++
    p.mixed.correct++
    p.mixed.recent = [...p.mixed.recent,question.topic].slice(-6)
  }
  assert.ok(seen.size >= 15)
  assert.ok(generated.size >= 70)
  assert.deepEqual(restore({version:8,progress:p}).progress.mixed,p.mixed)
  const review = newState().progress
  review.mixed.count = 2
  review.attempts.sql = {right:0,wrong:1,lastCorrect:false,day:'2026-12-12',difficulty:0}
  assert.equal(mixedQuestion(path,review,defaults.level).topic,'sql')
})

test('workshop dependencies exist in teaching order and evidence restores non-destructively',async () => {
  const {workshop} = await import('../src/workshop.js')
  assert.equal(workshop.length,12)
  assert.equal(new Set(workshop.map(item => item.id)).size,12)
  const seen = new Set()
  for (const item of workshop) {
    assert.ok(item.requires.every(id => seen.has(id)),item.id)
    seen.add(item.id)
  }
  const original = newState()
  original.progress.journey[1] = 'Completed report and kept the original sample.'
  original.progress.workshop.transfer = {day:'2026-12-14',attempts:2,assisted:false,failed:false,answer:'A checked result',note:''}
  const restored = restore(original)
  assert.deepEqual(restored.progress.journey,original.progress.journey)
  assert.deepEqual(restored.progress.workshop,original.progress.workshop)
})

test('each role plan uses a declared budget and keeps prerequisites with selected topics',async () => {
  const {studyPlan,studySlots,studyMinutes,estimateTopic} = await import('../src/study-plan.js')
  assert.equal(Object.values(studySlots).reduce((sum,days)=>sum+days,0),60)
  for (const role of Object.keys(roles)) {
    const path=pathFor(preferences({...defaults,role}))
    let previous=0
    for (const minutes of studyMinutes) {
      const plan=studyPlan(path,lessons,minutes,[])
      assert.ok(plan.coreUsed<=40*minutes)
      assert.ok(plan.essential.length>=previous)
      assert.ok(plan.essential.every(id=>lessons[id].prerequisites.every(key=>plan.essential.includes(key))))
      assert.equal(plan.coreUsed,plan.essential.reduce((sum,id)=>sum+estimateTopic(lessons[id]).total,0))
      previous=plan.essential.length
    }
  }
})

test('interactive foundations have valid teaching order, distinct practice and transfer checks',async () => {
  const {studioTracks,gradeStudioTask} = await import('../src/concept-studio.js')
  assert.equal(Object.keys(studioTracks).length,4)
  const seen = new Set()
  for (const [track,section] of Object.entries(studioTracks)) {
    for (const item of section.topics) {
      const key = track+'/'+item.id
      assert.ok(!seen.has(key))
      assert.ok(item.requires.every(id => seen.has(track+'/'+id)))
      assert.notEqual(item.tasks[0].prompt,item.tasks[1].prompt)
      for (const task of item.tasks) {
        assert.ok(gradeStudioTask(task,String(task.answer)))
        assert.equal(gradeStudioTask(task,''),false)
        if (task.options) assert.ok(Object.hasOwn(task.options,task.answer))
      }
      seen.add(key)
    }
  }
  assert.equal(seen.size,16)
})

test('foundation review advances after delayed independent success and retains the original mistake',async () => {
  const {studioAttempt} = await import('../src/concept-studio.js')
  const initial = studioAttempt(null,0,'0',false,true,'2026-12-14')
  assert.equal(initial.state,'repair')
  assert.equal(initial.due,'2026-12-15')
  const guided = studioAttempt(initial,0,'70',true,true,'2026-12-14')
  assert.equal(guided.state,'guided')
  const independent = studioAttempt(guided,1,'60',true,false,'2026-12-15')
  assert.equal(independent.due,'2026-12-18')
  const retained = studioAttempt(independent,1,'60',true,false,'2026-12-18')
  assert.equal(retained.state,'retained')
  assert.equal(retained.due,'2026-12-25')
  assert.deepEqual(retained.mistake,{variant:0,answer:'0'})
  const state = newState()
  state.progress.studio['maths/rates'] = retained
  assert.deepEqual(restore(state).progress.studio['maths/rates'],retained)
})
