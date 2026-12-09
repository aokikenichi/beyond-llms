#!/usr/bin/env python3
"""Run browser acceptance checks against a temporary Pages-style HTTP subtree."""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import shutil
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SPOKES = [
    'https://aokikenichi.github.io/jepa-research-landscape/',
    'https://aokikenichi.github.io/successor-representation-landscape/',
    'https://aokikenichi.github.io/active-inference-research-landscape/',
]
expect.set_options(timeout=5000)


class SilentHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


@contextmanager
def pages_server():
    with TemporaryDirectory() as tmp:
        for name in ('beyond_llms', 'beyond-llms'):
            shutil.copytree(ROOT / 'site', Path(tmp) / name)
        with ThreadingHTTPServer(('127.0.0.1', 0), partial(SilentHandler, directory=tmp)) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                yield f'http://127.0.0.1:{server.server_port}'
            finally:
                server.shutdown()
                thread.join()


def load(page, address):
    page.goto(address, wait_until='networkidle')
    expect(page.locator('#map-search')).to_be_visible()


def check_baseline(page):
    expect(page.locator('.svg-node')).to_have_count(24)
    expect(page.locator('.svg-region')).to_have_count(8)
    expect(page.locator('.svg-edge')).to_have_count(8)
    expect(page.locator('.svg-edge[data-evidence=E3]')).to_have_count(0)
    expect(page.locator('#published [data-volume]')).to_have_count(3)
    expect(page.locator('[data-frontier]')).to_have_count(6)
    expect(page.locator('[data-roadmap-topic]')).to_have_count(21)
    expect(page.locator('[data-catalog-edge]')).to_have_count(25)
    expect(page.locator('.reference-card')).to_have_count(51)
    assert page.locator('#published .card-link').evaluate_all('(a) => a.map(x => x.href)') == SPOKES
    assert page.locator('#stats strong').all_text_contents() == ['24', '08', '25', '51']
    for section in ('map', 'published', 'dimensions', 'connections', 'frontiers', 'roadmap', 'references', 'methodology'):
        expect(page.locator(f'#{section} h2')).to_be_visible()
    assert page.locator('#navigation a').evaluate_all(
        "(links) => links.every(link => Boolean(document.getElementById(link.hash.slice(1))))")
    label = '次の個別マップの第一候補' if page.locator('html').get_attribute('lang') == 'ja' else 'Leading candidate'
    expect(page.locator('[data-frontier=T-CAUSAL]')).to_contain_text(label)


def open_filter(page, name):
    control = page.locator('#filter-' + name)
    if control.get_attribute('open') is None:
        control.locator('summary').click()


