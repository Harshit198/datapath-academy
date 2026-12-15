import {demoOrders,transferOrders,workshop,workshopModes} from './workshop.js'

const formulas = ['addition','sum','sumif','countif']
const money = value => '₹'+value

export function renderWorkshop({id,pref,progress,html,link,heading,readDraft,table}) {
  const evidence = progress.workshop
  const mode = pref.modes.excel || 'scratch'
  const hasReport = progress.journeyWork[1]?.source.startsWith('Paid sales:') === true
  const shown = workshop.find(item => item.id === id)
  const modeIds = mode === 'practice' ? ['report','change','handoff','transfer'] :
    mode === 'quick' ? ['cell','sumif','average','report','change','transfer'] : workshop.map(item => item.id)
  const next = modeIds.find(key => key === 'report' ? !hasReport : !evidence[key] || evidence[key].failed) || 'transfer'
  const status = item => item.id === 'report' ? (hasReport ? 'Report built' : 'Available') :
    evidence[item.id]?.failed ? 'Revisit' :
      evidence[item.id] ? item.id === 'handoff' ? 'Notes saved' : item.id === 'transfer' && !evidence[item.id].assisted ? 'Transfer verified' : 'Practised' : ''
  if (!shown) {
    return `<div class="reading">${heading('Store sales workshop','Start with three orders. Finish by making a report for a different store.')}
      <section class="card lesson-content"><h2>Choose how much guidance you want</h2>
      <form id="learning-mode" data-tool="excel"><label>Learning mode<select name="mode">${Object.entries(workshopModes).map(([key,label]) =>
        `<option value="${key}" ${key === mode ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
        <button type="submit" class="secondary">Save learning mode</button></form>
      <div class="actions">${link('Continue workshop','workshop/'+next)}${link('Open the store report directly','journey/1','secondary')}</div></section>
      <section><h2>Your activities</h2><ol class="workshop-list">${workshop.map(item =>
        `<li>${link(html(item.title),'workshop/'+item.id,'text-link')} <small>${item.minutes} min${status(item) ? ' · '+status(item) : modeIds.includes(item.id) ? '' : ' · Extra practice'}</small></li>`).join('')}</ol></section></div>`
  }
  const index = workshop.indexOf(shown)
  const nextLink = workshop[index+1]?.id
  const item = shown
  const needs = item.requires.filter(key => key === 'report' ? !hasReport : !evidence[key] || evidence[key].failed)
  const saved = evidence[id]
  const explanation = pref.language === 'hi-Latn' ? item.hinglish : item.explain
  const amount = readDraft('workshop-addition-value') ?? 100
  const sample = [['Order','Status','Amount (₹)'],...demoOrders]
  if (id === 'addition') sample[1] = [101,'Paid',amount]
  const answer = field => html(readDraft('workshop-'+id+'-'+field) ?? '')
  const field = (name,label,type='text') => `<label>${label}<input name="${name}" type="${type}" ${type === 'number' ? 'inputmode="decimal" step="any"' : ''} maxlength="240" value="${answer(name)}" required></label>`
  let task
  if (id === 'paid') {
    task = `<fieldset><legend>Select the orders that belong in the collection report</legend>
      ${demoOrders.map(([order,orderStatus,amount]) => `<label class="option"><input type="checkbox" name="paid" value="${order}"> Order ${order} · ${orderStatus} · ${money(amount)}</label>`).join('')}</fieldset>`
  } else if (id === 'cell') {
    task = `<fieldset><legend>Which cell contains the status for order 102?</legend>
      <div class="case-data"><table><thead><tr><th scope="col">Row</th><th scope="col">A · Order</th><th scope="col">B · Status</th><th scope="col">C · Amount</th></tr></thead>
      <tbody>${demoOrders.map((row,i) => `<tr><th scope="row">${i+2}</th>${row.map((value,j) => {
        const cell = 'ABC'[j]+(i+2)
        return `<td><label class="option"><input type="radio" name="cell" value="${cell}" required><span>${html(value)} <small>${cell}</small></span></label></td>`
      }).join('')}</tr>`).join('')}</tbody></table></div></fieldset>`
  } else if (formulas.includes(id)) {
    task = `${id === 'addition' ? `<label>Try another amount in C2 <input type="number" name="value" min="0" max="100000" step="1" value="${html(amount)}" required></label>
      <p>C2 + C4: <output id="workshop-live-sum">${money(Number(amount)+300)}</output></p>` : ''}
      ${id === 'sumif' ? `<div class="formula-map"><label>Status range<select name="statusRange"><option>B2:B4</option><option>C2:C4</option></select></label>
        <label>Condition<select name="criterion"><option>Paid</option><option>Cancelled</option></select></label>
        <label>Amount range<select name="amountRange"><option>C2:C4</option><option>B2:B4</option></select></label></div>
        <button type="button" class="secondary" data-action="workshop-build-formula">Build from these arguments</button>` : ''}
      ${field('formula','Your formula')}`
  } else if (id === 'condition') {
    task = '<fieldset><legend>A ₹200 order is still pending. Should it count in today’s collection?</legend><label class="option"><input type="radio" name="condition" value="yes" required> Include it now</label><label class="option"><input type="radio" name="condition" value="no" required> Wait until it is paid</label></fieldset>'
  } else if (id === 'average') {
    task = `${field('average','Average order value for ₹400 across 2 paid orders','number')}
      <label class="option"><input name="zero" type="checkbox" value="unavailable"> With zero paid orders, report the average as unavailable.</label>`
  } else if (id === 'report') {
    task = `<p>${hasReport ? 'Your report is saved. You can reopen it or continue to the changed order.' : 'The report opens in a dedicated editable workbench. Your formulas and notes are saved as you type.'}</p>
      ${link(hasReport ? 'Review your report' : 'Open the Day 1 report','journey/1')}`
  } else if (id === 'change') {
    task = `${field('sales','New paid sales in rupees','number')}${field('orders','New number of paid orders','number')}${field('average','New average paid order value','number')}`
  } else if (id === 'handoff') {
    task = `<label>Note to the owner<textarea name="note" rows="4" minlength="20" maxlength="1000" required placeholder="We collected… I included… Next I will check…">${html(readDraft('workshop-handoff-note') ?? saved?.note ?? '')}</textarea></label>`
  } else {
    task = `${table(transferOrders)}${field('sales','Formula for paid sales')}${field('orders','Formula for paid orders')}${field('average','Formula for average paid order')}`
  }
  return `<div class="reading workshop">${link('← Workshop activities','workshop','back-link')}
    ${heading(item.title,'Activity '+(index+1)+' of '+workshop.length+' · about '+item.minutes+' min')}
    <section class="card lesson-content"><h2>Your goal</h2><p>${html(explanation)}</p>
      ${needs.length ? `<details><summary>Skills you can review first</summary><ul>${needs.map(key =>
        `<li>${link(html(workshop.find(item => item.id === key).title),'workshop/'+key,'text-link')}</li>`).join('')}</ul></details>` : ''}
      ${['paid','addition','sum','sumif','countif'].includes(id) ? table(sample) : ''}
    </section>
    <section class="card lesson-content"><h2>${id === 'report' ? 'Your report' : 'Try it'}</h2>
      ${id === 'report' ? task : `<form id="workshop-task" data-mission="${id}">
        ${task}
        <button class="primary" type="submit">${id === 'handoff' ? 'Save my handoff' : id === 'transfer' ? 'Run transfer check' : 'Check my work'}</button>
        <p id="lab-status" class="feedback" role="status">${saved && !saved.failed ? 'Previous work saved.' : ''}</p><pre id="lab-output" hidden></pre>
      </form>`}
      <details class="workshop-help" data-mission="${id}"><summary>I need help understanding this</summary>
        <p lang="hi-Latn">${html(item.hinglish)}</p>
        <details><summary>Give me a small hint</summary><p>${html(item.hint)}</p></details>
        <details><summary>Show the worked answer</summary><p>${html(item.solution)}</p></details>
      </details>
    </section>
    <div class="actions">${nextLink ? link('Next activity','workshop/'+nextLink,'secondary') : ''}
      ${link('Save and exit','workshop','secondary')}</div></div>`
}
