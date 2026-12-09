#!/usr/bin/env python3
"""Exercise reflow, safe text rendering and catalogue growth; optionally run axe-core."""
import argparse
from collections import defaultdict
from pathlib import Path
from statistics import median

from playwright.sync_api import expect, sync_playwright
from test_browser import ROOT, pages_server

PROFILE = """
() => ({
  ready_ms: Math.round(performance.now()),
  dom_content_loaded_ms: Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
  layout_shift: Number(window.auditLayoutShift.toFixed(3)),
  transfer_bytes: performance.getEntries().reduce((sum, item) => sum + (item.transferSize || 0), 0),
  requests: performance.getEntriesByType('resource').length + 1
})
"""


def load_measured(context, url):
    page = context.new_page()
    page.add_init_script("""window.auditLayoutShift = 0;
      if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
        new PerformanceObserver(entries => {
          entries.getEntries().filter(e => !e.hadRecentInput).forEach(e => window.auditLayoutShift += e.value);
        }).observe({type:'layout-shift', buffered:true});
      }""")
    page.goto(url, wait_until='domcontentloaded')
    expect(page.locator('#map-search')).to_be_visible()
    page.evaluate('document.fonts.ready')
    return page


def check_accessibility(page, axe):
    page.locator('#mode-list').click()
    page.locator('#list-T-JEPA').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#detail-heading')).to_contain_text('結合埋め込み')
    page.locator('#detail-related summary').click()
    page.locator('#related-L-JEPA-AIF-SIGREG').focus()
    page.keyboard.press('Enter')
    expect(page.locator('#map-details')).to_contain_text('理論プレプリント')
    assert page.locator('#mode-list').bounding_box()['height'] >= 24
    assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
    print('PASS 320px reflow, list keyboard access to research, a relation and its limitations')
    if axe:
        page.add_script_tag(path=axe)
        for language in ('ja', 'en'):
            page.locator(f'[data-lang={language}]').click()
            violations = page.evaluate("""async () => (await axe.run({
              runOnly: {type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
            })).violations.map(v => ({rule: v.id, nodes: v.nodes.map(n=>n.target)}))""")
            assert not violations, (language, violations)
        print('PASS axe-core WCAG 2.0/2.1/2.2 A/AA tagged rules in both languages (list with relation details)')



def check_text_resize(browser, url):
    for width in (390, 768, 1440):
        with browser.new_context(viewport={'width': width, 'height': 900}) as context:
            for language in ('ja', 'en'):
                page = load_measured(context, url + '?lang=' + language)
                page.add_style_tag(content='html { font-size: 200% !important; }')
                assert page.evaluate('document.documentElement.scrollWidth === innerWidth'), (width, language)
                expect(page.locator('#map-search')).to_be_visible()
                page.close()
    print('PASS 200% base text size at 390, 768 and 1440px in Japanese and English')

def check_growth(browser, url):
    import json
    records = json.loads((ROOT / 'data/landscapes.json').read_bytes())
    source = [r for r in records if r['status'] == 'candidate']
    per_group = defaultdict(int)
    for record in records:
        group = record['primary_dimension']
        per_group[group] = max(per_group[group], record['map_slot'] + 1)
    for index in range(96):
        record = dict(source[index % len(source)])
        group = record['primary_dimension']
        record.update(topic_id=f'T-CLONE-{index}', map_slot=per_group[group], frontier_rank=None,
                      frontier_reason_en=None, frontier_reason_ja=None, research_priority=2)
        per_group[group] += 1
        records.append(record)
    marker = '<em data-audit-sentinel>Literal text</em>'
    records[-1]['title_ja'] = marker
    records[0]['published_url'] = 'http://example.invalid/'
    for width in (390, 1440):
        with browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion='reduce') as context:
            context.route('**/data/landscapes.json', lambda route: route.fulfill(json=records))
            page = load_measured(context, url + '?topic=T-CLONE-95#map')
            expect(page.locator('.svg-node')).to_have_count(120)
            expect(page.locator('#detail-heading')).to_have_text(marker)
            expect(page.locator('[data-audit-sentinel]')).to_have_count(0)
            expect(page.locator('#published [data-volume="1"] .card-link')).to_have_count(0)
            assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
            timings = page.evaluate("""() => Array.from({length: 9}, () => {
              const control = document.querySelector('#map-search');
              const start = performance.now();
              control.value = control.value ? '' : 'JEPA';
              control.dispatchEvent(new Event('input', {bubbles:true}));
              return performance.now() - start;
            })""")
            print(f'PASS 120 topics at {width}px, literal text, no horizontal overflow; search render median {median(timings):.1f} ms')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--chromium')
    parser.add_argument('--axe', type=Path)
    args = parser.parse_args()
    with pages_server() as host, sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path=args.chromium) as browser:
            url = host + '/beyond-llms/'
            for width in (390, 1440):
                results = []
                for _ in range(3):
                    with browser.new_context(viewport={'width': width, 'height': 900}) as context:
                        page = load_measured(context, url)
                        results.append(page.evaluate(PROFILE))
                print(f'Cold localhost {width}px (3 runs): {results}')
            with browser.new_context(viewport={'width': 320, 'height': 900}, reduced_motion='reduce') as context:
                page = load_measured(context, url)
                check_accessibility(page, args.axe)
            check_text_resize(browser, url)
            check_growth(browser, url)


if __name__ == '__main__':
    main()
