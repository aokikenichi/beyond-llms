import {byId, el, https, normalize, volume} from './dom.js';
import {LandscapeGraph} from './graph.js';
import {labels, statusCopy, statusSymbol, evidenceCopy, relationCopy, domainCopy, familyCopy, typeJa, roleCopy, sourceTypeCopy} from './copy.js';

const files = ['dimensions', 'landscapes', 'relations', 'references', 'editorial'];
const statKeys = ['landscapes', 'dimensions', 'relations', 'references'];
const modes = ['overview', 'focus', 'list'];
const statuses = Object.keys(statusCopy);
const keys = ['dimension', 'domain', 'status', 'relation', 'evidence'];
const ranks = {E1: 0, E2: 1, E3: 2, E0: 3};
const navSections = ['map', 'published', 'dimensions', 'connections', 'roadmap', 'references', 'methodology'];
const filters = Object.fromEntries(keys.map(key => [key, new Set()]));
const graph = new LandscapeGraph();
const state = {...readAddress(), search: '', filterOpen: false, refSearch: '', refDim: '', refTopic: '', refRelation: ''};
let catalogue;
let indexes;
let savedTrigger;
let mapUi;

function readAddress() {
  const p = new URLSearchParams(location.search);
  return {
    lang: p.get('lang') === 'en' ? 'en' : 'ja',
    mode: modes.includes(p.get('mode')) ? p.get('mode') : 'overview',
    topic: p.get('topic') ?? '',
    edge: p.get('edge') ?? ''
  };
}

function syncAddress(hash = location.hash, replace = false) {
  const url = new URL(location.href);
  const values = {lang: state.lang === 'en' ? 'en' : '', mode: state.mode === 'overview' ? '' : state.mode,
    topic: state.topic, edge: state.edge};
  for (const [key, value] of Object.entries(values)) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  url.hash = hash;
  if (url.href !== location.href) history[replace ? 'replaceState' : 'pushState']({portal: true}, '', url);
}

const bi = pair => pair[state.lang === 'en' ? 1 : 0];
const t = key => bi(labels[key]);
const local = (item, field) => item[field + '_' + state.lang];
const topicName = topic => local(topic, 'map_label');
const statusName = status => bi(statusCopy[status]);
const evidenceName = level => level + ' · ' + bi(evidenceCopy[level]);
const rankOrder = (a, b) => (a.frontier_rank ?? Infinity) - (b.frontier_rank ?? Infinity);
const button = (label, action, extra = {}) => el('button', {type: 'button', 'data-action': action, ...extra}, label);
const link = (label, href, attrs = {}) => el('a', {href, ...attrs}, label);
const paragraph = (text, attrs) => el('p', attrs, text);
const statusBadge = status => el('span', {class: 'status ' + status},
  el('span', {class: 'symbol', 'aria-hidden': 'true'}, statusSymbol[status]), statusName(status));
const evidenceBadge = level => el('span', {class: 'evidence ' + level}, evidenceName(level));
const themeStyle = dimension => ({'data-dimension': dimension.dimension_id, style: '--tone:' + dimension.color});
const detail = (label, key, children, open = false) => el('details', {id: key, open}, el('summary', {}, label), children);
const dimName = id => local(indexes.dimensions.get(id), 'name');

function portalRow(section, key) {
  const row = catalogue.editorial.portal[section].find(entries => entries[0] === key);
  return bi(row.slice(1));
}

function section(id, eyebrow, heading, intro, body) {
  return el('section', {id, class: 'shell section', 'aria-labelledby': id + '-heading'},
    sectionHeading(id + '-heading', eyebrow, heading, intro), body);
}

function sectionHeading(id, eyebrow, heading, intro) {
  return el('div', {class: 'section-heading'}, el('div', {},
    eyebrow && paragraph(eyebrow, {class: 'eyebrow'}), el('h2', {id}, heading), intro && paragraph(intro)));
}

function topicHref(id, mode = state.mode, edge = '', lang = state.lang) {
  const q = new URLSearchParams();
  if (lang === 'en') q.set('lang', 'en');
  if (mode !== 'overview') q.set('mode', mode);
  if (id) q.set('topic', id);
  if (edge) q.set('edge', edge);
  return '?' + q + '#map';
}

function mapLink(topic, label = topicName(topic), mode = 'overview') {
  return link(label, topicHref(topic.topic_id, mode), {'data-action': 'open-topic', 'data-topic': topic.topic_id, 'data-mode': mode});
}

function mapEdgeLink(relation, label = t('viewRelation')) {
  return link(label, topicHref(relation.source_id, 'focus', relation.relation_id),
    {'data-action': 'open-edge', 'data-edge': relation.relation_id});
}

function siteLink(topic, attrs = {}) {
  const url = https(topic.published_url);
  return url ? link(t('site'), url, attrs) : paragraph(t('unavailable'), {class: 'small muted'});
}

function tags(topic, includeSecondary = true) {
  return el('div', {class: 'tags'}, [topic.primary_dimension, ...(includeSecondary ? topic.secondary_dimensions : [])].map((id, i) =>
    el('span', {class: 'tag', ...themeStyle(indexes.dimensions.get(id)), title: t(i ? 'secondary' : 'primary')}, dimName(id))));
}

const relationsFor = id => indexes.adjacent.get(id) ?? [];
const otherId = (edge, id) => edge.source_id === id ? edge.target_id : edge.source_id;
const edgeName = edge => topicName(indexes.topics.get(edge.source_id)) +
  (edge.directed ? ' → ' : ' ↔ ') + topicName(indexes.topics.get(edge.target_id));

function sortedNearby(id, edges) {
  return [...edges].sort((a, b) => {
    const order = edge => indexes.dimensions.get(indexes.topics.get(otherId(edge, id)).primary_dimension).display_order;
    return ranks[a.evidence_level] - ranks[b.evidence_level] || order(a) - order(b) ||
      otherId(a, id).localeCompare(otherId(b, id)) || a.relation_id.localeCompare(b.relation_id);
  });
}

function topicMatches(topic) {
  const dimensions = [topic.primary_dimension, ...topic.secondary_dimensions];
  const fields = [topic.title_en, topic.title_ja, topic.short_name, topic.map_label_en, topic.map_label_ja];
  const query = normalize(state.search.trim()).split(/\s+/).filter(Boolean);
  return query.every(word => fields.some(value => normalize(value).includes(word))) &&
    (!filters.dimension.size || dimensions.some(id => filters.dimension.has(id))) &&
    (!filters.domain.size || topic.research_domains.some(id => filters.domain.has(id))) &&
    (!filters.status.size || filters.status.has(topic.status));
}

