import {studioTopics,studioTracks} from './concept-studio.js'

export const studioStateLabel = {
  repair:'Needs another attempt',
  guided:'Solved with help',
  independent:'Independent pass',
  retained:'Passed a later review'
}

const branchSales = [['Pune','June',300],['Pune','July',260],['Delhi','June',400],['Delhi','July',420]]
const importLines = [['A10',1],['A10',2],['A11',1],['A10',1]]
const money = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0})

export function updateStudioSlicer(panel) {
  const city = panel.querySelector('select').value
  const rows = branchSales.filter(row => city === 'all' || row[0] === city)
  panel.querySelector('output').textContent = money.format(rows.reduce((sum,row) => sum+row[2],0))
  for (const row of panel.querySelectorAll('[data-studio-city]')) row.hidden = city !== 'all' && city !== row.dataset.studioCity
}

function slicerDemo() {
  return `<section data-studio-slicer><h3>Try a report slicer</h3>
    <p>A slicer filters the data shown in the report. These bars use the same scale.</p>
    <label>City <select><option value="all">All cities</option><option>Pune</option><option>Delhi</option></select></label>
    <p>Selected revenue <output aria-live="polite">${money.format(1380)}</output></p>
    <div class="studio-bars">${branchSales.map(([city,month,value]) => `<div data-studio-city="${city}">
      <label>${city} · ${month} · ${money.format(value)} <progress max="500" value="${value}" aria-label="${city} ${month} revenue"></progress></label></div>`).join('')}</div>
  </section>`
}
function growthDemo() {
  return `<section data-studio-growth><h3>Try two amounts</h3>
    <div class="form-grid"><label>Starting amount <input name="start" type="number" min="0" value="800"></label>
    <label>New amount <input name="end" type="number" min="0" value="1000"></label></div>
    <output aria-live="polite">Change ₹200 · growth 25%</output>
  </section>`
}

function dedupDemo() {
  return `<section data-studio-dedup><h3>Try two possible keys</h3>
    <label>Match rows by <select><option value="order">Order ID</option><option value="line">Order ID and line number</option></select></label>
    <div class="case-data"><table><thead><tr><th scope="col">Order ID</th><th scope="col">Line</th><th scope="col">Matches earlier row?</th></tr></thead>
    <tbody>${importLines.map(([order,line],i) => `<tr><td>${order}</td><td>${line}</td><td data-studio-match>${i === 1 || i === 3 ? 'Yes' : 'No'}</td></tr>`).join('')}</tbody></table></div>
    <output aria-live="polite">2 rows match an earlier key.</output>
  </section>`
}

export function updateStudioDedup(panel) {
  const compound = panel.querySelector('select').value === 'line'
  const seen = new Set()
  let matches = 0
  panel.querySelectorAll('[data-studio-match]').forEach((cell,index) => {
    const [order,line] = importLines[index]
    const key = compound ? order+'/'+line : order
    const duplicate = seen.has(key)
    matches += Number(duplicate)
    seen.add(key)
    cell.textContent = duplicate ? 'Yes' : 'No'
  })
  panel.querySelector('output').textContent = matches+(matches === 1 ? ' row matches' : ' rows match')+' an earlier key.'
}

export function updateStudioGrowth(panel) {
  const start = panel.querySelector('[name="start"]').valueAsNumber
  const end = panel.querySelector('[name="end"]').valueAsNumber
  const output = panel.querySelector('output')
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < 0) {
    output.textContent = 'Enter two nonnegative amounts.'
    return
  }
  const difference = end-start
  const rate = start === 0 ? 'growth unavailable from a zero starting amount' :
    'growth '+new Intl.NumberFormat('en-IN',{maximumFractionDigits:2}).format(100*difference/start)+'%'
  output.textContent = 'Change '+money.format(difference)+' · '+rate
}

