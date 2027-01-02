"""Validate the HTML that link crawlers see without running JavaScript."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.robotparser import RobotFileParser
import struct
import unittest


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = {}

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'link' and values.get('rel') == 'canonical':
            self.tags['canonical'] = values['href']
        if tag == 'meta':
            key = values.get('property') or values.get('name')
            if key:
                if key in self.tags:
                    raise ValueError(f'Duplicate {key}')
                self.tags[key] = values['content']


class SocialTest(unittest.TestCase):
    def test_preview_crawlers(self):
        rules = Path(__file__).resolve().parents[1] / 'public' / 'robots.txt'
        robots = RobotFileParser()
        robots.parse(rules.read_text().splitlines())
        for agent in ('facebookexternalhit/1.1', 'Facebot', 'meta-externalfetcher/1.1', 'Twitterbot/1.0'):
            for path in (
                '/', '/en/', '/product-ru.png', '/product-en.png',
                '/blog/bilingual-search/', '/en/blog/bilingual-search/',
                '/blog/connection-profiles/', '/en/blog/connection-profiles/',
                '/blog/bilingual-search/ru.png', '/blog/bilingual-search/en.png',
                '/blog/connection-profiles/ru.png', '/blog/connection-profiles/en.png',
                '/blog/why-mcphere/', '/en/blog/why-mcphere/',
                '/blog/why-mcphere/ru.png', '/blog/why-mcphere/en.png',
            ):
                with self.subTest(agent=agent, path=path):
                    self.assertTrue(robots.can_fetch(agent, 'https://mcphere.ru' + path))

    def test_previews(self):
        public = Path(__file__).resolve().parents[1] / 'public'
        for path, lang, locale in [('', 'ru', 'ru_RU'), ('en/', 'en', 'en_US')]:
            with self.subTest(lang=lang):
                head = Head()
                head.feed((public / path / 'index.html').read_text().split('</head>')[0])
                tags = head.tags
                origin = 'https://mcphere.ru/'
                self.assertEqual(tags['canonical'], origin + path)
                self.assertEqual(tags['og:url'], origin + path)
                self.assertEqual(tags['og:locale'], locale)
                self.assertEqual(tags['twitter:card'], 'summary_large_image')
                self.assertEqual(tags['og:image:width'], '1200')
                self.assertEqual(tags['og:image:height'], '630')
                name = f'product-{lang}.png'
                for prefix in ['og:', 'twitter:']:
                    self.assertEqual(tags[prefix + 'image'], origin + name)
                    self.assertTrue(tags[prefix + 'image:alt'])
                    self.assertIn('MCPHere', tags[prefix + 'title'])
                    self.assertEqual(tags[prefix + 'description'], tags['description'])
                png = (public / name).read_bytes()
                self.assertTrue(png.startswith(b'\x89PNG\r\n\x1a\n'))
                self.assertEqual(struct.unpack('>II', png[16:24]), (1200, 630))


if __name__ == '__main__':
    unittest.main()