function edgeMatches(edge) {
  return (!filters.relation.size || filters.relation.has(edge.relation_type)) &&
    (!filters.evidence.size || filters.evidence.has(edge.evidence_level));
}

function drawable(edge) {
  if (edge.relation_id === state.edge) return true;
  if (edge.evidence_level === 'E3' || edge.evidence_level === 'E0') return filters.evidence.has(edge.evidence_level);
  return true;
}

function clearFilters() {
  state.search = '';
  for (const selected of Object.values(filters)) selected.clear();
  mapUi.search.value = '';
  for (const input of mapUi.drawer.querySelectorAll('input')) input.checked = false;
  paintMap();
}

function buildMap() {
  const search = el('input', {type: 'search', class: 'search', id: 'map-search', value: state.search,
    placeholder: portalRow('Intelligence Landscape Map', '検索'), 'aria-label': portalRow('Intelligence Landscape Map', '検索')});
  const filterButton = button(t('filters'), 'filters', {id: 'filter-toggle', class: 'filter-control', 'aria-expanded': String(state.filterOpen),
    'aria-controls': 'filter-drawer'});
  const modeButtons = modes.map(mode => button(t(mode), 'mode',
    {id: 'mode-' + mode, 'data-mode': mode, 'aria-pressed': String(state.mode === mode)}));
  const toolbar = el('div', {class: 'map-toolbar', role: 'group', 'aria-label': t('mapGroup')}, search,
    el('div', {class: 'modes', role: 'group', 'aria-label': t('modes')}, modeButtons), filterButton);
  const collections = [
    catalogue.dimensions.map(d => [d.dimension_id, local(d, 'name')]),
    Object.entries(domainCopy).map(([id, pair]) => [id, bi(pair)]),
    statuses.map(id => [id, statusName(id)]),
    Object.entries(relationCopy).map(([id, pair]) => [id, bi(pair)]),
    Object.keys(evidenceCopy).map(id => [id, evidenceName(id)])
  ];
  const drawer = el('div', {id: 'filter-drawer', class: 'filter-drawer', hidden: !state.filterOpen},
    el('div', {class: 'filter-options'}, keys.map((key, i) => {
      const options = collections[i].map(([id, label]) => {
        const input = el('input', {type: 'checkbox', value: id, 'data-filter': key, id: 'f-' + key + '-' + id});
        input.checked = filters[key].has(id);
        return el('label', {}, input, label);
      });
      return el('details', {class: 'filter-group', id: 'filter-' + key, open: key === 'dimension' || key === 'status'},
        el('summary', {}, t(key)), el('div', {class: 'checkbox-list'}, options));
    })), el('div', {class: 'actions'}, button(t('clear'), 'clear', {id: 'clear-filters'})));

  const count = el('span', {id: 'map-count', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true'});
  const zoom = el('div', {class: 'zoom-controls'},
    button('−', 'zoom-out', {id: 'zoom-out', title: t('zoomOut'), 'aria-label': t('zoomOut')}),
    button('+', 'zoom-in', {id: 'zoom-in', title: t('zoomIn'), 'aria-label': t('zoomIn')}),
    button(t('fit'), 'fit', {id: 'fit-map'}));
  const stage = el('div', {class: 'map-stage', id: 'map-stage'});
  const regionPicker = el('div', {class: 'region-picker', role: 'group', 'aria-label': t('chooseRegion')});
  const legend = el('div', {class: 'map-legend'}, statuses.map(statusBadge),
    Object.keys(evidenceCopy).map(level => el('span', {}, el('span', {class: 'swatch ' + level, 'aria-hidden': 'true'}), evidenceName(level))));
  const note = el('div', {class: 'map-note'}, paragraph(portalRow('Intelligence Landscape Map', '位置')),
    paragraph(t('panHint'), {id: 'map-pan-hint'}));
  const aside = el('aside', {class: 'details-panel', id: 'map-details', 'aria-label': t('details')});
  const meta = el('div', {class: 'map-meta'}, count, zoom);
  const panel = el('div', {class: 'map-shell'}, toolbar, drawer,
    el('div', {class: 'map-layout'}, el('div', {class: 'map-main'}, meta, stage, regionPicker, legend, note), aside));
  byId('map-app').replaceChildren(panel);
  mapUi = {search, drawer, filterButton, modeButtons, meta, count, zoom, stage, regionPicker, note, aside};
  paintMap();
}

function paintMap() {
  const {stage, regionPicker, zoom, note, count} = mapUi;
  const matching = catalogue.landscapes.filter(topicMatches);
  const visible = new Set(matching.map(topic => topic.topic_id));
  const selected = indexes.topics.get(state.topic);
  const nearby = selected ? relationsFor(selected.topic_id) : [];
  const eligible = catalogue.relations.filter(edge => edgeMatches(edge) && visible.has(edge.source_id) && visible.has(edge.target_id));
  const focused = state.mode === 'focus' && Boolean(selected);
  const connected = focused ? sortedNearby(state.topic, eligible.filter(edge => drawable(edge) &&
    (edge.source_id === state.topic || edge.target_id === state.topic))) : [];
  const shownIds = new Set([...new Set(connected.map(edge => otherId(edge, state.topic)))].slice(0, 8));
  if (visible.has(state.topic)) shownIds.add(state.topic);
  const explicitEdgeFilter = filters.relation.size || filters.evidence.size;
  const drawn = focused ? connected.filter(edge => shownIds.has(otherId(edge, state.topic))) :
    eligible.filter(edge => (explicitEdgeFilter || edge.default_visible || edge.relation_id === state.edge) && drawable(edge));
  const emphasized = new Set(nearby.filter(edgeMatches).map(edge => otherId(edge, state.topic)));
  const hasSelection = Boolean(selected || state.edge);
  const countLabel = state.lang === 'ja' ?
    `${matching.length} / ${catalogue.landscapes.length} テーマ · ${state.mode === 'list' ? eligible.length + ' 件の対象接続' : drawn.length + ' 本の表示接続'}` :
    `${matching.length} / ${catalogue.landscapes.length} topics · ${state.mode === 'list' ? eligible.length + ' matching connections' : drawn.length + ' visible connections'}`;
  count.textContent = countLabel + (selected ? ' · ' + t('currentSelection') + ' ' + topicName(selected) : '');
  mapUi.modeButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)));
  const activeFilters = keys.reduce((n, key) => n + filters[key].size, 0);
  mapUi.filterButton.textContent = t('filters') + (activeFilters ? ' · ' + activeFilters : '');
  mapUi.meta.querySelector('[data-action="jump-detail"]')?.remove();
  if (hasSelection) mapUi.meta.append(button(t('jumpDetail'), 'jump-detail', {class: 'toolbar-button', id: 'jump-detail'}));

  const listMode = state.mode === 'list';
  const emptyFocus = focused && !visible.has(state.topic);
  const showGraph = !listMode && !emptyFocus && matching.length > 0;
  zoom.hidden = !showGraph;
  note.hidden = !showGraph;
  regionPicker.hidden = !showGraph || focused;
  regionPicker.replaceChildren(paragraph(t('mobileRegionHint'), {class: 'region-hint'}));
  if (!matching.length) {
    stage.replaceChildren(el('div', {class: 'message'}, paragraph(t('empty')), button(t('clear'), 'clear')));
  } else if (listMode) {
    stage.replaceChildren(renderTopicList(matching, emphasized));
  } else if (emptyFocus) {
    stage.replaceChildren(el('div', {class: 'message'}, paragraph(t('filtered')), button(t('clear'), 'clear')));
  } else {
    const topics = focused ? matching.filter(t => shownIds.has(t.topic_id)) : matching;
    const svg = graph.render({dimensions: catalogue.dimensions, allTopics: catalogue.landscapes, topics,
      edges: drawn, selected: state.topic, relation: state.edge, neighborIds: emphasized, lang: state.lang, isFocus: focused,
      text: {title: 'Intelligence Landscape Map', status: statusName, edge: edge => evidenceName(edge.evidence_level) + ' · ' + local(edge, 'description')},
      callbacks: {topic: selectTopic, edge: selectEdge, region: id => graph.showRegion(id)}});
    stage.replaceChildren(svg);
    if (state.mode === 'focus' && !selected) stage.prepend(paragraph(t('focusStart'), {class: 'message'}));
    if (focused && !drawn.length) stage.append(paragraph(nearby.length ? t('noMatchingEdges') : t('noRelated'), {class: 'message'}));
    if (focused && connected.length > drawn.length) {
      stage.append(el('div', {class: 'message'}, paragraph(t('otherRelated')),
        relatedList(connected.filter(edge => !drawn.includes(edge)), state.topic)));
    }
    if (!focused) {
      for (const d of catalogue.dimensions) {
        const topicsInDimension = matching.filter(topic => topic.primary_dimension === d.dimension_id);
        const name = local(d, 'name');
        const symbols = statuses.filter(status => topicsInDimension.some(topic => topic.status === status)).map(status => statusSymbol[status]).join(' ');
        regionPicker.append(button([name, el('span', {'aria-hidden': 'true'}, ' ' + symbols), ' · ' + topicsInDimension.length],
          'region', {id: 'region-' + d.dimension_id, 'data-region': d.dimension_id, ...themeStyle(d),
            'aria-label': t('chooseRegion') + ' · ' + name + ' · ' + topicsInDimension.length}));
      }
    }
  }
  paintDetails(visible, nearby);
}

