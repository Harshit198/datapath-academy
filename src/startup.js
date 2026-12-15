import {showRecovery} from './recovery.js'

const root = document.querySelector('#app')
try {
  await import('./app.js?v=interactive-foundations')
  await import('./site-feedback.js?v=interactive-foundations').catch(() => {
    // Feedback is independent of the learning workspace.
  })
} catch {
  showRecovery(root,() => location.reload())
  root.querySelector('a').addEventListener('click',event => {
    event.preventDefault()
    location.replace(location.pathname+location.search)
  })
}
