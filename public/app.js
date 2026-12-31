const toggle = document.querySelector('#toggle')
toggle.onclick = () => {
  const active = toggle.getAttribute('aria-checked') !== 'true'
  toggle.setAttribute('aria-checked', String(active))
  document.querySelector('#write').hidden = active
  document.querySelector('#reason').hidden = !active
}

const lang = document.querySelector('#lang')
const copy = document.querySelectorAll('[data-en]')
copy.forEach(el => { el.dataset.ru = el.textContent })
function setLanguage(en) {
  const locale = en ? 'en' : 'ru'
  document.documentElement.lang = locale
  document.title = en ? 'MCPHere — MCP server catalog' : 'MCPHere — Каталог MCP-серверов'
  lang.lang = en ? 'ru' : 'en'
  lang.textContent = lang.lang.toUpperCase()
  copy.forEach(el => { el.textContent = el.dataset[locale] })
  const base = 'https://github.com/mcphere-hq/mcphere/blob/main/'
  document.querySelectorAll('[data-guide]').forEach(el => {
    el.href = base + (en ? 'README.md' : 'README.ru.md')
  })
  document.querySelector('[data-install]').href = base + 'docs/' + locale + '/oss/installation.md'
}
const params = new URLSearchParams(location.search)
function updateURL() {
  const query = params.toString()
  history.replaceState(null, '', location.pathname + (query ? '?' + query : '') + location.hash)
}
setLanguage(params.get('lang') === 'en')
lang.onclick = () => {
  const en = lang.lang === 'en'
  setLanguage(en)
  if (en) params.set('lang', 'en')
  else params.delete('lang')
  updateURL()
}

const palette = document.querySelector('#palette')
const choices = [...palette.querySelectorAll('button')]
function preview(color) {
  document.documentElement.dataset.color = color
  document.querySelector('.hero img').src = 'stack.svg#' + color
  choices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.theme === color)))
}
if (choices.some(button => button.dataset.theme === params.get('theme'))) {
  palette.hidden = false
  preview(params.get('theme'))
  choices.forEach(button => {
    button.onclick = () => {
      params.set('theme', button.dataset.theme)
      preview(button.dataset.theme)
      updateURL()
    }
  })
}
