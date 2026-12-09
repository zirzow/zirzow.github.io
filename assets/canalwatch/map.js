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
  let readingsByStation = new Map();
  let measurementRequest = 0;
  const measurements = new Map();
  const cachedReadings = new Map();
  const dateFormat = new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC'
  });
  const formatDate = date => dateFormat.format(new Date(date + 'T00:00:00Z'));
  const navigation = document.createElement('div');
  navigation.className = 'cw-controls';
  navigation.setAttribute('role', 'group');
  navigation.setAttribute('aria-label', 'Browse sampling dates');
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
  const datePicker = document.createElement('select');
  datePicker.setAttribute('aria-label', 'Choose a sampling date');
  datePicker.disabled = true;
  navigation.append(older, dateStatus, newer, datePicker, allDates);
  byId('map').before(navigation);

  function stepDate(direction) {
    const index = sampleDate ? availableDates.indexOf(sampleDate) + direction : availableDates.length - 1;
    if (!availableDates[index]) return;
    sampleDate = availableDates[index];
    redraw();
  }

  datePicker.addEventListener('change', () => {
    sampleDate = datePicker.value;
    redraw();
  });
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
      const heading = sampleDate ? 'Result on selected date: ' : 'Latest result: ';
      details.append(heading + formatDate(reading.date) + '. ');
      details.append(reading.samples.map(([value, qualifier = '', time = '', depth = '', depthUnit = '']) =>
        [number.format(value), reading.unit].filter(Boolean).join(' ') +
        (qualifier ? ' (qualifier: ' + qualifier + ')' : '') +
        (depth !== '' ? ' at ' + depth + ' ' + depthUnit : '') +
        (time && time !== '1/0/1900' ? ' · ' + time : '')
      ).join('; ') + '.');
      if (reading.samples.length > 1) {
        details.append(' Marker color uses the median of the ' + reading.samples.length + ' reported values.');
      }
    } else {
      details.append(sampleDate ? 'No matching reading on ' + formatDate(sampleDate) + '.' :
        'No matching result within the selected filters.');
    }
    const link = document.createElement('a');
    link.href = 'https://chnep.wateratlas.usf.edu/data-download/?stations=' + encodeURIComponent('CANALWATCH_WQ|' + station.id);
    link.textContent = 'Open station data in the Water Atlas';
    details.append(' ', link, '.');
  }

  function summarize(date, samples, measurement) {
    if (!samples?.length) return undefined;
    const values = samples.map(([value]) => value).sort((a, b) => a - b);
    const middle = Math.floor(values.length / 2);
    const value = (values[middle] + values[Math.floor((values.length - 1) / 2)]) / 2;
    return { ...measurement, date, value, samples };
  }

  function redraw() {
    const cutoff = new Date(Date.now() - Number(recency.value) * 86400000).toISOString().slice(0, 10);
    const eligible = rows.filter(station => station.active || history.checked).map(station => ({
      station,
      dates: [...(readingsByStation.get(station.id)?.keys() ?? [])]
        .filter(date => recency.value === '0' || date >= cutoff)
    }));
    availableDates = [...new Set(eligible.flatMap(({dates}) => dates))].sort();
    if (sampleDate && !availableDates.includes(sampleDate)) {
      sampleDate = availableDates.findLast(date => date <= sampleDate) ?? availableDates[0] ?? '';
    }
    const dateIndex = availableDates.indexOf(sampleDate);
    older.disabled = sampleDate ? dateIndex <= 0 : !availableDates.length;
    newer.disabled = !sampleDate || dateIndex >= availableDates.length - 1;
    allDates.disabled = !sampleDate;
    dateStatus.textContent = sampleDate ? 'Sampling date: ' + formatDate(sampleDate) :
      availableDates.length ? 'Latest readings by station · dates vary' : 'No matching sampling dates';
    if (datePicker.options.length !== availableDates.length + 1 ||
        availableDates.some((date, index) => datePicker.options[availableDates.length - index].value !== date)) {
      datePicker.replaceChildren(new Option('Choose a sampling date', ''),
        ...availableDates.slice().reverse().map(date => new Option(formatDate(date), date)));
    }
    datePicker.value = sampleDate;
    datePicker.disabled = !availableDates.length;
    const measurement = measurements.get(parameter.value);
    const summarizeStation = (station, date) => summarize(
      date, readingsByStation.get(station.id)?.get(date), measurement
    );
    const snapshot = eligible.map(({station, dates}) => ({
      station, reading: summarizeStation(station, dates.at(-1))
    }));
    displayed = sampleDate ? eligible.map(({station, dates}) => ({
      station, reading: dates.includes(sampleDate) ? summarizeStation(station, sampleDate) : undefined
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
        openTrend(station, measurements.get(parameter.value).chartKey ?? measurements.get(parameter.value).key);
      });
      stationMarkers.set(station.id, marker);
      options.push(new Option(station.name + ' · ' + station.id, station.id));
    }
    selector.replaceChildren(...options);
    selector.value = stationMarkers.has(selected) ? selected : '';
    const match = displayed.find(({station}) => station.id === selector.value);
    exportButton.disabled = !matchingCount;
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
    labels.push([gray, 'No matching reading']);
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
  [recency, history, stationLabels].forEach(control => control.addEventListener('change', () => {
    if (cachedReadings.has(parameter.value)) redraw();
  }));
  async function loadMeasurement() {
    const key = parameter.value;
    const token = ++measurementRequest;
    const measurement = measurements.get(key);
    dateStatus.textContent = 'Loading sampling dates…';
    older.disabled = newer.disabled = allDates.disabled = datePicker.disabled = exportButton.disabled = true;
    readingsByStation = new Map();
    markers.clearLayers();
    legend.replaceChildren();
    details.textContent = 'Loading station readings…';
    try {
      if (!cachedReadings.has(key)) {
        const file = new URL(measurement.file, new URL(figure.dataset.measurements, location.href));
        const response = await fetch(file);
        if (!response.ok) throw new Error('Measurement data unavailable');
        const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
        const records = await new Response(stream).json();
        const indexed = new Map();
        for (const [stationId, date, ...sample] of records) {
          if (!indexed.has(stationId)) indexed.set(stationId, new Map());
          const stationDates = indexed.get(stationId);
          if (!stationDates.has(date)) stationDates.set(date, []);
          if (measurement.scale) sample[0] *= measurement.scale;
          stationDates.get(date).push(sample);
        }
        cachedReadings.set(key, indexed);
      }
      if (token !== measurementRequest) return;
      readingsByStation = cachedReadings.get(key);
      redraw();
      const selected = displayed.find(({station}) => station.id === selector.value);
      if (selected) openTrend(selected.station, measurement.chartKey ?? measurement.key);
    } catch {
      if (token !== measurementRequest) return;
      dateStatus.textContent = 'Sampling dates unavailable';
      details.textContent = 'This measurement could not load. Choose another measurement and return to this one, or open the Water Atlas.';
    }
  }

  parameter.addEventListener('change', loadMeasurement);
  byId('reset').addEventListener('click', () => { if (bounds) map.fitBounds(bounds, { padding: [20, 20] }); });
  exportButton.addEventListener('click', () => {
    const fields = [['station_id','waterbody','latitude','longitude','status','measurement','unit','sample_date',
      'result_value','qualifier','sample_time','activity_depth','depth_unit']];
    for (const {station, reading} of displayed) {
      for (const sample of reading?.samples ?? []) {
        fields.push([station.id, station.name, station.lat, station.lon, station.active ? 'Active' : 'Historical',
          reading.label, reading.unit, reading.date, ...Array.from({ length: 5 }, (_, index) => sample[index] ?? '')]);
      }
    }
    const csv = fields.map(row => row.map(value => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cape-coral-canalwatch-stations' + (sampleDate ? '-' + sampleDate : '') + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  async function loadJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Map data unavailable');
    return response.json();
  }

  Promise.all([loadJson(figure.dataset.stations), loadJson(figure.dataset.measurements)]).then(([stations, catalog]) => {
    rows = stations.sort((a,b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    const overviewMeasurements = new Map();
    rows.forEach(station => station.readings?.forEach(reading => overviewMeasurements.set(readingKey(reading), reading)));
    // Match the article's 75th percentile using the latest reading per active station.
    for (const [key, measurement] of overviewMeasurements) {
      const values = rows.filter(station => station.active).flatMap(station =>
        (station.readings ?? []).filter(reading => readingKey(reading) === key && Number.isFinite(reading.value))
          .map(reading => reading.value)).sort((a, b) => a - b);
      if (values.length > 1) {
        referenceValues.set(measurement.key, { value: values[Math.ceil(values.length * .75) - 1], unit: measurement.unit });
      }
    }
    for (const measurement of catalog.measurements) measurements.set(readingKey(measurement), measurement);
    const options = [...measurements].sort(([,a],[,b]) => a.label.localeCompare(b.label));
    parameter.replaceChildren(...options.map(([key, reading]) => new Option(reading.unit ? reading.label + ' (' + reading.unit + ')' : reading.label, key)));
    const nitrogen = options.find(([, reading]) => reading.key === 'TN_mgl');
    if (nitrogen) parameter.value = nitrogen[0];
    bounds = L.latLngBounds(rows.filter(station => station.active).map(station => [station.lat, station.lon]));
    map.fitBounds(bounds, { padding: [20, 20] });
    parameter.disabled = !options.length;
    selector.disabled = false;
    return loadMeasurement();
  }).catch(() => {
    dateStatus.textContent = 'Sampling dates unavailable';
    details.textContent = 'Station data could not load. Use the Water Atlas link in the caption to explore the source.';
  });
})();
