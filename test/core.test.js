import {test} from 'node:test'
import assert from 'node:assert/strict'
import {roles, skills, lessons, coding, goals} from '../src/catalog.js'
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

test('time and goals use real lessons without granting completion', () => {
  const p = newState().progress
  const longer = pathFor(pref('data-analyst',{time:120,goal:goals[4]}),p)
  const shorter = pathFor(pref('data-analyst',{time:30,goal:goals[4]}),p)
  assert.ok(longer.session.length > shorter.session.length)
  assert.equal(longer.completed,0)
  assert.deepEqual(p.completed,[])
})

test('normalizes invalid fields and migrates version 1 completion data', () => {
  const restored = restore({version:1,preferences:{role:'__proto__',time:'no'},progress:{completedLessons:['excel','bogus','excel'],bookmarks:['excel'],projects:['sales']}})
  assert.equal(restored.version,3)
  assert.equal(restored.preferences.role,defaults.role)
  assert.equal(restored.preferences.time,defaults.time)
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
  s.progress.interviews.hr = {correct:true,day:'2026-12-01',incorrect:1}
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
