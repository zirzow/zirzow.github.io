globalThis.createSeagrassTrends = ({ get, taxa, commonNames, scientificName }) => {
  const panel = get('trends');
  const toggles = get('trend-taxa');
  const palette = ['#168B80', '#C05C0E', '#5D72CF', '#B54589', '#668713', '#B23C49', '#267BAC'];
  const patterns = ['', '8 4', '3 3', '10 3 2 3', '1 4', '12 5', '5 2'];
  const totalId = taxa.indexOf('Total seagrass');
  let selection;

  function svgElement(tag, attrs, content) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function drawChart(target, lines, years, title, emptyMessage) {
    const svg = svgElement('svg', { viewBox: '0 0 680 260', role: 'img', 'aria-label': title });
    const first = years[0];
    const last = years.at(-1);
    const x = year => first === last ? 340 : 52 + (year - first) / (last - first) * 598;
    const y = score => 207 - 36 * score;
    for (let score = 0; score <= 5; score += 1) {
      svg.append(
        svgElement('line', { x1: 52, x2: 650, y1: y(score), y2: y(score), class: 'seagrass-gridline' }),
        svgElement('text', { x: 41, y: y(score) + 4, 'text-anchor': 'end' }, score)
      );
    }
    const yearTicks = new Set([first, ...years.filter(year => year - first >= 3 && last - year >= 3 && year % 5 === 0), last]);
    for (const year of yearTicks) {
      svg.append(svgElement('text', { x: x(year), y: 228, 'text-anchor': 'middle' }, year));
    }
    svg.append(
      svgElement('text', { x: 350, y: 252, 'text-anchor': 'middle' }, 'Survey year'),
      svgElement('text', { transform: 'translate(17 118) rotate(-90)', 'text-anchor': 'middle' }, 'Mean cover score')
    );
    let hasPoints = false;
    for (const { id, color, dash } of lines) {
      const scores = selection.scores.get(id);
      let previous = null;
      for (const year of years) {
        const score = scores.get(year);
        if (!score) {
          previous = null;
          continue;
        }
        hasPoints = true;
        const point = [x(year), y(score.mean)];
        if (previous) {
          svg.append(svgElement('line', {
            x1: previous[0], y1: previous[1], x2: point[0], y2: point[1],
            stroke: color, 'stroke-width': 2.5, 'stroke-dasharray': dash
          }));
        }
        const dot = svgElement('circle', { cx: point[0], cy: point[1], r: 4, fill: color });
        dot.append(svgElement('title', {}, `${taxa[id]} · ${year} · ${score.mean.toFixed(2)} / 5 · ${score.count} records`));
        svg.append(dot);
        previous = point;
      }
    }
    const empty = document.createElement('p');
    empty.className = 'az-note';
    empty.textContent = emptyMessage;
    target.replaceChildren(hasPoints ? svg : empty);
  }

  function render() {
    const { code, region, program, years, scores } = selection;
    const place = `${code}, ${region}`;
    const span = years[0] === years.at(-1) ? String(years[0]) : `${years[0]}–${years.at(-1)}`;
    const method = `Each point is the mean of included quadrat-level Braun–Blanquet cover scores (0–5) for that year. Gaps indicate years without a recorded score. Source: Florida SEACAR Program ${program}.`;
    get('total-title').textContent = `Figure 1. Total seagrass cover at station ${place}, ${span}.`;
    get('total-caption').textContent = `Annual means use the reported total-seagrass scores. ${method}`;
    drawChart(get('total-chart'), [{ id: totalId, color: palette[0], dash: '' }], years,
      get('total-title').textContent, 'No total seagrass scores were recorded at this station.');

    const lines = [...toggles.querySelectorAll('input:checked')].map(input => {
      const id = Number(input.value);
      return { id, color: palette[id - 1], dash: patterns[id - 1] };
    });
    get('taxa-title').textContent = `Figure 2. Seagrass cover by taxon at station ${place}, ${span}.`;
    const caption = get('taxa-caption');
    caption.replaceChildren(lines.length ? 'Shown: ' : 'Select a taxon to display its annual scores. ');
    lines.forEach(({ id }, index) => {
      if (index) caption.append(index === lines.length - 1 ? ' and ' : ', ');
      caption.append(...scientificName(taxa[id]));
    });
    if (lines.length) caption.append('. ');
    caption.append(method);
    drawChart(get('taxa-chart'), lines, years, get('taxa-title').textContent,
      'Select a taxon with recorded scores to display its time series.');
  }

  toggles.addEventListener('change', render);
  return ([program, code, series], region, selectedTaxon) => {
    const scores = new Map(taxa.map((_, id) => [id, new Map()]));
    const surveyYears = Object.keys(series).map(Number).sort((a, b) => a - b);
    const years = Array.from({ length: surveyYears.at(-1) - surveyYears[0] + 1 }, (_, i) => surveyYears[0] + i);
    for (const year of surveyYears) {
      for (const [id, mean, count] of series[year][2]) scores.get(id).set(year, { mean, count });
    }
    const sameStation = selection?.program === program && selection.code === code;
    selection = { program, code, region, years, scores };
    get('trends-title').textContent = `Station ${code} · ${region}`;
    if (!sameStation) {
      const options = taxa.flatMap((name, id) => {
        if (id === totalId) return [];
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = id;
        input.disabled = scores.get(id).size === 0;
        input.checked = !input.disabled && (selectedTaxon === totalId || id === selectedTaxon);
        const key = svgElement('svg', { viewBox: '0 0 25 10', width: 25, height: 10, 'aria-hidden': 'true' });
        key.append(svgElement('line', { x1: 1, y1: 5, x2: 24, y2: 5,
          stroke: palette[id - 1], 'stroke-width': 2.5, 'stroke-dasharray': patterns[id - 1] }));
        label.append(input, key, commonNames[name] ?? name);
        if (input.disabled) label.append(' (no scores)');
        return [label];
      });
      if (!options.some(label => label.firstChild.checked)) {
        const available = options.find(label => !label.firstChild.disabled);
        if (available) available.firstChild.checked = true;
      }
      toggles.replaceChildren(...options);
    }
    panel.hidden = false;
    render();
  };
};
