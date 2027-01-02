import {parse} from 'yaml'
import {strict as assert} from 'node:assert'
import MarkdownIt from 'markdown-it'

const escape = new MarkdownIt().utils.escapeHtml
const origin = 'https://mcphere.ru'
export const firstPost = 'why-mcphere'
// Newest first. Only these reviewed bilingual pairs may enter the public export.
export const published = ['bilingual-search', 'connection-profiles', 'verified-permissions', firstPost]
assert.equal(new Set(published).size, published.length)

export function readPost(raw, lang, slug, release) {
  const [,meta,body] = raw.match(/^---\n([\s\S]+?)\n---\n([\s\S]+)$/)
  const data = parse(meta)
  assert.equal(data.lang, lang)
  assert.equal(data.slug, slug)
  assert.equal(data.status, release ? 'published' : 'draft')
  if (release) {
    assert(published.includes(slug))
    for (const key of ['title','description','author','cover_alt','category','published_at'])
      assert(typeof data[key] === 'string' && data[key].trim(), key)
    assert(data.tags?.length && body.trim().startsWith('# '+data.title+'\n'))
    assert.equal(data.cover, '/blog/'+slug+'/'+lang+'.png')
    assert(data.published_at.endsWith('Z') && Date.parse(data.published_at) <= Date.now())
  }
  return {data,body}
}

export function blogHead(data, path, article) {
  const en = data.lang === 'en'
  const title = escape(article ? data.title : en ? 'MCPHere Blog' : 'Блог MCPHere')
  const description = escape(article ? data.description : en
    ? 'How we test MCP servers and build the catalog.'
    : 'Как мы проверяем MCP-серверы и разрабатываем каталог.')
  const ruPath = path.replace(/^\/en\//, '/')
  const tags = {
    'og:title':title, 'og:description':description, 'og:url':origin+path,
    'og:type':article?'article':'website', 'og:site_name':'MCPHere',
    'og:locale':en?'en_US':'ru_RU', 'og:image':origin+data.cover,
    'og:image:type':'image/png', 'og:image:width':1200, 'og:image:height':630,
    'og:image:alt':escape(data.cover_alt)
  }
  if (article) tags['article:published_time'] = data.published_at
  return [
    '<meta name="description" content="'+description+'">',
    '<link rel="canonical" href="'+origin+path+'">',
    '<link rel="alternate" hreflang="ru" href="'+origin+ruPath+'">',
    '<link rel="alternate" hreflang="en" href="'+origin+'/en'+ruPath+'">',
    '<meta name="twitter:card" content="summary_large_image">',
    ...Object.entries(tags).map(([k,v])=>'<meta property="'+k+'" content="'+v+'">'),
    ...['title','description','image','image:alt'].map(k=>'<meta name="twitter:'+k+'" content="'+tags['og:'+k]+'">')
  ].join('\n')
}

export function rss(base, posts) {
  const blog = origin+base+'blog/'
  const lang = posts[0].lang
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${lang==='ru'?'Блог MCPHere':'MCPHere Blog'}</title>
<link>${blog}</link><language>${lang}</language>
<description>MCPHere OSS</description>
${posts.map(data => {
  const url = blog+data.slug+'/'
  return `<item><title>${escape(data.title)}</title><link>${url}</link><guid>${url}</guid>
<description>${escape(data.description)}</description>
<pubDate>${new Date(data.published_at).toUTCString()}</pubDate></item>`
}).join('\n')}
</channel></rss>`
}
export function sitemap() {
  const urls = ['/','/en/'].flatMap(base=>[base,base+'blog/',...published.map(slug=>base+'blog/'+slug+'/')])
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
    urls.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('\n')+'</urlset>'
}
