import {svgEl, volume} from './dom.js';

const rows = [['D01', 'D02', 'D03', 'D07'], ['D04', 'D05', 'D06', 'D08']];
const graphWidth = 1000;
const cellW = 225;
const gapX = 25;
const marginX = 12;
const nodeHeight = 34;
const step = 40;
const mobile = matchMedia('(max-width: 719px)');

function roundPath(points, radius = 7) {
  let path = 'M' + points[0].join(' ');
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const corner = (other) => {
      const length = Math.hypot(other[0] - x, other[1] - y) || 1;
      const factor = Math.min(radius, length / 2) / length;
      return [x + (other[0] - x) * factor, y + (other[1] - y) * factor];
    };
    path += 'L' + corner(points[i - 1]).join(' ') + 'Q' + [x, y, ...corner(points[i + 1])].join(' ');
  }
  return path + 'L' + points.at(-1).join(' ');
}

function overviewLayout(dimensions, topics) {
  const groups = rows.map(row => row.map(id => dimensions.find(d => d.dimension_id === id)).filter(Boolean));
  const remaining = dimensions.filter(d => !rows.flat().includes(d.dimension_id));
  for (let i = 0; i < remaining.length; i += 4) groups.push(remaining.slice(i, i + 4));
  const placements = new Map();
  const regions = new Map();
  let y = 12;
  for (const [row, group] of groups.entries()) {
    const slots = topics.filter(t => group.some(d => d.dimension_id === t.primary_dimension));
    const h = 55 + step * Math.max(1, ...slots.map(t => t.map_slot + 1));
    for (const [col, dimension] of group.entries()) {
      const x = marginX + col * (cellW + gapX);
      const region = {x, y, w: cellW, h, row, col};
      const id = dimension.dimension_id;
      regions.set(id, region);
      for (const t of slots.filter(t => t.primary_dimension === id)) {
        placements.set(t.topic_id, {x: x + 11, y: y + 44 + step * t.map_slot, w: cellW - 22, row, col, region});
      }
    }
    y += h + 31;
  }
  return {placements, regions, w: graphWidth, h: y - 16};
}

function focusLayout(topics, selected) {
  const placements = new Map();
  const center = {x: 500, y: 191};
  const surrounding = topics.filter(t => t.topic_id !== selected);
  for (const [i, t] of surrounding.entries()) {
    const angle = -Math.PI / 2 + 2 * Math.PI * i / surrounding.length;
    const x = center.x + 340 * Math.cos(angle);
    const y = center.y + 150 * Math.sin(angle);
    placements.set(t.topic_id, {x: x - 104, y: y - nodeHeight / 2, w: 208});
  }
  if (selected) placements.set(selected, {x: center.x - 112, y: center.y - nodeHeight / 2, w: 224});
  return {placements, regions: new Map(), w: graphWidth, h: 382};
}

function overviewRoute(a, b, offset) {
  const ay = a.y + nodeHeight / 2;
  const by = b.y + nodeHeight / 2;
  if (a.row === b.row && a.col === b.col) {
    const lane = a.x - 5 - offset % 4;
    return roundPath([[a.x, ay], [lane, ay], [lane, by], [b.x, by]]);
  }
  if (a.row === b.row && Math.abs(a.col - b.col) === 1) {
    const sign = Math.sign(b.col - a.col);
    const ax = a.x + (sign > 0 ? a.w : 0);
    const bx = b.x + (sign < 0 ? b.w : 0);
    const midpoint = (ax + bx) / 2 + offset % 4;
    return 'M' + ax + ' ' + ay + 'C' + [midpoint, ay, midpoint, by, bx, by].join(' ');
  }
  const side = a.col > b.col ? -1 : 1;
  const ax = a.x + (side > 0 ? a.w : 0);
  const bx = b.x + (a.col < b.col ? 0 : b.w);
  const an = ax + side * (14 + offset % 5);
  const bn = bx + (a.col < b.col ? -1 : 1) * (14 + offset % 5);
  const upper = a.row <= b.row ? a.region : b.region;
  const lane = upper.y + upper.h + 6 + (offset * 3) % 18;
  return roundPath([[ax, ay], [an, ay], [an, lane], [bn, lane], [bn, by], [bx, by]]);
}

