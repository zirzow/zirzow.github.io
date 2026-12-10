const id = name => document.getElementById(name);
const apiRoot = 'https://api.inaturalist.org/v1/';
const sea = {swlat:26.28, swlng:-82.36, nelat:27.05, nelng:-81.55};
const chart = id('observation-chart');
const status = id('observation-status');
const mapStatus = id('map-status');
const search = id('species-search');
const species = id('species');
const searchOptions = document.createElement('optgroup');
searchOptions.label = 'Species search results';
species.append(searchOptions);
const yearSelect = id('map-year');
const chosen = new Map([[species.value,species.selectedOptions[0].text]]);
const mapColors = ['#007d74','#a73362','#235cac','#a95905','#6444a2','#427435','#943f2c','#344d64'];
let mappedSpecies = new Map();
let years = [];
let chartPeriod = null;

function renderPicked() {
  const list = id('selected-species');
  list.replaceChildren(...Array.from(chosen, ([key,name]) => {
    const item = document.createElement('li');
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = name + ' ×';
    remove.setAttribute('aria-label','Remove ' + name);
    remove.addEventListener('click',() => {
      chosen.delete(key);
      renderPicked();
      species.focus();
    });
    item.append(remove);
    return item;
  }));
}
id('add-species').addEventListener('click',() => {
  if (chosen.has(species.value)) {
    id('species-status').textContent = 'That species is already selected.';
    return;
  }
  if (chosen.size >= 8) {
    id('species-status').textContent = 'Remove a species before adding another. The maximum is eight.';
    return;
  }
  chosen.set(species.value,species.selectedOptions[0].text);
  renderPicked();
  id('species-status').textContent = 'Species added. Select Explore observations to update the map and chart.';
});
renderPicked();
const maximumMarkers = 200;
const today = new Date();
id('through').value = [today.getFullYear(), today.getMonth()+1, today.getDate()]
  .map((part,i) => String(part).padStart(i ? 2 : 4,'0')).join('-');
for (const field of [id('from'), id('through')]) {
  field.min = '1800-01-01';
  field.max = id('through').value;
}

const leaflet = window.L;
const bounds = [[sea.swlat,sea.swlng],[sea.nelat,sea.nelng]];
const map = leaflet?.map('observation-map',{scrollWheelZoom:false}).fitBounds(bounds);
const markers = map ? leaflet.layerGroup().addTo(map) : null;
if (map) leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
  maxZoom:19, attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

async function api(path, params, signal) {
  const url = new URL(path, apiRoot);
  url.search = new URLSearchParams(params);
  const response = await fetch(url,{signal});
  if (!response.ok) throw new Error(response.status === 429 ? 'iNaturalist is limiting requests. Please try again shortly.' : 'iNaturalist could not load these records.');
  return response.json();
}

let searchTimer, searchRequest, analysisRequest, mapRequest, filters;
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchRequest?.abort();
  id('species-status').textContent = '';
  const q = search.value.trim();
  if (q.length < 2) return;
  searchTimer = setTimeout(async () => {
    searchRequest = new AbortController();
    const {signal} = searchRequest;
    try {
      const {results} = await api('taxa/autocomplete',{q,taxon_id:47115,rank:'species',is_active:true,per_page:12},signal);
      if (signal.aborted) return;
      if (!results.length) {
        id('species-status').textContent = 'No matching mollusk species. Try a different common or scientific name.';
        return;
      }
      const curatedIds = new Set([...species.options].filter(option => option.parentNode !== searchOptions).map(option => option.value));
      searchOptions.replaceChildren(...results.filter(taxon => !curatedIds.has(String(taxon.id))).map(taxon => new Option(
        taxon.preferred_common_name ? taxon.preferred_common_name + ' · ' + taxon.name : taxon.name,String(taxon.id))));
      species.value = String(results[0].id);
      id('species-status').textContent = results.length + ' species found. Choose a match from the dropdown, then select Add species.';
    } catch (error) {
      if (!signal.aborted) id('species-status').textContent = error.message;
    }
  },400);
});

const iso = date => date.toISOString().slice(0,10);
function periods(start, end, interval, counts) {
  const date = new Date(start + 'T00:00Z');
  date.setUTCDate(1);
  const yearly = interval === 'year';
  if (yearly) date.setUTCMonth(0);
  const buckets = [];
  while (iso(date) <= end) {
    const key = iso(date);
    const label = yearly ? key.slice(0,4) : key.slice(0,7);
    date.setUTCMonth(date.getUTCMonth() + (yearly ? 12 : 1));
    const last = new Date(date.getTime()-86400000);
    buckets.push({label,count:counts[key] ?? 0,from:key < start ? start : key,to:iso(last) > end ? end : iso(last)});
  }
  return buckets;
}

function choosePeriod(button, bucket) {
  chart.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed',String(item === button)));
  yearSelect.querySelector('[value="chart-period"]')?.remove();
  chartPeriod = null;
  if (bucket && bucket.label.length > 4) {
    chartPeriod = bucket;
    yearSelect.add(new Option(bucket.label + ' (chart selection)','chart-period'));
  }
  yearSelect.value = chartPeriod ? 'chart-period' : bucket?.label ?? '';
  loadMap(bucket);
}

