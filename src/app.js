import {mixedQuestion, answerMixed} from './mixed-practice.js'
import {journeyDays, journeyPhases, nextJourneyDay, submitJourneyWork} from './journey.js?v=hands-on-foundations'
import {journeyStarters,journeyWorkbook} from './journey-workbook.js'
import {aiPromptOptions,aiQueryDraft,aiQuerySolution,aiSourceCards,makePracticePrompt} from './gen-ai-foundations.js'
import {toolFoundations,labFoundation} from './tool-foundations.js'
import {demoOrders,workshop,workshopModes} from './workshop.js'
import {renderWorkshop} from './workshop-view.js'
import {guidedLabs,pythonGuidedFiles,sqlGuidedTables} from './guided-labs.js'
import {gradeStudioTask,studioAttempt,studioTopics} from './concept-studio.js'
import {renderStudio,studioStateLabel,updateStudioDedup,updateStudioGrowth,updateStudioSlicer} from './concept-studio-view.js'
import {accessDays,studyMinutes,studySlots,studyPlan} from './study-plan.js'
import {firstReport,practiceData,rowsToCsv} from './practice-data.js'
import {showRecovery} from './recovery.js'
import {handsOn, salesRows, salesCsv, matchesLabResult} from './hands-on.js'
import {difficultyLabels, practiceQuestion, updatePractice} from './adaptive-practice.js'
import {setupSql, sqlLabs} from './sql-labs.js'
import {material, lessonQuestions} from './lesson-material.js'
import {attemptLimit, submitLessonAnswer} from './lesson-check.js'
import {analystCases, caseAnswer} from './cases.js'
import {achievements} from './achievements.js'
import {masteryTopics, masteryLevels, questions} from './questions.js'
import {questionsAt, currentLevel, practiceTopics, dailyQuestions, dailyScore} from './mastery.js'
import {roles, levels, coding, goals, lessons, skills, courses, projects, interview} from './catalog.js'
import {STORAGE, defaults, newState, restore, preferences, pathFor, streak, today, parseJob, customJobSkill, isCovered, revisions} from './core.js?v=academy-refresh'

const root = document.querySelector('#app')
let storageError = ''
let state = newState()
try {
  const saved = localStorage.getItem(STORAGE)
  if (saved) state = restore(saved)
} catch {
  storageError = 'Saved progress could not be opened in this browser. You can still explore the course.'
}
let draft = {...defaults}
let step = 0
let selected = false
let demoFeedback = ''
let jobReview = []
let jobText = ''
let roleNotice = ''
let jobNotice = ''
let openSettings = new Set()
let unsavedProgress = false
const journeyDrafts = new Map()
const checkedWork = new WeakMap()
const pendingForms = new WeakSet()
const assistedMissions = new Set()
let answerMessage = ''
let practiceFeedback = null
let labStop = null
let drillFeedback = null
let caseFeedback = null
let studyRoute = ''
let expandedInterview = false

const icons = {
  trophy:'M8 4h8v7a4 4 0 0 1-8 0V4zM8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 3v5m-4 0h8',
  logo:'M3 20h18M6 16v-4m6 4V8m6 8V4', home:'M3 10l9-7 9 7v10H3zM9 20v-7h6v7',
  book:'M3 5h7l2 2 2-2h7v14h-7l-2 2-2-2H3zM12 7v14', practice:'M13 2L4 14h7l-1 8 10-12h-7z',
  interview:'M4 4h16v13h-9l-5 4v-4H4zM8 9h8m-8 4h5', projects:'M3 7h18v13H3zM8 7V4h8v3M3 12h18',
  review:'M3 12a9 9 0 1 1 2 6M3 5v7h7m2-5v5l3 2', settings:'M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  target:'M12 3a9 9 0 1 0 9 9m-4-5a6 6 0 1 0 1 6m-6-1 8-8m-4 0h4v4',
  arrow:'M4 12h15m-6-6 6 6-6 6', chevron:'M9 5l7 7-7 7', time:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18m0 4v5l4 2',
  flame:'M12 2c3 5 1 7 5 9 1-1 1-2 1-3 4 6 2 13-5 14-7 0-10-5-7-10 1 2 2 3 3 3-1-5 3-6 3-13z',
  check:'M5 12l5 5 9-10', sign:'M4 18v-5m5 5V8m5 10V5m5 13v-8', users:'M4 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m-2-13a4 4 0 1 0-8 0 4 4 0 0 0 8 0m4 7a4 4 0 0 1 3 4v2',
  screen:'M3 4h18v13H3zM8 21h8m-4-4v4M7 13v-2m5 2V8m5 5V7', code:'M8 6l-6 6 6 6m8-12 6 6-6 6m-2-15-4 18'
}
const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name] || icons.book}"/></svg>`
const html = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c])
const brand = `<div class="brand"><span class="brand-icon">${icon('logo',22)}</span><span>DataPath<small>ACADEMY</small></span></div>`
const nav = {dashboard:['Home','home'], learning:['My Learning','book'], practice:['Practice','practice'], achievements:['Progress','trophy'], settings:['Settings','settings']}
const navParent = {journey:'learning', workshop:'learning', guided:'learning', studio:'learning', plan:'learning', foundations:'learning', lesson:'learning', check:'learning', projects:'learning', labs:'practice', cases:'practice', interview:'practice', revision:'practice'}
const roleIcons = ['sign','screen','sign','screen','users','target','sign','screen','settings','screen','target']
const roleExamples = {
  'data-analyst':'Compare store performance using spreadsheets, SQL and charts.',
  'mis-executive':'Prepare tomorrow’s attendance or sales report in Excel.',
  'mis-analyst':'Investigate an unexpected KPI change in a recurring report.',
  'reporting-analyst':'Reconcile source data and refresh a Power BI report.',
  'business-analyst':'Ask stakeholders what is missing, then write testable requirements.',
  'associate-analyst':'Check an export, calculate a metric and explain the result.',
  'junior-data-analyst':'Validate an Excel file and answer a team question using SQL.',
  'power-bi-analyst':'Model related tables and test a measure across filters.',
  'operations-analyst':'Find where deliveries miss their promised time and suggest a change.',
  'visualization-analyst':'Turn a metrics table into charts that show what changed.',
  unsure:'Try the spreadsheet workshop and a short reporting case before choosing.'
}
const onboarding = [
  ['role','What role are you aiming for?','Choose a career goal to shape your curriculum.',Object.entries(roles).map(([id, data],i) => [id,data[0],roleIcons[i]])],
  ['level','What’s your current skill level?','We’ll use this to order your lessons and suggest a placement check.',levels.map(v => [v,v,'sign'])],
  ['coding','How do you feel about coding?','Excel formulas, SQL, DAX and programming are different skills. Avoiding programming can limit eligibility for some roles.',coding.map(v => [v,v,'code'])],
  ['goal','What would you like to achieve?','Choose the goal that matters most right now.',goals.map(v => [v,v,'target'])]
]
const action = (label, data, css = 'primary', extra = '') => `<button type="button" class="${css}" data-action="${data}" ${extra}>${label}</button>`
const link = (label, route, css = 'primary') => `<a class="${css}" href="#${route}">${label}</a>`
const empty = message => `<p class="empty">${message}</p>`
const heading = (title, small = '') => `<header class="page-head"><h1>${title}</h1>${small ? `<p>${small}</p>` : ''}</header>`
const feedbackButton = document.querySelector('#feedback-open')
const workshopLinks = [
  ['Day 1 Spreadsheet','workshop'],['SQL Joins','guided/sql'],
  ['Python Files','guided/python'],['Interactive foundations','studio'],['Study plan','plan']
]

function storePreview() {
  return `<section class="card lesson-content"><h2>Try your first store check</h2>
    <p>Which orders actually brought in money? Select the rows to calculate today’s collections.</p>
    <form id="onboard-demo"><fieldset><legend class="sr-only">Select paid orders</legend>
      ${demoOrders.map(([id,status,amount]) => `<label class="option"><input type="checkbox" name="order" value="${id}"> Order ${id} · ${status} · ₹${amount}</label>`).join('')}
    </fieldset><button class="secondary" type="submit">Check my total</button><p role="status">${html(demoFeedback)}</p></form></section>`
}

function welcomePage() {
  return `<div class="onboard"><header class="onboard-head">${brand}<div class="onboard-actions"><span data-feedback-slot></span>
    ${action('Skip setup','skip','quiet')}</div></header>
    <main class="welcome-page" id="main" tabindex="-1"><section class="welcome-copy">
      ${heading('Learn data skills by doing real work','Start with a shop’s sales, then build reports in Excel, SQL and Python. Follow the worked examples at your own pace.')}
      <p>DataPath Academy’s current public beta is free. Your learning progress is saved in this browser.</p>
      <div class="actions">${link('Set up my learning path','setup')}${action('Try Day 1','open-workshop:workshop','secondary')}</div>
      <div class="actions">${action('Open interactive foundations','open-workshop:studio','text-link')}</div>
    </section>${storePreview()}</main></div>`
}

function wizard() {
  const [field, title, description, options] = onboarding[step]
  return `<div class="onboard"><header class="onboard-head">${brand}<div class="onboard-actions"><span data-feedback-slot></span>${action('Skip setup','skip','quiet')}</div></header>
    <main id="main" class="onboard-main" tabindex="-1">
      ${step === 0 ? `<section class="card lesson-content workshop-entry"><h2>Start a guided workshop</h2>
        <p>Open an activity now, or set up your learning path below.</p>
        <div class="actions">${workshopLinks.map(([label,destination]) => action(label,'open-workshop:'+destination,'secondary')).join('')}</div>
      </section>` : ''}
      ${step === 0 ? storePreview() : ''}
      <div class="onboard-meta"><span>YOUR LEARNING PATH</span><span>Step ${step+1} of ${onboarding.length}</span></div>
      <div class="steps" role="progressbar" aria-label="Setup progress" aria-valuenow="${step+1}" aria-valuemin="1" aria-valuemax="${onboarding.length}">${onboarding.map((_,i) => `<span class="${i <= step ? 'filled' : ''}"></span>`).join('')}</div>
      ${heading(title,description)}
      ${field === 'role' ? `<details class="card"><summary>What do these roles do?</summary><dl>${options.map(([id,label]) =>
        `<dt><strong>${html(label)}</strong></dt><dd>${html(roleExamples[id])}</dd>`).join('')}</dl></details>` : ''}
      <fieldset class="options ${step === 0 ? 'role-options' : ''}"><legend class="sr-only">${title}</legend>
        ${options.map(([id,label,symbol]) => `<label class="option"><input type="radio" name="onboarding" value="${html(id)}" ${selected && draft[field] === id ? 'checked' : ''}><span class="option-icon">${icon(symbol,19)}</span><span>${html(label)}</span><span class="radio-mark"></span></label>`).join('')}
      </fieldset>
      ${step === onboarding.length-1 ? `<div class="form-grid">
        <label>Study time${dropdown('dailyMinutes',studyMinutes.map(m => [m,m+' minutes']),draft.dailyMinutes)}</label>
        <label>Workshop language${dropdown('language',[['en','English'],['hi-Latn','Hinglish']],draft.language)}</label>
      </div>` : ''}
      <footer class="wizard-footer">${step ? action('Back','back','quiet') : '<span></span>'}${action((step === onboarding.length - 1 ? 'Build my learning path' : 'Continue') + icon('arrow',17),'next','primary',selected ? '' : 'disabled')}</footer>
      ${storageError ? `<p role="alert">${html(storageError)}</p>` : ''}
    </main></div>`
}

function dashboard(path, p) {
  const next = nextJourneyDay(p.journey)
  const completed = Object.keys(p.journey).length
  const percent = Math.round(100 * completed / journeyDays.length)
  const due = Object.values(p.studio).filter(record => record.state === 'repair' || record.due <= today()).length
  const modules = Object.entries(courses).map(([id,title]) => {
    const entries = path.order.filter(key => lessons[key].course === id && path.practice.includes(key))
    return [id,title,entries]
  }).filter(([, ,ids]) => ids.length)
  return `<div class="dashboard-head"><div>${heading('Welcome to DataPath')}${path.role === roles.unsure[0] ? '<p class="career">Exploring career options</p>' : `<p class="career">${icon('target',19)}<span>${html(path.role)}</span></p>`}</div>
    <div class="dashboard-actions"><div class="streak">${icon('flame',21)} <strong>${streak(p.activity)}</strong> day streak</div><div data-feedback-slot></div></div></div>
    <section class="card lesson-content workshop-entry"><h2>Guided workshops</h2>
      <div class="actions">${workshopLinks.map(([label,destination]) => link(label,destination,'secondary')).join('')}</div>
      ${due ? link('Review '+due+' foundation '+(due === 1 ? 'topic' : 'topics'),'revision','text-link') : ''}
    </section>
    <section class="overview-grid" aria-label="Learning overview">
      <article class="resume"><div class="resume-content">
        <div class="eyebrow">50-DAY ANALYST JOURNEY</div><h2>${next ? html(next.title) : 'Journey complete'}</h2>
        ${next ? `<p>Day ${next.number} of ${journeyDays.length} · One hour</p>
        ${link((completed ? 'Continue with Day ' : 'Start Day ')+next.number+' '+icon('arrow',18),
          next.number === 1 && state.preferences.level === levels[0] && state.preferences.modes.excel !== 'practice' ? 'workshop' : 'journey/'+next.number,'primary resume-button')}`
        : link('Review your journey','journey','primary resume-button')}
      </div><div class="resume-decoration" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></article>
      <article class="progress-card"><div class="progress-icon">${icon('sign',22)}</div><h2>Path progress</h2>
        <strong class="percent">${percent}%</strong><progress max="100" value="${percent}" aria-label="50-day journey completion"></progress>
        <p>${completed} of ${journeyDays.length} days complete</p>
      </article>
    </section>
    <section class="card lesson-content"><h2>Your next study session</h2>
      <p>${state.preferences.dailyMinutes} minutes available. ${path.next ? 'Next role-based topic: '+html(lessons[path.next].title)+
        (lessons[path.next].minutes > state.preferences.dailyMinutes ? '. Read the first explanation now and continue in your next session.' : '.') : 'You’re caught up with the role-based recommendations.'}</p>
      <div class="actions">${link('Open study plan','plan')}${link('Quick revision','revision','secondary')}${link('Store sales workshop','workshop','secondary')}</div></section>
    <section class="dashboard-courses"><div class="section-heading"><h2>Courses for your role</h2></div>
      <div class="module-grid">${modules.map(([id,title,ids]) => {
        const done = ids.filter(key => p.completed.includes(key)).length
        return `<a class="module card" href="#learning/${id}"><div class="module-top"><span class="module-icon ${id}">${icon(({spreadsheet:'sign',database:'code',bi:'screen',business:'users'})[id] || 'book')}</span>${icon('chevron',18)}</div>
          <h3>${html(title)}</h3><p>${done} of ${ids.length} path lessons complete</p><progress max="${ids.length}" value="${done}" aria-label="${html(title)} path lessons completed"></progress></a>`
      }).join('')}</div>
    </section>`
}

