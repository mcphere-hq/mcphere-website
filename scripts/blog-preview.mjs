import {createHash} from 'node:crypto'
import {readFile, writeFile, mkdir, cp, mkdtemp, copyFile} from 'node:fs/promises'
import {spawn} from 'node:child_process'
import {readPost, firstPost, published, rss, sitemap, blogHead} from './blog-meta.mjs'
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import http from 'highlight.js/lib/languages/http'

hljs.registerLanguage('python',python)
hljs.registerLanguage('http',http)
const md=new MarkdownIt({html:false,highlight:(code,lang)=>hljs.getLanguage(lang)?hljs.highlight(code,{language:lang}).value:''})
const esc=md.utils.escapeHtml
const release = process.argv[2] === '--release'
const slugs = release ? published : [process.argv[2] || firstPost]
for (const slug of slugs)
if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw Error('Invalid slug')
await mkdir('dist',{recursive:true})
const root=await mkdtemp('dist/preview-')
if (!release) await cp('public',root,{recursive:true})
else await writeFile(root+'/sitemap.xml',sitemap())
for(const file of ['blog.css','reading.js',...(slugs.includes('verified-permissions') ? ['permissions.svg'] : [])])await copyFile('blog/'+file,root+'/'+file)
const cssVersion=createHash('sha256').update(await readFile(root+'/blog.css')).digest('hex').slice(0,12)
const blogStyle=`<link rel="stylesheet" href="/blog.css?v=${cssVersion}">`
const entries = {ru:[], en:[]}
for (const slug of slugs) {
const posts={}
for(const lang of ['ru','en']){
  const dir = release ? 'content/blog/' : 'drafts/'
  const raw = await readFile(dir+slug+'/'+lang+'.md','utf8')
  posts[lang] = readPost(raw, lang, slug, release)
}
if (release && posts.ru.data.published_at !== posts.en.data.published_at) throw Error('Mismatched publication dates')
for(const [lang,{data,body}] of Object.entries(posts)){
  const en=lang==='en', other=en?'ru':'en', base=en?'/en/':'/', alt=en?'/':'/en/'
  const blog=base+'blog/',link=blog+slug+'/', label=en?'Blog':'Блог'
  const home=await readFile('public'+base+'index.html','utf8')
  const nav=home.match(/<nav[\s\S]*?<\/nav>/)[0].replace('href="#home"','href="'+base+'"')
    .replace('href="#editions"','href="'+base+'#editions"')
    .replace('href="#compare"','href="'+base+'#compare"')
    .replace('<a id="lang"', '<a class="journal" aria-current="true" href="'+blog+'">'+label+'</a><a id="lang"')
  const title=esc(data.title), description=esc(data.description)
  const img=slug!=='verified-permissions'
    ? '<img width="580" height="460" src="/stack.svg" alt="">'
    : '<img width="510" height="340" src="/permissions.svg" alt="'+(en?'Checking read and write permissions':'Проверка прав чтения и записи')+'">'
  const category=!en && data.category==='Engineering'?'Инженерия':esc(data.category)
  const minutes=Math.ceil(body.trim().split(/\s+/).length/200)
  const stamp=release
    ? '<time datetime="'+data.published_at+'">'+new Date(data.published_at).toLocaleDateString(en?'en-US':'ru-RU',{dateStyle:'long',timeZone:'UTC'})+'</time>'
    : '<em>'+(en?'Draft':'Черновик')+'</em>'
  const feed=release ? '<link rel="alternate" type="application/rss+xml" href="https://mcphere.ru'+blog+'rss.xml">' : ''
  const robots='<meta name="robots" content="noindex,nofollow">'
  const meta=`<div class="meta"><strong>${category}</strong><span>${minutes} ${en?'min read':'мин чтения'}</span>${stamp}</div>`
  const doc=(path,heading,main)=>{
    const menu=nav.replace(/<a id="lang".*?<\/a>/,posts[other]?'<a id="lang" href="'+alt+path.slice(base.length)+'" lang="'+other+'">'+other.toUpperCase()+'</a>':'')
    return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      ${release ? blogHead(data,path,path===link) : robots}${feed}<title>${heading} · MCPHere</title>
      <link rel="icon" href="/mark.svg">${home.match(/<link rel="stylesheet" href="\/style\.css\?v=[a-f0-9]{12}">/)[0]}
      ${blogStyle}<script defer src="/reading.js"></script></head>
      <body class="journal-page" id="top"><header>${menu}</header><main>${main}</main>
      ${home.match(/<footer[\s\S]*?<\/footer>/)[0]}</body></html>`
  }
  const headings=[]
  const content=md.render(body.replace(/^\s*# [^\n]+\n/,'')).replace(/<h2>(.*?)<\/h2>/g,(_,name)=>{
    const id='section-'+(headings.length+1)
    headings.push('<a href="#'+id+'">'+name+'</a>')
    return '<h2 id="'+id+'">'+name+'</h2>'
  }).replaceAll('<table>','<div class="scroll" tabindex="0"><table>').replaceAll('</table>','</table></div>').replaceAll('<pre>','<pre tabindex="0">')
    .replace(/<p>(<a [^\n]+<\/a>)<\/p>\s*$/, (paragraph, links) =>
      links.includes('</a> · <a ') ? '<div class="resources">'+links.replaceAll('</a> · <a ', '</a><a ')+'</div>' : paragraph)
  const back=`<a class="back" href="${blog}">←  ${en?'All posts':'Все статьи'}</a>`
  const platforms=Object.entries(data.platforms || {}).map(([name,url])=>{
    if(new URL(url).protocol!=='https:') throw Error('Expected HTTPS platform link')
    return `<span>·&nbsp;<a href="${esc(url)}">${esc(name)}</a></span>`
  })
  const elsewhere=platforms.length
    ? `<p class="elsewhere">${en?'Read elsewhere':'Читать на других площадках'} ${platforms.join(' ')}</p>`
    : ''
  const hero=`<div class="meter"></div><div class="lead"><div class="wrap">
    <div>${back}${meta}<h1>${title}</h1><p>${description}</p></div>${img}${elsewhere}</div></div>`
  const contents=en?'In this article':'В этой статье'
  const links=headings.join('')
  const story=`<div class="story wrap"><div class="prose">
    <details class="contents"><summary>${contents}</summary>${links}</details>${content}
    <div class="end">${back}<a href="#top">${en?'Back to top':'Наверх'} ↑</a></div></div>
    <aside class="toc"><strong>${contents}</strong>${links}</aside></div>`
  const card=`<a class="post" href="${link}"><div class="art">${img}</div><div class="summary">
    ${meta}<h2>${title}</h2><p>${description}</p>
    <span class="read"><span class="read-label">${en?'Read article':'Читать статью'}</span><span aria-hidden="true">→</span></span></div></a>`
  await mkdir(root+link,{recursive:true})
  await writeFile(root+link+'index.html',doc(link,title,hero+story))
  if (release && !en) for(const locale of ['ru','en'])
    await copyFile('content/blog/'+slug+'/'+locale+'.png',root+link+locale+'.png')
  entries[lang].push({data,card,doc,blog,base,home,label,feed,robots,en})
}
}
for(const items of Object.values(entries)){
  const {card,doc,blog,base,home,label,feed,robots,en}=items[0]
  const list=`<div class="wrap listing"><h1>${label} MCPHere</h1>
    <p>${en?'How we test MCP servers and build the catalog.':'Как мы проверяем MCP-серверы и разрабатываем каталог.'}</p>${items.map(item=>item.card).join('')}</div>`
  if (release) await writeFile(root+blog+'rss.xml',rss(base,items.map(item=>item.data)))
  await writeFile(root+blog+'index.html',doc(blog,label,list))
  const preview=home.replace('</head>',(release ? feed : robots)+blogStyle+'</head>')
    .replace('<a id="lang"', '<a class="journal" href="'+blog+'">'+label+'</a><a id="lang"')
    .replace('</main>',`<section class="recent wrap"><div class="section-title">
      <h2>${en?'From the blog':'Из блога'}</h2><a href="${blog}">${en?'All posts':'Все статьи'} →</a></div>${card.replaceAll('h2>', 'h3>')}</section></main>`)
  await writeFile(root+base+'index.html',preview)
}
console.log(root)
if(!release && !process.argv.includes('--build-only')){
  const port=process.env.PORT||'56814'
  console.log('http://127.0.0.1:'+port+'/blog/'+slugs[0]+'/')
  const server=spawn('python3',['-m','http.server',port,'--bind','127.0.0.1','--directory',root],{stdio:'inherit'})
  for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.kill(signal))
  server.on('exit',code=>{process.exitCode=code||0})
}