function renderTopicList(topics, emphasized) {
  return el('div', {class: 'topic-list'}, catalogue.dimensions.map(d => {
    const group = topics.filter(topic => topic.primary_dimension === d.dimension_id).sort((a, b) => a.map_slot - b.map_slot);
    if (!group.length) return null;
    return el('section', {class: 'topic-group', ...themeStyle(d)}, el('h3', {}, local(d, 'name')),
      group.map(topic => button([topicName(topic), statusBadge(topic.status)], 'topic',
        {id: 'list-' + topic.topic_id, 'data-topic': topic.topic_id, 'aria-current': String(state.topic === topic.topic_id),
          class: emphasized.has(topic.topic_id) ? 'related-topic' : null})));
  }));
}

function referenceList(ids) {
  return el('ul', {class: 'source-list'}, ids.map(id => {
    const ref = indexes.references.get(id);
    if (!ref) return el('li', {}, t('sourceMissing') + ' (' + id + ')');
    const url = https(ref.url);
    return el('li', {}, url ? link(ref.title, url) : ref.title, ' · ' + ref.publication_year,
      ' · ', link(t('bibliography'), '#ref-' + id, {'data-action': 'open-ref', 'data-reference': id}));
  }));
}

function relatedList(edges, id, useLinks = false) {
  return el('ul', {class: 'related-list'}, edges.map(edge => {
    const topic = indexes.topics.get(otherId(edge, id));
    const label = [topicName(topic), ' · ', evidenceBadge(edge.evidence_level), ' · ', bi(relationCopy[edge.relation_type])];
    return el('li', {}, useLinks ? mapEdgeLink(edge, label) : button(label, 'edge', {'data-edge': edge.relation_id,
      id: 'related-' + edge.relation_id}));
  }));
}