function sheetTable(rows,editable=false) {
  return `<div class="case-data" role="region" tabindex="0" aria-label="Source spreadsheet"><table>
    <thead><tr><th scope="col">Row</th>${rows[0].map((label,col) => `<th scope="col">${String.fromCharCode(65+col)} · ${html(label)}</th>`).join('')}</tr></thead>
    <tbody>${rows.slice(1).map((row,index) => `<tr><th scope="row">${index+2}</th>${row.map((cell,col) =>
      `<td>${editable && col > 0 ? `<input name="sheet-cell" ${typeof cell === 'number' || cell === null ? 'type="number" step="any"' : 'maxlength="30"'} aria-label="${String.fromCharCode(65+col)+(index+2)}" value="${html(cell ?? '')}">` : html(cell ?? '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
}

function firstReportGuide(item) {
  return `<section class="card lesson-content"><h2>Today’s job</h2><p>${html(item.brief)}</p>
    <div class="first-report-metrics"><div><strong>Paid sales</strong><small>Rupees collected</small></div>
    <div><strong>Paid orders</strong><small>Orders with payment confirmed</small></div>
    <div><strong>Average paid order</strong><small>Paid sales ÷ paid orders</small></div></div>
    <p><strong>Think of a bill:</strong> A ₹100 paid order and a ₹50 cancelled order mean ₹100 collected across one paid order. Your report counts the payment that actually came in.</p>
    <p><small lang="hi-Latn">Seedhi baat: jo payment aa gayi, wahi aaj ki collection mein jayegi.</small></p>
    <details class="journey-data"><summary>View practice data</summary>
      ${action('Download CSV','first-report-csv','secondary')}<pre>${html(rowsToCsv(firstReport))}</pre></details>
    <div class="actions">${link('Learn the sheet step by step','workshop','secondary')}${link('Open supporting lesson or activity',item.resource,'text-link')}</div>
  </section>`
}

function journeyEditor(item,kind) {
  if (kind === 'salesReport') {
    const metrics = [
      ['sales','Paid sales','SUMIF adds amounts from rows with the status you choose. In this sheet, statuses are C2:C9 and amounts are D2:D9.','=SUMIF(C2:C9,"Paid",D2:D9)'],
      ['orders','Paid orders','COUNTIF counts the cells that match Paid. Use the same status column.','=COUNTIF(C2:C9,"Paid")'],
      ['average','Average paid order','AVERAGEIF takes the average of amounts from Paid rows. You can check it by dividing paid sales by paid orders.','=AVERAGEIF(C2:C9,"Paid",D2:D9)']
    ]
    return `<p>Work from the order sheet below. C is the status column and D is the amount in rupees. C2:C9 means the eight status cells from row 2 to row 9.</p>
      ${sheetTable(firstReport)}
      ${metrics.map(([name,label,hint,formula]) => `<div class="report-formula"><label for="report-${name}">${label}</label>
        <details><summary>Show me how</summary><p>${hint}</p><code>${html(formula)}</code></details>
        <input id="report-${name}" name="${name}" maxlength="240" spellcheck="false" placeholder="Type a formula starting with =" value="${html(readJourneyDraft(item.number+'-'+name) ?? '')}"></div>`).join('')}
      <p>When you run the report, the sheet also tests what happens when pending order 105 is paid. Compare both shifts before you write your handoff.</p>`
  }
  const description = kind === 'sql' ? 'Run a SQLite query on orders and customers. The orders date column is order_date.'
    : kind === 'python' ? 'Run Python here. This editor already has payments.csv.'
    : 'Paste the formulas, results table, or transformation steps you built in your tool. Include enough for someone to reproduce a result.'
  return `<p>${description}</p><label for="journey-source">${kind === 'sql' ? 'SQL editor' : kind === 'python' ? 'Python editor' : 'Your work sample'}</label>
    <textarea id="journey-source" name="source" rows="6" maxlength="10000" spellcheck="false">${html(readJourneyDraft(item.number+'-source') ?? '')}</textarea>`
}

function journeyPage(p,id,replay) {
  const next = nextJourneyDay(p.journey)
  const completed = Object.keys(p.journey).length
  const item = /^[1-9]\d?$/.test(id ?? '') ? journeyDays[Number(id)-1] : undefined
  if (!item) {
    return heading('50-day analyst journey','Each day, follow a worked example, build something with data, and check your result.') +
      `<section class="card lesson-content"><h2>${completed} of ${journeyDays.length} days complete</h2>
        <progress max="${journeyDays.length}" value="${completed}" aria-label="Journey progress"></progress>
        ${next ? link('Start Day '+next.number+' '+icon('arrow',17),'journey/'+next.number) : '<p>Your capstone is complete. Review your work below.</p>'}</section>
      <section><h2>Journey outline</h2>
      ${journeyPhases.map((chapter,i) => {
        const days = journeyDays.filter(day => day.phaseIndex === i)
        const start = days[0].number
        const end = days.at(-1).number
        return `<details class="card journey-chapter" ${next?.phaseIndex === i ? 'open' : ''}>
          <summary><span>${html(chapter.title)}</span><small>Days ${start}–${end}</small></summary>
          <ol class="journey-days" start="${start}">${days.map(day => {
            const done = Object.hasOwn(p.journey,day.number)
            const current = day.number === next?.number
            const label = 'Day '+day.number+' · '+html(day.title)
            return `<li>${done || current ? link(label,'journey/'+day.number,'text-link') : `<span>${label}</span>`}
              <small>${done ? 'Complete' : current ? 'Ready' : 'Locked'}</small></li>`
          }).join('')}</ol>
        </details>`
      }).join('')}</section>`
  }
  const chapter = journeyPhases[item.phaseIndex]
  const [walkthrough, practiceTask, practiceCheck] = journeyWorkbook[item.number-1]
  const saved = p.journey[item.number]
  const work = p.journeyWork[item.number]
  const kind = item.number === 1 ? 'salesReport' : [3,4].includes(item.phaseIndex) ? 'sql' : item.phaseIndex === 5 ? 'python' : ''
  const back = link('← 50-day journey','journey','back-link')
  if (!saved && next?.number !== item.number) {
    return `<div class="reading">${back}${heading('Day '+item.number+' · '+html(item.title))}
      <p class="notice">Complete the previous days to unlock this assignment.</p>
      ${next ? link('Go to Day '+next.number,'journey/'+next.number) : ''}</div>`
  }
  return `<div class="reading">${back}${heading(html(item.title),'Day '+item.number+' of '+journeyDays.length+' · 60 minutes')}
    ${item.number === 1 ? firstReportGuide(item) : `<section class="card lesson-content"><h2>Learn the basics and follow an example <small>15 min</small></h2>
      <p>${html(item.brief)}</p>
      <p>${html(walkthrough)}</p>
      ${journeyStarters[item.number] ? `<pre><code>${html(journeyStarters[item.number])}</code></pre>` : ''}
      <details class="journey-data"><summary>View practice data</summary>
        ${action('Download CSV','journey-csv:'+item.phaseIndex,'secondary')}<pre>${html(chapter.csv)}</pre>
      </details>
      ${link('Open supporting lesson or activity',item.resource,'secondary')}
    </section>
    <section class="card lesson-content"><h2>Do the analyst task <small>25 min</small></h2>
      <ol>${item.tasks.map(task => `<li>${html(task)}</li>`).join('')}</ol>
    </section>
    <section class="card lesson-content"><h2>Try it with a change <small>10 min</small></h2>
      <p>${html(practiceTask)}</p>
      <details><summary>Compare your result</summary><p>${html(practiceCheck)}</p></details>
    </section>`}
    ${saved && !replay ? `<section class="card lesson-content"><h2>Day ${item.number} complete</h2>
      ${item.number !== 1 || work?.source.startsWith('Paid sales:') ? `<p>${html(item.explanation)}</p>` : ''}
      ${work ? `<h3>Your work</h3><pre>${html(work.source)}</pre>${work.output ? `<h3>Run output</h3><pre>${html(work.output)}</pre>` : ''}` : ''}
      <h3>Your notes</h3><p class="journey-notes">${html(saved)}</p>
      ${item.number === 1 ? link('Try the sales report','journey/1/replay','secondary') : ''}
      ${item.number < journeyDays.length ? link('Go to Day '+(item.number+1),'journey/'+(item.number+1)) : link('Review the full journey','journey')}
    </section>` : `<form class="card lesson-content journey-check" id="journey-form" data-day="${item.number}" data-kind="${kind}" data-replay="${replay}">
      <h2>${kind === 'salesReport' ? 'Make the report in the sheet' : 'Your workbench and handoff <small>10 min review</small>'}</h2>
      ${kind ? `<aside class="card lab-brief" aria-label="Task instructions"><h3>Your task</h3><p>${html(kind === 'salesReport'
        ? 'Build formulas for paid sales, paid orders and average paid order value. Use columns C and D.'
        : item.tasks[0])}</p></aside>` : ''}
      ${journeyEditor(item,kind)}
      ${kind ? `<button class="secondary" type="submit" name="run" formnovalidate>${kind === 'salesReport' ? 'Build sales report' : 'Run code'}</button>
        <p id="lab-status" class="feedback" role="status"></p><pre id="lab-output" hidden></pre>` : ''}
      <label for="journey-notes">What did you build, what did you check, and what should the next person know?</label>
      <textarea id="journey-notes" name="notes" rows="4" minlength="15" maxlength="1500" placeholder="${kind === 'salesReport' ? 'Today we collected ₹… across … paid orders. If order 105 is paid, …' : 'I built… I checked… One thing to watch for is…'}" required>${html(readJourneyDraft(item.number) ?? '')}</textarea>
      <button class="primary" type="submit">Save work and finish day</button>
      <p class="feedback" id="journey-feedback" role="status"></p>
    </form>`}
  </div>`
}

function lessonRows(ids, path, p, route = 'lesson') {
  return ids.map(id => {
    const item = lessons[id]
    return `<a class="list-row" href="#${route}/${id}"><span class="row-icon">${icon(p.completed.includes(id) && route === 'lesson' ? 'check' : route === 'practice' ? 'practice' : 'book',18)}</span>
    <span class="row-main"><strong>${html(item.title)}</strong><small>${item.minutes} min · ${html(path.lessonPriority.get(id) || 'Library')}${p.bookmarks.includes(id) ? ' · Bookmarked' : ''}</small></span>${icon('chevron',18)}</a>`
  }).join('')
}

function library(path, p, course) {
  const catalogIds = Object.keys(lessons)
  const byCourse = id => catalogIds.filter(key => lessons[key].course === id)
  if (course && Object.hasOwn(courses,course)) return link('← All courses','learning','back-link') +
    heading(courses[course],byCourse(course).filter(id => p.completed.includes(id)).length+' of '+byCourse(course).length+' topics complete') +
    `<section><h2>Course contents</h2><ol class="course-contents">${byCourse(course).map(id => `<li class="card lesson-content">
      <h3>${link(html(lessons[id].title),'lesson/'+id,'text-link')}</h3>
      <p>${p.completed.includes(id) ? 'Completed' : p.lessonChecks[id]?.misses === attemptLimit ? 'Review required' : '3-question topic check'}${Object.hasOwn(sqlLabs,id) ? ' · Includes SQL lab' : ''}</p>
      <details><summary>What you’ll cover</summary><ul>${material[id].headings.map(title => `<li>${html(title)}</li>`).join('')}</ul></details>
      ${link('Optional review questions','practice/'+id,'text-link')}
    </li>`).join('')}</ol></section>`
  return heading('My Learning') +
    `<section class="card lesson-content"><h2>Interactive foundations</h2><p>Try data literacy, maths, business metrics and Power BI simulations before using them in a lab.</p>${link('Explore interactive foundations','studio','secondary')}</section>` +
    `<section class="card lesson-content"><h2>50-day analyst journey</h2><p>${Object.keys(p.journey).length} of ${journeyDays.length} days complete</p>${link('View full journey','journey')}</section>
    <section class="card lesson-content"><h2>Guided workshops</h2><p>Follow a worked example, run your solution and test it on changed data.</p>
      <div class="actions">${link('Store sales workshop','workshop','secondary')}
        ${Object.entries(guidedLabs).map(([key,track]) => link(track.title,'guided/'+key,'secondary')).join('')}</div></section>
    <section class="card lesson-content"><h2>Start here or refresh your skills</h2><p>See how the data moves through a formula, a query or a short script, then try it yourself.</p>
      <div class="actions">${Object.entries(toolFoundations).map(([key,track]) => link(track.title,'foundations/'+key,'secondary')).join('')}</div></section>
    <section class="card lesson-content"><h2>Gen AI Foundations</h2><p>Learn how to use AI to draft, test and explain analysis.</p>${link('Read the guide','foundations','secondary')}</section>
    <details class="card"><summary>Recommended lessons for your role</summary><div class="list">${lessonRows(path.session,path,p) || empty('You’re caught up on required and recommended lessons.')}</div></details>
    <section><h2>Course library</h2><div class="list">${Object.entries(courses).map(([id,title]) => `<a class="list-row" href="#learning/${id}"><span class="row-icon">${icon('book',18)}</span><span class="row-main"><strong>${html(title)}</strong><small>${byCourse(id).filter(key => p.completed.includes(key)).length} of ${byCourse(id).length} lessons complete</small></span>${icon('chevron',18)}</a>`).join('')}</div></section>
    <section><h2>Apply what you’ve learned</h2>${link('Projects','projects','secondary')}</section>
    ${p.bookmarks.length ? `<section><h2>Bookmarks</h2><div class="list">${lessonRows(p.bookmarks,path,p)}</div></section>` : ''}`
}

function sqlLab(id) {
  if (!Object.hasOwn(sqlLabs,id)) return ''
  const lab = sqlLabs[id]
  const result = rows => html(rows.map(row => row.join(' | ')).join('\n'))
  return `<details class="card sql-lab">
    <summary>SQL lab · ${html(lab.title)}</summary>
    <p>${html(lab.task)}</p>
    <details class="sql-setup">
      <summary>Set up the practice data</summary>
      <p>Run this script in an empty SQLite database on your device. Then try the queries below in the same database.</p>
      ${action('Download setup SQL','sql-setup','secondary')}
      <pre><code>${html(setupSql)}</code></pre>
    </details>
    <h3>Worked query</h3>
    <pre><code>${html(lab.query)}</code></pre>
    <h3>Expected result</h3>
    <pre>${result(lab.results)}</pre>
    <p>${html(lab.why)}</p>
    <h3>Try it yourself</h3>
    <p>${html(lab.challenge)}</p>
    <details class="sql-setup">
      <summary>Show solution and expected result</summary>
      <pre><code>${html(lab.solution)}</code></pre>
      <pre>${result(lab.expected)}</pre>
      <p>${html(lab.review)}</p>
    </details>
  </details>`
}

function showLesson(id, path, p) {
  const item = lessons[id]
  const done = p.completed.includes(id)
  const todo = item.prerequisites.filter(key => !p.completed.includes(key))
  const check = p.lessonChecks[id]
  const review = check?.misses === attemptLimit
  const content = material[id]
  return `<div class="reading">${link('← '+html(courses[item.course]),'learning/'+item.course,'back-link')}${heading(item.title, html(courses[item.course])+' · '+item.minutes+' min')}
    ${todo.length ? `<div class="notice">Suggested prerequisites <div>${todo.map(key => link(html(lessons[key].title),'lesson/'+key,'text-link')).join(' · ')}</div></div>` : ''}
    ${review ? '<p class="notice">Review the sections and worked example below before taking a fresh topic check.</p>' : ''}
    <article class="card lesson-content">
      <h2>Foundations</h2>
      ${item.content.map((paragraph,i) => `<section class="lesson-section"><h3>${html(content.headings[i])}</h3><p>${html(paragraph)}</p></section>`).join('')}
      <section class="lesson-section"><h2>Worked example</h2><p>${html(content.worked)}</p></section>
      ${Object.hasOwn(sqlLabs,id) ? link('Run SQL in the lab','labs/sql/'+(Object.keys(sqlLabs).indexOf(id)+1),'secondary')
        : id === 'excel' || id === 'lookup' ? link('Open Excel lab','labs/excel/'+(id === 'lookup' ? 3 : 1),'secondary')
        : item.course === 'programming' ? link('Run Python in the lab','labs/python/'+({python:1,pythonfilter:2,pythongroup:3,pythonrank:4,pythonvalidate:4})[id],'secondary') : ''}
    </article>
    ${lessonHelp(id,item,content)}
    ${sqlLab(id)}
    <section class="card lesson-content lesson-assessment"><h2>Topic check</h2>
      <p>${done ? 'This topic is complete.' : 'Answer all three questions correctly to complete the topic. Two misses on one question send you back to review.'}</p>
      <div class="actions">${done ? `<span class="done">${icon('check',18)} Completed</span>` : action(review ? 'Retake topic check' : check ? 'Resume topic check' : 'Start topic check','start-check:'+id)}
      ${link('Optional review questions','practice/'+id,'secondary')}
      ${action(p.bookmarks.includes(id) ? 'Remove bookmark' : 'Bookmark','bookmark:'+id,'quiet')}</div>
    </section>
    ${done && path.next ? link('Next path lesson '+icon('arrow',17),'lesson/'+path.next,'text-link') : ''}</div>`
}

function showLessonCheck(id,p) {
  const item = lessons[id]
  const check = p.lessonChecks[id]
  const questions = lessonQuestions(id)
  const question = check && questions[check.index]
  const back = label => link(label,'lesson/'+id)
  const wrap = content => `<div class="reading">${link('← Lesson','lesson/'+id,'back-link')}${heading(html(item.title),'Topic check')}${content}</div>`
  if (p.completed.includes(id)) return wrap(`<article class="card lesson-content">
    <h2>Topic complete</h2><p>Your completion is saved.</p>${back('Return to lesson')}</article>`)
  if (check?.misses === attemptLimit) return wrap(`<article class="card lesson-content">
    <h2>Review required</h2><p>Both attempts for this question were used. Review the lesson, then retake the check from question one.</p>
    ${back('Review the lesson')}</article>`)
  if (!question) return wrap(`<article class="card lesson-content"><h2>Start from the lesson</h2>
    <p>Read the material and worked example before starting the check.</p>${back('Open lesson')}</article>`)

  return wrap(`<form class="card exercise" id="lesson-check" data-id="${id}" data-index="${check.index}" data-misses="${check.misses}">
    <h2>Question ${check.index+1} of ${questions.length}</h2>
    <p class="check-attempts">${attemptLimit-check.misses} ${check.misses ? 'attempt' : 'attempts'} remaining</p>
    <fieldset><legend>${html(question.prompt)}</legend>
      ${question.choices.map((choice,i) => `<label class="option"><input required type="radio" name="answer" value="${i}"><span>${html(choice)}</span></label>`).join('')}
    </fieldset>
    <button type="submit" class="primary">Check answer</button>
    <p class="feedback" id="lesson-check-feedback" role="status" tabindex="-1">${html(answerMessage)}</p>
  </form>`)
}

function dailySession(path,p,day = today()) {
  return p.daily?.day === day ? p.daily : {day,ids:dailyQuestions(path,p.drills,day),answers:{}}
}

function drillForm(id, mode, day = '') {
  const item = questions[id]
  return `<form class="card exercise" id="drill" data-id="${id}" data-mode="${mode}" data-day="${day}">
    <fieldset><legend>${html(item.prompt)}</legend>
    ${item.choices.map((choice,i) => `<label class="option"><input required type="radio" name="answer" value="${i}"><span>${html(choice)}</span></label>`).join('')}
    </fieldset><button class="primary" type="submit">Check answer</button></form>`
}

function drillExplanation(id, answer) {
  const item = questions[id]
  return `<p><strong>${answer === item.answer ? 'Correct' : 'Correct answer · '+html(item.choices[item.answer])}</strong></p><p>${html(item.explanation)}</p>`
}

function drillResult(target) {
  if (!drillFeedback || drillFeedback.route !== target) return ''
  const {id,answer} = drillFeedback
  return `<div class="card lesson-content" role="status" tabindex="-1">${drillExplanation(id,answer)}
    ${action('Continue','drill-continue')}</div>`
}

function showDaily(path,p) {
  const session = dailySession(path,p)
  const id = session.ids.find(key => !Object.hasOwn(session.answers,key))
  const answered = Object.keys(session.answers).length
  const score = dailyScore(session)
  return `<div class="reading">${link('← Practice','practice','back-link')}${heading('Daily 10',answered+' of 10 answered')}
    ${drillResult('practice/daily') || (id ? drillForm(id,'daily',session.day) : `<article class="card lesson-content">
      <h2>Daily practice complete</h2><p>${score} of 10 correct. A new set is available tomorrow.</p>
      ${score === 10 ? link('See your Perfect 10 achievement','achievements','text-link') : ''}
      ${session.ids.map(key => `<details><summary>${html(questions[key].prompt)}</summary>${drillExplanation(key,session.answers[key])}</details>`).join('')}
    </article>`)}</div>`
}

function showMastery(topic,p) {
  const unlocked = currentLevel(topic,p.drills)
  const title = masteryTopics[topic].title+' mastery'
  const feedback = drillResult('practice/mastery-'+topic)
  const ids = questionsAt(topic,unlocked)
  const queue = ids.filter(id => !p.drills[id]?.right)
  queue.sort((a,b) => (p.drills[a]?.wrong || 0) - (p.drills[b]?.wrong || 0))
  return `<div class="reading">${link('← Practice','practice','back-link')}${heading(title,'Answer each question correctly to unlock the next level.')}
    <ol class="mastery-levels">${masteryLevels.map((label,i) => `<li><strong>${label}</strong><span>${i < unlocked ? 'Complete' : i === unlocked ? 'In progress' : 'Locked'}</span></li>`).join('')}</ol>
    ${feedback || (queue.length ? drillForm(queue[0],topic) : '<p class="notice">All mastery levels complete. Keep reviewing in Daily 10.</p>')}</div>`
}

function learningFlow(steps,label) {
  return `<ol class="learning-flow" aria-label="${html(label)}">${steps.map((step,index) =>
    `<li><small>${['Start with','Do this','You get'][index]}</small><strong>${html(step)}</strong></li>`).join('')}</ol>`
}

function foundationExample(lesson) {
  return `<p>${html(lesson.why)}</p>
    ${learningFlow(lesson.flow,lesson.title+' diagram')}
    <pre><code>${html(lesson.example)}</code></pre>
    <details><summary>Try a quick recall</summary><p>${html(lesson.check)}</p>
      <details><summary>Compare with the explanation</summary><p>${html(lesson.answer)}</p></details>
    </details>`
}

function lessonHelp(id,item,content) {
  const key = 'workshop-reference-'+id
  const foundation = {spreadsheet:'data',analysis:'maths',bi:'powerbi',business:'business'}[item.course]
  return `<details class="card"><summary>I need help understanding this</summary>
    ${item.prerequisites.length ? `<p>Review first: ${item.prerequisites.map(key => link(html(lessons[key].title),'lesson/'+key,'text-link')).join(' · ')}.</p>` : ''}
    ${foundation ? link('Open a related interactive foundation','studio/'+foundation,'text-link') : ''}
    <details><summary>Show a worked example</summary><p>${html(content.worked)}</p></details>
    <details><summary>Save a personal reference note</summary>
      <label>My note<textarea data-reference-note="${key}" maxlength="1000" rows="3">${html(readJourneyDraft(key) ?? '')}</textarea></label>
      <small>Notes here autosave in this browser.</small>
    </details></details>`
}

function learningModeSelector(kind,mode) {
  return `<form id="learning-mode" data-tool="${kind}"><label>Learning mode
    ${dropdown('mode',Object.entries(workshopModes),mode)}</label>
    <button class="secondary" type="submit">Save learning mode</button></form>`
}

function toolFoundationPage(kind) {
  if (!Object.hasOwn(toolFoundations,kind)) return unavailablePage()
  const track = toolFoundations[kind]
  const mode = state.preferences.modes[kind] || 'scratch'
  return `<div class="reading">${link('← My Learning','learning','back-link')}${heading(track.title,track.intro)}
    <section class="card lesson-content">${learningModeSelector(kind,mode)}</section>
    ${mode === 'practice' ? link('Open independent tasks','labs/'+kind+'/tasks') :
      track.lessons.map((lesson,index) => `<details class="card foundation-lesson" ${index === 0 ? 'open' : ''}>
        <summary>${html(lesson.title)}</summary>${mode === 'quick'
          ? `<pre><code>${html(lesson.example)}</code></pre><details><summary>Refresh the explanation</summary>${foundationExample(lesson)}</details>`
          : foundationExample(lesson)}
        ${link('Try a lab that uses this skill','labs/'+kind+'/'+lesson.task,'secondary')}</details>`).join('')}
    ${kind === 'excel' ? link('Start the guided spreadsheet workshop','workshop','secondary') : link(guidedLabs[kind].title,'guided/'+kind,'secondary')}</div>`
}

function guidedLabPage(tool,id,progress) {
  if (!Object.hasOwn(guidedLabs,tool)) return unavailablePage()
  const track = guidedLabs[tool]
  const passed = progress.guided[tool] || []
  const back = link('← '+track.title,'guided/'+tool,'back-link')
  if (!id) {
    const next = track.activities.find(item => !passed.includes(item.id)) || track.activities.at(-1)
    return `<div class="reading">${link('← My Learning','learning','back-link')}${heading(track.title,track.intro)}
      <section class="card lesson-content"><h2>${passed.length} of ${track.activities.length} activities checked</h2>
        <p>Every activity has an explanation, starter code and a check on two datasets. You can jump to a topic or start with the first unfinished one.</p>
        <div class="actions">${link('Continue workshop','guided/'+tool+'/'+next.id)}${link('Review '+handsOn[tool].title+' foundations','foundations/'+tool,'secondary')}</div></section>
      <ol class="workshop-list">${track.activities.map(item => `<li>${link(html(item.title),'guided/'+tool+'/'+item.id,'text-link')}
        <small>${item.minutes} min${passed.includes(item.id) ? ' · Passed both checks' : ''}</small></li>`).join('')}</ol></div>`
  }
  const index = track.activities.findIndex(item => item.id === id)
  if (index < 0) return unavailablePage()
  const item = track.activities[index]
  const next = track.activities[index+1]
  const source = readJourneyDraft('guided-'+tool+'-'+id) ?? item.starter
  const dataset = tool === 'sql'
    ? sqlGuidedTables.map(table => `<h3>${table.name}</h3>${sheetTable([table.columns,...table.rows])}`).join('')
    : `<pre><code>${html(pythonGuidedFiles[0])}</code></pre>`
  const demo = tool === 'sql' && id === 'keys' ? `<details data-join-demo><summary>Match one order before writing SQL</summary>
    <label>Order ID ${dropdown('join-order',sqlGuidedTables[1].rows.map(row => [row[0],row[0]]),101)}</label>
    <p><output aria-live="polite">Order 101 → customer ID 1 → Asha</output></p></details>` :
    tool === 'python' && id === 'normalize' ? `<details data-python-demo><summary>Step through the status check</summary>
    <label>Choose a row ${dropdown('trace-row',pythonGuidedFiles[0].trim().split('\n').slice(1).map((line,index) => [index,line.split(',')[0]]),0)}</label>
    <p><output aria-live="polite">P01: "paid" → "paid" → include</output></p></details>` : ''
  return `<div class="reading lab-reading">${back}${heading(item.title,'Activity '+(index+1)+' of '+track.activities.length+' · about '+item.minutes+' min')}
    <section class="card lesson-content"><h2>Understand the logic</h2><p>${html(item.concept)}</p>${learningFlow(item.flow,item.title+' diagram')}${demo}</section>
    <div class="lab-workspace"><aside class="card lab-brief" aria-label="Task instructions"><h2>Your task</h2><p>${html(item.task)}</p></aside>
    <details class="card"><summary>Inspect the practice data</summary>${dataset}</details>
    <form class="card exercise" id="guided-lab" data-tool="${tool}" data-activity="${id}">
      <label for="guided-source">${handsOn[tool].title} editor</label>
      <textarea id="guided-source" name="source" rows="10" maxlength="7000" required spellcheck="false" autocapitalize="off">${html(source)}</textarea>
      <button type="submit" class="primary">Check both datasets</button>
      <p id="lab-status" class="feedback" role="status">${passed.includes(id) ? 'A passing result is saved for this activity.' : ''}</p>
      <pre id="lab-output" hidden></pre>
      ${item.outputFile ? '<button type="button" id="guided-download" class="secondary" hidden>Download summary.csv</button>' : ''}
    </form>
    <details class="card"><summary>Show a hint</summary><p>${html(item.hint)}</p>
      <details><summary>Show the worked solution</summary><pre><code>${html(item.solution)}</code></pre></details></details>
    <div class="actions">${next ? link('Next activity','guided/'+tool+'/'+next.id,'secondary') : ''}${link('Save and exit','guided/'+tool,'secondary')}</div></div></div>`
}

function planPage(path,p,pref) {
  const plan = studyPlan(path,lessons,pref.dailyMinutes,p.completed)
  const due = revisions(path,p).length + Object.values(p.studio).filter(record => record.state === 'repair' || record.due <= today()).length
  const last = [...p.activity].sort().at(-1)
  const missed = last ? (new Date(today())-new Date(last))/86400000 : 0
  return `<div class="reading">${heading('Your study plan',html(path.role)+' · '+pref.dailyMinutes+' minutes per session')}
    <section class="card lesson-content"><h2>A flexible ${accessDays}-day calendar</h2>
    <p>Use ${studySlots.core} core sessions, ${studySlots.project} project and assessment sessions, ${studySlots.revision} revision sessions and ${studySlots.flex} flex days. If you miss a day, continue with the next unfinished topic and use a flex day when you need one.</p>
    <p>Estimated time remaining for the selected core topics is ${plan.coreUsed} minutes including explanation, guided practice and independent work. The calendar also reserves ${plan.projectMinutes} minutes for projects and ${plan.revisionMinutes} for revision. These are planning estimates.</p>
    <form id="plan-time"><label>Time you can study ${dropdown('dailyMinutes',studyMinutes.map(m => [m,m+' minutes']),pref.dailyMinutes)}</label>
      <button class="secondary" type="submit">Update my plan</button></form>
    ${plan.deferred.length ? `<p>${plan.deferred.length} role requirements or prerequisites sit beyond the current time budget. Start with the selected essentials and expand the plan as time allows.</p>` : ''}
    ${path.gaps.length ? `<p>Coverage gaps for this role: ${path.gaps.map(key => html(skills[key].label)).join(', ')}.</p>` : ''}
    ${due ? link('Review '+due+' due items','revision','secondary') : ''}</section>
    ${missed >= 3 ? `<section class="card lesson-content"><h2>Pick up after a break</h2><p>Start with a quick recall or return to your first unfinished activity. You can use a flex day to make up time.</p>
      <div class="actions">${link('Open revision','revision','secondary')}${link('Resume workshop','workshop','secondary')}</div></section>` : ''}
    <section><h2>Essential topics in this plan</h2><div class="list">${lessonRows(plan.essential,path,p) || empty('Review the role settings for your next topics.')}</div></section>
    <details class="card"><summary>Additional and deferred topics · ${plan.optional.length}</summary>
      <p>These remain available when you want more practice or time to go deeper.</p><div class="list">${lessonRows(plan.optional,path,p)}</div></details>
    ${link('Choose a project','projects','secondary')}</div>`
}

function labPage(p,kind,index) {
  if (!Object.hasOwn(handsOn,kind)) {
    return heading('Hands-on Labs','Build sales reports, check deliveries, and plan inventory in a sheet or editor.') +
      `<div class="module-grid">${Object.entries(handsOn).map(([id,lab]) => {
      const completed = p.labs[id] || []
      const next = lab.tasks.findIndex((_,i) => !completed.includes(i+1))+1
      return `<article class="module card"><h2>${lab.title}</h2><p>${completed.length} of ${lab.tasks.length} tasks passed</p>
       ${link('Learn or refresh '+lab.title,'foundations/'+id)}
       ${link('Open '+lab.title+' lab','labs/'+id+'/'+(next || 1),'secondary')}
       ${link('Browse '+lab.title+' tasks','labs/'+id+'/tasks','text-link')}</article>`
    }).join('')}</div>`
  }
  const {title,tasks} = handsOn[kind]
  if (!Number.isFinite(index)) {
    const completed = p.labs[kind] || []
    return `<div class="reading">${link('← Hands-on Labs','labs','back-link')}${heading(title+' tasks',completed.length+' of '+tasks.length+' passed')}
      ${[undefined,'deliveries','stock'].map(dataset => `<section><h2>${practiceData[dataset]?.title || 'Sales and customers'}</h2>
        <div class="list">${tasks.map((task,i) => task.dataset === dataset
          ? `<a class="list-row" href="#labs/${kind}/${i+1}"><span class="row-main"><strong>${html(task.title)}</strong></span>
            <small>${completed.includes(i+1) ? 'Passed' : 'Open task'}</small></a>` : '').join('')}</div></section>`).join('')}</div>`
  }
  const task = tasks[index-1]
  if (!task) return labPage(p)
  const dataset = practiceData[task.dataset]
  const foundation = labFoundation(kind,index)
  const draft = readJourneyDraft('lab-'+kind+'-'+index)
  const grid = kind === 'excel' ? sheetTable(dataset?.rows || salesRows,true) : ''
  const tools = kind === 'excel'
    ? dataset ? `<p>Work in the editable sheet below. You can also save a copy of the source data.</p>${action('Download CSV','practice-csv:'+task.dataset,'secondary')}`
      : '<p>Use the editable sheet below, or open the workbook in Excel.</p><a class="secondary" href="./src/assets/datapath-excel.xlsx" download>Download Excel workbook</a>'
    : kind === 'python'
      ? `<details class="card"><summary>View ${task.dataset || 'sales'}.csv</summary><pre>${html(dataset ? rowsToCsv(dataset.rows) : salesCsv)}</pre></details>`
      : `<details class="card"><summary>Dataset tables</summary>${dataset
        ? `<p><code>${dataset.table}(${dataset.columns})</code></p>${sheetTable(dataset.rows)}`
        : '<p><code>customers(customer_id, name, region)</code></p><p><code>orders(order_id, customer_id, order_date, status, amount)</code></p>'}</details>`
  return `<div class="reading lab-reading">${link('← Hands-on Labs','labs','back-link')}${heading(title+' Lab','Task '+index+' of '+tasks.length)}
    <div class="lab-workspace">
    <aside class="card lab-brief" aria-label="Task instructions"><h2>${html(task.title)}</h2><p>${html(task.prompt)}</p></aside>
    <details class="card foundation-lesson"><summary>Refresh the skill · ${html(foundation.title)}</summary>
      ${foundationExample(foundation)}
      ${link('Open '+title+' Foundations','foundations/'+kind,'secondary')}
    </details>
    <div class="lab-data">${tools}</div>
    <form class="card exercise" id="lab-form" data-kind="${kind}" data-index="${index}">
      ${grid}
      <label for="lab-source">${kind === 'excel' ? 'Formula' : title+' editor'}</label>
      <textarea id="lab-source" name="source" rows="${kind === 'excel' ? 2 : 8}" maxlength="10000" required spellcheck="false" autocapitalize="off">${html(draft ?? task.starter)}</textarea>
      <button class="primary" type="submit">Run and check</button>
      <p id="lab-status" class="feedback" role="status"></p><pre id="lab-output" hidden></pre>
    </form>
    <details class="card"><summary>Show worked solution</summary><pre><code>${html(task.solution)}</code></pre></details>
    <div class="actions">${index > 1 ? link('Previous task','labs/'+kind+'/'+(index-1),'secondary') : ''}
    ${index < tasks.length ? link('Next task','labs/'+kind+'/'+(index+1),'secondary') : ''}
    ${link('Browse all '+title+' tasks','labs/'+kind+'/tasks','secondary')}</div></div></div>`
}

function runLab(form,source) {
  const {kind,index} = form.dataset
  const task = handsOn[kind].tasks[Number(index)-1]
  const payload = kind === 'excel' ? JSON.stringify({formula:source,values:new FormData(form).getAll('sheet-cell')}) : source
  runWorkbench(form,kind,payload,(result,text,finish) => {
    const actual = kind === 'sql' ? result.rows : result
    const correct = kind === 'excel' ? result.valid : matchesLabResult(kind,actual,task.expected)
    if (correct) withLatestState(() => {
      const passed = state.progress.labs[kind] ??= []
      if (!passed.includes(Number(index))) passed.push(Number(index))
      save(true)
    }).catch(showActionError)
    finish(correct ? 'Result matches. Task passed.' : 'Result differs. Check the task requirements and try again.',text)
  })
}

function runWorkbench(form,kind,source,onResult,journey=false) {
  const status = form.querySelector('#lab-status')
  const output = form.querySelector('#lab-output')
  const button = form.querySelector('button')
  labStop?.()
  let worker
  try {
    worker = new Worker(new URL('./lab-worker.js?v=guided-joins-files',import.meta.url),{type:'module'})
  } catch {
    status.textContent = 'This browser could not start the lab. Your work is still in the editor.'
    return
  }
  button.disabled = true
  form.setAttribute('aria-busy','true')
  status.textContent = kind === 'python' || form.dataset.tool === 'python' ? 'Starting Python and running your code…' : 'Running…'
  output.hidden = true
  const finish = (message,text) => {
    clearTimeout(timeout)
    worker.terminate()
    labStop = null
    form.removeAttribute('aria-busy')
    button.disabled = pendingForms.has(form)
    status.textContent = message
    output.textContent = text || ''
    output.hidden = !text
  }
  const timeout = setTimeout(() => finish('Run stopped. Check for a slow query or infinite loop.'),25000)
  labStop = () => finish('')
  worker.addEventListener('error',() => finish('The lab engine could not start. Reload and try again.'),{once:true})
  worker.addEventListener('message',event => {
    const {error,result} = event.data
    if (error) {finish('Check your input and try again.',error); return}
    const rows = kind === 'sql' || kind === 'aiSql' ? [result.columns,...result.rows] : ['salesReport','transfer'].includes(kind) ? result.rows : null
    const text = rows ? rows.map(row => row.join(' | ')).join('\n') : String(['excel','workshopFormula'].includes(kind) ? result.actual : result)
    try {
      onResult(result,text,finish)
    } catch {
      finish('The lab returned an unreadable result. Try running your work again.')
    }
  },{once:true})
  worker.postMessage({kind,source,journey,taskIndex:Number(form.dataset.index)-1})
}

function runJourneyWork(form,data) {
  const {kind} = form.dataset
  const report = kind === 'salesReport'
  const fields = report ? Object.fromEntries(['sales','orders','average'].map(field => [field,data.get(field)?.trim()])) : {source:data.get('source')?.trim()}
  const status = form.querySelector('#lab-status')
  checkedWork.delete(form)
  if (Object.values(fields).some(value => !value)) {
    status.textContent = report ? 'Enter all three formulas to build the report.' : 'Enter code to run first.'
    return
  }
  const payload = report ? JSON.stringify(fields) : fields.source
  const source = report ? 'Paid sales: '+fields.sales+'\nPaid orders: '+fields.orders+'\nAverage paid order: '+fields.average : payload
  runWorkbench(form,kind,payload,(result,text,finish) => {
    if (report && !result.valid) {
      finish(result.includedUnpaid
        ? 'Your sales formula adds the amount column correctly. It also includes pending and cancelled orders. Use the status in column C to keep only Paid rows.'
        : 'Compare the report with the five paid rows in the sheet. The first result should total ₹3,490, count five paid orders and average ₹698. Use the worked examples beside each formula to check its range.',text)
      return
    }
    if (!text.trim()) {finish('The program ran. Print or return the result you want to save.');return}
    checkedWork.set(form,{source,output:text.slice(0,8000)})
    finish(report ? 'Your sales report checks out for both shifts.' : 'Code ran. Compare the output with the task before saving.',text)
  },true)
}

function foundationsPage() {
  return `<div class="reading">${link('← My Learning','learning','back-link')}${heading('Gen AI Foundations','Draft a useful prompt, test the answer, and trace a claim to its source.')}
    <section class="card lesson-content"><h2>Build a useful prompt</h2>
      <p>Start with the analyst’s goal. Give the model the table columns and the business rule, then say what output you need. Add a small example you can check yourself.</p>
      ${learningFlow(['“Get me revenue” is ambiguous','Add scope, columns and an expected test','A prompt you can test'], 'Prompt design')}
      <form id="ai-prompt"><label for="ai-goal">Choose a task for the prompt</label>
        <select id="ai-goal" name="goal">${Object.entries(aiPromptOptions).map(([key,item]) =>
          `<option value="${key}">${html(item.label)}</option>`).join('')}</select>
        <button class="primary" type="submit">Build prompt</button>
        <pre id="ai-prompt-output" role="status" hidden></pre>
      </form>
      <details><summary>What data should go in a prompt?</summary><p>Use field names and synthetic examples. If the source includes customer names, phone numbers, or company records, use an approved tool and follow the organisation’s data rules. The prompt builder here uses sample data and sends nothing to an AI service.</p></details>
    </section>
    <section class="card lesson-content"><h2>Test and fix an AI-written query</h2>
      <p>A draft calls the result completed revenue but sums all orders. Run it, compare the number with the business rule, then edit the query to count only completed sales.</p>
      ${learningFlow(['Draft result: all order amounts','Filter to status = completed','Checked result: ₹770'], 'Verifying AI-generated SQL')}
      <form id="ai-query" data-kind="sql">
        <aside class="card lab-brief" aria-label="Task instructions"><h3>Your task</h3><p>Edit the query to sum completed orders only. The expected total is ₹770.</p></aside>
        <label for="ai-query-source">SQL editor</label>
        <textarea id="ai-query-source" name="source" rows="6" required maxlength="10000" spellcheck="false" autocapitalize="off">${html(readJourneyDraft('ai-query') ?? aiQueryDraft)}</textarea>
        <button class="primary" type="submit">Run and compare</button>
        <p id="lab-status" class="feedback" role="status"></p><pre id="lab-output" hidden></pre>
      </form>
      <p>The checker also runs your query after a ₹90 pending order becomes completed. The total should increase to ₹860 without changing the SQL.</p>
      <details><summary>Walk through the fix</summary><p>WHERE removes canceled and pending rows before SUM runs. An output label is just a name. It does not filter the data.</p><pre><code>${html(aiQuerySolution)}</code></pre></details>
    </section>
    <section class="card lesson-content"><h2>Check what the AI cited</h2>
      <p>When a tool searches documents before answering, it can retrieve an older rule. Open these two synthetic notes. Which note would support the number you send today?</p>
      ${learningFlow(['Two versions of the same policy','Check dates and quote the applicable rule','Report a number with its evidence'], 'Checking sources')}
      ${aiSourceCards.map(card => `<details><summary>${html(card.label)}</summary><blockquote>${html(card.rule)}</blockquote><p>${html(card.consequence)}</p></details>`).join('')}
      <details><summary>Make this an analyst handoff</summary><p>Write one line with the number, the rule it follows and how you checked it. Example: “₹770 completed revenue, using the December finance rule. I filtered by completed status and matched the result to six paid orders.”</p></details>
    </section></div>`
}

function showMixed(path,p) {
  const current = mixedQuestion(path,p,state.preferences.level)
  const intro = heading('Mixed Practice',`${p.mixed.correct} correct · ${p.mixed.count} answered`)
  const back = link('← Practice','practice','back-link')
  if (practiceFeedback) return `<div class="reading">${back}${intro}
    <article class="card lesson-content" id="answer" tabindex="-1"><p>${html(practiceFeedback)}</p>
      ${action('Next practice question','practice-next')}</article></div>`
  const inputs = current.choices
    ? current.choices.map((choice,i) => `<label class="option"><input required type="radio" name="answer" value="${i}"><span>${html(choice)}</span></label>`).join('')
    : '<label for="mixed-number">Your result</label><input id="mixed-number" name="answer" type="number" step="any" inputmode="decimal" required>'
  return `<div class="reading">${back}${intro}<form class="card exercise" id="mixed-form" data-key="${current.key}">
    <p class="practice-difficulty">${html(courses[lessons[current.topic].course])} · ${difficultyLabels[current.difficulty]}</p>
    <fieldset><legend>${html(current.prompt)}</legend>${inputs}</fieldset>
    <button class="primary" type="submit">Check answer</button>
  </form></div>`
}

function practice(path,p,id) {
  if (id === 'mixed') return showMixed(path,p)
  if (id === 'daily') return showDaily(path,p)
  if (id?.startsWith('mastery-') && Object.hasOwn(masteryTopics,id.slice(8))) return showMastery(id.slice(8),p)
  if (id && Object.hasOwn(lessons,id)) {
    const item = lessons[id]
    const question = practiceQuestion(id,p.attempts[id],state.preferences.level)
    const feedback = practiceFeedback
    return `<div class="reading">${link('← Practice','practice','back-link')}${heading(item.title,'Adaptive practice')}
      ${feedback ? `<article class="card lesson-content" id="answer" tabindex="-1">
        <p>${html(feedback)}</p>${action('Next practice question','practice-next')}</article>`
        : `<form class="card exercise" id="exercise" data-id="${id}" data-difficulty="${question.difficulty}">
        <p class="practice-difficulty">${difficultyLabels[question.difficulty]}</p>
        <fieldset><legend>${html(question.prompt)}</legend>
        ${question.choices.map((choice,i) => `<label class="option"><input required type="radio" name="answer" value="${i}"><span>${html(choice)}</span></label>`).join('')}
        </fieldset><button class="primary" type="submit">Check answer</button>
      </form>`}</div>`
  }
  const total = Object.values(p.attempts).reduce((out,item) => [out[0]+item.right,out[1]+item.right+item.wrong],[0,0])
  for (const item of Object.values(p.drills)) {
    total[0] += item.right
    total[1] += item.right + item.wrong
  }
  const dailyCount = Object.keys(dailySession(path,p).answers).length
  const placement = state.preferences.level !== levels[0]
  return heading('Practice','Work with data in a sheet or code editor.') +
    `<section class="card lesson-content"><h2>Practice with real analyst tasks</h2>
    <p>New to a tool or coming back after a break? Review the basics first. Each guide leads into the ${Object.values(handsOn).reduce((total,lab) => total+lab.tasks.length,0)} hands-on tasks across sales, delivery operations and store inventory.</p>
    <div class="actions">${Object.entries(toolFoundations).map(([key,track]) => link(track.title,'foundations/'+key,'secondary')).join('')}
      ${link('Browse all lab tasks','labs')}${link('Open your 50-day journey','journey','secondary')}</div>
    <div class="actions">${Object.entries(guidedLabs).map(([key,track]) => link(track.title,'guided/'+key,'secondary')).join('')}</div></section>
    <details class="card"><summary>Review library · optional quizzes and cases</summary>
    <p>${total[0]} correct across ${total[1]} recorded review attempts.</p>
    <div class="actions">${link('Hands-on Labs','labs','secondary')}${link('Case Lab','cases','secondary')}</div>` +
    `<section class="card lesson-content"><h2>Mixed Practice</h2><p>Keep going at your level with a mix of role topics and material to review.</p>
    ${link(p.mixed.count ? 'Continue mixed practice' : 'Start mixed practice','practice/mixed')}</section>
    <section class="card lesson-content"><h2>Daily 10</h2><p>Practice your current topic, revisit earlier material and review missed questions. ${dailyCount} of 10 answered today.</p>
    ${link(dailyCount === 10 ? 'Review today’s answers' : dailyCount ? 'Continue Daily 10' : 'Start Daily 10','practice/daily')}</section>
    <section><h2>Practice activities</h2><div class="actions">
      ${link('Interview Prep','interview','secondary')}${link('Revision','revision','secondary')}
    </div></section>
    <section><h2>Topic mastery</h2><div class="list">${practiceTopics(path).map(topic => {
      const level = currentLevel(topic,p.drills)
      return `<a class="list-row" href="#practice/mastery-${topic}"><span class="row-icon">${icon('target',18)}</span><span class="row-main"><strong>${masteryTopics[topic].title}</strong><small>${level} of 3 levels complete</small></span>${icon('chevron',18)}</a>`
    }).join('')}</div></section>
    <details class="card"><summary>Recommended exercises</summary>${path.gaps.length ? `<p>Required topics without an exercise · ${path.gaps.map(key => html(skills[key].label)).join(', ')}.</p>` : ''}<div class="list">${lessonRows(path.practice,path,p,'practice') || empty('Explore exercises in the library.')}</div></details>
    ${placement ? `<section><h2>Optional placement check</h2><p>Try these foundation questions to identify what to review. Placement leaves lesson completion to you.</p><div class="list">${lessonRows(path.practice.filter(key => lessons[key].prerequisites.length === 0).slice(0,4),path,p,'practice')}</div></section>` : ''}
    <details class="card"><summary>Complete practice library</summary><div class="list">${lessonRows(Object.keys(lessons),path,p,'practice')}</div></details></details>`
}

function interviewPage(path,p,id) {
  if (id && Object.hasOwn(interview,id)) {
    const [group,question,model] = interview[id]
    return `<div class="reading">${link('← Interview Prep','interview','back-link')}${heading(group)}
      <article class="card lesson-content"><h2>${html(question)}</h2><p>Say or write your answer before revealing the model answer.</p>
      ${expandedInterview ? `<p>${html(model)}</p><div class="actions">${action('Answered confidently','interview-right:'+id)}${action('Needs revision','interview-wrong:'+id,'secondary')}</div>` : action('Show model answer','interview-reveal')}
      ${p.interviews[id] ? `<p role="status">Last result · ${p.interviews[id].correct ? 'Answered confidently' : 'Needs revision'}</p>` : ''}</article></div>`
  }
  const rows = ids => ids.map(key => `<a class="list-row" href="#interview/${key}"><span class="row-icon">${icon('interview',18)}</span><span class="row-main"><strong>${html(interview[key][1])}</strong><small>${html(interview[key][0])}${p.interviews[key] ? (p.interviews[key].correct ? ' · Confident' : ' · Needs revision') : ''}</small></span>${icon('chevron',18)}</a>`).join('')
  return link('← Practice','practice','back-link') + heading('Interview Prep', `${path.interviewIds.filter(key => p.interviews[key]?.correct).length} of ${path.interviewIds.length} recommended questions answered confidently.`) +
    `<section><h2>Recommended questions</h2><div class="list">${rows(path.interviewIds)}</div></section>
    <details class="card"><summary>Complete question bank</summary><div class="list">${rows(Object.keys(interview))}</div></details>`
}

function projectPage(path,p,id) {
  if (id && Object.hasOwn(projects,id)) {
    const item = projects[id]
    return `<div class="reading">${link('← Projects','projects','back-link')}${heading(item.title,item.brief)}
      <article class="card lesson-content"><h2>Project steps</h2><ol>${item.tasks.map(task => `<li>${html(task)}</li>`).join('')}</ol>
      <h2>Starter data</h2><pre>${html(item.data)}</pre>${action('Download CSV','csv:'+id,'secondary')}
      <h2>Related lessons</h2><div class="list">${lessonRows(item.lessons,path,p)}</div></article>
      <div class="actions">${p.projects.includes(id) ? '<span class="done">Project complete</span>' : action('Mark project complete','project:'+id)}</div></div>`
  }
  const rows = ids => ids.map(key => `<a class="list-row" href="#projects/${key}"><span class="row-icon">${icon('projects',18)}</span><span class="row-main"><strong>${html(projects[key].title)}</strong><small>${p.projects.includes(key) ? 'Completed' : html(projects[key].brief)}</small></span>${icon('chevron',18)}</a>`).join('')
  return link('← My Learning','learning','back-link') + heading('Projects','Build portfolio work with guided briefs and starter data.') +
    `<section><h2>Recommended projects</h2><div class="list">${rows(path.recommendedProjects) || empty('Choose any project in the library.')}</div></section>
    <details class="card"><summary>Complete project library</summary><div class="list">${rows(Object.keys(projects))}</div></details>`
}

function caseResult(step, answer) {
  const isMemo = step.type === 'memo'
  const response = step.type === 'decision' ? step.choices[answer] : answer
  const sampleLabel = isMemo ? 'Example response' : answer === step.correct ? 'Correct' : 'Here’s what to check'
  return `<p><strong>Your response</strong> · ${html(response)}</p><p><strong>${sampleLabel}</strong></p><p>${html(step.explanation)}</p>`
}

function casesPage(progress,id) {
  if (!Object.hasOwn(analystCases,id)) {
    const complete = Object.entries(analystCases).filter(([key,item]) => progress.cases[key]?.length === item.steps.length).length
    return link('← Practice','practice','back-link') + heading('Case Lab','Work through realistic analyst assignments, from the first clue to the final recommendation.') +
      `<div class="section-heading"><h2>${complete} of ${Object.keys(analystCases).length} cases complete</h2></div>
      <div class="case-grid">${Object.entries(analystCases).map(([key,item]) => {
        const solved = progress.cases[key]?.length || 0
        return `<article class="card case-card"><div class="module-top"><span class="module-icon">${icon(item.icon,21)}</span><small>${item.time} min</small></div>
          <small>${html(item.skill)}</small><h2>${html(item.title)}</h2><p>${html(item.brief)}</p>
          <div class="achievement-progress"><progress max="${item.steps.length}" value="${solved}" aria-label="${html(item.title)} progress"></progress><span>${solved}/${item.steps.length}</span></div>
          ${link(solved === item.steps.length ? 'Review case' : solved ? 'Resume case' : 'Open case','cases/'+key,solved ? 'secondary' : 'primary')}</article>`
      }).join('')}</div>`
  }
  const item = analystCases[id]
  const answers = progress.cases[id] || []
  const index = answers.length
  const step = item.steps[index]
  const feedback = caseFeedback?.id === id && caseFeedback.index === index - 1
  const input = step?.type === 'decision'
    ? step.choices.map((choice,i) => `<label class="option"><input required type="radio" name="response" value="${i}"><span>${html(choice)}</span></label>`).join('')
    : step?.type === 'calculation'
      ? `<label for="case-response">Your answer (${html(step.unit)})</label><input id="case-response" name="response" type="number" inputmode="decimal" step="any" required>`
      : '<label for="case-response">Your recommendation</label><textarea id="case-response" name="response" required maxlength="1200" rows="5"></textarea>'
  const review = answers.slice(0,feedback ? -1 : answers.length).map((answer,i) =>
    `<details class="card"><summary>${i+1}. ${html(item.steps[i].title)}</summary>${caseResult(item.steps[i],answer)}</details>`).join('')
  return `<div class="reading">${link('← Case Lab','cases','back-link')}${heading(html(item.title),html(item.skill))}
    <article class="card lesson-content"><h2>Your assignment</h2><p>${html(item.brief)}</p>
      <div class="case-data" tabindex="0" role="region" aria-label="Case data"><table><caption>Case data · simulated records</caption>
      <thead><tr>${item.columns.map(col => `<th scope="col">${html(col)}</th>`).join('')}</tr></thead>
      <tbody>${item.rows.map(row => `<tr>${row.map(cell => `<td>${html(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    </article>
    <section class="case-work">
    ${feedback ? `<article class="card lesson-content" id="case-feedback" tabindex="-1">${caseResult(item.steps[index-1],answers[index-1])}
      ${action(step ? 'Continue to next step' : 'Finish case','case-continue')}</article>`
      : step ? `<form class="card exercise" id="case-form" data-id="${id}" data-step="${index}">
        <h2>${index+1} of ${item.steps.length} · ${html(step.title)}</h2>
        <fieldset><legend>${html(step.prompt)}</legend>${input}</fieldset>
        <button class="primary" type="submit">${step.type === 'memo' ? 'Compare with example' : 'Check response'}</button>
        <p role="status" class="feedback" id="case-error"></p></form>`
      : `<article class="card lesson-content"><h2>Case complete</h2><p>${answers.filter((answer,i) => item.steps[i].type !== 'memo' && answer === item.steps[i].correct).length} of ${item.steps.filter(step => step.type !== 'memo').length} decisions and calculations correct. Expand a step below to review your response.</p>
      ${item.workedSql ? `<details><summary>See the worked SQL</summary><pre><code>${html(item.workedSql)}</code></pre></details>` : ''}
      ${link('Choose another case','cases')}</article>`}
    </section>${review}</div>`
}

function achievementPage(progress) {
  const milestones = achievements(progress)
  const earned = milestones.filter(item => item.earned).length
  const complete = earned === milestones.length
  const next = milestones.filter(item => !item.earned).sort((a,b) => b.value/b.target - a.value/a.target)[0]
  return heading('Achievements') +
    `<article class="card achievement-final ${complete ? 'earned' : ''}">
      <span class="achievement-final-icon">${icon('trophy',32)}</span>
      <div class="achievement-final-main">
        <div class="achievement-top"><h2>DataPath Grandmaster</h2><span class="achievement-status">${complete ? icon('check',16)+' Unlocked' : 'Locked'}</span></div>
        <p>${complete ? 'You earned every DataPath achievement.' : 'Earn every achievement below to unlock the collection trophy.'}</p>
        <div class="grandmaster-progress">
          <progress class="sr-only" max="${milestones.length}" value="${earned}" aria-label="DataPath Grandmaster progress"></progress>
          <span aria-hidden="true"><strong>${earned}</strong> of ${milestones.length} badges earned</span>
          <ol class="grandmaster-steps" aria-hidden="true">${milestones.map(item => `<li class="${item.earned ? 'earned' : ''}" title="${html(item.title)}">${icon(item.earned ? 'check' : item.icon,16)}</li>`).join('')}</ol>
        </div>
        ${next ? link('Next badge · '+html(next.title)+' '+icon('arrow',16),next.destination,'text-link grandmaster-next') : ''}
      </div>
    </article>
    <div class="achievement-grid">${milestones.map(item => `<article class="card achievement ${item.earned ? 'earned' : ''}">
      <div class="achievement-top"><span class="module-icon">${icon(item.icon,22)}</span><span class="achievement-status">${item.earned ? icon('check',16)+' Unlocked' : 'Locked'}</span></div>
      <h2>${html(item.title)}</h2><p>${html(item.description)}</p>
      <div class="achievement-progress"><progress max="${item.target}" value="${item.value}" aria-label="${html(item.title)} progress"></progress><span>${item.value}/${item.target}</span></div>
      ${item.earned ? '' : link('Work toward '+html(item.title),item.destination,'text-link')}
    </article>`).join('')}</div>`
}

function revisionPage(path,p) {
  const rows = revisions(path,p).map(item => {
    const title = item.type === 'interview' ? interview[item.id][1] : lessons[item.id].title
    return `<a class="list-row" href="#${item.type}/${item.id}"><span class="row-icon">${icon('review',18)}</span><span class="row-main"><strong>${html(title)}</strong><small>${item.reason}</small></span>${icon('chevron',18)}</a>`
  }).join('')
  const workshopNotes = workshop.filter(item => p.workshop[item.id])
  const foundationReviews = Object.entries(p.studio).sort(([,a],[,b]) =>
    Number(b.state === 'repair')-Number(a.state === 'repair') || a.due.localeCompare(b.due))
  const personalNotes = Object.entries(lessons).flatMap(([id,item]) => {
    const note = readJourneyDraft('workshop-reference-'+id)
    return note ? [{id,title:item.title,note}] : []
  })
  return link('← Practice','practice','back-link') + heading('Revision','Review previous work and revisit the concepts that need more practice.') +
    `<div class="list">${rows || empty('No course reviews due.')}</div>
    <section class="card lesson-content"><h2>Foundation review queue</h2>
      ${foundationReviews.length ? `<label>Search foundation reviews<input type="search" id="studio-review-search"></label>` : '<p>Complete an interactive foundation exercise to start your review queue.</p>'}
      <div id="studio-review-notes">${foundationReviews.map(([key,record]) => {
        const topic = studioTopics[key]
        const mistake = record.mistake && topic.tasks[record.mistake.variant]
        const previousAnswer = mistake?.options?.[record.mistake.answer] || record.mistake?.answer || ''
        return `<details><summary>${html(topic.title)} · ${studioStateLabel[record.state]}${record.due <= today() ? ' · Due for review' : ''}</summary>
          <p>Next review ${html(record.due)}.</p>
          ${mistake ? `<p>${html(mistake.prompt)}</p><p>Your attempt: ${html(previousAnswer)}</p><p>${html(mistake.why)}</p>` : ''}
          <div class="actions">${link('Review the concept','studio/'+key,'secondary')}${link('Try another case','studio/'+key+(record.variant === 0 ? '/transfer' : ''),'secondary')}</div>
        </details>`
      }).join('')}</div>
      ${link('Browse interactive foundations','studio','secondary')}</section>
    ${personalNotes.length ? `<section class="card lesson-content"><h2>Personal reference notes</h2>
      <label>Search your notes<input type="search" id="reference-search"></label>
      <div id="reference-notes">${personalNotes.map(item => `<details><summary>${html(item.title)}</summary><p>${html(item.note)}</p>
        ${link('Open topic','lesson/'+item.id,'text-link')}</details>`).join('')}</div></section>` : ''}
    <section class="card lesson-content"><h2>Store workshop notebook</h2>
    ${workshopNotes.map(item => {
      const evidence = p.workshop[item.id]
      const age = Math.max(0,(new Date(today())-new Date(evidence.day))/86400000)
      return `<details><summary>${html(item.title)} · ${evidence.failed ? 'Needs reinforcement' : age >= 3 ? 'Ready to review' : 'Practised'}</summary>
        ${evidence.answer ? `<p>Last attempt: ${html(evidence.answer)}</p>` : ''}
        ${evidence.note ? `<p>${html(evidence.note)}</p>` : ''}<p>${html(item.hint)}</p>
        ${link('Revisit activity','workshop/'+item.id,'text-link')}</details>`
    }).join('') || '<p>Workshop attempts and handoffs appear here as you save them.</p>'}
    ${workshopNotes.length ? action('Export workshop notes','workshop-export','secondary') : ''}</section>`
}

function dropdown(name, entries, value, label = '') {
  return `<select name="${name}" ${label ? 'aria-label="' + html(label) + '"' : ''}>${entries.map(([id,label]) => `<option value="${html(id)}" ${id === value ? 'selected' : ''}>${html(label)}</option>`).join('')}</select>`
}
function settings(path,p,pref) {
  return heading('Settings','Manage your career goal, learning preferences and local data.') +
    `<section class="card settings"><h2>Career goal</h2><form id="preferences" class="form-grid">
      ${onboarding.map(([name, , , opts]) => `<label>${({role:'Change role',level:'Skill level',coding:'Coding preference',goal:'Preparation goal'})[name]}${dropdown(name,opts,pref[name])}</label>`).join('')}
      <label>Daily study time${dropdown('dailyMinutes',studyMinutes.map(m => [m,m+' minutes']),pref.dailyMinutes)}</label>
      <label>Workshop language${dropdown('language',[['en','English'],['hi-Latn','Hinglish']],pref.language)}</label>
      <button type="submit" class="primary">Save preferences</button></form>
      <p role="status">${html(roleNotice)}</p></section>
    <details class="card" ${studyRoute === 'settings/job' || openSettings.has('job') ? 'open' : ''}><summary>Customize with a Job Description</summary>
      <p>Text is analyzed in this browser. Keyword matching can miss context and skills. Review and correct the results before applying them.</p>
      <form id="parse"><label for="job-text">Job description</label><textarea id="job-text" name="text" rows="6" maxlength="30000">${html(jobText)}</textarea>
      <button type="submit" class="secondary">Identify skills</button></form>
      <ul class="job-list">${jobReview.map((item,i) => `<li><div><strong>${html(item.label)}</strong><small>${html(item.category)} · ${item.category === 'Experience requirements' ? 'Experience criterion' : isCovered(item) ? 'Covered' : 'Not currently covered'}</small></div>
      <label><span class="sr-only">Priority for ${html(item.label)}</span>${dropdown('job-'+i,[['Mandatory','Mandatory'],['Preferred','Preferred']],item.priority,'Priority for '+item.label)}</label>
      ${action('Remove','job-remove:'+i,'quiet',`aria-label="Remove ${html(item.label)}"`)}</li>`).join('')}</ul>
      <form id="job-add" class="inline-form"><label>Missing or corrected skill<input name="skill" maxlength="160" required></label><button class="secondary" type="submit">Add skill</button></form>
      <div class="actions">${action('Apply reviewed skills','job-apply')}</div><p role="status">${html(jobNotice)}</p>
      ${path.gaps.length ? `<p>Required topics with no lesson yet · ${path.gaps.map(id => html(skills[id].label)).join(', ')}.</p>` : ''}
    </details>
    <details class="card" ${studyRoute === 'settings/skills' ? 'open' : ''}><summary>Adjust path skills</summary>
      <p>Excluding a required skill can leave a preparation gap. Shared lessons can still appear for other skills or prerequisites.</p>
      <ul class="skill-list">${Object.entries(skills).filter(([,s]) => s.lessonId).map(([id,item]) => `<li><span>${html(item.label)} <small>${path.flags[id]}</small></span><label><span class="sr-only">Path preference for ${html(item.label)}</span>${dropdown('skill-'+id,[['default','Role default'],['include','Include'],['exclude','Exclude']],pref.overrides[id] || 'default','Path preference for '+item.label)}</label></li>`).join('')}</ul>
    </details>
    <details class="card" ${studyRoute === 'settings/data' || openSettings.has('data') ? 'open' : ''}><summary>Activity and data</summary>
      <p>${p.activity.length} active days · ${p.completed.length} lessons completed · ${p.projects.length} projects completed</p>
      <p>Progress is saved in this browser. Export a backup to move it to another device. Import replaces this browser’s saved progress.</p>
      <div class="actions">${action('Export data','export','secondary')}<label class="file-label">Import backup <input type="file" id="import" accept=".json,application/json"></label></div>
    </details>`
}

function render(moveFocus = false) {
  try {
    renderPage(moveFocus)
  } catch {
    showRecovery(root,route)
    root.querySelector('a').addEventListener('click',event => {
      if (location.hash !== '#dashboard') return
      event.preventDefault()
      route()
    })
  }
}

function renderPage(moveFocus) {
  if (!state.preferences) {
    root.innerHTML = studyRoute === 'dashboard' || studyRoute === 'start' ? welcomePage() : wizard()
  } else {
    const [page,id,subroute,variant] = studyRoute.split('/')
    const pref = state.preferences
    const p = state.progress
    const path = pathFor(pref,p)
    const pages = {
      dashboard:() => dashboard(path,p), journey:() => journeyPage(p,id,id === '1' && subroute === 'replay'), learning:() => library(path,p,id), practice:() => practice(path,p,id), foundations:() => id ? toolFoundationPage(id) : foundationsPage(),
      plan:() => planPage(path,p,pref), workshop:() => renderWorkshop({id,pref,progress:p,html,link,heading,readDraft:readJourneyDraft,table:sheetTable}),
      guided:() => guidedLabPage(id,subroute,p),
      studio:() => renderStudio({track:id,id:subroute,variant,pref,progress:p,heading,html,link,learningFlow,unavailable:unavailablePage,readDraft:readJourneyDraft}),
      setup:() => dashboard(path,p), start:() => dashboard(path,p),
      lesson:() => Object.hasOwn(lessons,id) ? showLesson(id,path,p) : library(path,p),
      check:() => Object.hasOwn(lessons,id) ? showLessonCheck(id,p) : library(path,p),
      interview:() => interviewPage(path,p,id), projects:() => projectPage(path,p,id), cases:() => casesPage(p,id), labs:() => labPage(p,id,Number(subroute || 1)), revision:() => revisionPage(path,p), achievements:() => achievementPage(p),
      settings:() => settings(path,p,pref)
    }
    const active = Object.hasOwn(navParent,page) ? navParent[page] : Object.hasOwn(nav,page) ? page : 'dashboard'
    root.innerHTML = `<div class="shell"><aside class="sidebar"><a class="brand-link" href="#dashboard">${brand}</a>
      <nav aria-label="Main navigation">${Object.entries(nav).map(([key,[title,symbol]]) => `<a class="nav-link ${key === active ? 'active' : ''}" href="#${key}" ${key === active ? 'aria-current="page"' : ''}>${icon(symbol,19)}<span>${title}</span></a>`).join('')}</nav>
      <div class="sidebar-footer"><span class="footer-icon">${icon('target',18)}</span><div><small>YOUR CAREER GOAL</small><strong>${html(path.role)}</strong></div></div>
    </aside><main class="main" id="main" tabindex="-1">${storageError ? `<p class="notice" role="alert">${html(storageError)}</p>` : ''}${(Object.hasOwn(pages,page) ? pages[page] : () => unavailablePage())()}</main></div>`
  }
  if (feedbackButton) root.querySelector('[data-feedback-slot]')?.append(feedbackButton)
  if (moveFocus) {
    window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
  }
}

function unavailablePage() {
  return `<section class="reading">${heading('Page not found','That address may be outdated.')} ${link('Go to Home','dashboard')}</section>`
}

function route() {
  refreshState()
  labStop?.()
  practiceFeedback = null
  studyRoute = location.hash.slice(1) || 'dashboard'
  answerMessage = ''
  drillFeedback = null
  caseFeedback = null
  expandedInterview = false
  if (!studyRoute.startsWith('settings')) openSettings = new Set()
  if (studyRoute === 'settings') jobReview = state.preferences?.job.map(item => ({...item})) || []
  render(true)
}
function readJourneyDraft(number) {
  if (journeyDrafts.has(number)) return journeyDrafts.get(number)
  try {
    const key = STORAGE+'-day-draft-'+number
    if (isFirstReportDraft(number)) return localStorage.getItem(key) ?? sessionStorage.getItem(key) ?? undefined
    const storage = isEditorDraft(number) ? localStorage : sessionStorage
    return storage.getItem(key) ?? undefined
  } catch {
    return undefined
  }
}
const isEditorDraft = key => typeof key === 'string' && (key.startsWith('lab-') || key.startsWith('workshop-') || key.startsWith('guided-') || key.startsWith('studio-') || key === 'ai-query')
const isFirstReportDraft = key => key === 1 || (typeof key === 'string' && key.startsWith('1-'))
function writeJourneyDraft(number,notes) {
  journeyDrafts.set(number,notes)
  try {
    const key = STORAGE+'-day-draft-'+number
    const persist = isEditorDraft(number)
    const firstReport = isFirstReportDraft(number)
    const storage = persist || firstReport ? localStorage : sessionStorage
    if (notes || persist) storage.setItem(key,notes)
    else storage.removeItem(key)
    if (firstReport) sessionStorage.removeItem(key)
  } catch {
    // The in-memory draft still survives navigation in this tab.
  }
}

function refreshState() {
  if (unsavedProgress) return
  try {
    const raw = localStorage.getItem(STORAGE)
    if (raw) state = restore(raw)
  } catch {
    // Keep the current tab state if storage cannot be read.
  }
}
function withLatestState(operation) {
  const run = () => {
    refreshState()
    return operation()
  }
  return navigator.locks ? navigator.locks.request(STORAGE,run) : Promise.resolve().then(run)
}
function showActionError() {
  storageError = 'That action couldn’t be completed. Try again.'
  const main = root.querySelector('main')
  if (!main) return
  const alert = main.querySelector('.action-error') || document.createElement('p')
  alert.className = 'notice action-error'
  alert.setAttribute('role','alert')
  alert.textContent = storageError
  main.prepend(alert)
}
function save(active = false) {
  if (active && !state.progress.activity.includes(today())) state.progress.activity.push(today())
  try {
    localStorage.setItem(STORAGE,JSON.stringify(state))
    unsavedProgress = false
    storageError = ''
  } catch {
    unsavedProgress = true
    storageError = 'Storage is unavailable. Export your progress before leaving this page.'
  }
}
function download(filename, data, mimetype) {
  const uri = URL.createObjectURL(new Blob([data],{type:mimetype}))
  const a = document.createElement('a')
  a.href = uri
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(uri),1000)
}
function go(routeName) {
  if (location.hash === '#'+routeName) route()
  else location.hash = routeName
}

root.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]')
  if (button && !button.disabled) withLatestState(() => {
    if (root.contains(button)) handleClick(button)
  }).catch(showActionError)
})

function handleClick(button) {
  const [type,id] = button.dataset.action.split(':')
  if (type === 'open-workshop' && workshopLinks.some(([,destination]) => destination === id)) {
    state.preferences ??= preferences(defaults)
    save()
    go(id)
    return
  }
  if (type === 'skip' || type === 'next' && step === onboarding.length - 1) {
    state.preferences ??= preferences(type === 'skip' ? defaults : draft)
    save()
    go(['start','setup'].includes(studyRoute) ? 'dashboard' : studyRoute)
    return
  }
  if (type === 'back' || type === 'next') {
    step += type === 'back' ? -1 : 1
    selected = type === 'back' || Boolean(draft.answered?.[step])
    render(true)
    return
  }
  if (!state.preferences) {
    render(true)
    return
  }
  const p = state.progress
  if (type === 'workshop-build-formula') {
    const form = button.form
    const data = new FormData(form)
    const input = form.elements.formula
    input.value = '=SUMIF('+data.get('statusRange')+',"'+data.get('criterion')+'",'+data.get('amountRange')+')'
    writeJourneyDraft('workshop-sumif-formula',input.value)
    input.focus()
    return
  }
  if (type === 'practice-next') {
    practiceFeedback = null
    render(true)
    return
  }
  if (type === 'case-continue') {
    caseFeedback = null
    render()
    const next = root.querySelector('.case-work h2')
    next?.setAttribute('tabindex','-1')
    next?.focus()
    return
  }
  if (type === 'drill-continue') {
    drillFeedback = null
    render(true)
    return
  }
  if (type === 'start-check' && studyRoute === 'lesson/'+id && Object.hasOwn(lessons,id) && !p.completed.includes(id)) {
    if (!p.lessonChecks[id] || p.lessonChecks[id].misses === attemptLimit) {
      p.lessonChecks[id] = {index:0,misses:0}
      save()
    }
    go('check/'+id)
    return
  }
  if (type === 'bookmark') {
    p.bookmarks = p.bookmarks.includes(id) ? p.bookmarks.filter(key => key !== id) : [...p.bookmarks,id]
    save()
  }
  if (type === 'project' && !p.projects.includes(id)) {p.projects.push(id); save(true)}
  if (type === 'first-report-csv') {download('store-sales.csv',rowsToCsv(firstReport),'text/csv');return}
  if (type === 'practice-csv' && Object.hasOwn(practiceData,id)) {download(id+'.csv',rowsToCsv(practiceData[id].rows),'text/csv');return}
  if (type === 'journey-csv' && journeyPhases[id]) {
    const chapter = journeyPhases[id]
    download(chapter.file,chapter.csv,'text/csv')
    return
  }
  if (type === 'csv') {download(id+'.csv',projects[id].data,'text/csv'); return}
  if (type === 'sql-setup') {download('datapath-practice.sql',setupSql,'text/plain'); return}
  if (type === 'interview-reveal') expandedInterview = true
  if (type === 'interview-right' || type === 'interview-wrong') {
    const correct = type === 'interview-right'
    p.interviews[id] = {correct,day:today(),confidentEver:correct || Boolean(p.interviews[id]?.confidentEver),incorrect:(p.interviews[id]?.incorrect || 0) + Number(!correct)}
    save(true)
  }
  if (type === 'job-remove') {
    openSettings.add('job')
    jobReview.splice(Number(id),1)
  }
  if (type === 'job-apply') {
    openSettings.add('job')
    state.preferences.job = structuredClone(jobReview)
    jobNotice = 'Job description preferences saved.'
    save()
  }
  if (type === 'export') {download('datapath-backup.json',JSON.stringify(state,null,2),'application/json'); return}
  if (type === 'workshop-export') {
    const notes = workshop.flatMap(item => {
      const evidence = p.workshop[item.id]
      return evidence ? [item.title,evidence.answer,evidence.note,item.hint,''] : []
    }).join('\n')
    download('datapath-workshop-notes.txt',notes,'text/plain')
    return
  }
  render()
  if (type === 'interview-reveal') root.querySelector('[data-action^="interview-right:"]')?.focus()
  if (type === 'project' || type.startsWith('interview-')) root.querySelector('.done, [role="status"]')?.setAttribute('tabindex','-1')
  if (type === 'project') root.querySelector('.done')?.focus()
}

root.addEventListener('change', async event => {
  const input = event.target
  if (!state.preferences && ['dailyMinutes','language'].includes(input.name)) {
    draft[input.name] = input.name === 'dailyMinutes' ? Number(input.value) : input.value
  }
  if (input.name === 'onboarding') {
    draft[onboarding[step][0]] = input.value
    ;(draft.answered ??= {})[step] = true
    selected = true
    root.querySelector('[data-action="next"]').disabled = false
  }
  if (input.name?.startsWith('job-')) {
    jobReview[Number(input.name.slice(4))].priority = input.value
  }
  if (input.name?.startsWith('skill-')) withLatestState(() => {
    if (!root.contains(input) || !state.preferences) return
    const id = input.name.slice(6)
    const current = pathFor(state.preferences,state.progress)
    if (input.value === 'exclude' && current.flags[id] === 'Required' &&
      !window.confirm('This skill is required for your path. Excluding it may leave a preparation gap. Exclude it anyway?')) {
      input.value = state.preferences.overrides[id] || 'default'
      return
    }
    if (input.value === 'default') delete state.preferences.overrides[id]
    else state.preferences.overrides[id] = input.value
    save()
  }).catch(showActionError)
  if (input.id === 'import' && input.files[0]) {
    openSettings.add('data')
    try {
      if (input.files[0].size > 2000000) throw new Error('Backup is too large.')
      const imported = restore(await input.files[0].text())
      if (!window.confirm('Replace this browser’s preferences and progress with this backup?')) {input.value = ''; return}
      await withLatestState(() => {
        state = imported
        jobReview = state.preferences?.job.map(item => ({...item})) || []
        save()
        roleNotice = 'Backup imported.'
      })
    } catch (error) {
      storageError = error.message
    }
    render()
  }
})

root.addEventListener('submit', event => {
  event.preventDefault()
  const form = event.target
  if (pendingForms.has(form) || form.getAttribute('aria-busy') === 'true') return
  const data = new FormData(form)
  const button = event.submitter
  const run = button?.name === 'run'
  pendingForms.add(form)
  if (button) button.disabled = true
  withLatestState(() => {
    if (!root.contains(form)) return
    if (form.id === 'onboard-demo') {
      const picked = data.getAll('order')
      demoFeedback = 'You selected ₹'+demoOrders.filter(([id]) => picked.includes(String(id))).reduce((sum,row) => sum+row[2],0)+
        '. The collected amount is ₹400. Orders 101 and 103 were paid. Order 102 was cancelled.'
      form.querySelector('[role="status"]').textContent = demoFeedback
      return
    }
    if (!state.preferences) return
    if (form.id === 'journey-form' && run) runJourneyWork(form,data)
    else handleSubmit(form,data)
  }).catch(showActionError).finally(() => {
    pendingForms.delete(form)
    if (button && form.getAttribute('aria-busy') !== 'true') button.disabled = false
  })
})

function workshopAttempt(form,data) {
  const id = form.dataset.mission
  const item = workshop.find(mission => mission.id === id)
  if (!item) return
  const values = Object.fromEntries(data)
  const response = Object.entries(values).map(([key,value]) => key+': '+value).join('\n').slice(0,1000)
  const record = (correct,answer) => {
    const previous = state.progress.workshop[id]
    const assisted = assistedMissions.has(id) || Boolean(readJourneyDraft('workshop-help-'+id))
    state.progress.workshop[id] = {
      day:today(),assisted,attempts:(previous?.attempts || 0)+1,failed:!correct,
      answer:answer || response,note:id === 'handoff' ? values.note.trim().slice(0,1000) : ''
    }
    save(correct)
  }
  const feedback = (correct,message) => {
    if (!correct && (state.progress.workshop[id]?.attempts || 0) >= 2) {
      const help = form.parentElement.querySelector('.workshop-help')
      help.open = true
      help.querySelector('details').open = true
      message += ' A small hint is open below.'
    }
    return message
  }
  if (['addition','sum','sumif','countif','transfer'].includes(id)) {
    const transfer = id === 'transfer'
    const source = JSON.stringify(transfer ? values : {...values,id,value:Number(values.value ?? 100)})
    runWorkbench(form,transfer ? 'transfer' : 'workshopFormula',source,(result,text,finish) => {
      const message = result.valid ? (transfer ? 'Both datasets passed. Your formulas work on the new store’s export.' : 'Your formula gives the expected result on both versions of the sheet.') :
        transfer ? 'Check the new headers: Amount is B and Status is C. The first store’s cell addresses will give the wrong result here.' :
          'Your formula returned '+result.actual+' on this sheet. Expected '+result.expected+'. '+item.hint
      withLatestState(() => {
        record(result.valid,response)
        finish(feedback(result.valid,message),text)
      }).catch(error => {
        finish('The attempt could not be saved. Your draft is still in the editor.',text)
        showActionError(error)
      })
    })
    return
  }
  const picked = data.getAll('paid')
  const correct = {
    paid:picked.length === 2 && picked.includes('101') && picked.includes('103'),
    cell:values.cell === 'B3',
    condition:values.condition === 'no',
    average:Number(values.average) === 200 && values.zero === 'unavailable',
    change:Number(values.sales) === 600 && Number(values.orders) === 3 && Number(values.average) === 200,
    handoff:values.note?.trim().length >= 20
  }[id]
  record(correct,id === 'paid' ? 'Selected orders: '+picked.join(', ') : response)
  form.querySelector('#lab-status').textContent = feedback(correct,correct
    ? (id === 'handoff' ? 'Your handoff is saved in the revision notebook.' : item.solution)
    : id === 'paid' ? 'You selected ₹'+demoOrders.filter(([order]) => picked.includes(String(order))).reduce((sum,row) => sum+row[2],0)+'. '+item.hint
      : item.hint)
}

function handleSubmit(form,data) {
  if (form.id === 'workshop-task') {workshopAttempt(form,data);return}
  if (form.id === 'studio-task') {
    const {key,variant:rawVariant} = form.dataset
    const variant = Number(rawVariant)
    const answer = String(data.get('answer') ?? '').trim()
    const activity = Object.hasOwn(studioTopics,key) && studioTopics[key].tasks[variant]
    if (!activity || !answer) return
    const day = today()
    const assisted = variant === 0 || Boolean(readJourneyDraft('studio-hint-'+key+'-'+variant+'-'+day))
    const correct = gradeStudioTask(activity,answer)
    const evidence = studioAttempt(state.progress.studio[key],variant,answer,correct,assisted,day)
    state.progress.studio[key] = evidence
    writeJourneyDraft('studio-'+key+'-'+variant,answer)
    save(correct)
    form.querySelector('[role="status"]').textContent = correct
      ? studioStateLabel[evidence.state]+'. '+activity.why+' Review on '+evidence.due+'.'
      : 'Your result differs. '+activity.why+' Compare your reasoning, then try another case.'
    if (!correct && variant === 1) writeJourneyDraft('studio-hint-'+key+'-'+variant+'-'+day,'1')
    return
  }
  if (form.id === 'guided-lab') {
    const {tool,activity:id} = form.dataset
    const downloadButton = form.querySelector('#guided-download')
    if (downloadButton) downloadButton.hidden = true
    runWorkbench(form,'guided',JSON.stringify({tool,id,code:data.get('source')}),(result,_,finish) => {
      const text = result.outputs.map((output,i) => (i === 0 ? 'Practice data' : 'Changed data')+
        ' · '+(result.passed[i] ? 'Passed' : 'Check this result')+'\n'+(output || '(No printed output)')).join('\n\n')
      const item = guidedLabs[tool].activities.find(activity => activity.id === id)
      if (!result.passed.every(Boolean)) {
        finish((result.passed[0] ? 'The original passed. Check the changed data. ' : 'The result differs from the brief. ')+item.hint,text)
        return
      }
      if (downloadButton && result.file) {
        downloadButton.onclick = () => download(result.file,result.outputs[0]+'\n','text/csv')
        downloadButton.hidden = false
      }
      withLatestState(() => {
        const passed = state.progress.guided[tool] ??= []
        if (!passed.includes(id)) passed.push(id)
        save(true)
        finish('Both datasets passed. Progress saved in this browser.',text)
      }).catch(() => finish('Both datasets passed. Progress could not be saved.',text))
    })
    return
  }
  if (form.id === 'learning-mode') {
    const mode = data.get('mode')
    if (Object.hasOwn(workshopModes,mode)) state.preferences.modes[form.dataset.tool] = mode
    save()
    render()
    return
  }
  if (form.id === 'plan-time') {
    const time = Number(data.get('dailyMinutes'))
    if (studyMinutes.includes(time)) state.preferences.dailyMinutes = time
    save()
    render()
    return
  }
  if (form.id === 'ai-prompt') {
    const output = form.querySelector('#ai-prompt-output')
    output.textContent = makePracticePrompt(data.get('goal'))
    output.hidden = !output.textContent
    return
  }
  if (form.id === 'ai-query') {
    runWorkbench(form,'aiSql',String(data.get('source')),(result,text,finish) => {
      const passed = matchesLabResult('sql',result.rows,[[770]]) && matchesLabResult('sql',result.changedRows,[[860]])
      const changed = result.changedRows.map(row => row.join(' | ')).join('\n')
      finish(passed ? 'Both checks passed: ₹770 before and ₹860 after the pending order is completed.' :
        'Check the completed-only filter. Your query should return ₹770 first and update to ₹860 on the changed data.',text+'\n\nAfter the pending order is completed:\n'+changed)
    })
    return
  }

  if (form.id === 'preferences') {
    const previous = pathFor(state.preferences,state.progress)
    for (const select of form.querySelectorAll('select')) {
      const original = [...select.options].find(option => option.defaultSelected)?.value
      const value = data.get(select.name)
      if (value !== original) state.preferences[select.name] = select.name === 'dailyMinutes' ? Number(value) : value
    }
    const updated = pathFor(state.preferences,state.progress)
    const additions = Object.keys(skills).filter(id => updated.flags[id] === 'Required' && previous.flags[id] !== 'Required')
    const removed = Object.keys(skills).filter(id => previous.flags[id] === 'Required' && updated.flags[id] !== 'Required')
    roleNotice = (previous.role !== updated.role ? previous.role + ' → ' + updated.role + '. ' : 'Preferences saved. ') +
      (additions.length ? 'New required skills · ' + additions.map(id => skills[id].label).join(', ') + '. ' : '') +
      (removed.length ? 'No longer required · ' + removed.map(id => skills[id].label).join(', ') + '. ' : '') +
      (updated.next ? 'Next lesson · '+lessons[updated.next].title+'.' : 'You’re caught up on your path.')
    save()
  }
  if (form.id === 'journey-form') {
    const number = Number(form.dataset.day)
    const work = form.dataset.kind ? checkedWork.get(form) : {source:data.get('source')?.trim().slice(0,10000),output:''}
    const replay = number === 1 && form.dataset.replay === 'true'
    const result = submitJourneyWork(replay ? {} : state.progress.journey,number,data.get('notes'),work)
    if (result.error) {
      root.querySelector('#journey-feedback').textContent = form.dataset.kind && !work
        ? 'Run your current work before saving the day.' : result.error
      return
    }
    state.progress.journey[number] = result.notes
    state.progress.journeyWork[number] = result.work
    save(true)
    if (!unsavedProgress) {
      writeJourneyDraft(number,'')
      for (const field of ['sales','orders','average','source']) writeJourneyDraft(number+'-'+field,'')
    }
    if (replay) go('journey/1')
    else render(true)
    return
  }
  if (form.id === 'lesson-check') {
    const id = form.dataset.id
    const p = state.progress
    if (!data.has('answer') || !Object.hasOwn(lessons,id) || p.completed.includes(id)) return
    const check = p.lessonChecks[id]
    if (check?.index !== Number(form.dataset.index) || check?.misses !== Number(form.dataset.misses)) {
      render(true)
      return
    }
    const result = submitLessonAnswer(id,check,Number(data.get('answer')))
    if (!result) return
    if (result.passed) {
      p.completed.push(id)
      delete p.lessonChecks[id]
    } else {
      p.lessonChecks[id] = {index:result.index,misses:result.misses}
    }
    answerMessage = result.misses ? 'Try again. Use the lesson’s worked example to check your reasoning.' : 'Correct. Continue with the next question.'
    save(true)
    render()
    const feedback = root.querySelector('#lesson-check-feedback') || root.querySelector('.reading article h2')
    feedback?.setAttribute('tabindex','-1')
    feedback?.focus()
    return
  }
  if (form.id === 'case-form') {
    const id = form.dataset.id
    const p = state.progress
    const answers = p.cases[id] || []
    const index = answers.length
    const step = Object.hasOwn(analystCases,id) && analystCases[id].steps[index]
    if (!step || Number(form.dataset.step) !== index) return
    const response = caseAnswer(step,data.get('response'))
    if (response === null) {
      root.querySelector('#case-error').textContent = 'Enter a response to continue.'
      return
    }
    p.cases[id] = [...answers,response]
    caseFeedback = {id,index}
    save(true)
    render()
    root.querySelector('#case-feedback')?.focus()
    return
  }
  if (form.id === 'drill') {
    if (!data.has('answer')) return
    const {id,mode,day} = form.dataset
    const p = state.progress
    const answer = Number(data.get('answer'))
    if (!Object.hasOwn(questions,id) || !Number.isInteger(answer) || answer < 0 || answer >= questions[id].choices.length) return
    const now = today()
    if (mode === 'daily') {
      const session = dailySession(pathFor(state.preferences,p),p,now)
      const next = session.ids.find(key => !Object.hasOwn(session.answers,key))
      if (day !== now || id !== next) {
        render(true)
        return
      }
      session.answers[id] = answer
      p.daily = session
      if (Object.keys(session.answers).length === session.ids.length) p.bestDailyScore = Math.max(p.bestDailyScore,dailyScore(session))
    }
    const correct = answer === questions[id].answer
    const previous = p.drills[id] || {right:0,wrong:0}
    p.drills[id] = {right:previous.right+Number(correct),wrong:previous.wrong+Number(!correct),lastCorrect:correct,day:now}
    drillFeedback = {route:studyRoute,id,answer}
    save(true)
    render()
    root.querySelector('.lesson-content[role="status"]')?.focus()
    return
  }
  if (form.id === 'lab-form') {
    if (!labStop) runLab(form,data.get('source'))
    return
  }
  if (form.id === 'mixed-form') {
    const p = state.progress
    const current = mixedQuestion(pathFor(state.preferences,p),p,state.preferences.level)
    if (Number(form.dataset.key) !== current.key || practiceFeedback) return
    const correct = answerMixed(current,data.get('answer'))
    if (correct === null) return
    p.attempts[current.topic] = updatePractice(p.attempts[current.topic],current.difficulty,correct,today())
    p.mixed.count++
    p.mixed.correct += Number(correct)
    p.mixed.recent = [...p.mixed.recent,current.topic].slice(-6)
    const expected = current.choices ? current.choices[current.answer] : current.result
    practiceFeedback = (correct ? 'Correct. ' : 'Correct answer: '+expected+'. ')+current.explanation
    save(true)
    render()
    root.querySelector('#answer')?.focus()
    return
  }
  if (form.id === 'exercise') {
    if (!data.has('answer') || practiceFeedback) return
    const id = form.dataset.id
    const p = state.progress
    const question = practiceQuestion(id,p.attempts[id],state.preferences.level)
    if (Number(form.dataset.difficulty) !== question.difficulty) return
    const correct = Number(data.get('answer')) === question.answer
    p.attempts[id] = updatePractice(p.attempts[id],question.difficulty,correct,today())
    practiceFeedback = (correct ? 'Correct. ' : 'Correct answer: '+question.choices[question.answer]+'. ')+question.explanation
    save(true)
    render()
    root.querySelector('#answer')?.focus()
    return
  }
  if (form.id === 'parse') {
    openSettings.add('job')
    jobText = data.get('text')
    jobReview = parseJob(jobText)
    jobNotice = jobReview.length ? jobReview.length + ' items found. Review them before applying.' : 'No dictionary matches. You can add a skill below.'
  }
  if (form.id === 'job-add') {
    openSettings.add('job')
    jobNotice = ''
    const item = customJobSkill(data.get('skill'),'Preferred')
    if (item && !jobReview.some(old => old.label.toLowerCase() === item.label.toLowerCase())) jobReview.push(item)
  }
  render()
}
root.addEventListener('input', event => {
  const input = event.target
  if (input.id === 'job-text') jobText = input.value
  if (input.id === 'lab-source') writeJourneyDraft('lab-'+input.form.dataset.kind+'-'+input.form.dataset.index,input.value)
  if (input.id === 'guided-source') writeJourneyDraft('guided-'+input.form.dataset.tool+'-'+input.form.dataset.activity,input.value)
  if (input.id === 'ai-query-source') writeJourneyDraft('ai-query',input.value)
  if (input.form?.id === 'studio-task' && input.name === 'answer') {
    writeJourneyDraft('studio-'+input.form.dataset.key+'-'+input.form.dataset.variant,input.value)
  }
  const growth = input.closest('[data-studio-growth]')
  if (growth) updateStudioGrowth(growth)
  const slicer = input.closest('[data-studio-slicer]')
  if (slicer) updateStudioSlicer(slicer)
  const dedup = input.closest('[data-studio-dedup]')
  if (dedup) updateStudioDedup(dedup)
  const join = input.closest('[data-join-demo]')
  if (join && input.name === 'join-order') {
    const row = sqlGuidedTables[1].rows.find(order => order[0] === Number(input.value))
    const customer = row && sqlGuidedTables[0].rows.find(item => item[0] === row[1])
    if (customer) join.querySelector('output').textContent = 'Order '+row[0]+' → customer ID '+customer[0]+' → '+customer[1]
  }
  const trace = input.closest('[data-python-demo]')
  if (trace && input.name === 'trace-row') {
    const line = pythonGuidedFiles[0].trim().split('\n')[Number(input.value)+1]
    if (line) {
      const [payment,,status] = line.split(',')
      const normalized = status.trim().toLowerCase()
      trace.querySelector('output').textContent = payment+': '+JSON.stringify(status)+' → '+JSON.stringify(normalized)+' → '+(normalized === 'paid' ? 'include' : 'exclude')
    }
  }
  if (input.id === 'studio-review-search') {
    const term = input.value.trim().toLowerCase()
    for (const note of root.querySelectorAll('#studio-review-notes details')) note.hidden = !note.textContent.toLowerCase().includes(term)
  }
  if (input.dataset.referenceNote) writeJourneyDraft(input.dataset.referenceNote,input.value)
  if (input.id === 'reference-search') {
    const term = input.value.trim().toLowerCase()
    for (const note of root.querySelectorAll('#reference-notes details')) note.hidden = !note.textContent.toLowerCase().includes(term)
  }
  if (input.form?.id === 'workshop-task' && !['checkbox','radio'].includes(input.type)) {
    writeJourneyDraft('workshop-'+input.form.dataset.mission+'-'+input.name,input.value)
    if (input.form.dataset.mission === 'addition' && input.name === 'value') {
      const current = root.querySelector('.workshop tbody tr:first-child td:last-child')
      if (current) current.textContent = input.value
      root.querySelector('#workshop-live-sum').textContent = input.value ? '₹'+(Number(input.value)+300) : 'Enter an amount'
    }
  }
  if (input.id === 'journey-notes') writeJourneyDraft(Number(input.form.dataset.day),input.value)
  if (input.form?.id === 'journey-form' && ['sales','orders','average','source'].includes(input.name)) {
    labStop?.()
    checkedWork.delete(input.form)
    writeJourneyDraft(input.form.dataset.day+'-'+input.name,input.value)
    const status = input.form.querySelector('#lab-status')
    if (status) status.textContent = ''
    const output = input.form.querySelector('#lab-output')
    if (output) output.hidden = true
  }
})
root.addEventListener('toggle',event => {
  const detail = event.target
  if (detail.open && detail.matches('[data-studio-hint]')) {
    writeJourneyDraft('studio-hint-'+detail.dataset.studioHint+'-'+detail.dataset.variant+'-'+today(),'1')
  }
  if (detail.open && detail.matches('.workshop-help details')) {
    const id = detail.closest('.workshop-help').dataset.mission
    assistedMissions.add(id)
    writeJourneyDraft('workshop-help-'+id,'1')
  }
},true)
window.addEventListener('hashchange', () => {
  if (location.hash === '#main') {
    document.querySelector('main')?.focus()
    return
  }
  route()
})

route()
