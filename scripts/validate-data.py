#!/usr/bin/env python3
"""Check the catalogue and optionally regenerate its CSV projections."""

import argparse
from collections import Counter
import csv
from datetime import date
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1] / "data"
PROJECTIONS = {
    'landscapes.json': 'research-topics.csv',
    'relations.json': 'research-relations.csv',
    'references.json': 'references.csv',
}
RESEARCH_TYPES = {
    'Mathematical Framework', 'Computational Theory', 'Learning Paradigm',
    'Model Architecture', 'Research Field', 'Neuroscientific Theory', 'Cognitive Theory',
}
DOMAINS = {'ML', 'RL', 'CN', 'CS', 'ROB', 'MATH', 'COMPLEX', 'MAS'}
FAMILIES = {
    'F-STRUCTURE', 'F-WORLD', 'F-ACTION', 'F-MEMORY', 'F-REASON',
    'F-LEARNING', 'F-BODY', 'F-COLLECTIVE',
}
PUBLISHED_V1 = {
    'T-JEPA': (1, 'https://aokikenichi.github.io/jepa-research-landscape/'),
    'T-SR': (2, 'https://aokikenichi.github.io/successor-representation-landscape/'),
    'T-AIF': (3, 'https://aokikenichi.github.io/active-inference-research-landscape/'),
}


