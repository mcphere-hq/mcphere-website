const meter = document.querySelector('.meter')
if (meter) {
  const sections = [...document.querySelectorAll('.prose h2[id]')]
  const items = document.querySelectorAll('.toc a')
  function updateReadingPosition() {
    const range = document.documentElement.scrollHeight - innerHeight
    const ratio = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0
    meter.style.transform = 'scaleX(' + ratio + ')'
    const active = ratio >= .999 ? sections.length - 1 :
      sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .25)
    items.forEach((item, index) => {
      if (index === active) item.setAttribute('aria-current', 'location')
      else item.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll', updateReadingPosition, {passive:true})
  addEventListener('resize', updateReadingPosition)
  addEventListener('pageshow', updateReadingPosition)
  updateReadingPosition()
}
