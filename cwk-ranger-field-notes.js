(() => {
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

  const readings = ['Air temperature (°C)', 'Water temperature (°C)', 'Salinity (ppt)',
    'Free chlorine (ppm)', 'Nitrate (ppm/mg/L)', 'Nitrite (ppm/mg/L)', 'Total hardness (ppm)',
    'Total alkalinity (ppm/mg/L)', 'pH', 'Sodium chloride (ppm)', 'Ammonia nitrogen (ppm)'];
  const localDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
  const displayDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
  let data;

  function node(tag, value) {
    const el = document.createElement(tag);
    el.textContent = value;
    return el;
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
        details.append(node('summary', date + ' · ' + row.ranger + ' (' + row.id + ')'));
        if (row.site !== site) details.append(node('p', row.site));
        if (row.notes) details.append(node('p', row.notes));
        const dl = node('dl', '');
        [['Weather', row.weather], ['Tide / water level', row.tide], ...readings.map((label, j) => [label, row.values[j]])]
          .filter(([, value]) => value !== null && value !== '')
          .forEach(([label, value]) => dl.append(node('dt', label), node('dd', value)));
        if (dl.childElementCount) details.append(dl);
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
})();
