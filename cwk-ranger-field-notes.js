(() => {
  const gate = document.getElementById('ranger-gate');
  const form = document.getElementById('ranger-access');
  const password = document.getElementById('ranger-password');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (password.value !== 'ranger239') {
      document.getElementById('ranger-access-status').textContent = 'Incorrect password. Try again.';
      password.select();
      return;
    }

    gate.replaceWith(document.getElementById('ranger-content').content.cloneNode(true));
    const main = document.getElementById('main-content');
    document.querySelector('.az-skip').href = '#main-content';
    main.focus();
    openRangerMap();
  });
})();

function openRangerMap() {
  const filter = document.getElementById('ranger-days');
  const refresh = document.getElementById('ranger-refresh');
  const status = document.getElementById('ranger-status');
  const list = document.getElementById('ranger-sites');
  const trend = document.getElementById('ranger-trend');
  let selectedSite;
  const map = window.L?.map('ranger-map').setView([26.58, -81.93], 10);
  const markers = map && L.layerGroup().addTo(map);
  if (map) {
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
  } else {
    document.getElementById('ranger-map').hidden = true;
  }

  const keyReadings = [[1, 'Water temperature', '°C'], [2, 'Salinity', 'ppt'], [8, 'pH (test strip)', '']];
  const stripReadings = [[3, 'Free chlorine', 'ppm'], [4, 'Nitrate', 'ppm/mg/L'],
    [5, 'Nitrite', 'ppm/mg/L'], [6, 'Total hardness', 'ppm'], [7, 'Total alkalinity', 'ppm/mg/L'],
    [9, 'Sodium chloride', 'ppm'], [10, 'Ammonia nitrogen', 'ppm']];
  const reported = value => value != null && String(value).trim() !== '';
  const withUnit = (value, unit) => reported(value) ? [value, unit].filter(part => part !== '').join(' ') : 'Not recorded';
  const localDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
  const displayDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
  let data;

  function node(tag, value) {
    const el = document.createElement(tag);
    el.textContent = value;
    return el;
  }

  function addReadings(parent, heading, rows, className = '') {
    const section = node('section', '');
    section.append(node('h4', heading));
    const readings = node('dl', '');
    readings.className = className;
    for (const [label, value] of rows) {
      const pair = node('div', '');
      pair.append(node('dt', label), node('dd', value));
      readings.append(pair);
    }
    section.append(readings);
    parent.append(section);
  }

  function showTrend(siteKey, observations, cardId, focus = false) {
    selectedSite = siteKey;
    trend.hidden = false;
    const heading = node('h2', observations[0].site + ' · Site readings');
    heading.id = 'ranger-trend-heading';
    heading.tabIndex = -1;

    const parameters = [...keyReadings, [0, 'Air temperature', '°C'], ...stripReadings];
    const series = parameters.map(([index, label, unit]) => ({
      index, label, unit,
      points: observations.flatMap(row => {
        const raw = row.values[index];
        const value = Number(raw);
        return reported(raw) && Number.isFinite(value) ? [{ time: Date.parse(row.date + 'Z'), value }] : [];
      }).sort((a, b) => a.time - b.time),
    })).filter(parameter => parameter.points.length);

    const details = node('a', 'See observation notes and all readings ↓');
    details.href = '#' + cardId;
    trend.replaceChildren(heading);

    if (!series.length) {
      trend.append(node('p', 'This location has no numeric readings in the selected date range.'), details);
    } else {
      const label = node('label', 'Parameter');
      label.htmlFor = 'ranger-parameter';
      const select = node('select', '');
      select.id = label.htmlFor;
      for (const parameter of series) {
        const option = node('option', parameter.unit ? parameter.label + ' (' + parameter.unit + ')' : parameter.label);
        option.value = parameter.index;
        select.append(option);
      }
      const controls = node('div', '');
      controls.className = 'ranger-toolbar';
      controls.append(label, select);
      const plot = node('div', '');
      trend.append(controls, plot, details);
      const update = () => drawTrend(plot, series.find(parameter => String(parameter.index) === select.value));
      select.addEventListener('change', update);
      update();
    }
    if (focus) heading.focus();
  }

  function drawTrend(plot, { label, unit, points }) {
    const width = 640;
    const height = 260;
    const left = 82;
    const right = 610;
    const top = 20;
    const bottom = 216;
    const min = Math.min(...points.map(point => point.value));
    const max = Math.max(...points.map(point => point.value));
    const pad = (max - min) * .1 || Math.abs(min) * .05 || 1;
    const low = min - pad;
    const high = max + pad;
    const first = points[0].time;
    const last = points.at(-1).time;
    const x = time => first === last ? (left + right) / 2 : left + (time - first) / (last - first) * (right - left);
    const y = value => bottom - (value - low) / (high - low) * (bottom - top);
    function shape(tag, attrs, value) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attrs).forEach(([name, attr]) => el.setAttribute(name, attr));
      if (value !== undefined) el.textContent = value;
      return el;
    }

    const svg = shape('svg', { viewBox: '0 0 ' + width + ' ' + height, role: 'img', 'aria-label': label + ' by sample date' });
    const tick = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 4 });
    for (let i = 0; i <= 4; i++) {
      const value = low + (high - low) * i / 4;
      svg.append(shape('line', { x1: left, y1: y(value), x2: right, y2: y(value), class: 'ranger-gridline' }),
        shape('text', { x: left - 9, y: y(value) + 4, 'text-anchor': 'end' }, tick.format(value)));
    }
    const axisDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
    for (const time of new Set([first, last])) {
      const anchor = first === last ? 'middle' : time === first ? 'start' : 'end';
      svg.append(shape('text', { x: x(time), y: bottom + 25, 'text-anchor': anchor }, axisDate.format(time)));
    }
    if (first !== last && new Set(points.map(point => point.time)).size === points.length) {
      svg.append(shape('polyline', { class: 'ranger-series', points: points.map(point => [x(point.time), y(point.value)].join(',')).join(' ') }));
    }

    const values = node('details', '');
    values.append(node('summary', 'View plotted values'));
    const table = node('dl', '');
    for (const point of points) {
      const date = displayDate.format(point.time);
      const value = withUnit(point.value, unit);
      const dot = shape('circle', { cx: x(point.time), cy: y(point.value), r: 5, class: 'ranger-point' });
      dot.append(shape('title', {}, date + ' · ' + value));
      svg.append(dot);
      const pair = node('div', '');
      pair.append(node('dt', date), node('dd', value));
      table.append(pair);
    }
    values.append(table);
    plot.replaceChildren(node('p', points.length === 1 ? 'One recorded reading in this date range.' :
      points.length + ' recorded readings in this date range.'), svg, values);
  }

  function render() {
    if (!data) return;
    const today = localDay.format(new Date());
    const earliest = new Date(today + 'T00:00:00Z');
    earliest.setUTCDate(earliest.getUTCDate() - Number(filter.value) + 1);
    const start = filter.value === 'all' ? '' : earliest.toISOString().slice(0, 10);
    const results = data.observations.filter(row => row.date.slice(0, 10) >= start && row.date.slice(0, 10) <= today)
      .sort((a, b) => b.date.localeCompare(a.date));
    const sites = new Map();
    for (const row of results) {
      const key = [row.lat, row.lon].join(',');
      if (!sites.has(key)) sites.set(key, []);
      sites.get(key).push(row);
    }

    list.replaceChildren();
    markers?.clearLayers();
    status.textContent = results.length + ' observations at ' + sites.size + ' mapped locations · Sheet snapshot ' + data.updated + (map ? '' : ' · Map unavailable. Site observations are listed below.');
    const bounds = [];
    const previousSite = selectedSite;
    trend.hidden = true;
    for (const [siteKey, observations] of sites) {
      const { lat, lon, site } = observations[0];
      const id = 'ranger-site-' + bounds.length;
      bounds.push([lat, lon]);
      const card = node('article', '');
      card.className = 'az-card';
      card.id = id;
      card.tabIndex = -1;
      card.append(node('h3', site));
      observations.forEach((row, i) => {
        const details = node('details', '');
        details.open = i === 0;
        const date = displayDate.format(new Date(row.date + 'Z'));
        const summary = node('summary', '');
        summary.append(node('span', date), node('span', row.ranger + ' · ' + row.id));
        details.append(summary);
        if (row.site !== site) details.append(node('p', row.site));
        addReadings(details, 'Key readings', keyReadings.map(([i, label, unit]) =>
          [label, withUnit(row.values[i], unit)]), 'ranger-key-readings');
        if (row.notes) {
          const note = node('section', '');
          note.className = 'ranger-observation-note';
          note.append(node('h4', 'Ranger note'), node('p', row.notes));
          details.append(note);
        }
        addReadings(details, 'Field conditions', [
          ['Weather', row.weather || 'Not recorded'],
          ['Tide / water level', row.tide || 'Not recorded'],
          ['Air temperature', withUnit(row.values[0], '°C')],
        ]);
        const strips = node('details', '');
        strips.className = 'ranger-strips';
        strips.append(node('summary', 'More test-strip results'));
        addReadings(strips, 'Reported values', stripReadings.map(([i, label, unit]) =>
          [label, withUnit(row.values[i], unit)]));
        details.append(strips);
        card.append(details);
      });
      const view = node('button', 'View site graph');
      view.type = 'button';
      view.className = 'az-button secondary';
      view.addEventListener('click', () => showTrend(siteKey, observations, id, true));
      card.append(view);
      list.append(card);
      if (siteKey === previousSite) showTrend(siteKey, observations, id);
      if (markers) {
        const popup = node('div', '');
        popup.append(node('strong', site), node('p', observations.length + (observations.length === 1 ? ' observation' : ' observations')));
        const link = node('a', 'View site readings');
        link.href = '#ranger-trend';
        link.addEventListener('click', event => {
          event.preventDefault();
          map.closePopup();
          showTrend(siteKey, observations, id, true);
        });
        popup.append(link);
        L.marker([lat, lon], { title: site, alt: site }).bindPopup(popup).addTo(markers);
      }
    }
    if (!bounds.length) list.append(node('p', 'No observations in this date range. Choose a longer range to see earlier samples.'));
    if (map && bounds.length) map.fitBounds(bounds, { padding: [28, 28], maxZoom: 13 });
  }

  async function load() {
    refresh.disabled = true;
    status.textContent = 'Loading field observations…';
    try {
      const response = await fetch('/data/cwk-ranger-observations.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not load observations');
      data = await response.json();
      render();
    } catch {
      status.textContent = 'Could not load field observations. Try reloading the map data.';
    } finally {
      refresh.disabled = false;
    }
  }

  filter.addEventListener('change', render);
  refresh.addEventListener('click', load);
  load();
}
