import {questions} from '../src/questions.js'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {access} from 'node:fs/promises'
import {createServer} from 'node:net'
import {chromium} from 'playwright'

const port = await new Promise(resolve => {
  const probe = createServer().listen(0,'127.0.0.1',() => {
    const {port} = probe.address()
    probe.close(() => resolve(port))
  })
})
const url = 'http://localhost:' + port
const server = spawn(process.execPath,['serve.mjs'],{env:{...process.env,PORT:String(port)},stdio:'inherit'})
const systemChromium = await access('/usr/bin/chromium').then(() => '/usr/bin/chromium',() => undefined)
let browser
try {
  for (let attempts = 0; attempts < 40; attempts++) {
    if (await fetch(url).then(res => res.ok,() => false)) break
    await new Promise(resolve => setTimeout(resolve,50))
  }
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || systemChromium})
  const desktop = await browser.newPage({viewport:{width:1280,height:900}})
  const errors = []
  desktop.on('pageerror',error => errors.push(error.message))
  const button = name => desktop.getByRole('button',{name,exact:true})
  const title = async text => desktop.getByRole('heading',{name:text,exact:true}).waitFor()
  const nav = name => desktop.getByRole('navigation').getByRole('link',{name,exact:true})
  await desktop.goto(url)
  await title('What role are you aiming for?')
  assert.equal(await button('Continue').isEnabled(),false)
  for (const label of ['MIS Executive','Complete beginner','Prefer roles with minimal coding','30 minutes','Become job-ready']) {
    await desktop.getByText(label,{exact:true}).click()
    await button(label === 'Become job-ready' ? 'Build my learning path' : 'Continue').click()
  }
  await title('Welcome to DataPath')
  await desktop.getByRole('link',{name:'Continue learning'}).click()
  await title('Work with an Excel table')
  await button('Bookmark').click()
  await button('Mark complete').click()
  await desktop.getByRole('link',{name:'Practice this lesson'}).click()
  await desktop.getByText('Totals mixed into source rows',{exact:true}).click()
  await button('Check answer').click()
  assert.match(await desktop.locator('#answer').innerText(),/One transaction per row/)
  await nav('Revision').click()
  await title('Revision')
  assert.ok(await desktop.getByText('Previous incorrect answer').isVisible())

  await nav('Settings').click()
  await desktop.getByLabel('Change role').selectOption('data-analyst')
  await button('Save preferences').click()
  assert.match(await desktop.locator('p[role=status]').first().innerText(),/New required skills/)
  await desktop.getByText('Adjust path skills',{exact:true}).click()
  await desktop.getByLabel('Path preference for Python',{exact:true}).selectOption('exclude')
  await desktop.getByText('Customize with a Job Description',{exact:true}).click()
  await desktop.getByLabel('Job description',{exact:true}).fill('Required: SQL and Tableau\nPreferred: DAX')
  await button('Identify skills').click()
  assert.ok(await desktop.getByText('Not currently covered',{exact:false}).first().isVisible())
  await button('Apply reviewed skills').click()
  assert.ok(await desktop.getByText('Job description preferences saved.').isVisible())
  await desktop.getByText('Activity and data',{exact:true}).click()
  const downloadPromise = desktop.waitForEvent('download')
  await button('Export data').click()
  const download = await downloadPromise
  assert.equal(download.suggestedFilename(),'datapath-backup.json')
  const backup = JSON.parse(await (await import('node:fs/promises')).readFile(await download.path(),'utf8'))
  assert.equal(backup.preferences.role,'data-analyst')
  assert.equal(backup.preferences.overrides.python,'exclude')
  assert.deepEqual(backup.progress.completed,['excel'])
  assert.deepEqual(backup.progress.bookmarks,['excel'])
  assert.equal(backup.progress.attempts.excel.wrong,1)

  const mobile = await browser.newPage({viewport:{width:360,height:800},isMobile:true,hasTouch:true})
  mobile.on('pageerror',error => errors.push(error.message))
  await mobile.goto(url)
  await mobile.getByRole('button',{name:'Skip setup'}).click()
  await mobile.getByRole('heading',{name:'Welcome to DataPath'}).waitFor()
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth),360)
  for (const name of ['My Learning','Practice','Interview Prep','Projects','Revision','Settings']) {
    await mobile.getByRole('navigation').getByRole('link',{name,exact:true}).click()
    await mobile.getByRole('heading',{name,exact:true}).waitFor()
  }
  await mobile.getByText('Activity and data',{exact:true}).click()
  mobile.once('dialog',dialog => dialog.accept())
  await mobile.locator('#import').setInputFiles(await download.path())
  await mobile.getByText('Backup imported.').waitFor()
  await mobile.reload()
  const imported = await mobile.evaluate(() => JSON.parse(localStorage.getItem('datapath-academy')))
  assert.equal(imported.preferences.role,'data-analyst')
  assert.deepEqual(imported.progress,backup.progress)
  await nav('Practice').click()
  await desktop.getByRole('link',{name:'Start Daily 10'}).click()
  await title('Daily 10')
  for (let i = 0; i < 10; i++) {
    const form = desktop.locator('#drill')
    const id = await form.getAttribute('data-id')
    const item = questions[id]
    await form.getByText(item.choices[item.answer],{exact:true}).click()
    await button('Check answer').click()
    await desktop.getByText(item.explanation,{exact:true}).waitFor()
    if (i === 0) {
      await desktop.reload()
      await desktop.getByText('1 of 10 answered',{exact:true}).waitFor()
      continue
    }
    await button('Continue').click()
  }
  await title('Daily practice complete')
  assert.ok(await desktop.getByText('10 of 10 correct.',{exact:false}).isVisible())
  await mobile.getByRole('navigation').getByRole('link',{name:'Practice',exact:true}).click()
  await mobile.getByRole('link',{name:/Excel 0 of 3 levels/}).click()
  await mobile.getByRole('heading',{name:'Excel mastery'}).waitFor()
  for (let i = 0; i < 5; i++) {
    const form = mobile.locator('#drill')
    const id = await form.getAttribute('data-id')
    const item = questions[id]
    assert.equal(item.level,0)
    await form.getByText(item.choices[item.answer],{exact:true}).click()
    await mobile.getByRole('button',{name:'Check answer',exact:true}).click()
    await mobile.getByRole('button',{name:'Continue',exact:true}).click()
  }
  assert.equal(questions[await mobile.locator('#drill').getAttribute('data-id')].level,1)
  await desktop.getByRole('link',{name:'See your Perfect 10 achievement'}).click()
  await title('Achievements')
  const unlocked = name => desktop.getByRole('article').filter({has:desktop.getByRole('heading',{name,exact:true})}).getByText('Unlocked',{exact:true})
  assert.ok(await unlocked('Perfect 10').isVisible())
  assert.ok(await unlocked('First Steps').isVisible())
  await desktop.reload()
  await unlocked('Perfect 10').waitFor()
  const grandmaster = desktop.getByRole('article').filter({has:desktop.getByRole('heading',{name:'DataPath Grandmaster',exact:true})})
  assert.ok(await grandmaster.getByText('Locked',{exact:true}).isVisible())
  await desktop.evaluate(questionIds => {
    const key = 'datapath-academy'
    const state = JSON.parse(localStorage.getItem(key))
    const p = state.progress
    p.activity = Array.from({length:7},(_,i) => '2026-12-0'+(i+1))
    p.interviews = Object.fromEntries(['sql','hr','quality'].map(id => [id,{correct:true,confidentEver:true,day:'2026-12-07',incorrect:0}]))
    p.drills = Object.fromEntries(questionIds.map(id => [id,{right:1,wrong:0,lastCorrect:true,day:'2026-12-07'}]))
    localStorage.setItem(key,JSON.stringify(state))
  },Object.keys(questions))
  await desktop.reload()
  assert.equal(await grandmaster.getByRole('progressbar').getAttribute('value'),'8')
  assert.equal(await grandmaster.locator('.grandmaster-steps li.earned').count(),8)
  assert.ok(await grandmaster.getByText('Locked',{exact:true}).isVisible())
  await grandmaster.getByRole('link',{name:'Next badge · Project Builder'}).click()
  await title('Projects')
  await desktop.getByRole('link',{name:/E-commerce sales analysis/}).first().click()
  await button('Mark project complete').click()
  await nav('Achievements').click()
  await grandmaster.getByText('Unlocked',{exact:true}).waitFor()
  assert.equal(await grandmaster.getByRole('progressbar').getAttribute('value'),'9')
  assert.equal(await grandmaster.locator('.grandmaster-steps li.earned').count(),9)
  assert.equal(await grandmaster.getByRole('link').count(),0)

  await mobile.getByRole('navigation').getByRole('link',{name:'Achievements',exact:true}).click()
  await mobile.getByRole('heading',{name:'Achievements',exact:true}).waitFor()
  await mobile.getByRole('link',{name:'Work toward SQL Mastery'}).click()
  await mobile.getByRole('heading',{name:'SQL mastery',exact:true}).waitFor()
  await nav('Case Lab').click()
  await title('Case Lab')
  const cases = desktop.getByRole('article').filter({has:desktop.getByRole('heading',{name:'The missing revenue',exact:true})})
  await cases.getByRole('link',{name:'Open case',exact:true}).click()
  await title('The missing revenue')
  await desktop.getByText('Only orders whose status is Completed',{exact:true}).click()
  await button('Check response').click()
  await desktop.getByText('Correct',{exact:true}).waitFor()
  await desktop.reload()
  await desktop.getByLabel('Your answer (₹)',{exact:true}).fill('350')
  await button('Check response').click()
  await desktop.getByText('Here’s what to check',{exact:true}).waitFor()
  await button('Continue to next step').click()
  await desktop.getByText('Filter status with WHERE, then GROUP BY region and SUM(amount)',{exact:true}).click()
  await button('Check response').click()
  await button('Continue to next step').click()
  await desktop.getByLabel('Your recommendation',{exact:true}).fill('Reconcile completed orders against the export.')
  await button('Compare with example').click()
  await desktop.getByText('Example response',{exact:true}).waitFor()
  await button('Finish case').click()
  await title('Case complete')
  await desktop.getByText('See the worked SQL',{exact:true}).click()
  await desktop.getByText(/SELECT region, SUM/).waitFor()
  await desktop.getByText(/2 of 3 decisions and calculations correct/).waitFor()
  await nav('Case Lab').click()
  assert.ok(await cases.getByRole('link',{name:'Review case',exact:true}).isVisible())
  await mobile.getByRole('navigation').getByRole('link',{name:'Case Lab',exact:true}).click()
  await mobile.getByRole('heading',{name:'Case Lab',exact:true}).waitFor()
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth),360)
  assert.deepEqual(errors,[])
  console.log('Desktop and mobile flows passed.')
} finally {
  await browser?.close()
  server.kill()
}
