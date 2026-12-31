const toggle = document.querySelector('#toggle')
toggle.onclick = () => {
  const active = toggle.getAttribute('aria-checked') !== 'true'
  toggle.setAttribute('aria-checked', String(active))
  document.querySelector('#write').hidden = active
  document.querySelector('#reason').hidden = !active
}

const params = new URLSearchParams(location.search)
if (params.has('lang')) {
  const destination = new URL(params.get('lang') === 'en' ? '/en/' : '/', location.origin)
  params.delete('lang')
  destination.search = params.toString()
  destination.hash = location.hash
  location.replace(destination)
}

const languageLink = document.querySelector('#lang')
function syncLanguageLink() {
  const target = new URL(languageLink.href)
  target.search = params.toString()
  target.hash = location.hash
  languageLink.href = target.href
}
syncLanguageLink()
window.addEventListener('hashchange', syncLanguageLink)
languageLink.addEventListener('click', syncLanguageLink)

const palette = document.querySelector('#palette')
const choices = [...palette.querySelectorAll('button')]
function preview(color) {
  document.documentElement.dataset.color = color
  document.querySelector('.hero img').src = '/stack.svg#' + color
  choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === color)))
}
if (choices.some(button => button.dataset.theme === params.get('theme'))) {
  palette.hidden = false
  preview(params.get('theme'))
  choices.forEach(button => {
    button.onclick = () => {
      params.set('theme', button.dataset.theme)
      preview(button.dataset.theme)
      history.replaceState(null, '', location.pathname + '?' + params + location.hash)
      syncLanguageLink()
    }
  })
}