function focusRoute(a, b, bend) {
  const start = [a.x + a.w / 2, a.y + nodeHeight / 2];
  const target = [b.x + b.w / 2, b.y + nodeHeight / 2];
  const dx = target[0] - start[0];
  const dy = target[1] - start[1];
  const distance = Math.hypot(dx, dy) || 1;
  const control = [(start[0] + target[0]) / 2 - bend * dy / distance,
    (start[1] + target[1]) / 2 + bend * dx / distance];
  const tangentX = target[0] - control[0];
  const tangentY = target[1] - control[1];
  const factor = Math.max(Math.abs(tangentX) / (b.w / 2), Math.abs(tangentY) / (nodeHeight / 2)) || 1;
  const end = [target[0] - tangentX / factor, target[1] - tangentY / factor];
  return 'M' + start.join(' ') + 'Q' + [...control, ...end].join(' ');
}

function shape(status, x, y, color) {
  if (status === 'in_progress') return svgEl('path', {d: `M${x} ${y-6}l6 6-6 6-6-6z`, fill: color});
  return svgEl('g', {},
    svgEl('circle', {cx: x, cy: y, r: '5.2', stroke: color, 'stroke-width': '1.35', fill: 'none'}),
    status === 'published' && svgEl('circle', {cx: x, cy: y, r: '2.65', fill: color})
  );
}

export class LandscapeGraph {
  constructor() {
    this.points = new Map();
    this.camera = null;
    this.renderer = null;
  }

