#!/usr/bin/env python3
"""Check the generated distribution, approved metadata, and candidate isolation."""
import argparse
from datetime import date
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import unquote
import xml.etree.ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'site'
LICENSE_FILES = ('LICENSE', 'LICENSE-CONTENT.md')


class Metadata(HTMLParser):
    def __init__(self, markup):
        super().__init__()
        self.meta = {}
        self.links = {}
        self.downloads = {}
        self.feed(markup)

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == 'meta':
            name = values.get('name') or values.get('property')
            self.meta[name] = values.get('content')
        if tag == 'link':
            self.links[values.get('rel')] = values.get('href')
        if tag == 'a' and 'download' in values:
            self.downloads[values['download']] = values.get('href')


def check(public_url, publication_date, repository_url):
    expected = {'.nojekyll', 'index.html', '404.html', 'data/editorial.json', *LICENSE_FILES}
    for source, folder in ((ROOT / 'src/js', 'js'), (ROOT / 'src/css', 'css'), (ROOT / 'assets', 'assets'),
                           (ROOT / 'data', 'data')):
        for item in source.iterdir():
            if item.is_file() and item.suffix != '.csv':
                relative = f'{folder}/{item.name}'
                expected.add(relative)
                assert (SITE / relative).read_bytes() == item.read_bytes(), relative
    if public_url:
        expected.add('sitemap.xml')
    assert {p.relative_to(SITE).as_posix() for p in SITE.rglob('*') if p.is_file()} == expected
    assert not any(p.is_symlink() for p in SITE.rglob('*'))
    metadata = Metadata((SITE / 'index.html').read_text(encoding='utf-8'))
    editorial = json.loads((SITE / 'data/editorial.json').read_bytes())
    source = json.loads((ROOT / 'content/editorial.json').read_bytes())
    assert editorial['researchDate'] == source['researchDate']
    assert editorial['updatedOn'] == source['updatedOn']
    assert date.fromisoformat(editorial['updatedOn']) >= date.fromisoformat(editorial['researchDate'])
    assert source['publicationDate'] is None
    assert editorial['publicationDate'] == publication_date
    preview = Metadata((ROOT / 'validation/preview/beyond_llms_preview.html').read_text(encoding='utf-8'))
    for name in LICENSE_FILES:
        assert (SITE / name).read_bytes() == (ROOT / name).read_bytes()
        assert metadata.downloads[name] == f'./{name}'
        scheme, _, contents = preview.downloads[name].partition(',')
        assert scheme == 'data:text/plain;charset=utf-8'
        assert unquote(contents) == (ROOT / name).read_text(encoding='utf-8')
    assert preview.meta['robots'] == 'noindex' and preview.links.get('canonical') is None
    assert metadata.links.get('canonical') == public_url
    assert metadata.meta.get('og:url') == public_url
    if public_url:
        assert metadata.meta.get('robots') is None
        assert metadata.meta['og:image'] == public_url + 'assets/social-card.png'
        if repository_url is not None:
            assert editorial['repositoryUrl'] == repository_url
        sitemap = ET.parse(SITE / 'sitemap.xml')
        assert sitemap.findtext('.//{*}loc') == public_url
        assert sitemap.findtext('.//{*}lastmod') == editorial['updatedOn']
        assert f'href="{public_url}"' in (SITE / '404.html').read_text()
    else:
        assert editorial['repositoryUrl'] is None
        assert metadata.meta['robots'] == 'noindex'
        assert 'og:image' not in metadata.meta
    print(f'PASS {len(expected)} distribution files, byte equality, licenses, release metadata and date isolation')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--public-url')
    parser.add_argument('--publication-date')
    parser.add_argument('--repository-url')
    args = parser.parse_args()
    check(args.public_url, args.publication_date, args.repository_url)
