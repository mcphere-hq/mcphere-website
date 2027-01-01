"""Generate both static entry points, or verify them without writing files."""
from hashlib import sha256
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
template = (root / 'homepage.html').read_text()
origin = 'https://mcphere.ru/'
style_version = sha256((root / 'public/style.css').read_bytes()).hexdigest()[:12]


def render(lang):
    en = lang == 'en'
    url = origin + ('en/' if en else '')
    image = origin + f'product-{lang}.png'
    title = 'MCPHere — MCP server catalog' if en else 'MCPHere — Каталог MCP-серверов'
    description = ('Compare MCP server profiles and check read and write permissions before connecting your agent.'
                   if en else 'Сравните профили MCP-серверов и проверьте права на чтение и запись до подключения агента.')
    tags = {
        'description': description, 'og:type': 'website', 'og:site_name': 'MCPHere',
        'og:url': url, 'og:locale': 'en_US' if en else 'ru_RU',
        'og:title': title, 'og:description': description, 'og:image': image,
        'og:image:alt': title, 'og:image:type': 'image/png',
        'og:image:width': '1200', 'og:image:height': '630',
        'twitter:card': 'summary_large_image', 'twitter:image': image,
        'twitter:image:alt': title, 'twitter:title': title, 'twitter:description': description,
    }
    head = [f'<title>{title}</title>', f'<link rel="canonical" href="{url}">']
    for key, value in tags.items():
        attr = 'property' if key.startswith('og:') else 'name'
        head.append(f'<meta {attr}="{key}" content="{value}">')
    html = template.replace('<!-- metadata -->', '\n'.join(head))
    html = html.replace('{{style_version}}', style_version)
    if en:
        html = html.replace('<html lang="ru">', '<html lang="en">')
        html = html.replace('href="/en/" lang="en">EN', 'href="/" lang="ru">RU')
        html = html.replace('docs.mcphere.ru/ru/', 'docs.mcphere.ru/en/')
        html = html.replace('href="/"><img', 'href="/en/"><img')
    return re.sub(r' data-en="([^"]*)">([^<]*)', lambda m: '>' + m[1 if en else 2], html)


for lang, path in [('ru', 'index.html'), ('en', 'en/index.html')]:
    target = root / 'public' / path
    html = render(lang)
    if '--check' in sys.argv:
        if target.read_text() != html or 'data-en=' in html:
            sys.exit(f'Rebuild {path} with python3 scripts/build.py')
    else:
        target.parent.mkdir(exist_ok=True)
        target.write_text(html)