  render(model) {
    const {dimensions, allTopics, topics, edges, selected, relation, neighborIds, text, lang, callbacks, isFocus} = model;
    const layout = isFocus ? focusLayout(topics, selected) : overviewLayout(dimensions, allTopics);
    this.layout = layout;
    this.renderer = svgEl('svg', {class: 'map-svg', tabindex: '0', role: 'group',
      'aria-label': text.title, 'aria-describedby': 'map-pan-hint'});
    const svg = this.renderer;
    const palette = new Map(dimensions.map(d => [d.dimension_id, d.color]));
    const marker = svgEl('marker', {id: 'edge-arrow', viewBox: '0 0 7 7', refX: 6, refY: 3.5,
      markerWidth: 7, markerHeight: 7, orient: 'auto', markerUnits: 'userSpaceOnUse'},
    svgEl('path', {d: 'M0 0L7 3.5 0 7Z', fill: '#a3b6ca'}));
    svg.append(svgEl('defs', {}, marker));

    for (const d of dimensions) {
      const area = layout.regions.get(d.dimension_id);
      if (!area) continue;
      const name = d['name_' + lang];
      const title = name.length > 27 ? (lang === 'en' ? 'Collective & Emergent' : name) : name;
      const button = svgEl('g', {class: 'svg-region', 'data-action': 'region', 'data-region': d.dimension_id, 'aria-hidden': 'true'},
        svgEl('rect', {class: 'svg-cluster', x: area.x, y: area.y, width: area.w, height: area.h, rx: 8}),
        svgEl('circle', {cx: area.x + 15, cy: area.y + 22, r: 3.5, fill: d.color}),
        svgEl('text', {class: 'svg-domain', x: area.x + 25, y: area.y + 27, fill: d.color}, title),
        svgEl('line', {class: 'svg-divider', x1: area.x + 10, y1: area.y + 35, x2: area.x + area.w - 10, y2: area.y + 35}));
      svg.append(button);
    }

    const edgeLanes = new Map();
    for (const [i, r] of edges.entries()) {
      const a = layout.placements.get(r.source_id);
      const b = layout.placements.get(r.target_id);
      if (!a || !b) continue;
      const pair = [r.source_id, r.target_id].sort().join('/');
      const lane = edgeLanes.get(pair) ?? 0;
      edgeLanes.set(pair, lane + 1);
      const direction = r.source_id < r.target_id ? 1 : -1;
      const bend = lane === 0 ? 0 : Math.ceil(lane / 2) * 48 * (lane % 2 ? 1 : -1) * direction;
      const d = isFocus ? focusRoute(a, b, bend) : overviewRoute(a, b, i);
      const active = relation === r.relation_id;
      const linked = selected === r.source_id || selected === r.target_id;
      svg.append(svgEl('g', {class: 'svg-edge' + (active ? ' is-active' : linked ? ' is-related' : selected ? ' is-muted' : ''),
        'data-action': 'edge', 'data-edge': r.relation_id, 'data-evidence': r.evidence_level, 'aria-hidden': 'true'},
      svgEl('title', {}, text.edge(r)),
      svgEl('path', {class: 'svg-edge-stroke', d, ...(r.directed ? {'marker-end': 'url(#edge-arrow)'} : {})}),
      svgEl('path', {class: 'svg-edge-hit', d})));
    }

    const appendNode = t => {
      const id = t.topic_id;
      const p = layout.placements.get(id);
      const color = palette.get(t.primary_dimension);
      const name = t['map_label_' + lang];
      const label = name === 'Complementary Learning Systems' ? 'Complementary Learning (CLS)' : name;
      const status = text.status(t.status);
      const volumeLabel = t.volume ? volume(t.volume) : '';
      const availableWidth = p.w - 27 - (volumeLabel ? 38 : 0);
      const node = svgEl('g', {id: 'node-' + id, class: 'svg-node' + (id === selected ? ' is-selected' :
        neighborIds.has(id) ? ' is-related' : selected ? ' is-muted' : ''),
      transform: `translate(${p.x} ${p.y})`, style: '--tone:' + color,
      role: 'button', tabindex: '0', 'aria-pressed': String(id === selected), 'data-action': 'topic',
      'data-topic': id, 'data-status': t.status, 'aria-label': name + ' · ' + status + (volumeLabel ? ' · ' + volumeLabel : '')});
      const labelElement = svgEl('text', {x: '22', y: '21.5'}, label);
      node.append(svgEl('title', {}, t['title_' + lang] + ' · ' + status),
        svgEl('rect', {width: p.w, height: nodeHeight, rx: 5}),
        shape(t.status, 11, nodeHeight / 2, color), labelElement,
        volumeLabel && svgEl('text', {class: 'svg-volume', x: p.w - 7, y: '21', 'text-anchor': 'end', 'aria-hidden': 'true'}, volumeLabel));
      svg.append(node);
      // At this size only the longest canonical labels require horizontal fitting.
      const naturalWidth = label.length * (lang === 'ja' && /[^\x00-\x7F]/.test(label) ? 12.9 : 6.8);
      if (naturalWidth > availableWidth) {
        labelElement.setAttribute('textLength', availableWidth);
        labelElement.setAttribute('lengthAdjust', 'spacingAndGlyphs');
      }
    };
    topics.forEach(appendNode);
    this.constrain();
    this.apply();
    this.bind(svg, callbacks);
    return svg;
  }