FIELDS = {
    'dimensions.json': """dimension_id name_en name_ja description_en description_ja color display_order""",
    'landscapes.json': """topic_id title_en title_ja short_name map_label_ja map_label_en research_type topic_role
        research_family_id primary_dimension secondary_dimensions research_domains parent_topic_id map_slot
        central_question_en central_question_ja summary_en summary_ja technical_summary_en technical_summary_ja
        mathematical_foundations key_researchers reference_ids historical_background_ja current_questions_ja
        ai_applications_ja brain_cognition_ja llm_comparison_en llm_comparison_ja llm_relationship_en
        llm_relationship_ja llm_evidence map_independence_ja frontier_rank frontier_reason_ja frontier_reason_en
        research_priority status volume published_url verification_status verified_on""",
    'relations.json': """relation_id source_id target_id relation_type directed evidence_level description_en description_ja
        reference_ids limitations_ja limitations_en default_visible""",
    'references.json': """reference_id title authors publication_year venue doi arxiv_id url source_type metadata_url
        type_note verification_status checked_scope verified_on""",
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def index(root, filename, id_field, pattern):
    records = json.loads((root / filename).read_text(encoding='utf-8'))
    require(isinstance(records, list) and records, f'{filename}: expected nonempty array')
    indexed = {}
    fields = set(FIELDS[filename].split())
    for record in records:
        require(isinstance(record, dict), f'{filename}: expected object')
        require(set(record) == fields,
                f'{filename}: invalid fields, missing {fields - set(record)}, extra {set(record) - fields}')
        identifier = record[id_field]
        require(re.fullmatch(pattern, identifier), f'{identifier}: malformed ID')
        require(identifier not in indexed, f'{identifier}: duplicate ID')
        indexed[identifier] = record
    return records, indexed


def nonempty(record, keys):
    for key in keys.split():
        value = record[key]
        require(isinstance(value, str) and value.strip(), f'Invalid {key}: {record}')


def unique_strings(values, *, available=None, nonempty_required=False):
    require(isinstance(values, list), f'Expected array: {values!r}')
    require(not nonempty_required or values, 'Unexpected empty array')
    require(all(isinstance(value, str) and value.strip() for value in values), f'Invalid value in {values!r}')
    require(len(set(values)) == len(values), f'Duplicate values: {values!r}')
    if available is not None:
        require(set(values) <= set(available), f'Unknown values: {set(values) - set(available)}')


def check_url(value):
    require(isinstance(value, str) and not any(c.isspace() for c in value), f'Invalid URL: {value}')
    parts = urlsplit(value)
    require(parts.scheme == 'https' and parts.hostname and parts.username is None and parts.password is None,
            f'Invalid public HTTPS URL: {value}')


def csv_value(value):
    if value is None:
        return ''
    if isinstance(value, (list, bool)):
        return json.dumps(value, ensure_ascii=False, separators=(',', ':'))
    return str(value)


def csv_projection(root, records, csv_name, write_csv):
    path = root / csv_name
    fields = list(records[0])
    expected = [{key: csv_value(record[key]) for key in fields} for record in records]
    if write_csv:
        with path.open('w', newline='', encoding='utf-8-sig') as stream:
            writer = csv.DictWriter(stream, fieldnames=fields)
            writer.writeheader()
            writer.writerows(expected)
    require(path.read_bytes().startswith(b'\xef\xbb\xbf'), f'{csv_name}: missing UTF-8 BOM')
    with path.open(newline='', encoding='utf-8-sig') as stream:
        reader = csv.DictReader(stream)
        require(reader.fieldnames == fields, f'{csv_name}: header differs from JSON')
        require(list(reader) == expected, f'{csv_name}: CSV differs from JSON')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--write-csv', action='store_true')
    cli.add_argument('--check-v1', action='store_true', help='check the v1.0.0 Alpha catalogue snapshot')
    cli.add_argument('--data-dir', type=Path, default=ROOT)
    args = cli.parse_args()
    _, dimensions = index(args.data_dir, 'dimensions.json', 'dimension_id', r'D\d{2}')
    topics, by_topic = index(args.data_dir, 'landscapes.json', 'topic_id', r'T-[A-Z0-9-]+')
    relations, _ = index(args.data_dir, 'relations.json', 'relation_id', r'L-[A-Z0-9-]+')
    references, by_reference = index(args.data_dir, 'references.json', 'reference_id', r'P-[A-Z0-9-]+')
    orders = set()
    for dimension in dimensions.values():
        nonempty(dimension, 'name_en name_ja description_en description_ja')
        require(re.fullmatch(r'#[0-9A-Fa-f]{6}', dimension['color']), 'Invalid dimension color')
        order = dimension['display_order']
        require(type(order) is int and order > 0 and order not in orders, 'Invalid dimension order')
        orders.add(order)
    slots, volumes, ranks = set(), set(), set()
    for topic in topics:
        identifier = topic['topic_id']
        nonempty(topic, 'title_en title_ja short_name map_label_en map_label_ja central_question_en '
                        'central_question_ja summary_en summary_ja technical_summary_en technical_summary_ja '
                        'historical_background_ja current_questions_ja ai_applications_ja brain_cognition_ja '
                        'llm_comparison_en llm_comparison_ja llm_relationship_en llm_relationship_ja map_independence_ja')
        require(topic['research_type'] in RESEARCH_TYPES, f'{identifier}: research type')
        require(topic['research_family_id'] in FAMILIES, f'{identifier}: family')
        primary = topic['primary_dimension']
        require(primary in dimensions, f'{identifier}: primary dimension')
        secondary = topic['secondary_dimensions']
        unique_strings(secondary, available=dimensions)
        require(primary not in secondary, f'{identifier}: duplicate primary dimension')
        unique_strings(topic['research_domains'], available=DOMAINS, nonempty_required=True)
        unique_strings(topic['reference_ids'], available=by_reference, nonempty_required=True)
        for key in ('key_researchers', 'mathematical_foundations'):
            unique_strings(topic[key], nonempty_required=True)
        require(topic['llm_evidence'] in {'editorial', 'mixed', 'reported_example'}, f'{identifier}: LLM evidence')
        role, parent = topic['topic_role'], topic['parent_topic_id']
        require(role in {'topic', 'subtopic', 'related_framework'}, f'{identifier}: topic role')
        require((role == 'subtopic' and parent in by_topic) or (role != 'subtopic' and parent is None),
                f'{identifier}: invalid parent')
        seen = {identifier}
        while parent is not None:
            require(parent in by_topic and parent not in seen, f'{identifier}: invalid ancestor')
            seen.add(parent)
            parent = by_topic[parent]['parent_topic_id']
        slot = topic['map_slot']
        require(type(slot) is int and slot >= 0 and (primary, slot) not in slots, f'{identifier}: invalid map slot')
        slots.add((primary, slot))
        status, volume, url = topic['status'], topic['volume'], topic['published_url']
        priority, rank = topic['research_priority'], topic['frontier_rank']
        require(status in {'published', 'candidate', 'in_progress'}, f'{identifier}: status')
        if status == 'published':
            require(type(volume) is int and volume > 0 and volume not in volumes and priority is None,
                    f'{identifier}: publication fields')
            volumes.add(volume)
            check_url(url)
        else:
            require(volume is None and url is None, f'{identifier}: unexpected publication fields')
            require((type(priority) is int and 1 <= priority <= 3) or (status == 'in_progress' and priority is None),
                    f'{identifier}: priority')
        if priority == 1:
            nonempty(topic, 'frontier_reason_en frontier_reason_ja')
            require(type(rank) is int and rank > 0 and rank not in ranks, f'{identifier}: frontier rank')
            ranks.add(rank)
        else:
            require(all(topic[key] is None for key in ('frontier_rank', 'frontier_reason_en', 'frontier_reason_ja')),
                    f'{identifier}: unexpected frontier fields')
        require(topic['verification_status'] == 'bounded_source_review', f'{identifier}: verification status')
        date.fromisoformat(topic['verified_on'])
    require(ranks == set(range(1, len(ranks) + 1)), 'Frontier ranks have gaps')
    pairs = set()
    for relation in relations:
        identifier = relation['relation_id']
        nonempty(relation, 'description_ja description_en limitations_ja limitations_en')
        start, end = relation['source_id'], relation['target_id']
        require(start in by_topic and end in by_topic and start != end, f'{identifier}: endpoint')
        require(type(relation['directed']) is bool and type(relation['default_visible']) is bool,
                f'{identifier}: invalid boolean')
        kind, level = relation['relation_type'], relation['evidence_level']
        require(re.fullmatch(r'R(?:0[1-9]|10)', kind), f'{identifier}: relation type')
        key = (kind, start, end) if relation['directed'] else (kind, *sorted((start, end)))
        require(key not in pairs, f'{identifier}: duplicate edge')
        pairs.add(key)
        require(level in {'E0', 'E1', 'E2', 'E3'}, f'{identifier}: evidence level')
        require(not relation['default_visible'] or level in {'E1', 'E2'}, f'{identifier}: default visibility')
        unique_strings(relation['reference_ids'], available=by_reference, nonempty_required=level != 'E0')
    dois, arxiv_ids = set(), set()
    for reference in references:
        nonempty(reference, 'title venue url metadata_url checked_scope')
        unique_strings(reference['authors'], nonempty_required=True)
        require(reference['source_type'] in {'journal', 'conference', 'preprint', 'position', 'review', 'tutorial', 'book'},
                f'{reference["reference_id"]}: source type')
        require(reference['verification_status'] == 'bibliography_verified', 'Invalid bibliography status')
        checked_on = date.fromisoformat(reference['verified_on'])
        require(type(reference['publication_year']) is int and 1900 <= reference['publication_year'] <= checked_on.year,
                f'{reference["reference_id"]}: publication year')
        check_url(reference['url'])
        check_url(reference['metadata_url'])
        if reference['type_note'] is not None:
            nonempty(reference, 'type_note')
        if reference['doi'] is not None:
            doi = reference['doi'].lower()
            require(re.fullmatch(r'10\.\d{4,9}/\S+', doi) and doi not in dois, f'Invalid or duplicate DOI: {doi}')
            dois.add(doi)
        if reference['arxiv_id'] is not None:
            arxiv = reference['arxiv_id']
            require(re.fullmatch(r'\d{4}\.\d{4,5}|[a-z-]+/\d{7}', arxiv) and arxiv not in arxiv_ids,
                    f'Invalid or duplicate arXiv ID: {arxiv}')
            arxiv_ids.add(arxiv)
    for records, (filename, csv_name) in zip((topics, relations, references), PROJECTIONS.items()):
        csv_projection(args.data_dir, records, csv_name, args.write_csv)
    if args.check_v1:
        published = {t['topic_id']: (t['volume'], t['published_url']) for t in topics if t['status'] == 'published'}
        require(published == PUBLISHED_V1, 'Released v1.0 landscapes differ')
        require(set(dimensions) == {f'D{i:02d}' for i in range(1, 9)}, 'v1.0 dimensions differ')
        require(Counter(t['status'] for t in topics) == {'published': 3, 'candidate': 21}, 'v1.0 statuses differ')
        require(Counter(t['research_priority'] for t in topics) == {None: 3, 1: 6, 2: 11, 3: 4}, 'v1.0 tier counts differ')
        require(Counter(r['evidence_level'] for r in relations) == {'E1': 14, 'E2': 7, 'E3': 4}, 'v1.0 edges differ')
        require(sum(r['default_visible'] for r in relations) == 8, 'v1.0 default edge count differs')
        require(len(references) == 51, 'v1.0 reference count differs')
        require(all('publication_date' not in t for t in topics), 'v1.0 topics must not have publication dates')
    print(f'Validated {len(dimensions)} dimensions, {len(topics)} topics, {len(relations)} relations, '
          f'{len(references)} references and 3 CSV projections.')


if __name__ == '__main__':
    main()
