window.createCanalwatchTrend = function createCanalwatchTrend(panel, referenceValues) {
  const stylesheetURL = document.querySelector('link[href*="/canalwatch/map.css"]').href;
  const api = 'https://api.wateratlas.usf.edu/datadownload/';
  const choice = panel.querySelector('select');
  const referenceToggle = panel.querySelector('#cw-reference');
  const title = panel.querySelector('h3');
  const status = panel.querySelector('[role="status"]');
  const figure = panel.querySelector('.cw-figure');
  const plot = figure.querySelector('.cw-plot');
  const figureTitle = figure.querySelector('.cw-figure-title');
  const caption = figure.querySelector('.cw-figure-caption');
  const printButton = panel.querySelector('#cw-print');
  const output = panel.querySelector('output');
  const link = panel.querySelector('a');
  const sessions = new Map();
  const series = new Map();
  const formatDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' });
  const formatValue = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 6 });
  const highValueMeanings = {
    TN: 'More nitrogen overall can support excess algal growth when nitrogen limits growth.',
    TKN: 'Higher values indicate more organic nitrogen and ammonia combined.',
    NO3: 'Higher values indicate more nitrate, a dissolved nutrient that algae can use.',
    NOx: 'Higher values indicate more nitrate and nitrite combined.',
    TP: 'More phosphorus can support excess algal growth when phosphorus limits growth.',
    Chla: 'Higher chlorophyll a generally indicates more suspended algae.',
    Secchi: 'Higher values mean the disk was visible deeper in the water, indicating greater clarity.',
    Salinity: 'Higher values indicate saltier water. Tides and freshwater inflows can shift salinity.',
    DO: 'Higher values indicate more oxygen dissolved in the water. Low oxygen is usually the concern for aquatic life.',
    TempW: 'Higher values mean warmer water, which can hold less dissolved oxygen.'
  };
  let revision = 0;
  let current;
  let selectedStation;
  let requestedKey;

  async function request(path, body) {
    const response = await fetch(api + path, {
      ...(body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error('Water Atlas returned ' + response.status);
    const payload = await response.text();
    return payload.trim() ? JSON.parse(payload) : null;
  }

  function cached(cache, key, load) {
    if (!cache.has(key)) {
      cache.set(key, load().catch(error => {
        cache.delete(key);
        throw error;
      }));
    }
    return cache.get(key);
  }

  function loadStation(id) {
    return cached(sessions, id, async () => {
      const stations = 'CANALWATCH_WQ|' + id;
      const requestId = await request('create', {
        stations, parameters: '', siteId: 14, save: false,
        startDate: '1995-01-01', endDate: new Date().toISOString().slice(0, 10)
      });
      const { Stations, Parameters } = await request('list?id=' + requestId);
      const metadata = Stations.find(row => row.StationID.toLowerCase() === id.toLowerCase());
      if (!metadata || !Parameters.length) return { parameters: [] };
      await request('update', {
        requestId, stations, save: false,
        parameters: Parameters.map(parameter => parameter.Id).join(','),
        startDate: metadata.MinDate.slice(0, 10), endDate: metadata.MaxDate.slice(0, 10)
      });
      return { requestId, parameters: Parameters };
    });
  }

  function showPlot(points, parameter) {
    const width = 720;
    const height = 280;
    const left = 110;
    const right = 690;
    const top = 20;
    const bottom = 225;
    const first = points[0].date;
    const last = points.at(-1).date;
    const values = points.map(point => point.value);
    const snapshotReference = referenceValues.get(parameter.Name);
    const unit = parameter.DisplayName.match(/\(([^()]*)\)\s*$/)?.[1];
    let reference;
    if (referenceToggle.checked) {
      reference = snapshotReference;
      if (!reference) {
        const sorted = [...values].sort((a, b) => a - b);
        reference = { value: sorted[Math.ceil(sorted.length * .75) - 1], unit };
      }
    }
    if (reference) values.push(reference.value);
    const low = Math.min(...values);
    const high = Math.max(...values);
    const gap = high > low ? (high - low) * .08 : Math.abs(high) * .1 || 1;
    const min = low >= 0 ? Math.max(0, low - gap) : low - gap;
    const max = high + gap;
    const x = date => first === last ? (left + right) / 2 : left + (date - first) / (last - first) * (right - left);
    const y = value => bottom - (value - min) / (max - min) * (bottom - top);
    function svg(tag, attributes, label) {
      const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
      if (label) element.textContent = label;
      return element;
    }
    const chart = svg('svg', { viewBox: '0 0 ' + width + ' ' + height, role: 'group',
      'aria-label': parameter.DisplayName + ' by sample date. Use Tab to inspect points.' });
    for (let i = 0; i <= 4; i++) {
      const value = min + (max - min) * i / 4;
      chart.append(svg('line', { x1: left, x2: right, y1: y(value), y2: y(value), class: 'cw-grid' }),
        svg('text', { x: left - 8, y: y(value) + 4, 'text-anchor': 'end' }, formatValue.format(value)));
    }
    const labelX = 21;
    const labelY = (top + bottom) / 2;
    const axisLabel = svg('text', { x: labelX, y: labelY, class: 'cw-axis-title',
      transform: 'rotate(-90 ' + labelX + ' ' + labelY + ')', 'text-anchor': 'middle' });
    const labelLines = parameter.DisplayName.match(/.{1,30}(?:\s|$)|\S+/g) ?? [parameter.DisplayName];
    labelLines.forEach((line, index) => axisLabel.append(svg('tspan', {
      x: labelX, dy: index ? '1.15em' : -0.575 * (labelLines.length - 1) + 'em'
    }, line.trim())));
    chart.append(axisLabel);
    const ticks = first === last ? [first] : Array.from({length: 5}, (_, i) => first + (last - first) * i / 4);
    for (const date of ticks) {
      chart.append(svg('text', { x: x(date), y: bottom + 22, 'text-anchor': 'middle' }, formatDate.format(date)));
    }
    chart.append(svg('text', { x: (left + right) / 2, y: bottom + 45, 'text-anchor': 'middle' }, 'Sample date'));
    if (points.length > 1) {
      chart.append(svg('polyline', { points: points.map(point => x(point.date) + ',' + y(point.value)).join(' '), class: 'cw-line' }));
    }
    for (const point of points) {
      const label = formatDate.format(point.date) + ' · ' + formatValue.format(point.value);
      const dot = svg('circle', { cx: x(point.date), cy: y(point.value), r: 4, class: 'cw-dot',
        tabindex: 0, 'aria-label': label });
      dot.append(svg('title', {}, label));
      for (const event of ['focus', 'pointerenter', 'click']) dot.addEventListener(event, () => { output.textContent = label; });
      chart.append(dot);
    }
    const referenceLabel = reference ? [formatValue.format(reference.value), reference.unit].filter(Boolean).join(' ') : '';
    if (reference) {
      const label = 'High-value reference: ' + referenceLabel;
      const line = svg('line', { x1: left, x2: right, y1: y(reference.value), y2: y(reference.value),
        class: 'cw-reference-line' });
      line.append(svg('title', {}, label));
      chart.append(line);
    }
    plot.replaceChildren(chart);
    const dates = first === last ? formatDate.format(first) : formatDate.format(first) + ' to ' + formatDate.format(last);
    const dateCount = new Set(points.map(point => point.date)).size;
    figureTitle.textContent = parameter.DisplayName + ' at ' + selectedStation.name + ' · Station ' + selectedStation.id;
    caption.textContent = points.length + (points.length === 1 ? ' plotted value' : ' plotted values') +
      ' across ' + dateCount + (dateCount === 1 ? ' sampling date, ' : ' sampling dates, ') + dates + '.' +
      (dateCount > 1 ? ' The graph connects reported dates across sampling gaps.' : '');
    if (reference) {
      const basis = snapshotReference ? 'the latest available readings at active stations in the map snapshot'
        : 'the values plotted for this station';
      const name = parameter.Name.split('_')[0];
      const meaning = highValueMeanings[name] || (
        /ammonia/i.test(parameter.DisplayName) ? 'Higher values indicate more ammonia and ammonium combined.' :
        /nitrite/i.test(parameter.DisplayName) ? 'Higher values indicate more nitrite in the water.' :
        'Use the station history to see when readings rose above this comparison value.');
      caption.textContent += ' The dashed red line marks the high-value reference at ' + referenceLabel +
        ', the 75th percentile of ' + basis + '. Readings above the line are high relative to that group. ' +
        meaning + ' This is a data-based comparison. Florida water quality standards use separate criteria.';
    }
    caption.textContent += ' Source: City of Cape Coral Canalwatch (CANALWATCH_WQ), via the CHNEP Water Atlas.';
    figure.hidden = false;
    printButton.disabled = false;
    status.textContent = '';
  }

  function clearPlot() {
    plot.replaceChildren();
    figure.hidden = true;
    printButton.disabled = true;
    output.textContent = '';
  }

  printButton.addEventListener('click', () => {
    const printView = window.open('', '_blank');
    if (!printView) {
      output.textContent = 'Allow pop-ups for this site to open the printable chart.';
      return;
    }
    printView.opener = null;
    const printDoc = printView.document;
    printDoc.title = figureTitle.textContent;
    printDoc.documentElement.lang = 'en';
    printDoc.body.className = 'cw-print-view';
    printDoc.body.append(printDoc.importNode(figure, true));
    const stylesheet = printDoc.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = stylesheetURL;
    stylesheet.addEventListener('load', () => {
      printView.focus();
      printView.print();
    }, { once: true });
    printDoc.head.append(stylesheet);
  });

  async function draw() {
    const token = ++revision;
    const parameter = current?.parameters.find(item => String(item.Id) === choice.value);
    clearPlot();
    if (!parameter) return;
    status.textContent = 'Loading sampling history…';
    try {
      const query = 'graph?requestId=' + current.requestId + '&parameterId=' + parameter.Id;
      const points = await cached(series, query, async () => (await request(query))
        .map(row => ({ date: Date.parse(row.SampleDate?.slice(0, 10)), value: row.ResultValue }))
        .filter(point => Number.isFinite(point.date) && Number.isFinite(point.value))
        .sort((a, b) => a.date - b.date));
      if (token !== revision) return;
      if (points.length) showPlot(points, parameter);
      else status.textContent = 'The Water Atlas returned no dated results for this measurement.';
    } catch {
      if (token === revision) status.textContent = 'The Water Atlas could not load this history. Try selecting the station again or open the source.';
    }
  }

  choice.addEventListener('change', draw);
  referenceToggle.addEventListener('change', () => { if (!choice.disabled) draw(); });
  return async (station, key) => {
    const token = ++revision;
    panel.hidden = !station;
    selectedStation = station;
    clearPlot();
    if (!station) {
      current = undefined;
      return;
    }
    requestedKey = key;
    title.textContent = 'Sampling history · Station ' + station.id + ' · ' + station.name;
    link.href = 'https://chnep.wateratlas.usf.edu/data-download/?stations=' + encodeURIComponent('CANALWATCH_WQ|' + station.id);
    choice.replaceChildren();
    choice.disabled = true;
    status.textContent = 'Loading available measurements…';
    try {
      const data = await loadStation(station.id);
      if (token !== revision) return;
      current = data;
      if (!data.parameters.length) {
        status.textContent = 'The Water Atlas lists no measurements for this station.';
        return;
      }
      choice.replaceChildren(...data.parameters.map(parameter => new Option(parameter.DisplayName, parameter.Id)));
      const preferred = data.parameters.find(parameter => parameter.Name === requestedKey)
        ?? data.parameters.find(parameter => parameter.Name === 'TN_mgl');
      if (preferred) choice.value = String(preferred.Id);
      choice.disabled = false;
      draw();
    } catch {
      if (token === revision) status.textContent = 'The Water Atlas could not load this station. Try selecting it again or open the source.';
    }
  };
};