function paintDetails(visible, nearby) {
  const aside = mapUi.aside;
  const topic = indexes.topics.get(state.topic);
  const edge = indexes.relations.get(state.edge);
  const controls = el('div', {class: 'actions'}, button(t('close'), 'close', {id: 'close-detail', class: 'toolbar-button'}));
  let body;
  if (edge) {
    const scope = edge.evidence_level === 'E3' ? t('hypothesis') : t('sourceList');
    body = [evidenceBadge(edge.evidence_level), el('h3', {id: 'detail-heading', tabindex: '-1'}, edgeName(edge)),
      paragraph(bi(relationCopy[edge.relation_type]) + ' · ' + t(edge.directed ? 'directed' : 'undirected'), {class: 'small muted'}),
      paragraph(local(edge, 'description')), el('h4', {}, t('limits')), paragraph(local(edge, 'limitations'), {class: 'small muted'}),
      edge.reference_ids.length ? detail(scope, 'detail-sources', referenceList(edge.reference_ids), true) : null,
      el('div', {class: 'actions'}, [edge.source_id, edge.target_id].map(id => button(topicName(indexes.topics.get(id)), 'topic',
        {'data-topic': id, id: 'endpoint-' + id, class: 'toolbar-button'}))), controls];
  } else if (topic) {
    const outOfView = !visible.has(topic.topic_id);
    const related = sortedNearby(topic.topic_id, nearby.filter(edgeMatches));
    const researchType = state.lang === 'ja' ? typeJa[topic.research_type] : topic.research_type;
    const relationshipKind = {editorial: 'llmEditorial', reported_example: 'llmReported', mixed: 'llmMixed'}[topic.llm_evidence];
    body = [el('div', {class: 'actions'}, statusBadge(topic.status), topic.volume && el('span', {class: 'tag'}, volume(topic.volume))),
      el('h3', {id: 'detail-heading', tabindex: '-1'}, local(topic, 'title')),
      outOfView && el('div', {class: 'box'}, paragraph(t('filtered')), button(t('clear'), 'clear')),
      el('h4', {}, t('researchQuestion')), paragraph(local(topic, 'central_question'), {class: 'question'}),
      paragraph(local(topic, 'summary'), {class: 'muted'}), tags(topic),
      topic.status === 'published' ? siteLink(topic, {class: 'button primary'}) :
        paragraph(t(topic.status === 'candidate' ? 'candidateCopy' : 'developing'), {class: 'small muted'}),
      detail(t('sourceList') + ' · ' + topic.reference_ids.length, 'detail-sources', referenceList(topic.reference_ids)),
      detail(t('related') + ' · ' + related.length, 'detail-related', related.length ? relatedList(related, topic.topic_id) :
        paragraph(t(nearby.length ? 'noMatchingEdges' : 'noRelated'), {class: 'small muted'})),
      detail(t('tech'), 'detail-tech', [paragraph(local(topic, 'technical_summary')), el('ul', {},
        topic.mathematical_foundations.map(item => {
          const values = item.split(' / ');
          return el('li', {}, state.lang === 'en' ? values.at(-1) : values[0]);
        })), paragraph(t('researchers') + ' · ' + topic.key_researchers.join(', '), {class: 'small muted'})]),
      detail(t('llm'), 'detail-llm', [el('span', {class: 'tag'}, t(relationshipKind)), paragraph(local(topic, 'llm_comparison')),
        paragraph(local(topic, 'llm_relationship'))]),
      detail(t('classification'), 'detail-classification', [paragraph(t('type') + ' · ' + researchType),
        paragraph(t('role') + ' · ' + bi(roleCopy[topic.topic_role])),
        paragraph(t('family') + ' · ' + bi(familyCopy[topic.research_family_id])),
        paragraph(t('domain') + ' · ' + topic.research_domains.map(domain => bi(domainCopy[domain])).join(' / ')),
        topic.parent_topic_id && paragraph([t('parent') + ' · ', mapLink(indexes.topics.get(topic.parent_topic_id))])]),
      controls];
  } else {
    body = [el('h3', {id: 'detail-heading', tabindex: '-1'}, t('details')),
      paragraph(t('selectTopic'), {class: 'muted'}), el('div', {class: 'actions'}, indexes.published.map(p =>
        button(topicName(p), 'topic', {'data-topic': p.topic_id, id: 'detail-' + p.topic_id, class: 'toolbar-button'})))];
  }
  const oldSubject = aside.dataset.subject;
  const subject = edge?.relation_id ?? topic?.topic_id ?? '';
  const open = oldSubject === subject ? [...aside.querySelectorAll('details[open]')].map(item => item.id) : [];
  aside.dataset.subject = subject;
  aside.replaceChildren(el('div', {class: 'detail-inner'}, body));
  for (const id of open) {
    const element = byId(id);
    if (element) element.open = true;
  }
}

function rerenderMap() {
  const active = document.activeElement?.id;
  paintMap();
  if (active) byId(active)?.focus({preventScroll: true});
}

function selectTopic(id, trigger = '') {
  if (!indexes.topics.has(id)) return;
  if (trigger && !trigger.startsWith('endpoint-') && !trigger.startsWith('detail-')) savedTrigger = trigger;
  if (state.mode === 'focus' && state.topic !== id) graph.fit();
  state.topic = id;
  state.edge = '';
  syncAddress('#map');
  paintMap();
  if (trigger && byId(trigger)) byId(trigger).focus({preventScroll: true});
  else byId('detail-heading').focus({preventScroll: true});
}

function selectEdge(id) {
  const edge = indexes.relations.get(id);
  if (!edge) return;
  if (state.topic !== edge.source_id && state.topic !== edge.target_id) {
    state.topic = edge.source_id;
    if (state.mode === 'focus') graph.fit();
  }
  state.edge = id;
  syncAddress('#map');
  paintMap();
  byId('detail-heading').focus({preventScroll: true});
}

function seriesCards() {
  return el('div', {class: 'series-grid'}, indexes.published.map(topic => {
    const d = indexes.dimensions.get(topic.primary_dimension);
    const intro = catalogue.editorial.portal['公開済みの研究マップ / Published Research Landscapes']
      .find(entries => entries[0].startsWith(volume(topic.volume).replace('Vol. ', 'Vol.')));
    const nearby = relationsFor(topic.topic_id);
    return el('article', {class: 'card', ...themeStyle(d), 'data-volume': topic.volume},
      el('div', {class: 'actions'}, el('p', {class: 'eyebrow'}, volume(topic.volume)), statusBadge(topic.status)),
      el('h3', {}, topic.topic_id === 'T-JEPA' ? 'JEPA' : local(topic, 'title')),
      paragraph(local(topic, 'central_question'), {class: 'card-question'}),
      paragraph(intro ? bi(intro.slice(1)) : local(topic, 'summary'), {class: 'muted'}),
      tags(topic),
      paragraph([el('strong', {}, t('positionTitle')), ' · ', local(topic, 'technical_summary')], {class: 'small muted'}),
      nearby.length > 0 && detail(t('seriesRelatedShort'), 'series-related-' + topic.topic_id,
        relatedList(sortedNearby(topic.topic_id, nearby), topic.topic_id, true)),
      siteLink(topic, {class: 'card-link'}));
  }));
}

function renderDimensions() {
  const copy = catalogue.editorial.portal['知能の領域 / Dimensions of Intelligence'][1];
  return section('dimensions', '', t('dimensionTitle'), bi(copy), el('div', {class: 'dimension-grid'},
    catalogue.dimensions.map(d => el('article', {class: 'card', ...themeStyle(d)},
      el('h3', {}, local(d, 'name')), paragraph(local(d, 'description'), {class: 'muted'}),
      link(t('viewDim'), '#map', {class: 'card-link', 'data-action': 'open-dimension', 'data-region': d.dimension_id})))));
}