def desktop(page, url, screenshots):
    load(page, url)
    check_baseline(page)
    if screenshots:
        page.screenshot(path=screenshots / 'beyond_llms_pc.png', animations='disabled')
    page.keyboard.press('Tab')
    expect(page.locator('#skip')).to_be_focused()
    page.keyboard.press('Enter')
    expect(page.locator('#main')).to_be_focused()
    response = page.request.get(url + 'data/relations.json')
    assert response.ok and len(response.json()) == 25
    page.locator('#node-T-JEPA').click()
    expect(page.locator('#detail-heading')).to_have_text('結合埋め込み予測アーキテクチャ')
    expect(page.locator('#node-T-SR')).to_have_class('svg-node is-related')
    expect(page.locator('#map-details a.button')).to_have_attribute('href', SPOKES[0])
    if screenshots:
        page.locator('#map').scroll_into_view_if_needed()
        page.evaluate("document.getElementById('map').scrollIntoView({behavior:'instant'})")
        page.screenshot(path=screenshots / 'beyond_llms_pc_map.png', animations='disabled')
    page.locator('#detail-related summary').click()
    page.locator('#related-L-JEPA-SR').click()
    expect(page.locator('#detail-heading')).to_contain_text('サクセサ表象')
    expect(page.locator('#map-details .evidence')).to_contain_text('E2')
    expect(page.locator('#detail-sources a')).to_have_count(6)
    page.locator('#detail-sources a[data-reference=P-DAYAN93]').click()
    expect(page.locator('#ref-P-DAYAN93')).to_have_attribute('open', '')
    expect(page.locator('#ref-P-DAYAN93 .actions a').first).to_have_attribute('href', 'https://doi.org/10.1162/neco.1993.5.4.613')

    page.locator('#map-search').fill('ＪｅＰａ')
    expect(page.locator('.svg-node')).to_have_count(1)
    page.locator('#mode-list').click()
    expect(page.locator('.topic-list button')).to_have_count(1)
    page.locator('#list-T-JEPA').focus()
    page.keyboard.press('Space')
    expect(page.locator('#detail-heading')).to_contain_text('結合埋め込み')
    page.locator('#detail-sources summary').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#detail-sources a').first).to_be_visible()
    page.locator('#close-detail').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#list-T-JEPA')).to_be_focused()
    page.locator('#map-search').fill('joint predictive')
    expect(page.locator('.topic-list button')).to_have_count(1)
    page.locator('#map-search').fill('unmatched nonsense')
    expect(page.locator('#map-stage .message')).to_contain_text('一致するテーマがありません')
    page.locator('#map-stage [data-action=clear]').click()
    expect(page.locator('.topic-list button')).to_have_count(24)

    page.locator('#mode-overview').click()
    page.locator('#node-T-JEPA').click()
    page.locator('#filter-toggle').click()
    page.locator('#f-dimension-D04').check()
    expect(page.locator('#node-T-SR')).to_be_visible()
    expect(page.locator('#node-T-JEPA')).to_have_count(0)
    expect(page.locator('#map-details .box')).to_contain_text('表示されません')
    page.locator('#f-status-in_progress').check()
    expect(page.locator('.svg-node')).to_have_count(0)
    page.locator('#f-status-published').check()
    expect(page.locator('.svg-node')).to_have_count(1)
    page.locator('#clear-filters').click()
    expect(page.locator('.svg-node')).to_have_count(24)
    open_filter(page, 'domain')
    page.locator('#f-domain-CN').check()
    assert 0 < page.locator('.svg-node').count() < 24
    page.locator('#f-domain-CN').uncheck()
    open_filter(page, 'evidence')
    page.locator('#f-evidence-E3').check()
    expect(page.locator('.svg-edge[data-evidence=E3]')).to_have_count(4)
    expect(page.locator('.svg-node')).to_have_count(24)
    open_filter(page, 'relation')
    page.locator('#f-relation-R08').check()
    assert 0 < page.locator('.svg-edge').count() <= 4
    page.locator('#f-relation-R08').uncheck()
    page.locator('#f-evidence-E3').uncheck()
    page.locator('#f-evidence-E1').check()
    expect(page.locator('.svg-edge')).to_have_count(14)
    page.locator('#clear-filters').click()
    expect(page.locator('.svg-edge')).to_have_count(8)
    page.locator('#filter-toggle').click()
    original = page.locator('.map-svg').get_attribute('viewBox')
    page.locator('#zoom-in').click()
    zoomed = page.locator('.map-svg').get_attribute('viewBox')
    assert zoomed != original
    page.locator('.map-svg').focus()
    page.keyboard.press('ArrowRight')
    assert page.locator('.map-svg').get_attribute('viewBox') != zoomed
    stage = page.locator('.map-svg').bounding_box()
    camera = page.locator('.map-svg').get_attribute('viewBox')
    x, y = stage['x'] + stage['width'] / 2, stage['y'] + stage['height'] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + 58, y + 22, steps=5)
    page.mouse.up()
    assert page.locator('.map-svg').get_attribute('viewBox') != camera
    page.keyboard.press('Home')
    expect(page.locator('.map-svg')).to_have_attribute('viewBox', original)
    expect(page.locator('#detail-heading')).to_contain_text('結合埋め込み')

    page.locator('#filter-toggle').click()
    page.locator('#f-status-published').check()
    page.locator('#mode-focus').click()
    expect(page.locator('#node-T-JEPA')).to_be_visible()
    expect(page.locator('#node-T-SR')).to_be_visible()
    page.locator('#detail-sources summary').click()
    page.evaluate("document.getElementById('map').scrollIntoView({behavior:'instant'})")
    before = page.locator('#map').bounding_box()['y']
    lang_button = page.locator('[data-lang=en]')
    lang_button.evaluate('(element) => element.click()')
    expect(page.locator('html')).to_have_attribute('lang', 'en')
    expect(page.locator('#f-status-published')).to_be_checked()
    expect(page.locator('#mode-focus')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#detail-heading')).to_have_text('Joint-Embedding Predictive Architecture')
    expect(page.locator('#detail-sources')).to_have_attribute('open', '')
    assert abs(page.locator('#map').bounding_box()['y'] - before) < 3
    expect(page.locator('#connections td').first).to_contain_text('architecture')
    expect(page.locator('[data-frontier=T-CAUSAL]')).to_contain_text('Leading candidate')
    page.go_back()
    expect(page.locator('html')).to_have_attribute('lang', 'ja')
    expect(page.locator('#f-status-published')).to_be_checked()
    page.go_forward()
    expect(page.locator('html')).to_have_attribute('lang', 'en')

    page.locator('#ref-relation').select_option('L-JEPA-SR')
    expect(page.locator('.reference-card')).to_have_count(3)
    page.locator('#ref-search').fill('dayan')
    expect(page.locator('.reference-card')).to_have_count(1)
    page.locator('#clear-refs').click()
    page.locator('#ref-dim').select_option('D07')
    assert 0 < page.locator('.reference-card').count() < 51
    page.locator('#clear-refs').click()
    page.locator('#ref-topic').select_option('T-JEPA')
    expect(page.locator('.reference-card')).to_have_count(4)
    page.locator('#clear-refs').click()
    page.locator('#relation-catalog summary').click()
    page.locator('[data-catalog-edge=L-JEPA-AIF] a').click()
    expect(page.locator('#map-details .evidence')).to_have_text('E3 · Editorial hypothesis')
    edge = page.locator('g[data-edge=L-JEPA-AIF].is-active')
    expect(edge).to_have_count(1)
    assert edge.locator('.svg-edge-stroke').evaluate('(path) => path.getTotalLength()') > 0
    expect(page.locator('#map-details')).to_contain_text('Scope of this connection')
    shared = page.url
    page.reload(wait_until='networkidle')
    expect(page.locator('#map-details .evidence')).to_have_text('E3 · Editorial hypothesis')
    expect(edge).to_have_count(1)
    formula = page.locator('g[data-edge=L-JEPA-AIF-SIGREG] .svg-edge-stroke')
    expect(formula).to_have_count(1)
    assert formula.get_attribute('d') != edge.locator('.svg-edge-stroke').get_attribute('d')
    assert page.url == shared
    load(page, url + '?lang=en&mode=focus&topic=T-SR&edge=L-JEPA-AIF#map')
    expect(page.locator('#node-T-JEPA')).to_have_class('svg-node is-selected')

    load(page, url + '?lang=en&mode=focus&topic=T-JEPA#map')
    expect(page.locator('#detail-heading')).to_contain_text('Joint-Embedding')
    expect(page.locator('.svg-node')).to_have_count(5)
    expect(page.locator('.svg-edge')).to_have_count(4)
    page.reload(wait_until='networkidle')
    expect(page.locator('#detail-heading')).to_contain_text('Joint-Embedding')
    load(page, url + '?lang=xx&mode=invalid&topic=MISSING#map')
    expect(page.locator('html')).to_have_attribute('lang', 'ja')
    expect(page.locator('#mode-overview')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#detail-heading')).to_have_text('テーマの詳細')
    load(page, url + '?lang=en&mode=focus&topic=T-GWT#map')
    expect(page.locator('#map-stage')).to_contain_text('No registered connections')
    print('PASS accordion sections, nav, filters, search, keyboard, detail/edges, references, links, fit and history')


def layouts(browser, url, screenshots):
    for width in (320, 390, 768, 1120, 1280, 1440):
        page = browser.new_page(viewport={'width': width, 'height': 940 if width >= 720 else 844},
                                has_touch=width < 720, reduced_motion='reduce')
        for lang in ('ja', 'en'):
            load(page, url + ('?lang=en' if lang == 'en' else ''))
            assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), (width, lang)
            map_main = page.locator('.map-main').bounding_box()
            detail = page.locator('#map-details').bounding_box()
            assert (detail['x'] > map_main['x']) if width >= 1120 else (detail['y'] > map_main['y'])
        if width == 390:
            load(page, url)
            if screenshots:
                page.screenshot(path=screenshots / 'beyond_llms_mobile.png', animations='disabled')
                page.evaluate("document.getElementById('map').scrollIntoView({behavior:'instant'})")
                page.screenshot(path=screenshots / 'beyond_llms_mobile_map.png', animations='disabled')
            page.locator('#region-D02').tap()
            expect(page.locator('.map-svg')).to_have_class('map-svg is-zoomed')
            page.locator('#node-T-JEPA').tap()
            page.locator('#jump-detail').tap()
            expect(page.locator('#detail-heading')).to_be_focused()
            expect(page.locator('#detail-heading')).to_contain_text('結合埋め込み')
            page.locator('#mode-list').tap()
            page.locator('#list-T-JEPA').tap()
            expect(page.locator('#detail-heading')).to_contain_text('結合埋め込み')
        page.close()
    print('PASS no page overflow in Japanese/English at 320, 390, 768, 1120, 1280 and 1440 px; mobile region/list tap')


def exceptions(browser, url):
    page = browser.new_page(java_script_enabled=False)
    page.goto(url)
    assert page.locator('#published .card a').evaluate_all('(a) => a.map(x => x.href)') == SPOKES
    page.close()

    page = browser.new_page()
    page.route('**/data/landscapes.json', lambda route: route.fulfill(status=503, body='fixture failure'))
    page.goto(url)
    expect(page.locator('#load-feedback')).to_contain_text('研究データを読み込めませんでした')
    expect(page.locator('#published .card a')).to_have_count(3)
    page.unroute('**/data/landscapes.json')
    page.locator('#load-feedback button').click()
    expect(page.locator('.svg-node')).to_have_count(24)
    page.close()

    page = browser.new_page()
    topics = json.loads((ROOT / 'data/landscapes.json').read_text())
    topics[0]['published_url'] = ''
    topics[0]['reference_ids'].append('P-MISSING')
    page.route('**/data/landscapes.json', lambda route: route.fulfill(json=topics))
    load(page, url + '?topic=T-JEPA#map')
    expect(page.locator('#map-details')).to_contain_text('リンク情報を参照できません')
    expect(page.locator('#map-details a.button')).to_have_count(0)
    page.locator('#detail-sources summary').click()
    expect(page.locator('#detail-sources')).to_contain_text('P-MISSING')
    page.close()
    page = browser.new_page()
    topics = json.loads((ROOT / 'data/landscapes.json').read_text())
    item = next(topic for topic in topics if topic['topic_id'] == 'T-PROGRAM')
    item['status'] = 'in_progress'
    page.route('**/data/landscapes.json', lambda route: route.fulfill(json=topics))
    load(page, url + '?topic=T-PROGRAM#map')
    expect(page.locator('#node-T-PROGRAM')).to_have_attribute('data-status', 'in_progress')
    expect(page.locator('#map-details .status')).to_contain_text('制作中')
    expect(page.locator('#roadmap .roadmap-status')).to_contain_text('制作中 · 1')
    page.unroute('**/data/landscapes.json')
    item.update(status='published', volume=4, published_url='https://example.com/research/',
                research_priority=None, frontier_rank=None, frontier_reason_ja=None, frontier_reason_en=None)
    page.route('**/data/landscapes.json', lambda route: route.fulfill(json=topics))
    page.reload(wait_until='networkidle')
    expect(page.locator('#published [data-volume]')).to_have_count(4)
    expect(page.locator('#map-details a.button')).to_have_attribute('href', 'https://example.com/research/')
    page.close()
    print('PASS data-load failure and retry, JS-disabled routes, absent reference, empty external URL and catalogue status changes')


def preview_file(browser, path):
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    load(page, path.resolve().as_uri())
    check_baseline(page)
    page.locator('#node-T-JEPA').click()
    expect(page.locator('#detail-heading')).to_contain_text('結合埋め込み')
    page.locator('[data-lang=en]').click()
    expect(page.locator('#detail-heading')).to_contain_text('Joint-Embedding')
    assert not errors, errors
    page.close()
    print('PASS offline single-file preview and its language/selection state')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--engine', choices=['chromium', 'firefox', 'webkit'], default='chromium')
    parser.add_argument('--chromium', help='optional Chrome/Chromium executable path')
    parser.add_argument('--screenshots', type=Path)
    parser.add_argument('--preview', type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    with pages_server() as host, sync_playwright() as playwright:
        engine = getattr(playwright, args.engine)
        browser = engine.launch(executable_path=args.chromium)
        print(args.engine, browser.version)
        url = host + '/beyond_llms/'
        page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
        errors, request_errors = [], []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)
        page.on('response', lambda response: request_errors.append(response.url) if response.status >= 400 else None)
        desktop(page, url, args.screenshots)
        assert not errors, errors
        assert not request_errors, request_errors
        page.close()
        layouts(browser, url, args.screenshots)
        exceptions(browser, url)
        second = browser.new_page()
        load(second, host + '/beyond-llms/')
        check_baseline(second)
        second.close()
        print('PASS both Pages-style subpaths and zero console errors or failed local requests in the desktop flow')
        if args.preview:
            preview_file(browser, args.preview)
        browser.close()


if __name__ == '__main__':
    main()
