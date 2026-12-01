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
    for (const observations of sites.values()) {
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
      list.append(card);
      if (markers) {
        const popup = node('div', '');
        popup.append(node('strong', site), node('p', observations.length + (observations.length === 1 ? ' observation' : ' observations')));
        const link = node('a', 'View site readings');
        link.href = '#' + id;
        link.addEventListener('click', () => card.focus());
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