function renderAnalysis() {
  const copy = catalogue.editorial.portal['研究をつなぐ / Connecting the Landscapes'];
  const values = catalogue.editorial.analysisJa.slice(1).map(row => state.lang === 'ja' ? row : catalogue.editorial.analysisEn[row[0]]);
  values.splice(9, 0, catalogue.editorial.uncertainty[state.lang]);
  const comparison = el('table', {class: 'comparison'}, el('thead', {}, el('tr', {},
    [t('comparisonAxis'), 'JEPA', 'Successor Representation', 'Active Inference'].map(v => el('th', {scope: 'col'}, v)))),
    el('tbody', {}, values.map(([axis, ...cells]) => el('tr', {}, el('th', {scope: 'row'}, axis), cells.map(v => el('td', {}, v))))));
  const triangle = catalogue.relations.filter(r => [r.source_id, r.target_id].every(id => ['T-JEPA', 'T-SR', 'T-AIF'].includes(id)));
  return section('connections', '', t('connectionTitle'), bi(copy[1]), [
    el('div', {class: 'table-scroll', tabindex: '0', role: 'region', 'aria-label': t('connectionTitle')}, comparison),
    el('div', {class: 'box'}, paragraph(bi(copy[2])),
      el('ul', {}, triangle.map(r => el('li', {}, mapEdgeLink(r, edgeName(r)), ' ', evidenceBadge(r.evidence_level),
        ' · ', bi(relationCopy[r.relation_type]), paragraph(local(r, 'description'), {class: 'small muted'}))))),
    detail(t('sourceList'), 'analysis-sources', referenceList(catalogue.editorial.analysisSources)),
    detail(t('hypotheses'), 'analysis-demo', paragraph(catalogue.editorial.bridge[state.lang], {class: 'muted'}))
  ]);
}

function tierRows(tier) {
  return catalogue.landscapes.filter(topic => topic.research_priority === tier)
    .sort((a, b) => tier === 1 ? rankOrder(a, b) : 0);
}

function frontierScope(topic) {
  const extras = catalogue.editorial.frontiers[topic.topic_id];
  const ja = catalogue.editorial.roadmapJa['Tier 1 · 次の個別マップ候補（優先順）'].slice(1);
  const sourceRow = extras && ja.find(row => row[1] === extras.row);
  return [state.lang === 'ja' ? sourceRow?.[2] : extras?.scope_en, state.lang === 'ja' ? sourceRow?.[3] : extras?.demo_en];
}

function renderFrontiers() {
  const key = '次の研究候補 / Future Research Frontiers';
  return section('frontiers', '', t('frontierTitle'), t('frontierLead'),
    el('div', {class: 'frontier-grid'}, tierRows(1).map(topic => {
      const id = topic.topic_id;
      const d = indexes.dimensions.get(topic.primary_dimension);
      const [scope, demo] = frontierScope(topic);
      const copyEntry = catalogue.editorial.portal[key].find(row => row[0] === id);
      const nearby = sortedNearby(id, relationsFor(id));
      const existing = nearby.filter(r => indexes.topics.get(otherId(r, id)).status === 'published');
      return el('article', {class: 'card', 'data-frontier': id, ...themeStyle(d)},
        el('div', {class: 'actions'}, statusBadge(topic.status),
          topic.frontier_rank === 1 && el('span', {class: 'tag'}, t('first'))),
        el('h3', {}, local(topic, 'title')),
        paragraph(local(topic, 'central_question'), {class: 'card-question'}),
        paragraph(copyEntry ? bi(copyEntry.slice(1)) : local(topic, 'frontier_reason'), {class: 'muted'}),
        scope && paragraph(scope, {class: 'small muted'}),
        demo && paragraph([el('strong', {}, t('demo')), ' · ', demo], {class: 'demo small'}),
        nearby.length > 0 && detail(t('seriesRelated'), 'frontier-related-' + id,
          relatedList(existing.length ? existing : nearby, id, true)),
        id === 'T-CLS' && paragraph([evidenceBadge('E0'), ' ', catalogue.editorial.e0[state.lang]], {class: 'small muted'}),
        mapLink(topic, t('viewTopic'), 'focus'));
    })));
}

function renderRoadmap() {
  const key = '今後の探索 / Research Roadmap';
  const plan = catalogue.editorial.roadmapJa;
  const texts = [...plan['Tier 2 · 既存領域からの発展（11件）'], ...plan['Tier 3 · 長期探索（4件）']];
  return section('roadmap', '', t('roadmapTitle'), portalRow(key, '導入'), [
    el('div', {class: 'roadmap-status'}, statuses.map(status => el('span', {}, statusBadge(status),
      ' · ' + catalogue.landscapes.filter(topic => topic.status === status).length))),
    paragraph(t('priorityNote'), {class: 'muted'}),
    el('div', {class: 'actions'}, link(t('firstRoadmap'), '#published', {class: 'button secondary'})),
    ...[1, 2, 3].map(tier => {
      const available = tierRows(tier);
      return detail('Tier ' + tier + ' · ' + portalRow(key, 'Tier ' + tier) + ' (' + available.length + ')',
        'tier-' + tier, el('ul', {class: 'roadmap-list'}, available.map(topic => {
          const note = catalogue.editorial.roadmap[topic.topic_id];
          const brief = tier === 1 ? local(topic, 'frontier_reason') :
            state.lang === 'en' ? note?.en : texts.find(r => r[0] === note?.row)?.[1];
          return el('li', {'data-roadmap-topic': topic.topic_id}, mapLink(topic, local(topic, 'title')), ' · ', statusBadge(topic.status),
            paragraph(brief ?? local(topic, 'summary'), {class: 'small muted'}));
        })), true);
    }),
    ...catalogue.landscapes.filter(topic => topic.status === 'in_progress' && topic.research_priority == null)
      .map(topic => el('div', {class: 'box'}, statusBadge(topic.status), ' · ', mapLink(topic, local(topic, 'title'))))
  ]);
}

function selectControl(id, label, field, options) {
  const select = el('select', {id, 'aria-label': label, 'data-ref-field': field},
    el('option', {value: ''}, label), options.map(([value, name]) => el('option', {value}, name)));
  select.value = state[field];
  return select;
}