  bind(svg, callbacks) {
    svg.addEventListener('click', event => {
      if (this.dragged) return;
      const control = event.target.closest('[data-action]');
      if (!control) return;
      if (control.dataset.action === 'region') callbacks.region(control.dataset.region);
      if (control.dataset.action === 'topic') callbacks.topic(control.dataset.topic, control.id);
      if (control.dataset.action === 'edge') callbacks.edge(control.dataset.edge);
    });
    svg.addEventListener('keydown', event => {
      const node = event.target.closest('[data-topic]');
      if (node && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        callbacks.topic(node.dataset.topic, node.id);
        return;
      }
      const directions = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};
      if (directions[event.key] && this.camera) {
        event.preventDefault();
        const [x, y] = directions[event.key];
        this.pan(x * this.camera.w / 12, y * this.camera.h / 12);
      } else if (['+', '=', '-', 'Home'].includes(event.key)) {
        event.preventDefault();
        if (event.key === 'Home') this.fit();
        else this.zoom(event.key === '-' ? 1.25 : 0.8);
      }
    });
    svg.addEventListener('wheel', event => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      this.zoom(event.deltaY > 0 ? 1.16 : 0.86);
    }, {passive: false});
    this.points.clear();
    this.dragged = false;
    svg.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      if (!this.points.size) this.dragged = false;
      this.points.set(event.pointerId, [event.clientX, event.clientY]);
    });
    svg.addEventListener('pointermove', event => {
      const previous = this.points.get(event.pointerId);
      if (!previous) return;
      const current = [event.clientX, event.clientY];
      const other = [...this.points].find(([key]) => key !== event.pointerId)?.[1];
      this.points.set(event.pointerId, current);
      if (other) {
        const start = Math.hypot(previous[0] - other[0], previous[1] - other[1]);
        const end = Math.hypot(current[0] - other[0], current[1] - other[1]);
        if (start > 4 && end > 4) this.zoom(start / end);
      }
      if (!this.camera) return;
      const dx = current[0] - previous[0];
      const dy = current[1] - previous[1];
      if (other || Math.hypot(dx, dy) > 2 || this.dragged) {
        this.dragged = true;
        svg.classList.add('is-dragging');
        if (!svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);
        if (!other) this.pan(-dx * this.camera.w / svg.clientWidth, -dy * this.camera.h / svg.clientHeight);
      }
    });
    const release = event => {
      this.points.delete(event.pointerId);
      if (!this.points.size) svg.classList.remove('is-dragging');
    };
    svg.addEventListener('pointerup', release);
    svg.addEventListener('pointercancel', release);
    svg.addEventListener('pointerleave', event => {
      if (!svg.hasPointerCapture(event.pointerId)) release(event);
    });
  }

  constrain() {
    if (!this.camera || !this.layout) return;
    const c = this.camera;
    c.x = Math.max(0, Math.min(this.layout.w - c.w, c.x));
    c.y = Math.max(0, Math.min(this.layout.h - c.h, c.y));
  }

  apply() {
    if (!this.renderer) return;
    const camera = this.camera ?? {x: 0, y: 0, w: this.layout.w, h: this.layout.h};
    const svg = this.renderer;
    svg.setAttribute('viewBox', [camera.x, camera.y, camera.w, camera.h].join(' '));
    svg.style.setProperty('--map-ratio', (mobile.matches ? camera.w / camera.h : this.layout.w / this.layout.h).toFixed(3));
    svg.classList.toggle('is-zoomed', Boolean(this.camera));
    // Mobile overview exposes large region controls and the accessible list.
    for (const node of svg.querySelectorAll('.svg-node')) {
      const item = this.layout.placements.get(node.dataset.topic);
      const view = this.camera;
      const onscreen = !view || (item.x < view.x + view.w && item.x + item.w > view.x &&
        item.y < view.y + view.h && item.y + nodeHeight > view.y);
      const available = onscreen && (Boolean(view) || !mobile.matches);
      node.setAttribute('tabindex', available ? '0' : '-1');
      node.setAttribute('aria-hidden', String(!available));
    }
  }

  fit() {
    this.camera = null;
    this.apply();
  }

  zoom(factor) {
    if (!this.layout) return;
    const {w, h} = this.layout;
    const c = this.camera ?? {x: 0, y: 0, w, h};
    const change = Math.min(w / c.w, h / c.h, Math.max(105 / c.w, factor));
    const width = c.w * change;
    const height = c.h * change;
    if (width > w * .98 && height > h * .98) return this.fit();
    this.camera = {x: c.x + (c.w - width) / 2, y: c.y + (c.h - height) / 2, w: width, h: height};
    this.constrain();
    this.apply();
  }

  pan(x, y) {
    if (!this.camera) return;
    this.camera.x += x;
    this.camera.y += y;
    this.constrain();
    this.apply();
  }

  showRegion(id) {
    const r = this.layout?.regions.get(id);
    if (!r) return;
    if (mobile.matches) {
      this.camera = {x: r.x - 7, y: r.y - 7, w: r.w + 14, h: r.h + 14};
    } else {
      const width = Math.min(this.layout.w, Math.max(r.w + 20, (r.h + 20) * this.layout.w / this.layout.h));
      const height = this.layout.h * width / this.layout.w;
      this.camera = {x: r.x + (r.w - width) / 2, y: r.y + (r.h - height) / 2, w: width, h: height};
    }
    this.constrain();
    this.apply();
  }
}
