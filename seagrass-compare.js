globalThis.createSeagrassComparison = ({ get, sites, taxa, commonNames, stationRegions, scientificName, redrawMap }) => {
  const button = get('compare-toggle');
  const tools = get('compare-tools');
  const picker = get('compare-station');
  const analyze = get('compare-analyze');
  const results = get('compare-results');
  const selectedList = get('compare-selected');
  const status = get('compare-status');
  const taxonPicker = get('compare-taxon');
  const totalId = taxa.indexOf('Total seagrass');
  const colors = ['#0caa99', '#cf6c2c', '#687bde', '#bb4e94', '#77911a', '#c14855', '#3578a7', '#9d7710'];
  const dashes = ['', '8 4', '3 3', '10 3 2 3', '1 4', '12 5', '5 2', '2 6'];
  const selected = new Set();
  let active = false;
  let analyzed = [];

  const stationName = ([, code]) => {
    const region = stationRegions.get(code);
    return region ? code + ' · ' + region : code;
  };

  [...sites].sort((a, b) => a[1].localeCompare(b[1], undefined, { numeric: true })).forEach(site => {
    picker.add(new Option(stationName(site), sites.indexOf(site)));
  });
  function refreshTaxa() {
    const previous = taxonPicker.value;
    const counts = taxa.map(() => 0);
    for (const [, , series] of analyzed) {
      for (const [, , metrics] of Object.values(series)) {
        for (const [id] of metrics) counts[id] += 1;
      }
    }
    const options = taxa.flatMap((name, id) => {
      if (id === totalId) return [];
      const option = new Option((commonNames[name] ?? name) + ' (' + counts[id] + ')', id);
      option.disabled = counts[id] === 0;
      return [option];
    });
    taxonPicker.replaceChildren(...options);
    const available = options.filter(option => !option.disabled);
    const preferred = available.find(option => option.value === previous) ?? available[0];
    taxonPicker.disabled = !preferred;
    taxonPicker.value = preferred?.value ?? '';
  }

  function updateSelection(message = '') {
    selectedList.replaceChildren();
    for (const site of selected) {
      const item = document.createElement('li');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove ' + site[1];
      remove.addEventListener('click', () => toggle(site));
      item.append(stationName(site), ' ', remove);
      selectedList.append(item);
    }
    analyze.disabled = selected.size < 2;
    status.textContent = message || selected.size + ' of 8 stations selected.';
  }

  function toggle(site) {
    if (selected.has(site)) selected.delete(site);
    else if (selected.size < 8) selected.add(site);
    else {
      updateSelection('Eight stations selected. Remove a station before adding another.');
      return;
    }
    results.hidden = true;
    updateSelection();
    redrawMap();
  }

  function open(enabled) {
    active = enabled;
    tools.hidden = !enabled;
    button.setAttribute('aria-expanded', String(enabled));
    button.textContent = enabled ? 'Close station comparison' : 'Compare stations';
    if (enabled) get('trends').hidden = true;
    else results.hidden = true;
    redrawMap();
  }

  function svgNode(tag, attributes, value) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, entry] of Object.entries(attributes)) node.setAttribute(key, entry);
    if (value !== undefined) node.textContent = value;
    return node;
  }

  function draw(kind, id) {
    const name = taxa[id];
    const title = get('compare-' + kind + '-title');
    const caption = get('compare-' + kind + '-caption');
    const host = get('compare-' + kind + '-chart');
    const legend = get('compare-' + kind + '-legend');
    if (id === null) {
      title.textContent = 'Figure 2. Seagrass cover by taxon.';
      caption.textContent = 'No taxon-specific scores are available for the selected stations.';
      host.replaceChildren();
      legend.replaceChildren();
      return;
    }
    const lines = analyzed.map(([program, code, series], index) => ({
      program, code, number: index + 1, color: colors[index], dash: dashes[index],
      points: Object.entries(series).flatMap(([year, [, , metrics]]) => {
        const score = metrics.find(metric => metric[0] === id);
        return score ? [[Number(year), score[1], score[2]]] : [];
      }).sort((a, b) => a[0] - b[0])
    }));
    const years = lines.flatMap(line => line.points.map(([year]) => year));
    const first = Math.min(...years);
    const last = Math.max(...years);
    title.replaceChildren(kind === 'total' ? 'Figure 1. Total seagrass cover' : 'Figure 2. Cover of ');
    if (kind !== 'total') title.append(...scientificName(name));
    title.append(' across selected stations', years.length ? ', ' + (first === last ? first : first + '–' + last) + '.' : '.');
    caption.textContent = 'Points show annual mean Braun–Blanquet cover scores (0–5) for each station. Gaps indicate years without a recorded score. Data source: Florida SEACAR.';
    legend.replaceChildren(...lines.map(line => {
      const item = document.createElement('li');
      const key = svgNode('svg', { width: 27, height: 12, viewBox: '0 0 27 12', 'aria-hidden': 'true' });
      key.append(svgNode('line', { x1: 1, y1: 6, x2: 26, y2: 6, stroke: line.color, 'stroke-width': 3, 'stroke-dasharray': line.dash }));
      item.append(key, ' ', line.number + '. ' + line.code, line.points.length ? '' : ' (no scores)');
      return item;
    }));
    if (!years.length) {
      host.textContent = 'No scores for this selection at the selected stations.';
      return;
    }
    const chart = svgNode('svg', { viewBox: '0 0 680 260', role: 'img', 'aria-label': title.textContent });
    const x = year => first === last ? 350 : 52 + (year - first) / (last - first) * 598;
    const y = value => 207 - value * 36;
    for (let value = 0; value <= 5; value += 1) {
      chart.append(
        svgNode('line', { x1: 52, x2: 650, y1: y(value), y2: y(value), class: 'seagrass-gridline' }),
        svgNode('text', { x: 41, y: y(value) + 4, 'text-anchor': 'end' }, value)
      );
    }
    const ticks = new Set([first, last]);
    for (let year = first + 3; year <= last - 3; year += 1) if (year % 5 === 0) ticks.add(year);
    for (const year of ticks) chart.append(svgNode('text', { x: x(year), y: 227, 'text-anchor': 'middle' }, year));
    chart.append(
      svgNode('text', { x: 350, y: 251, 'text-anchor': 'middle' }, 'Survey year'),
      svgNode('text', { transform: 'translate(17 118) rotate(-90)', 'text-anchor': 'middle' }, 'Mean cover score')
    );
    for (const { code, color, dash, points } of lines) {
      points.forEach(([year, value, count], index) => {
        const previous = points[index - 1];
        if (previous && previous[0] === year - 1) {
          chart.append(svgNode('line', {
            x1: x(previous[0]), x2: x(year), y1: y(previous[1]), y2: y(value),
            stroke: color, 'stroke-width': 2.5, 'stroke-dasharray': dash
          }));
        }
        const point = svgNode('circle', { cx: x(year), cy: y(value), r: 4, fill: color });
        point.append(svgNode('title', {}, code + ' · ' + year + ' · ' + value + ' / 5 · ' + count + ' records'));
        chart.append(point);
      });
    }
    host.replaceChildren(chart);
  }

  button.addEventListener('click', () => open(!active));
  get('compare-add').addEventListener('click', () => {
    if (picker.value === '') return;
    const site = sites[Number(picker.value)];
    if (selected.has(site)) updateSelection('That station is already selected.');
    else toggle(site);
  });
  analyze.addEventListener('click', () => {
    if (selected.size < 2) return;
    analyzed = [...selected];
    draw('total', totalId);
    refreshTaxa();
    draw('species', taxonPicker.disabled ? null : Number(taxonPicker.value));
    results.hidden = false;
    results.focus({ preventScroll: true });
    results.scrollIntoView({ block: 'start' });
  });
  taxonPicker.addEventListener('change', () => draw('species', Number(taxonPicker.value)));
  updateSelection();
  return {
    isActive: () => active,
    numberOf: site => active ? [...selected].indexOf(site) + 1 : 0,
    toggle,
    hide: () => {
      active = false;
      button.hidden = tools.hidden = results.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.textContent = 'Compare stations';
    },
    show: () => { button.hidden = false; }
  };
};
