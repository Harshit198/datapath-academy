const trigger = document.querySelector('#feedback-open')
const dialog = document.querySelector('#site-feedback')
const content = document.querySelector('#feedback-body')
const destination = document.querySelector('meta[name="datapath-feedback"]')?.content?.trim()

const endpoint = document.querySelector('meta[name="datapath-feedback-endpoint"]')?.content

if (endpoint) {
  const form = document.createElement('form')
  form.innerHTML = `<label for="feedback-message">What worked, or where did you get stuck?</label>
    <p id="feedback-hint">You can leave feedback anonymously. Please avoid personal details.</p>
    <textarea id="feedback-message" name="message" aria-describedby="feedback-hint" maxlength="1500" required></textarea>
    <div hidden><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
    <button type="submit" class="primary">Send feedback</button>
    <p role="status"></p>`
  const button = form.querySelector('button')
  const status = form.querySelector('[role="status"]')
  form.addEventListener('submit',async event => {
    event.preventDefault()
    if (button.disabled) return
    button.disabled = true
    form.setAttribute('aria-busy','true')
    status.textContent = 'Sending…'
    try {
      const response = await fetch(endpoint,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify(Object.fromEntries(new FormData(form))),
        signal:AbortSignal.timeout(12000)
      })
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Feedback was not saved.')
      form.reset()
      status.textContent = 'Thanks! Your feedback was sent.'
    } catch {
      status.textContent = 'We couldn’t confirm delivery. Please try again.'
    } finally {
      button.disabled = false
      form.removeAttribute('aria-busy')
    }
  })
  content.append(form)
  trigger.hidden = false
  trigger.addEventListener('click',() => dialog.showModal())
} else if (destination) {
  let rendered = false
  const link = document.createElement('a')
  if (/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(destination)) {
    const instructions = document.createElement('p')
    instructions.textContent = 'Tell us what worked, where you got stuck, or what would make the course easier to use.'
    link.href = 'mailto:'+destination+'?subject='+encodeURIComponent('DataPath Academy feedback')
    link.textContent = 'Open email app'
    content.append(instructions,link)
    rendered = true
  } else if (/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform(?:\?|$)/.test(destination)) {
    const url = new URL(destination)
    link.href = url.href
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.textContent = 'Open form in a new tab'
    let frame
    trigger.addEventListener('click',() => {
      if (frame) return
      url.searchParams.set('embedded','true')
      frame = document.createElement('iframe')
      frame.title = 'Learner feedback form'
      frame.src = url.href
      content.prepend(frame)
    })
    content.append(link)
    rendered = true
  }
  if (rendered) {
    trigger.hidden = false
    trigger.addEventListener('click',() => dialog.showModal())
  }
}