export function renderStudio({track,id,variant,pref,progress,heading,html,link,learningFlow,unavailable,readDraft}) {
  const back = link('← My Learning','learning','back-link')
  if (!track) {
    return `<div class="reading">${back}${heading('Interactive foundations','Start with a short explanation, try an example, and solve a different case.')}
      <div class="module-grid">${Object.entries(studioTracks).map(([key,item]) => `<article class="card lesson-content">
        <h2>${html(item.title)}</h2><p>${html(item.description)}</p>${link('Open '+item.title,'studio/'+key,'secondary')}</article>`).join('')}</div></div>`
  }
  if (!Object.hasOwn(studioTracks,track)) return unavailable()
  const catalogue = studioTracks[track]
  if (!id) {
    const next = catalogue.topics.find(topic => !progress.studio[track+'/'+topic.id]) || catalogue.topics[0]
    return `<div class="reading">${link('← Interactive foundations','studio','back-link')}${heading(catalogue.title,catalogue.description)}
      ${link('Start or continue','studio/'+track+'/'+next.id)}
      <ol class="workshop-list">${catalogue.topics.map(topic => {
        const record = progress.studio[track+'/'+topic.id]
        return `<li>${link(html(topic.title),'studio/'+track+'/'+topic.id,'text-link')}
          <small>${topic.minutes} min${record ? ' · '+studioStateLabel[record.state] : ''}</small></li>`
      }).join('')}</ol></div>`
  }
  const key = track+'/'+id
  if (!Object.hasOwn(studioTopics,key)) return unavailable()
  const topic = studioTopics[key]
  const index = variant === 'transfer' ? 1 : 0
  const activity = topic.tasks[index]
  const previous = progress.studio[key]
  const next = catalogue.topics[catalogue.topics.indexOf(topic)+1]
  const draft = readDraft('studio-'+key+'-'+index) ?? ''
  const misses = topic.requires.filter(item => !progress.studio[track+'/'+item] || progress.studio[track+'/'+item].state === 'repair')
  return `<div class="reading studio">${link('← '+html(catalogue.title),'studio/'+track,'back-link')}
    ${heading(html(topic.title),index ? 'Transfer practice · about '+topic.minutes+' min' : 'Guided foundation · about '+topic.minutes+' min')}
    ${misses.length ? `<details class="card"><summary>Skills you can review first</summary><ul>${misses.map(item =>
      `<li>${link(html(studioTopics[track+'/'+item].title),'studio/'+track+'/'+item,'text-link')}</li>`).join('')}</ul></details>` : ''}
    <section class="card lesson-content"><h2>${index ? 'What to remember' : 'Understand the idea'}</h2>
      <p lang="${pref.language === 'hi-Latn' ? 'hi-Latn' : 'en'}">${html(pref.language === 'hi-Latn' ? topic.hinglish : topic.explain)}</p>
      ${index ? '' : learningFlow(topic.flow,topic.title+' worked example')}
      ${index ? '' : id === 'growth' ? growthDemo() : id === 'slicer' ? slicerDemo() : id === 'duplicates' ? dedupDemo() : ''}
    </section>
    <section class="card lesson-content"><h2>Apply it</h2>
      <form id="studio-task" data-key="${key}" data-variant="${index}">
        ${activity.options ? `<fieldset><legend>${html(activity.prompt)}</legend>
          ${Object.entries(activity.options).map(([value,label]) => `<label class="option"><input name="answer" type="radio" value="${value}" ${draft === value ? 'checked' : ''} required> ${html(label)}</label>`).join('')}
        </fieldset>` : `<label>${html(activity.prompt)}<input name="answer" type="number" step="any" inputmode="decimal" value="${html(draft)}" required></label>`}
        <button class="primary" type="submit">Check my reasoning</button>
        <p class="feedback" role="status">${previous?.variant === index ? studioStateLabel[previous.state]+'. Next review '+previous.due+'.' : ''}</p>
      </form>
      <details data-studio-hint="${key}" data-variant="${index}"><summary>I need a hint</summary><p>${html(topic.hint)}</p></details>
    </section>
    <div class="actions">${index ? link('Review the worked example','studio/'+key,'secondary') :
      link('Try a different case','studio/'+key+'/transfer','secondary')}
    ${next ? link('Next topic','studio/'+track+'/'+next.id,'secondary') : ''}${link('Open revision','revision','secondary')}</div></div>`
}