function renderReferences() {
  const search = el('input', {type: 'search', class: 'search', id: 'ref-search', value: state.refSearch,
    placeholder: t('bookSearch'), 'aria-label': t('bookSearch')});
  const dims = selectControl('ref-dim', t('allDims'), 'refDim', catalogue.dimensions.map(d => [d.dimension_id, local(d, 'name')]));
  const topics = selectControl('ref-topic', t('allTopics'), 'refTopic', catalogue.landscapes.map(topic => [topic.topic_id, topicName(topic)]));
  const relations = selectControl('ref-relation', t('allRelations'), 'refRelation', catalogue.relations.map(r => [r.relation_id, edgeName(r) + ' · ' + bi(relationCopy[r.relation_type])]));
  const evidence = el('div', {class: 'box'}, paragraph(portalRow('このサイトについて / About & Methodology', '根拠')),
    el('ul', {}, Object.keys(evidenceCopy).map(level => el('li', {}, evidenceBadge(level)))),
    detail(t('e0Scope'), 'reference-e0', paragraph(catalogue.editorial.e0[state.lang], {class: 'small muted'})));
  const catalog = detail(t('catalog') + ' · ' + catalogue.relations.length, 'relation-catalog',
    el('ul', {class: 'roadmap-list'}, catalogue.relations.map(r => el('li', {'data-catalog-edge': r.relation_id},
      mapEdgeLink(r, edgeName(r)), ' ', evidenceBadge(r.evidence_level),
      paragraph(local(r, 'description'), {class: 'small muted'})))));
  return section('references', '', t('referenceTitle'), t('connectionIntro'), [evidence, catalog,
    el('div', {class: 'reference-controls'}, search, dims, topics, relations,
      button(t('clear'), 'clear-refs', {id: 'clear-refs'})),
    paragraph('', {id: 'ref-count', role: 'status', 'aria-live': 'polite', class: 'small muted'}),
    el('div', {class: 'reference-list', id: 'reference-list'})]);
}

function paintReferences(preserve = true) {
  const list = byId('reference-list');
  const opened = new Set(preserve ? [...list.querySelectorAll('details[open]')].map(d => d.id) : []);
  const words = normalize(state.refSearch.trim()).split(/\s+/).filter(Boolean);
  const matches = catalogue.references.filter(r => {
    const context = indexes.referenceContexts.get(r.reference_id);
    const matchesWords = words.every(word => normalize([r.title, ...r.authors, r.publication_year, r.doi, r.arxiv_id, r.reference_id].join(' ')).includes(word));
    return matchesWords && (!state.refDim || context.dims.has(state.refDim)) &&
      (!state.refTopic || context.topics.has(state.refTopic)) && (!state.refRelation || context.edges.has(state.refRelation));
  });
  byId('ref-count').textContent = matches.length + ' / ' + catalogue.references.length + ' ' + t('counts')[3];
  list.replaceChildren(...(matches.length ? matches.map(r => referenceCard(r, opened.has('ref-' + r.reference_id))) :
    [paragraph(t('noSources'), {class: 'muted'})]));
}

function referenceCard(r, open) {
  const {topics, edges, dims} = indexes.referenceContexts.get(r.reference_id);
  const title = el('span', {}, r.title);
  const scope = state.lang === 'ja' ? catalogue.editorial.checksJa[r.checked_scope] : r.checked_scope;
  const versionNote = state.lang === 'ja' ? (catalogue.editorial.noteJa[r.type_note] ?? r.type_note) : r.type_note;
  const url = https(r.url);
  const metadata = https(r.metadata_url);
  const joinLinks = links => links.flatMap((a, i) => i ? [' · ', a] : [a]);
  return el('details', {class: 'reference-card', id: 'ref-' + r.reference_id, open},
    el('summary', {}, title, el('br'), el('span', {class: 'small muted'}, r.authors[0], ' · ', r.publication_year)),
    paragraph(r.authors.join(', ') + ' · ' + r.venue, {class: 'small muted'}),
    paragraph(bi(sourceTypeCopy[r.source_type]), {class: 'small muted'}),
    (r.doi || r.arxiv_id) && paragraph([r.doi && 'DOI ' + r.doi, r.doi && r.arxiv_id && ' · ', r.arxiv_id && 'arXiv ' + r.arxiv_id], {class: 'small muted'}),
    versionNote && paragraph(versionNote, {class: 'small muted'}),
    paragraph(t('checked') + ' · ' + (scope ?? t('checkedShort')) + ' · ' + r.verified_on, {class: 'small muted'}),
    topics.size > 0 && paragraph([t('counts')[0] + ' · ', joinLinks([...topics].map(id => mapLink(indexes.topics.get(id))))], {class: 'small'}),
    dims.size > 0 && paragraph(t('counts')[1] + ' · ' + [...dims].map(dimName).join(' / '), {class: 'small muted'}),
    edges.size > 0 && paragraph([t('counts')[2] + ' · ', joinLinks([...edges].map(id => {
      const edge = indexes.relations.get(id);
      return mapEdgeLink(edge, edgeName(edge) + ' (' + edge.evidence_level + ')');
    }))], {class: 'small'}),
    el('div', {class: 'actions'}, url && link(t('source'), url), metadata && metadata !== url && link(t('metadata'), metadata)));
}

function renderAbout() {
  const key = 'このサイトについて / About & Methodology';
  const {version, researchDate, publicationDate, updatedOn, repositoryUrl} = catalogue.editorial;
  const box = (heading, body) => el('div', {class: 'method-box'}, el('h3', {}, heading), body);
  const dataLinks = files.slice(0, 4).map(name => {
    const path = byId('inline-data') ? 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(catalogue[name], null, 2)) :
      './data/' + name + '.json';
    return el('li', {}, link(name + '.json', path, {download: name + '.json'}));
  });
  const repo = https(repositoryUrl);
  return section('methodology', '', t('aboutTitle'), portalRow(key, '目的'),
    el('div', {class: 'method-grid'},
      box(t('aboutSelect'), [paragraph(portalRow(key, '選定')), paragraph(t('methodTaxonomy')), paragraph(t('priorityNote'))]),
      box(t('aboutEvidence'), [paragraph(portalRow(key, '根拠')), el('ul', {}, Object.keys(evidenceCopy).map(level =>
        el('li', {}, level + ' · ' + portalRow(key, level)))), paragraph(catalogue.editorial.e0[state.lang], {class: 'small muted'})]),
      box(t('aboutAI'), [paragraph(portalRow(key, '制作と検証')), paragraph(t('methodReview')), paragraph(portalRow(key, '限界'))]),
      box(t('aboutData'), [paragraph('v' + version.replace('-alpha', ' Alpha') + (publicationDate ? '' : ' · ' + t('releaseCandidate'))),
        paragraph(t('date') + ' · ' + researchDate + ' JST'),
        paragraph(t('publicationDate') + ' · ' + (publicationDate ? publicationDate + ' JST' : t('publicationPending'))),
        paragraph(t('lastUpdate') + ' · ' + updatedOn + ' JST'),
        paragraph(portalRow(key, '更新')), el('h4', {}, t('dataTitle')), el('ul', {}, dataLinks),
        el('h4', {}, t('sourceCode')),
        repo ? link(t('publicSourceLink'), repo) :
          byId('inline-data') ? paragraph(t('sourcePending'), {class: 'small muted'}) :
            el('div', {class: 'actions'}, ['app', 'graph', 'copy', 'dom'].map(name => link(name + '.js', './js/' + name + '.js')))])));
}

