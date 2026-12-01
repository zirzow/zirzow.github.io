globalThis.createSeagrassTrends = ({ get, taxa, commonNames, scientificName }) => {
  const panel = get('trends');
  const toggles = get('trend-taxa');
  const showSd = get('show-sd');
  const showCount = get('show-count');
  const showValue = get('show-value');
  showSd.checked = showCount.checked = showValue.checked = false;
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
    const ranges = showSd.checked ? lines.flatMap(({ id }) => [...selection.scores.get(id).values()]
      .filter(score => score.sd !== undefined).map(({ mean, sd }) => [mean - sd, mean + sd])) : [];
    const low = Math.floor(Math.min(0, ...ranges.map(([min]) => min)));
    const high = Math.ceil(Math.max(5, ...ranges.map(([, max]) => max)));
    const labelsOn = showCount.checked || showValue.checked;
    const y = score => 207 - (score - low) * (labelsOn ? 155 : 180) / (high - low);
    const pointLabels = [];
    for (let score = low; score <= high; score += 1) {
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
        if (showSd.checked && score.sd !== undefined) {
          const top = y(score.mean + score.sd);
          const bottom = y(score.mean - score.sd);
          const [cx] = point;
          svg.append(svgElement('path', {
            d: `M ${cx} ${top} V ${bottom} M ${cx - 4} ${top} h 8 M ${cx - 4} ${bottom} h 8`,
            fill: 'none', stroke: color, 'stroke-width': 1.4
          }));
        }
        const dot = svgElement('circle', { cx: point[0], cy: point[1], r: 4, fill: color });
        dot.append(svgElement('title', {}, `${taxa[id]} · ${year} · ${score.mean.toFixed(2)} / 5 · ${score.count} records`));
        svg.append(dot);
        if (labelsOn) {
          const parts = [];
          if (showValue.checked) parts.push(Number(score.mean.toFixed(3)).toString());
          if (showCount.checked) parts.push('n=' + score.count);
          const top = showSd.checked && score.sd !== undefined ? y(score.mean + score.sd) : point[1];
          pointLabels.push(svgElement('text', {
            x: point[0], y: top - 8, 'text-anchor': 'middle', class: 'seagrass-point-label'
          }, parts.join(' · ')));
        }
        previous = point;
      }
    }
    svg.append(...pointLabels);
    const empty = document.createElement('p');
    empty.className = 'az-note';
    empty.textContent = emptyMessage;
    target.replaceChildren(hasPoints ? svg : empty);
  }

  const columns = ['Year', 'Common name', 'Scientific name', 'Mean cover score (0–5)', 'Quadrat score records', 'Sample SD'];
  const toolUrl = 'https://zirzowlab.org/seagrass.html';
  const citations = program => {
    const accessed = new Date().toISOString().slice(0, 10);
    return [
      `Florida SEACAR. Program ${program}, standardized SAV monitoring data. https://data.florida-seacar.org/programs/details/${program}. Accessed ${accessed}.`,
      `Zirzow, A. C. (n.d.). Eyes on Seagrass [Interactive web tool]. ZirzowLab. ${toolUrl}. Accessed ${accessed}.`
    ];
  };

  function download(blob, name) {
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  function configureExports(kind, lines) {
    const { years, scores, program, code, region } = selection;
    const rows = lines.flatMap(({ id }) => years.map(year => {
      const name = taxa[id];
      const score = scores.get(id).get(year);
      return [year, commonNames[name] ?? name, id === totalId ? '' : name, score?.mean ?? '', score?.count ?? '', score?.sd?.toFixed(4) ?? ''];
    }));
    const table = get(kind + '-table');
    table.replaceChildren();
    table.createCaption().textContent = rows.length
      ? 'Annual scores used in this figure. Blank values indicate unrecorded scores.'
      : 'Select a taxon to view its annual scores.';
    const header = table.createTHead().insertRow();
    columns.forEach(name => {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = name;
      header.append(cell);
    });
    const body = table.createTBody();
    for (const values of rows) {
      const row = body.insertRow();
      values.forEach((value, index) => {
        const cell = row.insertCell();
        if (index === 2 && value) cell.append(...scientificName(value));
        else cell.textContent = value;
      });
    }

    const chart = get(kind + '-chart').querySelector('svg');
    const png = get(kind + '-png');
    get(kind + '-source').href = 'https://data.florida-seacar.org/programs/details/' + program;
    const status = get(kind + '-export-status');
    status.hidden = true;
    const csv = get(kind + '-csv');
    png.disabled = csv.disabled = !chart;
    const name = `seagrass-${program}-${code}-${kind}`.replace(/[^a-z0-9_-]/gi, '-');
    const title = get(kind + '-title').textContent;
    const description = get(kind + '-caption').textContent;
    csv.onclick = () => {
      const credits = citations(program);
      const records = [
        [...columns, 'Station code', 'Region', 'SEACAR program', 'Figure title', 'Figure description', 'Data citation', 'Web tool citation'],
        ...rows.map(row => [...row, code, region, program, title, description, ...credits])
      ];
      const text = records.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n');
      download(new Blob(['\uFEFF', text, '\r\n'], { type: 'text/csv;charset=utf-8' }), name + '.csv');
    };
    png.onclick = async () => {
      try {
        await saveChartImage(chart, name, title, description, citations(program), kind === 'taxa' ? lines : []);
      } catch {
        status.textContent = 'The PNG could not be saved. Please try again.';
        status.hidden = false;
      }
    };
  }

  async function saveChartImage(chart, name, title, description, credits, legend) {
    const copy = chart.cloneNode(true);
    copy.setAttribute('width', '680');
    copy.setAttribute('height', '260');
    copy.querySelectorAll('text').forEach(node => {
      node.setAttribute('fill', '#142536');
      node.setAttribute('font-family', 'system-ui, sans-serif');
      node.setAttribute('font-size', node.classList.contains('seagrass-point-label') ? '11' : '14');
    });
    copy.querySelectorAll('.seagrass-gridline').forEach(node => node.setAttribute('stroke', '#c9d4dc'));
    const svg = new XMLSerializer().serializeToString(copy);
    const src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const image = new Image();
      image.src = src;
      await image.decode();
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      const width = 760;
      const blocks = [
        [title, 'bold 17px system-ui', 23],
        [description, '14px system-ui', 20],
        ['Data source: ' + credits[0], '13px system-ui', 18],
        ['Cite this tool: ' + credits[1], '13px system-ui', 18]
      ];
      const wrapped = blocks.map(([value, font, lineHeight]) => {
        context.font = font;
        const lines = [];
        let line = '';
        for (const word of value.split(/\s+/)) {
          const next = line ? line + ' ' + word : word;
          if (line && context.measureText(next).width > width - 64) {
            lines.push(line);
            line = word;
          } else {
            line = next;
          }
        }
        lines.push(line);
        return { font, lineHeight, lines };
      });
      const height = 285 + legend.length * 19 + wrapped.reduce((sum, block) => sum + block.lines.length * block.lineHeight + 9, 0);
      canvas.width = width * 2;
      canvas.height = height * 2;
      context.scale(2, 2);
      context.fillStyle = '#fff';
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 40, 8, 680, 260);
      context.fillStyle = '#142536';
      let y = 280;
      context.font = '13px system-ui';
      for (const { id, color, dash } of legend) {
        context.strokeStyle = color;
        context.lineWidth = 2.5;
        context.setLineDash(dash ? dash.split(' ').map(Number) : []);
        context.beginPath();
        context.moveTo(32, y - 4);
        context.lineTo(64, y - 4);
        context.stroke();
        const taxon = taxa[id];
        context.fillText(commonNames[taxon] ? `${commonNames[taxon]} (${taxon})` : taxon, 74, y);
        y += 19;
      }
      for (const { font, lineHeight, lines } of wrapped) {
        context.font = font;
        for (const line of lines) {
          context.fillText(line, 32, y);
          y += lineHeight;
        }
        y += 9;
      }
      const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!png) throw new Error('PNG encoding failed');
      download(png, name + '.png');
    } finally {
      URL.revokeObjectURL(src);
    }
  }

  async function loadSamples(station) {
    const status = get('samples-status');
    const table = get('samples-table');
    table.hidden = true;
    status.textContent = 'Loading quadrat observations…';
    showSd.disabled = true;
    try {
      const path = `${station.program}-${encodeURIComponent(station.code)}.json`;
      const response = await fetch('/data/seagrass/' + path + '?v=1');
      if (!response.ok) throw new Error('Samples unavailable');
      const source = await response.json();
      if (station !== selection) return;
      const rows = [];
      for (const [year, groups] of Object.entries(source)) {
        for (const [id, samples] of Object.entries(groups)) {
          const score = station.scores.get(Number(id)).get(Number(year));
          if (samples.length < 1 || samples.length !== score?.count) throw new Error('Sample counts differ');
          const mean = samples.reduce((sum, [, , value]) => sum + value, 0) / samples.length;
          if (Math.abs(mean - score.mean) > 0.00051) throw new Error('Annual mean differs');
          score.mean = mean;
          if (samples.length > 1) {
            score.sd = Math.sqrt(samples.reduce((sum, [, , value]) => sum + (value - mean) ** 2, 0) / (samples.length - 1));
          }
          for (const [date, quadrat, value] of samples) rows.push({ date, quadrat, value, id: Number(id) });
        }
      }
      rows.sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id || a.quadrat.localeCompare(b.quadrat, undefined, { numeric: true }));
      table.replaceChildren();
      table.createCaption().textContent = `${rows.length.toLocaleString()} records · Florida SEACAR Program ${station.program}`;
      const head = table.createTHead().insertRow();
      for (const name of ['Sample date', 'Common name', 'Scientific name', 'Quadrat ID', 'Cover score (0–5)']) {
        const th = document.createElement('th');
        th.scope = 'col';
        th.textContent = name;
        head.append(th);
      }
      const body = table.createTBody();
      for (const { date, quadrat, value, id } of rows) {
        const row = body.insertRow();
        const name = taxa[id];
        row.insertCell().textContent = date;
        row.insertCell().textContent = commonNames[name] ?? name;
        if (id !== totalId) row.insertCell().append(...scientificName(name));
        else row.insertCell();
        row.insertCell().textContent = quadrat || '—';
        row.insertCell().textContent = value;
      }
      table.hidden = false;
      status.textContent = '';
      showSd.disabled = ![...station.scores.values()].some(scores => [...scores.values()].some(score => score.sd !== undefined));
      render();
    } catch {
      if (station !== selection) return;
      status.textContent = 'The station’s quadrat observations could not be loaded. Select the station again to retry.';
      return;
    }
    station.loaded = true;
  }

  function render() {
    const { code, region, program, years, scores } = selection;
    const place = region ? code + ', ' + region : code;
    const span = years[0] === years.at(-1) ? String(years[0]) : `${years[0]}–${years.at(-1)}`;
    const sdNote = showSd.checked && !showSd.disabled ? ' Error bars show ±1 sample SD calculated from the original quadrat scores where at least two records are available.' : '';
    const labelsNote = (showValue.checked ? ' Value labels give the annual mean, rounded to three decimal places.' : '') +
      (showCount.checked ? ' The n labels give the number of quadrat score records contributing to each point.' : '');
    const method = `Each point is the mean of included quadrat-level Braun–Blanquet cover scores (0–5) for that year. Gaps indicate years without a recorded score. Source: Florida SEACAR Program ${program}.${sdNote}${labelsNote}`;
    get('total-title').textContent = `Figure 1. Total seagrass cover at station ${place}, ${span}.`;
    get('total-caption').textContent = `Annual means use the reported total-seagrass scores. ${method}`;
    const totalLine = [{ id: totalId, color: palette[0], dash: '' }];
    drawChart(get('total-chart'), totalLine, years,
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
    configureExports('total', totalLine);
    configureExports('taxa', lines);
  }

  toggles.addEventListener('change', render);
  showSd.addEventListener('change', render);
  showCount.addEventListener('change', render);
  showValue.addEventListener('change', render);
  return ([program, code, series], region, selectedTaxon) => {
    if (selection?.program === program && selection.code === code) {
      panel.hidden = false;
      if (!selection.loaded) loadSamples(selection);
      return;
    }
    const scores = new Map(taxa.map((_, id) => [id, new Map()]));
    const surveyYears = Object.keys(series).map(Number).sort((a, b) => a - b);
    const years = Array.from({ length: surveyYears.at(-1) - surveyYears[0] + 1 }, (_, i) => surveyYears[0] + i);
    for (const year of surveyYears) {
      for (const [id, mean, count] of series[year][2]) scores.get(id).set(year, { mean, count });
    }
    selection = { program, code, region, years, scores };
    get('trends-title').textContent = region ? 'Station ' + code + ' · ' + region : 'Station ' + code;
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
    panel.hidden = false;
    showSd.checked = false;
    render();
    loadSamples(selection);
  };
};
