const mapElement = document.getElementById('sanibel-beach-map');
const entries = [...document.querySelectorAll('.sanibel-beach-list li[data-lat]')];

if (mapElement && window.L && entries.length) {
  mapElement.hidden = false;
  const map = L.map(mapElement, { scrollWheelZoom: true });
  const tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Tiles &copy; <a href="https://www.arcgis.com/home/item.html?id=3b93337983e9436f8db950e38a8629af" target="_blank" rel="noopener">Esri</a> &middot; HERE, Garmin, USGS, OpenStreetMap contributors and the GIS User Community'
  }).addTo(map);
  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics and the GIS User Community'
  });
  const viewButtons = [...document.querySelectorAll('.sanibel-view-toggle button')];
  viewButtons.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    if (button.dataset.view === 'satellite') { map.removeLayer(tiles); satellite.addTo(map); }
    else { map.removeLayer(satellite); tiles.addTo(map); }
    viewButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));
  const panel = document.getElementById('sanibel-map-panel');
  const expand = document.getElementById('sanibel-beach-expand');
  function setExpanded(active) {
    panel.classList.toggle('is-expanded', active);
    document.body.classList.toggle('sanibel-map-expanded', active);
    expand.setAttribute('aria-expanded', String(active));
    expand.textContent = active ? '⛶ Exit expanded map' : '⛶ Expand map';
    requestAnimationFrame(() => { map.invalidateSize({pan: false}); updateLabels(); });
  }
  expand.addEventListener('click', () => setExpanded(!panel.classList.contains('is-expanded')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.classList.contains('is-expanded')) { setExpanded(false); expand.focus(); }
  });
  const bounds = L.latLngBounds(entries.map(entry => [Number(entry.dataset.lat), Number(entry.dataset.lng)]));
  const reset = () => map.fitBounds(bounds, { paddingTopLeft: [30, 35], paddingBottomRight: [30, 35 + (document.querySelector('.sanibel-beach-controls').offsetHeight || 0)], maxZoom: 13 });
  const markers = entries.map(entry => {
    const name = entry.querySelector('strong').textContent;
    const label = document.createElement('span');
    label.textContent = name;
    const popup = document.createElement('div');
    popup.append(...[...entry.children].map(node => node.cloneNode(true)));
    const marker = L.marker([Number(entry.dataset.lat), Number(entry.dataset.lng)], {
      title: name,
      alt: name,
      icon: L.divIcon({ className: 'sanibel-map-pin sanibel-' + entry.dataset.parking, iconSize: entry.dataset.parking === 'county' ? [24, 24] : [20, 20], iconAnchor: entry.dataset.parking === 'county' ? [12, 12] : [10, 18], popupAnchor: [0, -15], tooltipAnchor: [0, -17] })
    }).addTo(map).bindPopup(popup);
    marker.bindTooltip(label, { permanent: true, direction: 'top', className: 'sanibel-map-name' });
    return marker;
  });
  const labels = document.getElementById('sanibel-beach-names');

  function updateLabels() {
    const shown = [];
    for (const marker of markers) {
      const element = marker.getTooltip().getElement();
      if (!element) continue;
      element.style.visibility = 'hidden';
      if (!labels.checked) continue;
      const rect = element.getBoundingClientRect();
      if (shown.some(other => rect.left < other.right + 3 && rect.right > other.left - 3 &&
          rect.top < other.bottom + 3 && rect.bottom > other.top - 3)) continue;
      element.style.visibility = '';
      shown.push(rect);
    }
  }

  document.querySelector('.sanibel-beach-controls').hidden = false;
  labels.addEventListener('change', updateLabels);
  document.getElementById('sanibel-beach-reset').addEventListener('click', reset);
  map.on('moveend zoomend resize', updateLabels);
  const openAttributionSeparately = () => mapElement.querySelectorAll('.leaflet-control-attribution a').forEach(link => {
    link.target = '_blank';
    link.rel = 'noopener';
  });
  map.on('layeradd layerremove', openAttributionSeparately);
  openAttributionSeparately();
  tiles.on('tileerror', () => mapElement.classList.add('sanibel-tiles-unavailable'));
  const toolbar = document.querySelector('.sanibel-beach-controls');
  const frame = document.querySelector('.sanibel-map-frame');
  const resizeToolbar = () => frame.style.setProperty('--toolbar-height', toolbar.offsetHeight + 'px');
  resizeToolbar();
  if (window.ResizeObserver) new ResizeObserver(resizeToolbar).observe(toolbar);
  else window.addEventListener('resize', resizeToolbar);
  reset();
  updateLabels();
}
