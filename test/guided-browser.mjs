import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {access} from 'node:fs/promises'
import {createServer} from 'node:net'
import {chromium} from 'playwright'
import {guidedLabs} from '../src/guided-labs.js'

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
  for (let i=0;i<40 && !await fetch(url).then(r=>r.ok,()=>false);i++) {
    await new Promise(resolve => setTimeout(resolve,50))
  }
  browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || systemChromium})
  const page = await browser.newPage({viewport:{width:390,height:840}})
  const errors = []
  page.on('pageerror',error => errors.push(error.message))
  await page.goto(url+'/#guided/sql')
  await page.getByRole('button',{name:'Skip setup'}).click()
  await page.getByRole('heading',{name:'SQL Joins Workshop'}).waitFor()
  await page.getByRole('link',{name:'Continue workshop'}).click()
  await page.locator('#guided-source').fill('SELECT 101,\'Asha\';')
  await page.getByRole('button',{name:'Check both datasets'}).click()
  await page.getByText(/The result differs from the brief/).waitFor()
  const editor = page.locator('#guided-source')
  await page.reload()
  assert.equal(await editor.inputValue(),"SELECT 101,'Asha';")
  let checks = 0
  for (const [tool,track] of Object.entries(guidedLabs)) {
    for (const activity of track.activities) {
      await page.goto(url+'/#guided/'+tool+'/'+activity.id)
      await page.getByRole('heading',{name:activity.title,exact:true}).waitFor()
      await editor.fill(activity.solution)
      await page.getByRole('button',{name:'Check both datasets'}).click()
      await page.getByText('Both datasets passed. Progress saved in this browser.',{exact:true}).waitFor()
      if (activity.outputFile) {
        const file = page.waitForEvent('download')
        await page.getByRole('button',{name:'Download summary.csv'}).click()
        assert.equal((await file).suggestedFilename(),'summary.csv')
      }
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
      checks++
    }
    await page.goto(url+'/#guided/'+tool)
    await page.getByRole('heading',{name:'6 of 6 activities checked'}).waitFor()
  }
  assert.deepEqual(errors,[])
  console.log('Passed '+checks+' browser activities on both datasets, plus bad-query feedback, draft recovery, CSV download and progress.')
} finally {
  await browser?.close()
  server.kill()
}