function render() {
  const active = document.activeElement;
  const activeId = active?.id;
  const activeSummary = active?.tagName === 'SUMMARY' ? active.parentElement.id : '';
  const opened = [...document.querySelectorAll('details[id][open]')].map(d => d.id);
  document.documentElement.lang = state.lang;
  byId('skip').textContent = t('skip');
  byId('hero-atlas').textContent = t('atlas');
  byId('hero-caption').textContent = t('caption');
  byId('hero-subtitle').textContent = portalRow('Hero', '見出し');
  byId('hero-lead').textContent = portalRow('Hero', 'リード');
  byId('hero-map').textContent = portalRow('Hero', 'CTA');
  byId('hero-series').textContent = portalRow('Hero', '副導線');
  byId('languages').hidden = false;
  byId('languages').setAttribute('aria-label', t('langNav'));
  for (const control of byId('languages').querySelectorAll('button')) {
    control.setAttribute('aria-pressed', String(control.dataset.lang === state.lang));
  }
  byId('navigation').setAttribute('aria-label', t('nav'));
  byId('navigation').replaceChildren(...navSections.map(id => link(t(id), '#' + id)));
  byId('stats').replaceChildren(...statKeys
    .map((key, i) => el('div', {}, el('strong', {}, String(catalogue[key].length).padStart(2, '0')),
      el('span', {}, t('counts')[i]))));
  byId('map-title').replaceChildren(...sectionHeading('map-heading', 'RESEARCH ATLAS', 'Intelligence Landscape Map',
    portalRow('Intelligence Landscape Map', '導入')).children);
  byId('published-heading').textContent = t('publishedTitle');
  byId('published-content').replaceChildren(paragraph(t('publishedNote'), {class: 'muted published-note'}), seriesCards());
  byId('sections').replaceChildren(renderDimensions(), renderAnalysis(), renderFrontiers(), renderRoadmap(), renderReferences(), renderAbout());
  byId('footer-links').replaceChildren(link(t('personal'), 'https://aokikenichi.github.io/'),
    link(t('methodology'), '#methodology'), link(t('backTop'), '#top'));
  buildMap();
  paintReferences(false);
  for (const id of opened) {
    const item = byId(id);
    if (item) item.open = true;
  }
  if (activeId) byId(activeId)?.focus({preventScroll: true});
  else if (activeSummary) byId(activeSummary)?.querySelector('summary')?.focus({preventScroll: true});
}

function makeIndexes(data) {
  const index = (items, key) => new Map(items.map(item => [item[key], item]));
  const dimensions = index(data.dimensions, 'dimension_id');
  const topics = index(data.landscapes, 'topic_id');
  const relations = index(data.relations, 'relation_id');
  const references = index(data.references, 'reference_id');
  const published = data.landscapes.filter(topic => topic.status === 'published').sort((a, b) => a.volume - b.volume);
  const adjacent = new Map([...topics.keys()].map(id => [id, []]));
  const referenceContexts = new Map([...references.keys()].map(id => [id, {topics: new Set(), dims: new Set(), edges: new Set()}]));
  function addContext(id, topicId, fromTopic) {
    const context = referenceContexts.get(id);
    const topic = topics.get(topicId);
    if (!context || !topic) return;
    // Dimension browsing includes reference records cited only by an edge.
    context.dims.add(topic.primary_dimension);
    for (const d of topic.secondary_dimensions) context.dims.add(d);
    if (fromTopic) context.topics.add(topicId);
  }
  for (const topic of data.landscapes) {
    for (const id of topic.reference_ids) addContext(id, topic.topic_id, true);
  }
  for (const edge of data.relations) {
    for (const id of [edge.source_id, edge.target_id]) adjacent.get(id)?.push(edge);
    for (const id of edge.reference_ids) {
      referenceContexts.get(id)?.edges.add(edge.relation_id);
      for (const topicId of [edge.source_id, edge.target_id]) addContext(id, topicId, false);
    }
  }
  return {dimensions, topics, relations, references, published, adjacent, referenceContexts};
}

function validateAddress() {
  if (!indexes.topics.has(state.topic)) state.topic = '';
  const edge = indexes.relations.get(state.edge);
  if (!edge) state.edge = '';
  else if (state.topic !== edge.source_id && state.topic !== edge.target_id) state.topic = edge.source_id;
}

function scrollToElement(node, focusNode = node) {
  node.scrollIntoView({block: 'start'});
  focusNode.focus({preventScroll: true});
}

function moveToMap() {
  const heading = byId('map-heading');
  heading.setAttribute('tabindex', '-1');
  scrollToElement(byId('map'), heading);
}

function linkNavigation(control, event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const action = control.dataset.action;
  if (action === 'open-topic' || action === 'open-edge' || action === 'open-dimension') {
    event.preventDefault();
    clearFilters();
    graph.fit();
    if (action === 'open-topic') {
      state.mode = control.dataset.mode ?? 'overview';
      selectTopic(control.dataset.topic);
    } else if (action === 'open-edge') {
      state.mode = 'focus';
      const edge = indexes.relations.get(control.dataset.edge);
      state.topic = edge.source_id;
      selectEdge(edge.relation_id);
    } else {
      state.mode = 'overview';
      state.topic = '';
      state.edge = '';
      filters.dimension.add(control.dataset.region);
      byId('f-dimension-' + control.dataset.region).checked = true;
      state.filterOpen = true;
      mapUi.drawer.hidden = false;
      mapUi.filterButton.setAttribute('aria-expanded', 'true');
      syncAddress('#map');
      paintMap();
    }
    moveToMap();
  } else if (action === 'open-ref') {
    event.preventDefault();
    resetReferences();
    const ref = byId('ref-' + control.dataset.reference);
    if (ref) {
      ref.open = true;
      syncAddress('#' + ref.id);
      scrollToElement(ref, ref.querySelector('summary'));
    }
  }
}

