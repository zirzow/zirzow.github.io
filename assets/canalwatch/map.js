(() => {
  const figure = document.getElementById('canalwatch');
  if (!figure) return;
  const byId = id => document.getElementById('cw-' + id);
  const parameter = byId('parameter');
  const recency = byId('recency');
  const history = byId('history');
  const stationLabels = byId('labels');
  const referenceValues = new Map();
  const openTrend = window.createCanalwatchTrend(byId('trend'), referenceValues);
  const selector = byId('station');
  const details = byId('details');
  const legend = byId('legend');
  const exportButton = byId('export');
  if (!window.L) {
    details.textContent = 'The station map could not load. Open the source in the caption to browse stations.';
    return;
  }

  const map = L.map(byId('map'), { scrollWheelZoom: true }).setView([26.64, -82.01], 11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
  }).addTo(map);
  const markers = L.layerGroup().addTo(map);
  const colors = ['#16A34A', '#EAB308', '#DC2626', '#8B0000'];
  const gray = '#89949a';
  const number = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 8 });
  const readingKey = reading => reading.key + '|' + reading.unit;
  let rows = [];
  let displayed = [];
  let bounds;
  let stationMarkers = new Map();
  let sampleDate = '';
  let availableDates = [];
  const dateFormat = new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
  });
  const formatDate = date => dateFormat.format(new Date(date + 'T00:00:00Z'));
  const navigation = document.createElement('div');
  navigation.className = 'cw-controls';
  navigation.setAttribute('role', 'group');
  navigation.setAttribute('aria-label', 'Browse map snapshot sampling dates');
  function dateButton(label, name = label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-label', name);
    button.disabled = true;
    return button;
  }
  const older = dateButton('←', 'Previous sampling date');
  const newer = dateButton('→', 'Next sampling date');
  const allDates = dateButton('Latest per station');
  const dateStatus = document.createElement('span');
  dateStatus.setAttribute('role', 'status');
  dateStatus.textContent = 'Loading sampling dates…';
  navigation.append(older, dateStatus, newer, allDates);
  byId('map').before(navigation);

  function stepDate(direction) {
    const index = sampleDate ? availableDates.indexOf(sampleDate) + direction : availableDates.length - 1;
    if (!availableDates[index]) return;
    sampleDate = availableDates[index];
    redraw();
  }

  older.addEventListener('click', () => stepDate(-1));
  newer.addEventListener('click', () => stepDate(1));
  allDates.addEventListener('click', () => {
    sampleDate = '';
    redraw();
  });

  function describe(station, reading) {
    details.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = station.name + ' · Station ' + station.id + '. ';
    details.append(title);
    if (reading) {
      const range = reading.min == null || reading.max == null ? '' :
        ' Summary range: ' + number.format(reading.min) + '–' + number.format(reading.max) + ' ' + reading.unit + '.';
      details.append((sampleDate ? 'Result on selected date: ' : 'Latest result: ') + number.format(reading.value) + ' ' + reading.unit + ' on ' +
        (reading.date || 'an unlisted date') + (reading.qualifier ? ' (qualifier: ' + reading.qualifier + ')' : '') +
        '.' + range + (reading.count == null ? '' : ' Samples in summary: ' + reading.count + '.'));
    } else {
      details.append(sampleDate ? 'No matching snapshot reading on ' + formatDate(sampleDate) + '.' :
        station.active ? 'No matching reading in this snapshot.' : 'Historical station.');
    }
    const link = document.createElement('a');
    link.href = 'https://chnep.wateratlas.usf.edu/data-download/?stations=' + encodeURIComponent('CANALWATCH_WQ|' + station.id);
    link.textContent = 'Open station data in the Water Atlas';
    details.append(' ', link, '.');
  }

  function redraw() {
    const cutoff = new Date(Date.UTC(2026, 11, 6) - Number(recency.value) * 86400000).toISOString().slice(0, 10);
    const snapshot = rows.filter(station => station.active || history.checked).map(station => ({
      station, reading: station.readings?.find(item =>
        readingKey(item) === parameter.value && (recency.value === '0' || item.date >= cutoff))
    }));
    availableDates = [...new Set(snapshot.flatMap(({reading}) => reading?.date ? [reading.date] : []))].sort();
    if (sampleDate && !availableDates.includes(sampleDate)) sampleDate = availableDates.at(-1) ?? '';
    const dateIndex = availableDates.indexOf(sampleDate);
    older.disabled = sampleDate ? dateIndex <= 0 : !availableDates.length;
    newer.disabled = !sampleDate || dateIndex >= availableDates.length - 1;
    allDates.disabled = !sampleDate;
    dateStatus.textContent = sampleDate ? 'Sampling date: ' + formatDate(sampleDate) :
      availableDates.length ? 'Latest readings by station · dates vary' : 'No matching sampling dates';
    displayed = sampleDate ? snapshot.map(({station, reading}) => ({
      station, reading: reading?.date === sampleDate ? reading : undefined
    })) : snapshot;
    const matchingCount = displayed.filter(({reading}) => reading).length;
    const values = snapshot.flatMap(({reading}) => reading ? [reading.value] : []).sort((a,b) => a-b);
    const cutoffs = [.25, .5, .75].map(fraction => values[Math.ceil(values.length * fraction) - 1]);
    const selected = selector.value;
    const options = [new Option('Select a station', '')];
    markers.clearLayers();
    stationMarkers = new Map();
    for (const {station, reading} of displayed) {
      const bucket = reading ? cutoffs.filter(value => reading.value > value).length : -1;
      const marker = L.circleMarker([station.lat, station.lon], {
        radius: reading ? 7 : 5, color: '#17362e', weight: 1,
        fillColor: colors[bucket] ?? gray, fillOpacity: .9
      }).addTo(markers);
      const tooltip = document.createElement('span');
      const dateLabel = reading?.date ? ' · ' + formatDate(reading.date) : '';
      tooltip.textContent = station.name + ' · ' + station.id + dateLabel;
      if (stationLabels.checked) {
        tooltip.textContent = station.id + (sampleDate ? dateLabel : '');
        marker.bindTooltip(tooltip, { permanent: true, direction: 'top', offset: [0, -7], className: 'cw-station-label' });
      } else {
        marker.bindTooltip(tooltip);
      }
      marker.on('click', () => {
        selector.value = station.id;
        describe(station, reading);
        openTrend(station, parameter.value.split('|')[0]);
      });
      stationMarkers.set(station.id, marker);
      options.push(new Option(station.name + ' · ' + station.id, station.id));
    }
    selector.replaceChildren(...options);
    selector.value = stationMarkers.has(selected) ? selected : '';
    const match = displayed.find(({station}) => station.id === selector.value);
    if (match) describe(match.station, match.reading);
    else {
      details.textContent = 'Select a station to see its available data.';
      openTrend(null);
    }
    legend.replaceChildren();
    const labels = values.length ? cutoffs.map((value, index) => [
      colors[index], index === 0 ? '≤ ' + number.format(value) :
        '> ' + number.format(cutoffs[index - 1]) + ' to ' + number.format(value)
    ]).concat([[colors[3], '> ' + number.format(cutoffs[2])]]) : [];
    labels.push([gray, 'Historical or no matching reading']);
    for (const [color, label] of labels) {
      const item = document.createElement('span');
      const swatch = document.createElement('i');
      swatch.style.backgroundColor = color;
      swatch.setAttribute('aria-hidden', 'true');
      item.append(swatch, label);
      legend.append(item);
    }
    legend.append(document.createElement('br'), matchingCount + ' of ' + displayed.length + ' displayed stations have a matching reading' +
      (sampleDate ? ' on ' + formatDate(sampleDate) : '') + '.');
  }

  selector.addEventListener('change', () => {
    const marker = stationMarkers.get(selector.value);
    if (marker) {
      map.panTo(marker.getLatLng());
      marker.openTooltip();
      marker.fire('click');
    } else {
      details.textContent = 'Select a station to see its available data.';
      openTrend(null);
    }
  });
  [recency, history, stationLabels].forEach(control => control.addEventListener('change', redraw));
  parameter.addEventListener('change', () => {
    redraw();
    const selected = displayed.find(({station}) => station.id === selector.value);
    if (selected) openTrend(selected.station, parameter.value.split('|')[0]);
  });
  byId('reset').addEventListener('click', () => { if (bounds) map.fitBounds(bounds, { padding: [20, 20] }); });
  exportButton.addEventListener('click', () => {
    const fields = [['station_id','waterbody','latitude','longitude','status','measurement','unit','sample_date','latest_value','qualifier','sample_count','summary_min','summary_max']];
    for (const {station, reading: r} of displayed) {
      fields.push([station.id,station.name,station.lat,station.lon,station.active ? 'Active' : 'Historical',
        r?.label,r?.unit,r?.date,r?.value,r?.qualifier,r?.count,r?.min,r?.max]);
    }
    const csv = fields.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cape-coral-canalwatch-stations' + (sampleDate ? '-' + sampleDate : '') + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  fetch(figure.dataset.stations).then(response => {
    if (!response.ok) throw new Error('Station data unavailable');
    return response.json();
  }).then(stations => {
    rows = stations.sort((a,b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    const measurements = new Map();
    rows.forEach(station => station.readings?.forEach(reading => measurements.set(readingKey(reading), reading)));
    // Match the article's 75th percentile using the latest reading per active station.
    for (const [key, measurement] of measurements) {
      const values = rows.filter(station => station.active).flatMap(station =>
        (station.readings ?? []).filter(reading => readingKey(reading) === key && Number.isFinite(reading.value))
          .map(reading => reading.value)).sort((a, b) => a - b);
      if (values.length > 1) {
        referenceValues.set(measurement.key, { value: values[Math.ceil(values.length * .75) - 1], unit: measurement.unit });
      }
    }
    const options = [...measurements].sort(([,a],[,b]) => a.label.localeCompare(b.label));
    parameter.replaceChildren(...options.map(([key, reading]) => new Option(reading.label + ' (' + reading.unit + ')', key)));
    const nitrogen = options.find(([, reading]) => reading.key === 'TN_mgl');
    if (nitrogen) parameter.value = nitrogen[0];
    bounds = L.latLngBounds(rows.filter(station => station.active).map(station => [station.lat, station.lon]));
    map.fitBounds(bounds, { padding: [20, 20] });
    parameter.disabled = !options.length;
    selector.disabled = false;
    exportButton.disabled = false;
    redraw();
  }).catch(() => {
    dateStatus.textContent = 'Sampling dates unavailable';
    details.textContent = 'Station data could not load. Use the Water Atlas link in the caption to explore the source.';
  });
})();
