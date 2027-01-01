import {addBlog} from './blog-package.mjs'
import {dirname} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { lstat, mkdir, mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { chromium } from 'playwright'

const expected = [
  'index.html', 'en/index.html', 'app.js', 'style.css', 'stack.svg', 'mark.svg',
  'apple-touch-icon.png', 'favicon.ico', 'product-en.png', 'product-ru.png', 'robots.txt'
]
const types = { txt: 'text/plain; charset=utf-8', html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css',
  xml: 'application/xml; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', ico: 'image/x-icon' }
const files = new Map()
const digest = createHash('sha256')
assert((await lstat('public')).isDirectory())
assert((await lstat('public/en')).isDirectory())
assert.deepEqual((await readdir('public', {recursive:true})).sort(), ['en', ...expected].sort())
for (const name of expected.sort()) {
  const path = 'public/' + name
  const file = await lstat(path)
  assert(file.isFile() && file.nlink === 1 && file.size > 0, path)
  const data = await readFile(path)
  files.set('/' + name, data)
}
await addBlog(files)
for (const [url, data] of [...files].sort(([a],[b])=>a<b?-1:a>b?1:0)) {
  const name = url.slice(1)
  digest.update(name + '\0').update(createHash('sha256').update(data).digest())
}
console.log('Public files SHA-256:', digest.digest('hex'))
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname.replace(/\/$/, '/index.html')
  const data = files.get(path)
  if (!data) return res.writeHead(404).end()
  res.writeHead(200, {'Content-Type': types[path.split('.').at(-1)]}).end(data)
})
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
const external = new Set()
const errors = []
let browser
try {
  const result = await promisify(execFile)(process.execPath, ['scripts/check-blog-preview.mjs','--release'], {
    env: {...process.env,PORT:String(server.address().port)}
  })
  console.log(result.stdout)
  browser = await chromium.launch()
  for (const width of [320, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({viewport: {width, height: 900}})
    page.setDefaultTimeout(5000)
    page.on('pageerror', err => errors.push(err.message))
    page.on('response', r => { if (!r.ok()) errors.push(r.url()) })
    for (const lang of ['ru', 'en']) {
      const path = lang === 'ru' ? '/' : '/en/'
      await page.goto(origin + path)
      assert.equal(await page.locator('html').getAttribute('lang'), lang)
      assert.equal(await page.locator('[data-release]').getAttribute('href'),
        'https://github.com/mcphere-hq/mcphere/releases/tag/v0.3.0')
      assert.equal(await page.locator('[data-release]').innerText(), 'v0.3')
      assert.equal(await page.locator('[data-install]').getAttribute('href'),
        'https://docs.mcphere.ru/' + lang + '/oss/0.3/installation/')
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const table = page.locator('#editions table')
      assert.equal(await table.locator('thead th').count(), 4)
      assert.equal(await table.locator('tbody th[scope="row"]').count(), 8)
      assert.equal(await table.locator('tbody td').count(), 24)
      const names = await table.locator('thead th').evaluateAll(cells => cells.slice(1).map(c => c.firstChild.textContent))
      assert.deepEqual(names, lang === 'ru' ? ['Открытая', 'Облачная', 'Корпоративная'] : ['OSS', 'Cloud', 'Enterprise'])
      const planned = lang === 'ru' ? 'В планах' : 'Planned'
      assert.deepEqual(await table.locator('thead span').allTextContents(),
        [lang === 'ru' ? 'Доступна' : 'Available', planned, planned])
      assert(await table.locator('th,td').evaluateAll(cells => cells.every(c => c.scrollWidth <= c.clientWidth + 1)))
      const links = await page.locator('a').evaluateAll(nodes => nodes.map(a => a.href))
      const contacts = ['hello', 'support', 'security'].map(name => 'mailto:'+name+'@mcphere.ru')
      assert.deepEqual(links.filter(link => link.startsWith('mailto:')), contacts)
      for (const link of links) {
        if (contacts.includes(link)) continue
        const url = new URL(link)
        if (url.origin !== origin) {
          assert(['https://docs.mcphere.ru','https://github.com'].includes(url.origin), link)
          external.add(link)
        } else {
          if (url.hash) assert.equal(await page.locator(url.hash).count(), 1)
          assert(files.has(url.pathname.replace(/\/$/, '/index.html')), link)
        }
      }
      const icons = await page.locator('link[rel="icon"],link[rel="apple-touch-icon"]').evaluateAll(
        nodes => nodes.map(a => a.href))
      assert.deepEqual(icons, ['favicon.ico','mark.svg','apple-touch-icon.png'].map(f => origin+'/'+f))
      if (width === 320) {
        for (const url of icons) assert.equal((await page.request.get(url)).status(), 200)
        const image = new URL(await page.locator('meta[property="og:image"]').getAttribute('content'))
        assert.deepEqual(await page.evaluate(async src => {
          const img = new Image()
          img.src = src
          await img.decode()
          return [img.width, img.height]
        }, image.pathname), [1200, 630])
      }
      if ([390,1440].includes(width)) {
        await mkdir('dist', {recursive:true})
        await page.screenshot({path:'dist/' + lang + '-' + width + '.png', fullPage:true})
      }
      const toggle = page.getByRole('switch')
      for (let i=0; i<12 && !await toggle.evaluate(el => el === document.activeElement); i++) {
        await page.keyboard.press('Tab')
      }
      assert(await toggle.evaluate(el => el.matches(':focus-visible')))
      for (const key of ['Space','Enter']) {
        await page.keyboard.press(key)
        const active = key === 'Space'
        assert.equal(await toggle.getAttribute('aria-checked'), String(active))
        assert.equal(await page.locator('#write').isHidden(), active)
        assert.equal(await page.locator('#reason').isVisible(), active)
        assert.equal(await page.locator('article:visible').count(), active ? 1 : 2)
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      }
      await page.locator('.start').press('Enter')
      await page.waitForURL(origin + path + '#compare')
      const other = lang === 'ru' ? '/en/' : '/'
      await page.waitForFunction(() => document.querySelector('#lang').hash === '#compare')
      await page.locator('#lang').press('Enter')
      await page.waitForURL(origin + other + '#compare')
      await page.reload()
      assert.equal(await page.locator('html').getAttribute('lang'), lang === 'ru' ? 'en' : 'ru')
    }
    await page.close()
    console.log(width, 'RU/EN passed')
  }
  const page = await browser.newPage()
  await page.goto(origin + '/?lang=en&ref=example#compare')
  await page.waitForURL(origin + '/en/?ref=example#compare', {timeout:5000})
  assert.deepEqual(errors, [])
  if (process.env.CHECK_EXTERNAL === '1') {
    for (const url of external) {
      const response = await page.request.get(url, {timeout:15000})
      // GitHub sometimes rate-limits the HTML file viewer on hosted runners.
      const file = url.match(/^https:\/\/github\.com\/mcphere-hq\/mcphere\/blob\/main\/(LICENSE|SECURITY\.md)$/)?.[1]
      if (response.status() === 429 && file) {
        const source = await page.request.get('https://raw.githubusercontent.com/mcphere-hq/mcphere/main/' + file, {timeout:15000})
        assert.equal(source.status(), 200, url)
        assert.match(await source.text(), file === 'LICENSE' ? /Apache License\s+Version 2\.0/ : /Report privately/i)
        console.log('Verified source after GitHub HTTP 429', url)
        continue
      }
      assert.equal(response.status(), 200, url)
      assert.match(await response.text(), /MCPHere/i)
      console.log(response.status(), url)
    }
  }
} finally {
  await browser?.close()
  server.close()
}

// Export only the bytes served to the browser tests, never the source tree.
if (process.argv.includes('--export')) {
  const output = await mkdtemp('dist/site-')

  for (const [path, data] of files) {
    await mkdir(dirname(output + path), {recursive:true})
    await writeFile(output + path, data, {flag: 'wx'})
  }
  console.log('Static site exported to', output)
}