function resetReferences() {
  state.refSearch = state.refDim = state.refTopic = state.refRelation = '';
  for (const id of ['ref-search', 'ref-dim', 'ref-topic', 'ref-relation']) byId(id).value = '';
  paintReferences(false);
}

function clickPortal(event) {
  const lang = event.target.closest('[data-lang]');
  if (lang && catalogue && state.lang !== lang.dataset.lang) {
    const visibleAnchor = [...document.querySelectorAll('main section[id], #ref-count')].reverse()
      .find(node => node.getBoundingClientRect().top <= 170);
    const top = visibleAnchor?.getBoundingClientRect().top;
    const y = window.scrollY;
    state.lang = lang.dataset.lang;
    syncAddress();
    render();
    const currentAnchor = visibleAnchor && byId(visibleAnchor.id);
    const offset = currentAnchor ? currentAnchor.getBoundingClientRect().top - top : 0;
    // Browser scroll anchoring may adjust during rendering; measure against the retained section.
    window.scrollTo({top: currentAnchor ? window.scrollY + offset : y, behavior: 'instant'});
    return;
  }
  const control = event.target.closest('[data-action]');
  if (!control || !catalogue || control.closest('svg')) return;
  if (control.tagName === 'A') return linkNavigation(control, event);
  const action = control.dataset.action;
  switch (action) {
    case 'mode':
      if (state.mode === control.dataset.mode) return;
      if (state.mode !== 'list' && control.dataset.mode !== 'list') graph.fit();
      state.mode = control.dataset.mode;
      syncAddress('#map');
      rerenderMap();
      break;
    case 'filters':
      state.filterOpen = !state.filterOpen;
      mapUi.drawer.hidden = !state.filterOpen;
      control.setAttribute('aria-expanded', String(state.filterOpen));
      break;
    case 'zoom-in': graph.zoom(.8); break;
    case 'zoom-out': graph.zoom(1.25); break;
    case 'fit': graph.fit(); break;
    case 'region': graph.showRegion(control.dataset.region); break;
    case 'clear': {
      const willDisappear = !control.id;
      clearFilters();
      if (willDisappear) mapUi.search.focus({preventScroll: true});
      break;
    }
    case 'topic': selectTopic(control.dataset.topic, control.id); break;
    case 'edge': selectEdge(control.dataset.edge); break;
    case 'close': closeSelection(); break;
    case 'jump-detail': scrollToElement(mapUi.aside, byId('detail-heading')); break;
    case 'clear-refs': resetReferences(); break;
  }
}

function closeSelection() {
  const previous = state.topic;
  state.topic = '';
  state.edge = '';
  if (state.mode === 'focus') graph.fit();
  syncAddress('#map');
  paintMap();
  const alternative = byId((state.mode === 'list' ? 'list-' : 'node-') + previous);
  const trigger = byId(savedTrigger) ?? alternative ?? mapUi.search;
  trigger.focus({preventScroll: true});
}

function initEvents() {
  document.addEventListener('click', clickPortal);
  document.addEventListener('input', event => {
    if (event.target.id === 'map-search') {
      state.search = event.target.value;
      paintMap();
    }
    if (event.target.id === 'ref-search') {
      state.refSearch = event.target.value;
      paintReferences();
    }
  });
  document.addEventListener('change', event => {
    const {filter, refField} = event.target.dataset;
    if (filter) {
      const {checked, value} = event.target;
      if (checked) filters[filter].add(value);
      else filters[filter].delete(value);
      paintMap();
    }
    if (refField) {
      state[refField] = event.target.value;
      paintReferences();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && event.target.closest('#map') && (state.topic || state.edge)) {
      event.preventDefault();
      closeSelection();
    }
  });
  window.addEventListener('popstate', () => {
    if (!catalogue) return;
    const next = readAddress();
    const changedLang = next.lang !== state.lang;
    if (state.mode !== next.mode || (state.mode === 'focus' && state.topic !== next.topic)) graph.fit();
    Object.assign(state, next);
    validateAddress();
    if (changedLang) render();
    else rerenderMap();
    openReferenceHash();
  });
  matchMedia('(max-width: 719px)').addEventListener('change', () => {
    if (mapUi) graph.fit();
  });
}

function openReferenceHash() {
  if (!location.hash.startsWith('#ref-P-')) return;
  const ref = byId(location.hash.slice(1));
  if (ref?.tagName === 'DETAILS') ref.open = true;
}

async function load() {
  const feedback = byId('load-feedback');
  const mapCopy = {
    ja: '研究データを読み込めませんでした。もう一度読み込むか、公開済みの研究マップに進めます。',
    en: 'Research data could not be loaded. Try again or explore the published maps.'
  };
  feedback.lang = state.lang;
  feedback.textContent = t('loading');
  try {
    const inline = byId('inline-data');
    const records = inline ? JSON.parse(inline.textContent) : Object.fromEntries(await Promise.all(files.map(async name => {
      const response = await fetch('./data/' + name + '.json');
      if (!response.ok) throw new Error('Catalogue request failed');
      return [name, await response.json()];
    })));
    records.dimensions.sort((a, b) => a.display_order - b.display_order);
    catalogue = records;
    indexes = makeIndexes(records);
    validateAddress();
    render();
    syncAddress(location.hash, true);
    openReferenceHash();
    if (location.hash) {
      requestAnimationFrame(() => byId(location.hash.slice(1))?.scrollIntoView({behavior: 'instant'}));
    }
    feedback.replaceChildren();
  } catch (error) {
    catalogue = null;
    const retry = button(t('retry'), 'retry');
    retry.addEventListener('click', load, {once: true});
    feedback.replaceChildren(paragraph(mapCopy[state.lang]),
      el('div', {class: 'actions'}, retry, link(t('publishedTitle'), '#published')));
  }
}

initEvents();
load();
