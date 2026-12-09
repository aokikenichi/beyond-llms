#!/usr/bin/env python3
"""Test catalogue failure modes, state transitions and accessible palette."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]


def validator(folder, *flags, error=None):
    result = subprocess.run(
        [sys.executable, ROOT / 'scripts/validate-data.py', '--data-dir', folder, *flags],
        capture_output=True, text=True, check=False)
    if error:
        assert result.returncode and error in result.stderr, (error, result.stderr)
    else:
        assert not result.returncode, result.stderr


def change(folder, name, mutator):
    path = folder / (name + '.json')
    records = json.loads(path.read_text(encoding='utf-8'))
    mutator(records)
    path.write_text(json.dumps(records, ensure_ascii=False), encoding='utf-8')


def fixture(name, mutator, expected=None):
    with TemporaryDirectory() as tmp:
        folder = Path(tmp) / 'data'
        shutil.copytree(ROOT / 'data', folder)
        change(folder, name, mutator)
        validator(folder, error=expected)


def test_transitions():
    def progress(records):
        target = next(t for t in records if t['topic_id'] == 'T-PROGRAM')
        target['status'] = 'in_progress'

    def publish(records):
        target = next(t for t in records if t['topic_id'] == 'T-PROGRAM')
        rank = target['frontier_rank']
        target.update(status='published', volume=4, published_url='https://example.com/research/',
                      research_priority=None, frontier_rank=None, frontier_reason_ja=None, frontier_reason_en=None)
        for other in records:
            if (other['frontier_rank'] or 0) > rank:
                other['frontier_rank'] -= 1

    with TemporaryDirectory() as tmp:
        folder = Path(tmp) / 'data'
        shutil.copytree(ROOT / 'data', folder)
        for mutator in (progress, publish):
            change(folder, 'landscapes', mutator)
            validator(folder, error='CSV differs from JSON')
            validator(folder, '--write-csv')
            validator(folder)


def luminance(color):
    channels = (int(color[i:i+2], 16) / 255 for i in (0, 2, 4))
    return sum(weight * (v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)
               for weight, v in zip((.2126, .7152, .0722), channels))


def contrast(a, b):
    low, high = sorted((luminance(a), luminance(b)))
    return (high + .05) / (low + .05)


def test_contrast():
    pairs = {
        'body': ('f2f4fa', '0d1420'), 'muted': ('aab8cc', '151f2e'), 'CTA': ('102928', '78e3cc'),
        'default node': ('f2f4fa', '1c2a3b'), 'muted node': ('b8c5d7', '172332'),
        'selected node': ('ffffff', '2a4250'), 'pressed control': ('c2f9ed', '203a40'),
        'progress status': ('f6c789', '151f2e'), 'hypothesis label': ('ffc4d8', '151f2e'),
        'links': ('78e3cc', '151f2e'),
    }
    dimensions = json.loads((ROOT / 'data/dimensions.json').read_text(encoding='utf-8'))
    for d in dimensions:
        pairs['dimension ' + d['dimension_id']] = (d['color'][1:], '263949')
    for name, colors in pairs.items():
        ratio = contrast(*colors)
        assert ratio >= 4.5, (name, ratio)
        print(f'PASS contrast {name}: {ratio:.2f}:1')
    for name, colors in {'focus': ('aaf7e5', '151f2e'), 'control outline': ('53657c', '0d1420')}.items():
        ratio = contrast(*colors)
        assert ratio >= 3, (name, ratio)
        print(f'PASS non-text contrast {name}: {ratio:.2f}:1')


if __name__ == '__main__':
    validator(ROOT / 'data', '--check-v1')
    fixture('landscapes', lambda a: a.append(a[0]), 'duplicate ID')
    fixture('relations', lambda a: a[0].update(source_id='T-UNKNOWN'), 'endpoint')
    fixture('landscapes', lambda a: a[0].update(reference_ids=['P-UNKNOWN']), 'Unknown values')
    fixture('landscapes', lambda a: a[0].update(summary_ja='  '), 'Invalid summary_ja')
    fixture('landscapes', lambda a: a[0].update(status='obsolete'), ': status')
    fixture('relations', lambda a: a[0].update(evidence_level='E9'), 'evidence level')
    fixture('references', lambda a: a[0].pop('type_note'), 'invalid fields')
    fixture('landscapes', lambda a: a[0].update(summary_en='projection mismatch'), 'CSV differs from JSON')
    test_transitions()
    test_contrast()
    print('PASS catalogue snapshot, eight invalid fixtures and candidate → in progress → published migration')
