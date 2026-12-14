export function showRecovery(root,onRetry) {
  root.innerHTML = `<main id="main" class="startup card" tabindex="-1">
    <h1>We couldn’t open this page</h1>
    <p>Your saved progress is still in this browser. Try opening the page again.</p>
    <div class="actions"><button class="primary" type="button">Try again</button>
      <a class="secondary" href="#dashboard">Go to Home</a></div>
  </main>`
  root.querySelector('button').addEventListener('click',onRetry)
  root.querySelector('main').focus()
}