function renderChart(buckets) {
  const peak = Math.max(1,...buckets.map(item => item.count));
  chart.replaceChildren(...buckets.map(bucket => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mollusk-bar';
    button.dataset.period = bucket.label;
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label',bucket.label + ', ' + bucket.count + ' observations. Filter map to this period.');
    const count = document.createElement('span');
    const bar = document.createElement('span');
    const label = document.createElement('span');
    count.textContent = bucket.count;
    label.textContent = bucket.label;
    bar.style.setProperty('--bar',bucket.count / peak * 100 + '%');
    button.append(count,bar,label);
    button.addEventListener('click',() => choosePeriod(button,bucket));
    return button;
  }));
}

async function loadMap(bucket) {
  mapRequest?.abort();
  mapRequest = new AbortController();
  const {signal} = mapRequest;
  const query = {...filters};
  if (bucket) Object.assign(query,{d1:bucket.from,d2:bucket.to});
  id('inat-results').href = 'https://www.inaturalist.org/observations?' + new URLSearchParams(query);
  markers?.clearLayers();
  if (!map) {
    mapStatus.textContent = 'The interactive map could not load. Use the iNaturalist link to explore the matching records.';
    return;
  }
  mapStatus.textContent = 'Loading observation locations…';
  try {
    const {results,total_results} = await api('observations',{
      ...query, geo:true, geoprivacy:'open', order_by:'observed_on', per_page:maximumMarkers
    },signal);
    if (signal.aborted) return;
    const shown = [];
    for (const item of results) {
      const coords = item.geojson?.coordinates;
      if (item.obscured || item.geoprivacy || item.taxon_geoprivacy || !coords || !coords.slice(0,2).every(Number.isFinite)) continue;
      const [lng,lat] = coords;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
      const point = [lat,lng];
      const popup = document.createElement('div');
      const link = document.createElement('a');
      link.href = 'https://www.inaturalist.org/observations/' + item.id;
      link.textContent = 'View observation on iNaturalist';
      const match = mappedSpecies.get(String(item.taxon?.id)) ??
        [...mappedSpecies].find(([taxon]) => item.taxon?.ancestor_ids?.includes(Number(taxon)))?.[1];
      popup.append((match?.name || item.taxon?.name || 'Mollusk') + ' · ' +
        (item.observed_on || 'Observation date unavailable') + ' · ', link);
      leaflet.circleMarker(point,{radius:5,color:'#243a42',weight:1,fillColor:match?.color || '#62747d',fillOpacity:.9})
        .bindPopup(popup).addTo(markers);
      shown.push(point);
    }
    if (shown.length) map.fitBounds(shown,{padding:[24,24],maxZoom:12});
    else map.fitBounds(bounds);
    const period = bucket ? bucket.label : 'the selected date range';
    mapStatus.textContent = shown.length ? 'Showing ' + shown.length + ' public locations for ' + period +
      (total_results > maximumMarkers ? ' (limited to the most recent records).' : '.') : 'No public locations were available for ' + period + '.';
  } catch (error) {
    if (!signal.aborted) mapStatus.textContent = error.message;
  }
}

async function explore(event) {
  event?.preventDefault();
  const d1 = id('from').value;
  const d2 = id('through').value;
  const interval = id('interval').value;
  if (!chosen.size) { status.textContent = 'Add at least one species.'; return; }
  if (!d1 || !d2 || d1 > d2) { status.textContent = 'Choose an end date on or after the start date.'; return; }
  if (interval === 'month' && Number(d2.slice(0,4))-Number(d1.slice(0,4)) > 20) {
    status.textContent = 'Choose a range of 20 years or less for monthly counts, or group by year.';
    return;
  }
  analysisRequest?.abort();
  mapRequest?.abort();
  analysisRequest = new AbortController();
  const {signal} = analysisRequest;
  filters = {
    taxon_id:[...chosen.keys()].join(','),d1,d2,quality_grade:id('quality').value,
    ...(id('area').value === 'lee' ? {place_id:2583} : sea)
  };
  chart.replaceChildren();
  mappedSpecies = new Map([...chosen].map(([key,name],i) => [key,{name,color:mapColors[i]}]));
  id('map-species-key').replaceChildren(...[...mappedSpecies.values()].map(({name,color}) => {
    const item = document.createElement('li');
    const dot = document.createElement('i');
    dot.style.background = color;
    dot.setAttribute('aria-hidden','true');
    item.append(dot,name);
    return item;
  }));
  chartPeriod = null;
  years = periods(d1,d2,'year',{});
  yearSelect.replaceChildren(new Option('All selected years',''), ...years.map(year => new Option(year.label,year.label)));
  yearSelect.disabled = false;
  status.textContent = 'Loading observation counts…';
  loadMap();
  try {
    const {results} = await api('observations/histogram',{...filters,date_field:'observed',interval},signal);
    if (signal.aborted) return;
    const buckets = periods(d1,d2,interval,results[interval] ?? {});
    renderChart(buckets);
    const total = buckets.reduce((sum,bucket) => sum+bucket.count,0);
    status.textContent = total.toLocaleString() + ' matching observations.';
  } catch (error) {
    if (!signal.aborted) status.textContent = error.message;
  }
}

yearSelect.addEventListener('change',() => {
  const bucket = yearSelect.value === 'chart-period' ? chartPeriod : years.find(year => year.label === yearSelect.value);
  chart.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed',String(button.dataset.period === bucket?.label));
  });
  loadMap(bucket);
});
id('mollusk-form').addEventListener('submit',explore);
explore();