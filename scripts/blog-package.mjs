import {join,relative} from 'node:path'
import {execFileSync} from 'node:child_process'
import {readFile, readdir, lstat} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {readPost, firstPost} from './blog-meta.mjs'

export async function addBlog(files) {
  const root = execFileSync(process.execPath,['scripts/blog-preview.mjs','--release'],{encoding:'utf8'}).trim()
  const allowed = ['blog.css','reading.js','sitemap.xml']
  for (const prefix of ['', 'en/']) {
    allowed.push(prefix+'index.html',prefix+'blog/index.html',prefix+'blog/rss.xml',
      prefix+'blog/'+firstPost+'/index.html')
  }
  for (const lang of ['ru','en']) {
    const raw = await readFile('content/blog/'+firstPost+'/'+lang+'.md','utf8')
    for (const invalid of [
      raw.replace('status: published','status: draft'),
      raw.replace(/^published_at: .+$/m,'published_at: "2999-01-01T00:00:00Z"'),
      raw.replace(/^author: .+$/m,'author: null')
    ]) assert.throws(()=>readPost(invalid,lang,firstPost,true))
    assert.throws(()=>readPost(raw,lang==='ru'?'en':'ru',firstPost,true))
    allowed.push('blog/'+firstPost+'/'+lang+'.png')
  }
  const actual = await readdir(root,{recursive:true,withFileTypes:true})
  assert.deepEqual(actual.filter(e=>!e.isDirectory()).map(e=>relative(root,join(e.parentPath,e.name))).sort(),allowed.sort())
  for(const name of allowed) {
    const file = root+'/'+name
    assert((await lstat(file)).isFile())
    const bytes = await readFile(file)
    if (name.endsWith('.png')) {
      assert.equal(bytes.readUInt32BE(16),1200)
      assert.equal(bytes.readUInt32BE(20),630)
    } else {
      assert.doesNotMatch(bytes.toString(),/noindex|Черновик<|>Draft<|localhost|127\.0\.0\.1|\/drafts\//i)
    }
    files.set('/'+name,bytes)
  }
}
