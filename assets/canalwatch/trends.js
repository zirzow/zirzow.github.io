window.createCanalwatchTrend = function createCanalwatchTrend(panel, referenceValues) {
  const stylesheetURL = document.querySelector('link[href*="/canalwatch/map.css"]').href;
  const api = 'https://api.wateratlas.usf.edu/datadownload/';
  const choice = panel.querySelector('select');
  const referenceToggle = panel.querySelector('#cw-reference');
  const monthLines = panel.querySelector('#cw-month-lines');
  const seasons = panel.querySelector('#cw-seasons');
  const dateLabels = panel.querySelector('#cw-date-labels');
  const fromDate = panel.querySelector('#cw-date-from');
  const throughDate = panel.querySelector('#cw-date-through');
  const dateRange = panel.querySelector('.cw-date-range');
  const dateSlider = panel.querySelector('.cw-date-slider');
  const dateTrack = panel.querySelector('.cw-date-track');
  const fromLabel = panel.querySelector('#cw-date-from-label');
  const throughLabel = panel.querySelector('#cw-date-through-label');
  const resetDates = panel.querySelector('#cw-date-reset');
  const title = panel.querySelector('h3');
  const status = panel.querySelector('[role="status"]');
  const figure = panel.querySelector('.cw-figure');
  const plot = figure.querySelector('.cw-plot');
  const figureTitle = figure.querySelector('.cw-figure-title');
  const caption = figure.querySelector('.cw-figure-caption');
  const printButton = panel.querySelector('#cw-print');
  const csvButton = panel.querySelector('#cw-chart-export');
  const output = panel.querySelector('output');
  const link = panel.querySelector('#cw-station-source');
  const sessions = new Map();
  const series = new Map();
  const formatDate = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'medium' });
  const formatAccessTime = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', second: '2-digit',
    timeZoneName: 'longOffset'
  });
  const websiteURL = document.getElementById('cw-website-citation').href;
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
  let activeSeries;
  let displayedChart;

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

  function showPlot(points, parameter, first, last) {
    const width = 720;
    const denseLabels = Number(dateLabels.value) > 5;
    const height = denseLabels ? 340 : 280;
    const left = 110;
    const right = 690;
    const top = 20;
    const bottom = 225;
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
    plot.classList.toggle('cw-dense-dates', denseLabels);
    if (seasons.checked && first < last) {
      const firstYear = new Date(first).getUTCFullYear();
      const lastYear = new Date(last).getUTCFullYear();
      for (let year = firstYear - 1; year <= lastYear; year++) {
        const wetStart = Date.UTC(year, 4, 15);
        const dryStart = Date.UTC(year, 9, 16);
        const nextWetStart = Date.UTC(year + 1, 4, 15);
        for (const [start, end, season] of [[wetStart, dryStart, 'wet'], [dryStart, nextWetStart, 'dry']]) {
          const visibleStart = Math.max(start, first);
          const visibleEnd = Math.min(end, last);
          if (visibleStart >= visibleEnd) continue;
          chart.append(svg('rect', { x: x(visibleStart), y: top, width: x(visibleEnd) - x(visibleStart),
            height: bottom - top, class: 'cw-season-' + season, 'aria-hidden': 'true' }));
        }
      }
    }
    if (monthLines.checked) {
      const month = new Date(first);
      month.setUTCDate(1);
      while (month.getTime() <= last) {
        const date = month.getTime();
        if (date >= first) {
          chart.append(svg('line', { x1: x(date), x2: x(date), y1: top, y2: bottom,
            class: 'cw-month-line', 'aria-hidden': 'true' }));
        }
        month.setUTCMonth(month.getUTCMonth() + 1);
      }
    }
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
    const day = 86400000;
    const tickCount = Math.min(Number(dateLabels.value), Math.floor((last - first) / day) + 1);
    const ticks = tickCount === 1 ? [first] : Array.from({ length: tickCount }, (_, index) =>
      first + Math.round((last - first) / day * index / (tickCount - 1)) * day);
    for (const date of ticks) {
      const tickX = x(date);
      const tickY = bottom + (denseLabels ? 14 : 22);
      const attrs = { x: tickX, y: tickY, 'text-anchor': denseLabels ? 'end' : 'middle' };
      if (denseLabels) attrs.transform = 'rotate(-55 ' + tickX + ' ' + tickY + ')';
      chart.append(svg('text', attrs, formatDate.format(date)));
    }
    chart.append(svg('text', { x: (left + right) / 2, y: height - 10, 'text-anchor': 'middle' }, 'Sample date'));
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
    const firstSample = points[0].date;
    const lastSample = points.at(-1).date;
    const dates = firstSample === lastSample ? formatDate.format(firstSample)
      : formatDate.format(firstSample) + ' to ' + formatDate.format(lastSample);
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
    if (first !== activeSeries.dates[0] || last !== activeSeries.dates.at(-1)) {
      caption.textContent += ' Displayed date range: ' + formatDate.format(first) + ' to ' + formatDate.format(last) + '.';
    }
    if (seasons.checked && first < last) {
      caption.append(' Blue shading marks the wet season (May 15–October 15). Tan marks the dry season. ');
      const seasonSource = document.createElement('a');
      seasonSource.href = 'https://www.weather.gov/tbw/RainySeason';
      seasonSource.textContent = 'National Weather Service';
      caption.append(seasonSource, '.');
    }
    caption.append(' Source: City of Cape Coral Canalwatch (CANALWATCH_WQ), via the CHNEP Water Atlas.');
    const websiteLink = document.createElement('a');
    websiteLink.href = websiteURL;
    websiteLink.textContent = websiteURL;
    caption.append(' Website citation: Zirzow, A. (2026, December 6). Cape Coral Canalwatch monitoring stations ' +
      '[Interactive map]. Zirzow Lab. Accessed ' + formatAccessTime.format(new Date()) + '. ', websiteLink);
    figure.hidden = false;
    printButton.disabled = false;
    displayedChart = { points, parameter, unit, station: selectedStation };
    csvButton.disabled = false;
    status.textContent = '';
  }

  function clearPlot() {
    plot.replaceChildren();
    figure.hidden = true;
    printButton.disabled = true;
    displayedChart = undefined;
    csvButton.disabled = true;
    output.textContent = '';
  }

  csvButton.addEventListener('click', () => {
    if (!displayedChart) return;
    const { points, parameter, unit, station } = displayedChart;
    const rows = [['station_id', 'waterbody', 'parameter_code', 'measurement', 'unit', 'sample_date', 'value']];
    for (const point of points) {
      rows.push([station.id, station.name, parameter.Name, parameter.DisplayName, unit ?? '',
        new Date(point.date).toISOString().slice(0, 10), point.value]);
    }
    const csv = rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const download = document.createElement('a');
    download.href = url;
    download.download = ['canalwatch', station.id, parameter.Name].join('-').replace(/[^a-z0-9_-]/gi, '-') + '.csv';
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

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

  function renderSeries() {
    if (!activeSeries) return;
    clearPlot();
    const { points, parameter, dates } = activeSeries;
    const first = dates[Number(fromDate.value)];
    const last = dates[Number(throughDate.value)];
    for (const [control, label, date] of [[fromDate, fromLabel, first], [throughDate, throughLabel, last]]) {
      label.textContent = formatDate.format(date);
      control.setAttribute('aria-valuetext', label.textContent);
    }
    const maxIndex = dates.length - 1 || 1;
    dateTrack.style.setProperty('--cw-from', (Number(fromDate.value) / maxIndex * 100) + '%');
    dateTrack.style.setProperty('--cw-through', (Number(throughDate.value) / maxIndex * 100) + '%');
    const visible = points.filter(point => point.date >= first && point.date <= last);
    showPlot(visible, parameter, first, last);
  }

  async function draw() {
    const token = ++revision;
    activeSeries = undefined;
    dateRange.disabled = true;
    fromLabel.textContent = '';
    throughLabel.textContent = '';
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
      if (points.length) {
        const dates = [...new Set(points.map(point => point.date))];
        activeSeries = { points, parameter, dates };
        fromDate.max = throughDate.max = String(dates.length - 1);
        fromDate.value = '0';
        throughDate.value = throughDate.max;
        dateRange.disabled = dates.length === 1;
        renderSeries();
      } else status.textContent = 'The Water Atlas returned no dated results for this measurement.';
    } catch {
      if (token === revision) status.textContent = 'The Water Atlas could not load this history. Try selecting the station again or open the source.';
    }
  }

  choice.addEventListener('change', draw);
  for (const control of [referenceToggle, monthLines, seasons, dateLabels]) {
    control.addEventListener('change', renderSeries);
  }
  let dateDrag;
  function moveDateHandle(event) {
    if (dateDrag?.pointerId !== event.pointerId) return;
    const track = dateTrack.getBoundingClientRect();
    const index = Math.max(0, Math.min(Number(fromDate.max),
      (event.clientX - track.left) / track.width * Number(fromDate.max)));
    const start = Number(fromDate.value);
    const end = Number(throughDate.value);
    if (!dateDrag.control && (start !== end || Math.abs(index - start) >= .5)) {
      dateDrag.control = index < (start + end) / 2 ? fromDate : throughDate;
      dateDrag.control.focus({ preventScroll: true });
    }
    if (dateDrag.control) {
      dateDrag.control.value = String(Math.round(index));
      dateDrag.control.dispatchEvent(new Event('input'));
    }
  }

  dateSlider.addEventListener('pointerdown', event => {
    if (dateRange.disabled || !event.isPrimary || event.button !== 0) return;
    dateDrag = { pointerId: event.pointerId };
    dateSlider.setPointerCapture(event.pointerId);
    moveDateHandle(event);
  });
  dateSlider.addEventListener('pointermove', moveDateHandle);
  dateSlider.addEventListener('lostpointercapture', () => { dateDrag = undefined; });
  fromDate.addEventListener('input', () => {
    fromDate.value = String(Math.min(Number(fromDate.value), Number(throughDate.value)));
    renderSeries();
  });
  throughDate.addEventListener('input', () => {
    throughDate.value = String(Math.max(Number(throughDate.value), Number(fromDate.value)));
    renderSeries();
  });
  resetDates.addEventListener('click', () => {
    fromDate.value = '0';
    throughDate.value = throughDate.max;
    renderSeries();
  });
  return async (station, key) => {
    const token = ++revision;
    panel.hidden = !station;
    selectedStation = station;
    activeSeries = undefined;
    dateRange.disabled = true;
    fromLabel.textContent = '';
    throughLabel.textContent = '';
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
