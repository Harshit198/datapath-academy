import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {access} from 'node:fs/promises'
import {createServer} from 'node:net'
import {chromium} from 'playwright'
import {studioTracks} from '../src/concept-studio.js'

const port = await new Promise(resolve => {
  const probe = createServer().listen(0,'127.0.0.1',() => {
    const {port} = probe.address()
    probe.close(() => resolve(port))
  })
})
const url = 'http://localhost:'+port
const server = spawn(process.execPath,['serve.mjs'],{env:{...process.env,PORT:String(port)}})
const systemChromium = await access('/usr/bin/chromium').then(() => '/usr/bin/chromium',() => undefined)
let browser
try {
  for (let i=0;i<40 && !await fetch(url).then(response => response.ok,() => false);i++) {
    await new Promise(resolve => setTimeout(resolve,50))
  }
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || systemChromium})
  const page = await browser.newPage({viewport:{width:360,height:840}})
  const errors = []
  page.on('pageerror',error => errors.push(error.message))
  await page.goto(url)
  await page.getByRole('heading',{name:'Learn data skills by doing real work'}).waitFor()
  await page.getByRole('checkbox',{name:/Order 102/}).check()
  await page.getByRole('button',{name:'Check my total'}).click()
  await page.getByText(/You selected ₹200/).waitFor()
  await page.getByRole('button',{name:'Open interactive foundations'}).click()
  await page.getByRole('heading',{name:'Interactive foundations',exact:true}).waitFor()
  await page.getByRole('navigation').getByRole('link',{name:'Home',exact:true}).click()
  await page.getByRole('link',{name:'Start Day 1'}).waitFor()
  assert.equal(await page.getByRole('heading',{name:'Guided workshops'}).count(),0)
  await page.getByRole('link',{name:'Browse lessons and workshops'}).click()
  await page.getByRole('heading',{name:'Learn or refresh a skill'}).waitFor()
  await page.getByRole('link',{name:'Gen AI Foundations',exact:true}).waitFor()
  await page.getByRole('navigation').getByRole('link',{name:'Practice',exact:true}).click()
  await page.getByRole('link',{name:'Hands-on Labs',exact:true}).waitFor()
  assert.equal(await page.getByRole('link',{name:'Start Daily 10'}).isVisible(),false)
  await page.getByText('Optional quizzes',{exact:true}).click()
  await page.getByRole('link',{name:'Start Daily 10'}).waitFor()
  await page.goto(url+'/#studio/maths/rates')
  const check = page.getByRole('button',{name:'Check my reasoning',exact:true})
  await page.locator('[name="answer"]').fill('40')
  await check.click()
  await page.getByRole('status').getByText(/Your result differs/).waitFor()
  await page.goto(url+'/#revision')
  await page.getByText(/Calculate a share of a whole · Needs another attempt/).waitFor()
  await page.locator('#studio-review-search').fill('zzz')
  assert.equal(await page.locator('#studio-review-notes details:visible').count(),0)
  let checks = 0
  for (const [track,section] of Object.entries(studioTracks)) {
    for (const topic of section.topics) {
      for (const [index,activity] of topic.tasks.entries()) {
        await page.goto(url+'/#studio/'+track+'/'+topic.id+(index ? '/transfer' : ''))
        await page.getByRole('heading',{name:topic.title,exact:true}).waitFor()
        if (activity.options) await page.locator('input[name="answer"][value="'+activity.answer+'"]').check()
        else await page.locator('[name="answer"]').fill(String(activity.answer))
        await check.click()
        await page.getByRole('status').getByText(index ? /Independent pass/ : /Solved with help/).waitFor()
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),360)
        checks++
      }
    }
  }
  await page.goto(url+'/#studio/powerbi/slicer')
  const slicer = page.locator('[data-studio-slicer]')
  await slicer.locator('select').selectOption('Pune')
  await slicer.getByText('₹560',{exact:true}).waitFor()
  assert.equal(await slicer.locator('[data-studio-city="Delhi"]:visible').count(),0)
  await page.goto(url+'/#studio/maths/growth')
  const growth = page.locator('[data-studio-growth]')
  await growth.locator('[name="start"]').fill('0')
  await growth.getByText(/growth unavailable from a zero starting amount/).waitFor()
  await page.goto(url+'/#studio/data/duplicates')
  const duplicate = page.locator('[data-studio-dedup]')
  await duplicate.locator('select').selectOption('line')
  await duplicate.getByText('1 row matches an earlier key.').waitFor()
  await page.goto(url+'/#guided/sql/keys')
  await page.getByText('Match one order before writing SQL').click()
  await page.locator('[name="join-order"]').selectOption('104')
  await page.getByText('Order 104 → customer ID 2 → Bilal').waitFor()
  await page.goto(url+'/#guided/python/normalize')
  await page.getByText('Step through the status check').click()
  await page.locator('[name="trace-row"]').selectOption('1')
  await page.getByText('P02: "PAID" → "paid" → include').waitFor()
  await page.setViewportSize({width:1440,height:900})
  await page.goto(url+'/#studio/maths/rates/transfer')
  await page.reload()
  assert.equal(await page.locator('[name="answer"]').inputValue(),'60')
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),1440)
  assert.deepEqual(errors,[])
  console.log('Passed '+checks+' foundation scenarios, landing preview, revision, simulations, draft recovery and responsive checks.')
} finally {
  await browser?.close()
  server.kill()
}
