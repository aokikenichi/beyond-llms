#!/usr/bin/env python3
"""Build the unbundled Pages directory and optionally a portable HTML preview."""
import argparse
from datetime import date
import html
import json
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
from urllib.parse import quote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
NAMES = ('dimensions', 'landscapes', 'relations', 'references')
LICENSE_FILES = ('LICENSE', 'LICENSE-CONTENT.md')


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def tables(name):
    """Read Step 1's pipe tables, preserving the approved wording."""
    result = {}
    section = None
    for line in (ROOT / 'content' / name).read_text(encoding='utf-8').splitlines():
        if line.startswith('## '):
            section = line[3:]
        elif section and line.startswith('| ') and not line.startswith('| ---'):
            result.setdefault(section, []).append([cell.strip() for cell in line.strip('|').split('|')])
    return result


def compact_json(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')


def release_metadata(public_url):
    tags = [
        '<meta property="og:type" content="website">',
        '<meta property="og:title" content="Beyond LLMs | Research Landscape">',
        '<meta property="og:description" content="JEPA・サクセサ表象・能動推論から知能研究をたどる研究地図。">',
        '<meta property="og:locale" content="ja_JP">',
        '<meta property="og:locale:alternate" content="en_US">',
    ]
    if public_url:
        url = html.escape(public_url, quote=True)
        tags += [
            f'<link rel="canonical" href="{url}">',
            f'<meta property="og:url" content="{url}">',
            f'<meta property="og:image" content="{url}assets/social-card.png">',
            '<meta property="og:image:width" content="1200">',
            '<meta property="og:image:height" content="630">',
            '<meta property="og:image:alt" content="Beyond LLMs — Research Landscape">',
            '<meta name="twitter:card" content="summary_large_image">',
        ]
    else:
        tags.append('<meta name="robots" content="noindex">')
    return '\n  '.join(tags)


def site_html(data, public_url=None):
    keys = [('landscapes', '研究テーマ'), ('dimensions', '研究領域'),
            ('relations', '研究間接続'), ('references', '参照文献')]
    stats = ''.join(f'<div><strong>{len(data[key]):02}</strong><span>{name}</span></div>' for key, name in keys)
    volumes = sorted((t for t in data['landscapes'] if t['status'] == 'published'), key=lambda t: t['volume'])
    fallback = '<div class="series-grid">' + ''.join(
        f'<article class="card"><p class="eyebrow">VOL. {t["volume"]:02}</p>'
        f'<h3>{html.escape(t["map_label_ja"])}</h3><p>{html.escape(t["central_question_ja"])}</p>'
        f'<a href="{html.escape(t["published_url"])}">個別研究マップを開く</a></article>'
        for t in volumes
    ) + '</div>'
    template = (ROOT / 'src/index.html').read_text(encoding='utf-8')
    return (template.replace('<!-- STATS -->', stats).replace('<!-- PUBLISHED -->', fallback)
            .replace('<!-- RELEASE METADATA -->', release_metadata(public_url)))


def make_preview(path, markup, data, editorial):
    css = (ROOT / 'src/css/site.css').read_text(encoding='utf-8')
    scripts = ['dom', 'graph', 'copy', 'app']
    merged = '\n'.join(
        re.sub(r'^import .+?;\n', '', (ROOT / f'src/js/{name}.js').read_text(encoding='utf-8'), flags=re.M)
        for name in scripts
    )
    inline = f'<script type="application/json" id="inline-data">{compact_json({**data, "editorial": editorial})}</script>'
    markup = markup.replace('<script type="module" src="./js/app.js"></script>', inline + f'<script type="module">\n{merged}\n</script>')
    markup = markup.replace('<link rel="stylesheet" href="./css/site.css">', f'<style>\n{css}\n</style>')
    for asset in ('mark.svg', 'intelligence-atlas.svg'):
        svg = (ROOT / 'assets' / asset).read_text(encoding='utf-8')
        markup = markup.replace(f'./assets/{asset}', f'data:image/svg+xml,{quote(svg, safe="")}')
    for name in LICENSE_FILES:
        notice = (ROOT / name).read_text(encoding='utf-8')
        markup = markup.replace(f'href="./{name}"',
                                f'href="data:text/plain;charset=utf-8,{quote(notice, safe="")}"')
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(markup, encoding='utf-8')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--preview', type=Path, help='also write a standalone HTML preview')
    parser.add_argument('--public-url', help='approved canonical HTTPS directory URL')
    parser.add_argument('--publication-date', type=date.fromisoformat, help='approved first public date in JST')
    parser.add_argument('--repository-url', help='approved public source repository URL, if open to visitors')
    args = parser.parse_args()
    if bool(args.public_url) != bool(args.publication_date) or (args.repository_url and not args.public_url):
        parser.error('public URL and publication date must be provided together')
    for url in filter(None, (args.public_url, args.repository_url)):
        parts = urlsplit(url)
        if (parts.scheme != 'https' or not parts.hostname or parts.username is not None
                or parts.password is not None or parts.fragment or parts.query
                or any(c.isspace() or c in '<>"' for c in url)):
            parser.error('release URLs must be HTTPS URLs without credentials, queries or fragments')
    if args.public_url and not args.public_url.endswith('/'):
        parser.error('public URL must end with a slash')
    data = {name: read_json(ROOT / 'data' / f'{name}.json') for name in NAMES}
    editorial = read_json(ROOT / 'content/editorial.json')
    if args.publication_date:
        if args.publication_date < date.fromisoformat(editorial['researchDate']):
            parser.error('publication date must be on or after the research cutoff')
        editorial['publicationDate'] = args.publication_date.isoformat()
    editorial['repositoryUrl'] = args.repository_url
    editorial['portal'] = tables('portal-copy.md')
    editorial['analysisJa'] = tables('cross-landscape-analysis.md')['同じ「予測」が指す量']
    editorial['roadmapJa'] = tables('research-roadmap.md')
    for section, rows in editorial['portal'].items():
        width = len(rows[0])
        if width not in (2, 3) or any(len(row) != width or not all(row) for row in rows):
            raise ValueError(f'Malformed bilingual table in portal-copy.md: {section}')
    analysis_row_ids = {row[0] for row in editorial['analysisJa'][1:]}
    if analysis_row_ids != editorial['analysisEn'].keys():
        raise ValueError('Comparison table IDs differ between languages')
    if any(len(row) != 4 or not all(row) for row in editorial['analysisEn'].values()):
        raise ValueError('Missing English comparison cells')
    for group in ('frontiers', 'roadmap'):
        for topic_id, entry in editorial[group].items():
            if topic_id not in {topic['topic_id'] for topic in data['landscapes']}:
                raise ValueError(f'Unknown topic in {group}: {topic_id}')
            if not all(isinstance(value, str) and value.strip() for value in entry.values()):
                raise ValueError(f'Missing editorial copy in {group}: {topic_id}')
    for ref in data['references']:
        if ref['checked_scope'] not in editorial['checksJa']:
            raise ValueError(f"Missing Japanese verification scope for {ref['reference_id']}")
        if ref['type_note'] and ref['type_note'] not in editorial['noteJa']:
            raise ValueError(f"Missing Japanese publication note for {ref['reference_id']}")
    markup = site_html(data, args.public_url)
    out = ROOT / 'site'
    with TemporaryDirectory(dir=ROOT, prefix='.build-') as temp:
        stage = Path(temp) / 'site'
        stage.mkdir()
        for folder in ('css', 'js'):
            shutil.copytree(ROOT / 'src' / folder, stage / folder)
        shutil.copytree(ROOT / 'assets', stage / 'assets')
        for name in LICENSE_FILES:
            shutil.copyfile(ROOT / name, stage / name)
        (stage / 'data').mkdir()
        for name in NAMES:
            shutil.copyfile(ROOT / 'data' / f'{name}.json', stage / 'data' / f'{name}.json')
        (stage / 'data/editorial.json').write_text(compact_json(editorial) + '\n', encoding='utf-8')
        (stage / '.nojekyll').touch()
        (stage / 'index.html').write_text(markup, encoding='utf-8')
        error_page = (ROOT / 'src/404.html').read_text(encoding='utf-8')
        hub = f'<p><a href="{html.escape(args.public_url)}">Beyond LLMs</a></p>' if args.public_url else ''
        (stage / '404.html').write_text(error_page.replace('<!-- HUB LINK -->', hub), encoding='utf-8')
        if args.public_url:
            canonical = html.escape(args.public_url)
            sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
            sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
            sitemap += f'<url><loc>{canonical}</loc><lastmod>{editorial["updatedOn"]}</lastmod></url></urlset>\n'
            (stage / 'sitemap.xml').write_text(sitemap, encoding='utf-8')
        if out.exists():
            shutil.rmtree(out)
        stage.rename(out)
    if args.preview:
        # Keep the local preview's status, links and metadata independent of the deployed URL.
        preview_editorial = {**editorial, 'publicationDate': None, 'repositoryUrl': None}
        make_preview(args.preview, site_html(data), data, preview_editorial)
    print('Built site/ and standalone preview.' if args.preview else 'Built site/.')


if __name__ == '__main__':
    main()
