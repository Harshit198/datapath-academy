import {showRecovery} from './recovery.js'

const root = document.querySelector('#app')
try {
  await import('./app.js?v=workshops-on-home')
  await import('./site-feedback.js?v=workshops-on-home').catch(() => {
    // Feedback is independent of the learning workspace.
  })
} catch {
  showRecovery(root,() => location.reload())
  root.querySelector('a').addEventListener('click',event => {
    event.preventDefault()
    location.replace(location.pathname+location.search)
  })
}
