import assert from 'node:assert/strict'
import {published} from './blog-meta.mjs'
import {chromium} from 'playwright'
import {mkdir, readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const styleVersion = createHash('sha256').update(await readFile('public/style.css')).digest('hex').slice(0,12)

const release = process.argv.includes('--release')
const port = Number(process.env.PORT || 56814)
const origin = 'http://127.0.0.1:' + port
const out = release ? 'dist/publication-review' : 'dist/blog-review-' + port
await mkdir(out, {recursive:true})
const browser = await chromium.launch()
const errors = []
try {
  for (const width of [320,390,768,1024,1440]) {
    const page = await browser.newPage({viewport:{width,height:900}})
    page.setDefaultTimeout(4000)
    page.on('pageerror', e => errors.push(e.message))
    page.on('response', r => {if (!r.ok() && r.status() !== 304) errors.push(r.url())})
    async function check(lang, name) {
      await page.waitForLoadState('load')
      const guide = page.locator('header [data-guide]')
      assert.equal(await guide.getAttribute('href'), 'https://docs.mcphere.ru/'+lang+'/')
      assert.equal(await guide.locator('svg[aria-hidden="true"]').count(), 1)
      assert.equal(await guide.isVisible(), width > 950)
      if (width > 950) {
        const label = lang === 'ru' ? 'Документация' : 'Documentation'
        assert.equal(await page.getByRole('link',{name:label,exact:true}).and(guide).count(), 1)
        const text = await guide.locator('span').boundingBox()
        const icon = await guide.locator('svg').boundingBox()
        assert(icon.x > text.x + text.width && Math.abs(icon.y + icon.height/2 - text.y - text.height/2) < 1)
      }
      assert.equal(await page.locator('html').getAttribute('lang'), lang)
      assert.equal(await page.locator('link[href^="/style.css"]').getAttribute('href'), '/style.css?v='+styleVersion)
      assert.equal(await page.locator('.footer-contacts').evaluate(el => getComputedStyle(el).display), 'flex')
      assert.deepEqual(await page.locator('.footer-contacts a').evaluateAll(links => links.map(a => [a.textContent, a.href])),
        ['hello', 'support', 'security'].map(name => [name+'@mcphere.ru', 'mailto:'+name+'@mcphere.ru']))
      assert.deepEqual(await page.locator('.footer-legal a').allTextContents(),
        ['© 2027 MCPHere', 'Apache License 2.0', lang === 'ru' ? 'Безопасность' : 'Security'])
      if (!release) assert.match(await page.locator('meta[name=robots]').getAttribute('content'), /noindex/)
      else {
        const path = new URL(page.url()).pathname
        assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://mcphere.ru'+path)
        assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), 'https://mcphere.ru'+path)
        assert.equal(await page.locator('meta[name="twitter:card"]').getAttribute('content'),'summary_large_image')
        if (name!=='home') {
          const image = await page.locator('meta[property="og:image"]').getAttribute('content')
          const slug = name==='blog' ? published[0] : path.split('/').at(-2)
          assert.equal(image,'https://mcphere.ru/blog/'+slug+'/'+lang+'.png')
          assert.equal(await page.locator('time').count(),name==='blog'?published.length:1)
          assert.equal(await page.locator('link[hreflang]').count(),2)
        }
        if(width===320 && name==='home') {
          for (const route of ['/sitemap.xml', ...(lang==='ru'?['/blog/rss.xml']:['/en/blog/rss.xml'])]) {
            const response = await page.request.get(origin+route)
            assert(response.ok())
            const xml = await response.text()
            assert(await page.evaluate(text => !new DOMParser().parseFromString(text,'application/xml').querySelector('parsererror'),xml))
            for (const slug of published) assert(xml.includes('/blog/'+slug+'/'))
          }
        }
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url()+' '+width)
      assert(await page.evaluate(() => Array.from(document.images).every(i => i.naturalWidth)))
      if ([390,1440].includes(width)) {
        const path = out+'/'+lang+'-'+name+'-'+width+'.png'
        if(name==='home') await page.locator('.recent').screenshot({path})
        else await page.screenshot({path,fullPage:name==='blog'})
      }
    }
    for (const lang of ['ru','en']) {
      const base = origin+(lang==='ru'?'/':'/en/')
      await page.goto(base)
      await check(lang,'home')
      const homePost = await page.locator('.recent .post').getAttribute('href')
      await page.locator('.journal').press('Enter')
      await page.waitForURL(base+'blog/')
      await check(lang,'blog')
      const cards = page.locator('.post')
      assert.equal(await cards.first().getAttribute('href'), homePost)
      if(release) assert.deepEqual(await cards.evaluateAll(nodes=>nodes.map(a=>a.href)),
        published.map(slug=>base+'blog/'+slug+'/'))
      for(let index=0;index<(release ? published.length : 1);index++){
      if(index) await page.goto(base+'blog/')
      const post = cards.nth(index)
      await post.press('Enter')
      await page.waitForURL(base+'blog/*/')
      await check(lang,index?'article-'+index:'article')
      if (lang==='ru' && page.url().endsWith('/blog/why-mcphere/')) {
        const vc = page.locator('.lead .wrap > .elsewhere a', {hasText:'VC.ru'})
        assert.equal(await vc.count(),1)
        const gap=await page.locator('.lead .elsewhere').evaluate(el=>
          el.closest('.lead').getBoundingClientRect().bottom-el.getBoundingClientRect().bottom)
        assert.ok(gap>=19 && gap<=22, 'Platform links should sit near the hero bottom')
        assert.match(await vc.getAttribute('href'), /^https:\/\/vc\.ru\/letenkov\/3368774-/)
        assert.equal(await vc.evaluate(a=>getComputedStyle(a).textDecorationLine),'underline')
      }
      const desktop = width>980
      if(!desktop) await page.locator('summary').press('Enter')
      await page.locator(desktop?'.toc a':'.contents a').first().press('Enter')
      await page.waitForURL('**/#section-1')
      if(desktop) await page.locator('.toc [aria-current="location"][href="#section-1"]').waitFor()
      await page.locator('#lang').press('Enter')
      await page.waitForURL(origin+(lang==='ru'?'/en/':'/')+'blog/'+(release?published[index]:'*')+'/')
      assert.equal(await page.locator('html').getAttribute('lang'), lang==='ru'?'en':'ru')
      }
    }
    await page.close()
    console.log(width,'RU/EN passed')
  }
  // Render review-only social cards without changing the article or the public export.
  if (!release) for (const lang of ['ru','en']) {
    const page = await browser.newPage({viewport:{width:1200,height:630}})
    await page.goto(origin+(lang==='ru'?'/':'/en/')+'blog/')
    await page.locator('.post').click()
    await page.locator('.lead').waitFor()
    await page.addStyleTag({content:`
      html{scrollbar-gutter:auto}
      header{position:absolute;top:44px;left:64px;z-index:1;border:0!important}
      nav .brand{font-size:36px;gap:14px}
      .brand img{width:50px;height:50px}
      nav a:not(.brand),.back,.meta,.lead p,.story,footer{display:none!important}
      .lead .wrap{height:630px;width:1080px;grid-template-columns:55% 45%;gap:0;padding:60px 0 0}
      .lead h1{font-size:62px;line-height:1.12;letter-spacing:-.04em}
      .lead:after{content:"mcphere.ru/blog";position:absolute;bottom:48px;left:64px;color:var(--button);font-size:26px;font-weight:600}
    `})
    await page.screenshot({path:out+'/'+lang+'-cover.png'})
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
