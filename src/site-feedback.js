const trigger = document.querySelector('#feedback-open')
const dialog = document.querySelector('#site-feedback')
const content = document.querySelector('#feedback-body')
const destination = document.querySelector('meta[name="datapath-feedback"]')?.content?.trim()

if (destination) {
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
