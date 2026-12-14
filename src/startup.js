import {showRecovery} from './recovery.js'

const root = document.querySelector('#app')
try {
  await import('./app.js?v=academy-refresh')
  await import('./site-feedback.js?v=academy-refresh').catch(() => {
    // Feedback is independent of the learning workspace.
  })
} catch {
  showRecovery(root,() => location.reload())
  root.querySelector('a').addEventListener('click',event => {
    event.preventDefault()
    location.replace(location.pathname+location.search)
  })
}
