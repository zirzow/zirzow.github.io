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

  document.getElementById('sanibel-beach-print').addEventListener('click', () => {
    const preview = window.open('', '_blank');
    if (!preview) { alert('Please allow pop-ups to open the print view.'); return; }
    const doc = preview.document;
    doc.title = 'Printable Sanibel and Lee County parking map';
    const style = doc.createElement('style');
    style.textContent = `
      * { box-sizing: border-box; } body { margin: 16px; color: #111; background: white; font: 14px system-ui, sans-serif; }
      main { max-width: 1120px; margin: auto; } h1 { font-size: 22px; margin: 0 0 6px; }
      p { margin: 6px 0; } .actions { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-bottom: 12px; }
      button { padding: 8px 14px; font: inherit; cursor: pointer; }
      .pan-pad { display:grid;grid-template-columns:repeat(3,30px);grid-template-rows:repeat(3,25px);gap:2px;align-items:center;justify-items:center; } .pan-pad button {padding:0;width:30px;height:25px;line-height:1;font-weight:bold;} .pan-up{grid-area:1/2}.pan-left{grid-area:2/1}.pan-right{grid-area:2/3}.pan-down{grid-area:3/2}
      .print-header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:5px}.print-heading{flex:1;min-width:0}.print-qr{display:flex;align-items:center;gap:6px;flex:none;font-size:10px;max-width:175px;color:#111;text-decoration:none}.print-qr svg{width:76px;height:76px;flex:none;display:block;background:white;shape-rendering:crispEdges;}
      @media print{.print-qr svg{width:19mm;height:19mm}.print-qr{font-size:7pt;max-width:42mm}.print-header{break-inside:avoid;gap:5mm;margin-bottom:2px}}
      .sheet { position: relative; width: 100%; aspect-ratio: 1120 / 600; border: 1px solid #777; overflow: hidden; background: white; }
      .sheet svg { position: absolute; inset: 0; width: 100%; height: 100%; }
      .basemap { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: hidden; background: white; }
      .basemap img { position: absolute; filter: grayscale(1) contrast(1.22) brightness(1.03); opacity: 1; }
      .index { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 2px 14px; font-size: 11px; line-height: 1.22; margin: 5px 0; } .index div { break-inside: avoid; } .index-title { font-size: 13px; margin: 5px 0 2px; } .index[hidden], .index-title[hidden] { display:none; }
      .foot { font-size: 11px; overflow-wrap: anywhere; } .legend { font-size: 12px; }
      .location-filter { border:1px solid #bbb;border-radius:6px;padding:8px 12px;margin:0 0 12px; } .location-filter summary { cursor:pointer;font-weight:650; } .location-filter-actions { display:flex;gap:8px;flex-wrap:wrap;margin:8px 0; } .location-filter-actions button { padding:5px 10px; } .location-options { display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:5px 12px;max-height:240px;overflow:auto; } .location-options label { display:flex;align-items:flex-start;gap:6px;font-size:12px;cursor:pointer; } .location-options input { flex:none; }
      @media print { .location-filter { display:none!important; } }
      @page { size: letter landscape; margin: 6mm; }
      @media print { body { margin: 0; } .actions { display: none; } main { width: 100%; max-width: none; margin: 0; }
        .sheet { break-inside: avoid; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        h1 { font-size: 17px; margin:0; } p { margin:3px 0; } .index { grid-template-columns: repeat(4,minmax(0,1fr)); font-size: 8pt; line-height: 1.18; gap: 1px 8px; } .index-title { font-size: 9pt; margin: 3px 0; } .foot { font-size: 7pt; } .sheet { width: 100%; max-width: none; margin: 0; aspect-ratio: 1120 / 600; } .legend { font-size: 8pt; } }
    `;
    doc.head.append(style);
    const main = doc.createElement('main');
    doc.body.replaceChildren(main);
    const add = (tag, text, parent = main, className = '') => {
      const el = doc.createElement(tag); el.textContent = text; el.className = className; parent.append(el); return el;
    };
    const actions = add('div', '', main, 'actions');
    const print = add('button', 'Print / Save as PDF', actions);
    const scope = add('button', 'Show all locations', actions);
    const zoomIn = add('button', 'Zoom in +', actions);
    const zoomOut = add('button', 'Zoom out −', actions);
    const pad = add('div','',actions,'pan-pad'); pad.setAttribute('role','group');pad.setAttribute('aria-label','Move printed map');
    const panButtons = [['↑','up',0,-1],['←','left',-1,0],['→','right',1,0],['↓','down',0,1]].map(([symbol,name,dx,dy])=>{const b=add('button',symbol,pad,'pan-'+name);b.title='Move view '+name;b.setAttribute('aria-label','Move view '+name);return {b,dx,dy};});
    const status = add('span', '', actions);
    const filter=add('details','',main,'location-filter');
    const filterSummary=add('summary','Choose locations to print',filter);
    const filterActions=add('div','',filter,'location-filter-actions');
    const selectAll=add('button','Select all',filterActions);
    const deselectAll=add('button','Uncheck all',filterActions);
    const selectVisible=add('button','Select only locations in view',filterActions);
    const options=add('div','',filter,'location-options');
    const header=add('div','',main,'print-header');
    const heading=add('div','',header,'print-heading');
    add('h1', 'Sanibel beaches and Lee County parking',heading);
    const subtitle = add('p', '',heading);
    add('p', '○ Hourly visitor parking   □ Sanibel A or B permit   △ Resident A permit only   ▣ Lee County annual pass', heading, 'legend');
    const qr=add('a','',header,'print-qr');qr.href='https://zirzowlab.org/journal/science-outreach/shell-ambassador/#sanibel-beach-map';qr.target='_blank';qr.rel='noopener';
    qr.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" role="img" aria-label="QR code linking to the interactive map"><rect width="45" height="45" fill="white"/><path fill="black" d="M4 4h1v1h-1zM5 4h1v1h-1zM6 4h1v1h-1zM7 4h1v1h-1zM8 4h1v1h-1zM9 4h1v1h-1zM10 4h1v1h-1zM12 4h1v1h-1zM14 4h1v1h-1zM16 4h1v1h-1zM21 4h1v1h-1zM22 4h1v1h-1zM25 4h1v1h-1zM26 4h1v1h-1zM29 4h1v1h-1zM34 4h1v1h-1zM35 4h1v1h-1zM36 4h1v1h-1zM37 4h1v1h-1zM38 4h1v1h-1zM39 4h1v1h-1zM40 4h1v1h-1zM4 5h1v1h-1zM10 5h1v1h-1zM12 5h1v1h-1zM16 5h1v1h-1zM18 5h1v1h-1zM20 5h1v1h-1zM23 5h1v1h-1zM26 5h1v1h-1zM29 5h1v1h-1zM30 5h1v1h-1zM32 5h1v1h-1zM34 5h1v1h-1zM40 5h1v1h-1zM4 6h1v1h-1zM6 6h1v1h-1zM7 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM13 6h1v1h-1zM14 6h1v1h-1zM17 6h1v1h-1zM18 6h1v1h-1zM19 6h1v1h-1zM23 6h1v1h-1zM25 6h1v1h-1zM28 6h1v1h-1zM29 6h1v1h-1zM30 6h1v1h-1zM32 6h1v1h-1zM34 6h1v1h-1zM36 6h1v1h-1zM37 6h1v1h-1zM38 6h1v1h-1zM40 6h1v1h-1zM4 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM8 7h1v1h-1zM10 7h1v1h-1zM14 7h1v1h-1zM15 7h1v1h-1zM16 7h1v1h-1zM17 7h1v1h-1zM18 7h1v1h-1zM19 7h1v1h-1zM20 7h1v1h-1zM21 7h1v1h-1zM24 7h1v1h-1zM25 7h1v1h-1zM29 7h1v1h-1zM32 7h1v1h-1zM34 7h1v1h-1zM36 7h1v1h-1zM37 7h1v1h-1zM38 7h1v1h-1zM40 7h1v1h-1zM4 8h1v1h-1zM6 8h1v1h-1zM7 8h1v1h-1zM8 8h1v1h-1zM10 8h1v1h-1zM12 8h1v1h-1zM16 8h1v1h-1zM17 8h1v1h-1zM19 8h1v1h-1zM20 8h1v1h-1zM21 8h1v1h-1zM22 8h1v1h-1zM23 8h1v1h-1zM26 8h1v1h-1zM30 8h1v1h-1zM32 8h1v1h-1zM34 8h1v1h-1zM36 8h1v1h-1zM37 8h1v1h-1zM38 8h1v1h-1zM40 8h1v1h-1zM4 9h1v1h-1zM10 9h1v1h-1zM13 9h1v1h-1zM14 9h1v1h-1zM19 9h1v1h-1zM22 9h1v1h-1zM24 9h1v1h-1zM25 9h1v1h-1zM27 9h1v1h-1zM29 9h1v1h-1zM32 9h1v1h-1zM34 9h1v1h-1zM40 9h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM7 10h1v1h-1zM8 10h1v1h-1zM9 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM14 10h1v1h-1zM16 10h1v1h-1zM18 10h1v1h-1zM20 10h1v1h-1zM22 10h1v1h-1zM24 10h1v1h-1zM26 10h1v1h-1zM28 10h1v1h-1zM30 10h1v1h-1zM32 10h1v1h-1zM34 10h1v1h-1zM35 10h1v1h-1zM36 10h1v1h-1zM37 10h1v1h-1zM38 10h1v1h-1zM39 10h1v1h-1zM40 10h1v1h-1zM13 11h1v1h-1zM19 11h1v1h-1zM20 11h1v1h-1zM23 11h1v1h-1zM24 11h1v1h-1zM27 11h1v1h-1zM29 11h1v1h-1zM32 11h1v1h-1zM4 12h1v1h-1zM7 12h1v1h-1zM8 12h1v1h-1zM9 12h1v1h-1zM10 12h1v1h-1zM11 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM21 12h1v1h-1zM27 12h1v1h-1zM28 12h1v1h-1zM30 12h1v1h-1zM33 12h1v1h-1zM36 12h1v1h-1zM38 12h1v1h-1zM39 12h1v1h-1zM40 12h1v1h-1zM4 13h1v1h-1zM6 13h1v1h-1zM8 13h1v1h-1zM13 13h1v1h-1zM14 13h1v1h-1zM15 13h1v1h-1zM20 13h1v1h-1zM21 13h1v1h-1zM22 13h1v1h-1zM23 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM30 13h1v1h-1zM31 13h1v1h-1zM35 13h1v1h-1zM36 13h1v1h-1zM38 13h1v1h-1zM39 13h1v1h-1zM4 14h1v1h-1zM6 14h1v1h-1zM7 14h1v1h-1zM10 14h1v1h-1zM14 14h1v1h-1zM16 14h1v1h-1zM17 14h1v1h-1zM19 14h1v1h-1zM20 14h1v1h-1zM27 14h1v1h-1zM29 14h1v1h-1zM30 14h1v1h-1zM31 14h1v1h-1zM32 14h1v1h-1zM33 14h1v1h-1zM36 14h1v1h-1zM38 14h1v1h-1zM40 14h1v1h-1zM4 15h1v1h-1zM5 15h1v1h-1zM6 15h1v1h-1zM7 15h1v1h-1zM9 15h1v1h-1zM14 15h1v1h-1zM15 15h1v1h-1zM17 15h1v1h-1zM20 15h1v1h-1zM21 15h1v1h-1zM22 15h1v1h-1zM24 15h1v1h-1zM26 15h1v1h-1zM28 15h1v1h-1zM32 15h1v1h-1zM33 15h1v1h-1zM35 15h1v1h-1zM36 15h1v1h-1zM37 15h1v1h-1zM38 15h1v1h-1zM39 15h1v1h-1zM40 15h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM6 16h1v1h-1zM7 16h1v1h-1zM9 16h1v1h-1zM10 16h1v1h-1zM11 16h1v1h-1zM13 16h1v1h-1zM16 16h1v1h-1zM19 16h1v1h-1zM23 16h1v1h-1zM24 16h1v1h-1zM27 16h1v1h-1zM28 16h1v1h-1zM30 16h1v1h-1zM31 16h1v1h-1zM32 16h1v1h-1zM34 16h1v1h-1zM37 16h1v1h-1zM40 16h1v1h-1zM4 17h1v1h-1zM5 17h1v1h-1zM13 17h1v1h-1zM18 17h1v1h-1zM19 17h1v1h-1zM20 17h1v1h-1zM21 17h1v1h-1zM22 17h1v1h-1zM25 17h1v1h-1zM27 17h1v1h-1zM29 17h1v1h-1zM30 17h1v1h-1zM31 17h1v1h-1zM32 17h1v1h-1zM36 17h1v1h-1zM37 17h1v1h-1zM4 18h1v1h-1zM6 18h1v1h-1zM8 18h1v1h-1zM9 18h1v1h-1zM10 18h1v1h-1zM14 18h1v1h-1zM18 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM22 18h1v1h-1zM23 18h1v1h-1zM24 18h1v1h-1zM25 18h1v1h-1zM26 18h1v1h-1zM28 18h1v1h-1zM29 18h1v1h-1zM31 18h1v1h-1zM33 18h1v1h-1zM36 18h1v1h-1zM37 18h1v1h-1zM38 18h1v1h-1zM39 18h1v1h-1zM40 18h1v1h-1zM4 19h1v1h-1zM8 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM13 19h1v1h-1zM15 19h1v1h-1zM16 19h1v1h-1zM17 19h1v1h-1zM18 19h1v1h-1zM22 19h1v1h-1zM23 19h1v1h-1zM24 19h1v1h-1zM27 19h1v1h-1zM28 19h1v1h-1zM31 19h1v1h-1zM34 19h1v1h-1zM35 19h1v1h-1zM37 19h1v1h-1zM38 19h1v1h-1zM39 19h1v1h-1zM40 19h1v1h-1zM4 20h1v1h-1zM5 20h1v1h-1zM6 20h1v1h-1zM7 20h1v1h-1zM9 20h1v1h-1zM10 20h1v1h-1zM11 20h1v1h-1zM12 20h1v1h-1zM14 20h1v1h-1zM19 20h1v1h-1zM22 20h1v1h-1zM24 20h1v1h-1zM26 20h1v1h-1zM29 20h1v1h-1zM31 20h1v1h-1zM33 20h1v1h-1zM34 20h1v1h-1zM38 20h1v1h-1zM39 20h1v1h-1zM40 20h1v1h-1zM4 21h1v1h-1zM5 21h1v1h-1zM6 21h1v1h-1zM7 21h1v1h-1zM9 21h1v1h-1zM12 21h1v1h-1zM15 21h1v1h-1zM17 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM25 21h1v1h-1zM26 21h1v1h-1zM29 21h1v1h-1zM31 21h1v1h-1zM33 21h1v1h-1zM35 21h1v1h-1zM4 22h1v1h-1zM6 22h1v1h-1zM7 22h1v1h-1zM9 22h1v1h-1zM10 22h1v1h-1zM15 22h1v1h-1zM18 22h1v1h-1zM20 22h1v1h-1zM22 22h1v1h-1zM23 22h1v1h-1zM24 22h1v1h-1zM27 22h1v1h-1zM31 22h1v1h-1zM32 22h1v1h-1zM33 22h1v1h-1zM36 22h1v1h-1zM37 22h1v1h-1zM38 22h1v1h-1zM40 22h1v1h-1zM9 23h1v1h-1zM11 23h1v1h-1zM14 23h1v1h-1zM15 23h1v1h-1zM16 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM24 23h1v1h-1zM27 23h1v1h-1zM28 23h1v1h-1zM29 23h1v1h-1zM30 23h1v1h-1zM31 23h1v1h-1zM33 23h1v1h-1zM34 23h1v1h-1zM36 23h1v1h-1zM40 23h1v1h-1zM6 24h1v1h-1zM10 24h1v1h-1zM11 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM16 24h1v1h-1zM21 24h1v1h-1zM23 24h1v1h-1zM28 24h1v1h-1zM30 24h1v1h-1zM31 24h1v1h-1zM33 24h1v1h-1zM34 24h1v1h-1zM35 24h1v1h-1zM36 24h1v1h-1zM37 24h1v1h-1zM6 25h1v1h-1zM7 25h1v1h-1zM8 25h1v1h-1zM14 25h1v1h-1zM15 25h1v1h-1zM16 25h1v1h-1zM17 25h1v1h-1zM19 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM23 25h1v1h-1zM26 25h1v1h-1zM27 25h1v1h-1zM30 25h1v1h-1zM31 25h1v1h-1zM33 25h1v1h-1zM36 25h1v1h-1zM38 25h1v1h-1zM5 26h1v1h-1zM6 26h1v1h-1zM7 26h1v1h-1zM8 26h1v1h-1zM10 26h1v1h-1zM12 26h1v1h-1zM14 26h1v1h-1zM16 26h1v1h-1zM19 26h1v1h-1zM20 26h1v1h-1zM21 26h1v1h-1zM27 26h1v1h-1zM31 26h1v1h-1zM32 26h1v1h-1zM35 26h1v1h-1zM37 26h1v1h-1zM40 26h1v1h-1zM4 27h1v1h-1zM5 27h1v1h-1zM6 27h1v1h-1zM7 27h1v1h-1zM12 27h1v1h-1zM13 27h1v1h-1zM16 27h1v1h-1zM21 27h1v1h-1zM23 27h1v1h-1zM26 27h1v1h-1zM31 27h1v1h-1zM34 27h1v1h-1zM35 27h1v1h-1zM36 27h1v1h-1zM37 27h1v1h-1zM38 27h1v1h-1zM40 27h1v1h-1zM8 28h1v1h-1zM9 28h1v1h-1zM10 28h1v1h-1zM12 28h1v1h-1zM15 28h1v1h-1zM16 28h1v1h-1zM18 28h1v1h-1zM19 28h1v1h-1zM20 28h1v1h-1zM23 28h1v1h-1zM24 28h1v1h-1zM28 28h1v1h-1zM32 28h1v1h-1zM34 28h1v1h-1zM35 28h1v1h-1zM40 28h1v1h-1zM4 29h1v1h-1zM5 29h1v1h-1zM6 29h1v1h-1zM7 29h1v1h-1zM8 29h1v1h-1zM9 29h1v1h-1zM13 29h1v1h-1zM14 29h1v1h-1zM22 29h1v1h-1zM27 29h1v1h-1zM28 29h1v1h-1zM30 29h1v1h-1zM31 29h1v1h-1zM32 29h1v1h-1zM36 29h1v1h-1zM37 29h1v1h-1zM38 29h1v1h-1zM4 30h1v1h-1zM5 30h1v1h-1zM6 30h1v1h-1zM7 30h1v1h-1zM8 30h1v1h-1zM9 30h1v1h-1zM10 30h1v1h-1zM16 30h1v1h-1zM18 30h1v1h-1zM19 30h1v1h-1zM20 30h1v1h-1zM23 30h1v1h-1zM24 30h1v1h-1zM25 30h1v1h-1zM26 30h1v1h-1zM30 30h1v1h-1zM31 30h1v1h-1zM34 30h1v1h-1zM35 30h1v1h-1zM39 30h1v1h-1zM40 30h1v1h-1zM4 31h1v1h-1zM7 31h1v1h-1zM8 31h1v1h-1zM11 31h1v1h-1zM13 31h1v1h-1zM14 31h1v1h-1zM15 31h1v1h-1zM16 31h1v1h-1zM18 31h1v1h-1zM20 31h1v1h-1zM27 31h1v1h-1zM37 31h1v1h-1zM38 31h1v1h-1zM4 32h1v1h-1zM9 32h1v1h-1zM10 32h1v1h-1zM11 32h1v1h-1zM13 32h1v1h-1zM14 32h1v1h-1zM16 32h1v1h-1zM19 32h1v1h-1zM20 32h1v1h-1zM22 32h1v1h-1zM23 32h1v1h-1zM26 32h1v1h-1zM28 32h1v1h-1zM29 32h1v1h-1zM32 32h1v1h-1zM33 32h1v1h-1zM34 32h1v1h-1zM35 32h1v1h-1zM36 32h1v1h-1zM38 32h1v1h-1zM39 32h1v1h-1zM40 32h1v1h-1zM12 33h1v1h-1zM15 33h1v1h-1zM16 33h1v1h-1zM17 33h1v1h-1zM18 33h1v1h-1zM19 33h1v1h-1zM22 33h1v1h-1zM23 33h1v1h-1zM24 33h1v1h-1zM26 33h1v1h-1zM28 33h1v1h-1zM29 33h1v1h-1zM30 33h1v1h-1zM32 33h1v1h-1zM36 33h1v1h-1zM38 33h1v1h-1zM39 33h1v1h-1zM4 34h1v1h-1zM5 34h1v1h-1zM6 34h1v1h-1zM7 34h1v1h-1zM8 34h1v1h-1zM9 34h1v1h-1zM10 34h1v1h-1zM12 34h1v1h-1zM13 34h1v1h-1zM15 34h1v1h-1zM16 34h1v1h-1zM17 34h1v1h-1zM19 34h1v1h-1zM21 34h1v1h-1zM23 34h1v1h-1zM25 34h1v1h-1zM27 34h1v1h-1zM32 34h1v1h-1zM34 34h1v1h-1zM36 34h1v1h-1zM40 34h1v1h-1zM4 35h1v1h-1zM10 35h1v1h-1zM12 35h1v1h-1zM16 35h1v1h-1zM17 35h1v1h-1zM18 35h1v1h-1zM19 35h1v1h-1zM20 35h1v1h-1zM26 35h1v1h-1zM27 35h1v1h-1zM29 35h1v1h-1zM31 35h1v1h-1zM32 35h1v1h-1zM36 35h1v1h-1zM4 36h1v1h-1zM6 36h1v1h-1zM7 36h1v1h-1zM8 36h1v1h-1zM10 36h1v1h-1zM12 36h1v1h-1zM14 36h1v1h-1zM21 36h1v1h-1zM28 36h1v1h-1zM30 36h1v1h-1zM31 36h1v1h-1zM32 36h1v1h-1zM33 36h1v1h-1zM34 36h1v1h-1zM35 36h1v1h-1zM36 36h1v1h-1zM40 36h1v1h-1zM4 37h1v1h-1zM6 37h1v1h-1zM7 37h1v1h-1zM8 37h1v1h-1zM10 37h1v1h-1zM12 37h1v1h-1zM13 37h1v1h-1zM14 37h1v1h-1zM16 37h1v1h-1zM17 37h1v1h-1zM18 37h1v1h-1zM19 37h1v1h-1zM21 37h1v1h-1zM22 37h1v1h-1zM23 37h1v1h-1zM24 37h1v1h-1zM25 37h1v1h-1zM26 37h1v1h-1zM27 37h1v1h-1zM28 37h1v1h-1zM33 37h1v1h-1zM34 37h1v1h-1zM38 37h1v1h-1zM39 37h1v1h-1zM40 37h1v1h-1zM4 38h1v1h-1zM6 38h1v1h-1zM7 38h1v1h-1zM8 38h1v1h-1zM10 38h1v1h-1zM13 38h1v1h-1zM14 38h1v1h-1zM16 38h1v1h-1zM18 38h1v1h-1zM19 38h1v1h-1zM20 38h1v1h-1zM21 38h1v1h-1zM24 38h1v1h-1zM25 38h1v1h-1zM26 38h1v1h-1zM27 38h1v1h-1zM28 38h1v1h-1zM29 38h1v1h-1zM30 38h1v1h-1zM31 38h1v1h-1zM32 38h1v1h-1zM36 38h1v1h-1zM38 38h1v1h-1zM40 38h1v1h-1zM4 39h1v1h-1zM10 39h1v1h-1zM16 39h1v1h-1zM20 39h1v1h-1zM21 39h1v1h-1zM24 39h1v1h-1zM26 39h1v1h-1zM28 39h1v1h-1zM33 39h1v1h-1zM34 39h1v1h-1zM36 39h1v1h-1zM37 39h1v1h-1zM38 39h1v1h-1zM39 39h1v1h-1zM40 39h1v1h-1zM4 40h1v1h-1zM5 40h1v1h-1zM6 40h1v1h-1zM7 40h1v1h-1zM8 40h1v1h-1zM9 40h1v1h-1zM10 40h1v1h-1zM12 40h1v1h-1zM13 40h1v1h-1zM17 40h1v1h-1zM19 40h1v1h-1zM20 40h1v1h-1zM24 40h1v1h-1zM26 40h1v1h-1zM27 40h1v1h-1zM28 40h1v1h-1zM32 40h1v1h-1zM34 40h1v1h-1zM35 40h1v1h-1zM37 40h1v1h-1zM40 40h1v1h-1z"/></svg><span>Scan to explore the interactive map</span>';
    const sheet = add('div', '', main, 'sheet');
    const indexTitle = add('h2','Parking location index',main,'index-title');
    const index = add('div','',main,'index');
    add('p', 'Printed: ' + new Date().toLocaleDateString(undefined, {year:'numeric', month:'long', day:'numeric'}) + ' • https://zirzowlab.org/journal/science-outreach/shell-ambassador/', main, 'foot');
    add('p', 'Map tiles: Esri, HERE, Garmin, USGS, OpenStreetMap contributors and the GIS User Community. Closely spaced print symbols may be slightly offset. Parking eligibility and closures may change; check official sources before visiting.', main, 'foot');
    const currentBounds = map.getBounds();
    const all = entries.map((entry,id) => ({id,name: entry.querySelector('strong').textContent, latlng: L.latLng(Number(entry.dataset.lat), Number(entry.dataset.lng)), type: entry.dataset.parking}));
    let showAll = false, version = 0, printZoom = 1, panX = 0, panY = 0, activeScale = 1;
    const included=new Set(all.map(item=>item.id));
    let inView=[];
    const checks=all.map(item=>{
      const label=add('label','',options);
      const check=doc.createElement('input');check.type='checkbox';check.checked=true;
      label.append(check,doc.createTextNode(item.name));
      check.addEventListener('change',()=>{if(check.checked)included.add(item.id);else included.delete(item.id);render();});
      return {item,check};
    });
    function applySelection(ids){included.clear();ids.forEach(id=>included.add(id));checks.forEach(({item,check})=>check.checked=included.has(item.id));render();}
    selectAll.addEventListener('click',()=>applySelection(all.map(item=>item.id)));
    deselectAll.addEventListener('click',()=>applySelection([]));
    selectVisible.addEventListener('click',()=>applySelection(inView.map(item=>item.id)));
    const NS = 'http://www.w3.org/2000/svg';
    function render() {
      const run = ++version;
      print.disabled = true;
      status.textContent = 'Loading map imagery…';
      sheet.replaceChildren(); index.replaceChildren();
      const extent = showAll ? bounds : currentBounds;
      scope.textContent = showAll ? 'Use current map area' : 'Show all locations';
      const W=1120,H=600,X=0,Y=0,MW=W,MH=H;
      const nw = map.project(extent.getNorthWest(), 0), se = map.project(extent.getSouthEast(), 0);
      const sx=MW/Math.max(se.x-nw.x,.000001), sy=MH/Math.max(se.y-nw.y,.000001);
      // Fill the landscape print frame rather than shrinking the entire screen view into it.
      const scale = (showAll ? Math.min((MW-28)/(se.x-nw.x),(MH-28)/(se.y-nw.y)) : Math.max(sx,sy)) * printZoom;
      activeScale=scale;
      const cx=(nw.x+se.x)/2+panX, cy=(nw.y+se.y)/2+panY;
      const project = latlng => { const p=map.project(latlng,0); return {x:X+MW/2+(p.x-cx)*scale,y:Y+MH/2+(p.y-cy)*scale}; };
      inView = all.filter(item => { const p=project(item.latlng); return p.x>=10&&p.x<=W-10&&p.y>=10&&p.y<=H-10; });
      const selected=inView.filter(item=>included.has(item.id));
      filterSummary.textContent='Choose locations to print ('+selected.length+' visible / '+included.size+' checked)';
      subtitle.textContent = selected.length + ' locations • ' + (showAll && printZoom===1 && panX===0 && panY===0 && included.size===all.length ? 'All mapped parking locations' : 'Printed map area');
      zoomIn.disabled=printZoom>=32; zoomOut.disabled=printZoom<=0.5;
      const base=add('div','',sheet,'basemap');
      const z=Math.max(0,Math.min(19,Math.ceil(Math.log2(scale))));
      const factor=scale/Math.pow(2,z), tileSize=256*factor;
      const ox=cx*Math.pow(2,z)-MW/(2*factor), oy=cy*Math.pow(2,z)-MH/(2*factor);
      const pending=[];
      for(let ty=Math.floor(oy/256);ty<=Math.floor((oy+MH/factor)/256);ty++){
        for(let tx=Math.floor(ox/256);tx<=Math.floor((ox+MW/factor)/256);tx++){
          if(ty<0||ty>=Math.pow(2,z))continue;
          const img=doc.createElement('img'); img.alt='';
          img.style.left=((tx*256-ox)*factor/MW*100)+'%';
          img.style.top=((ty*256-oy)*factor/MH*100)+'%';
          img.style.width=(tileSize/MW*100)+'%';img.style.height=(tileSize/MH*100)+'%';
          pending.push(new Promise(resolve=>{img.onload=()=>resolve(true);img.onerror=()=>resolve(false);}));
          img.src='https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/'+z+'/'+ty+'/'+((tx+Math.pow(2,z))%Math.pow(2,z));
          base.append(img);
        }
      }
      const svg=doc.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);sheet.append(svg);
      function draw(tag,attrs,text,parent=svg){const el=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(text!==undefined)el.textContent=text;parent.append(el);return el;}
      draw('rect',{x:X,y:Y,width:MW,height:MH,fill:'none',stroke:'#aaa'});
      const points=selected.map(item=>({...item,...project(item.latlng)})).sort((a,b)=>a.x-b.x);
      const glyph={paid:'○',permit:'□',resident:'△',county:'▣'};
      const placed=[];
      // Keep symbols at their true position whenever possible. For dense groups,
      // use the smallest available displacement, without leader lines.
      points.forEach((p,i)=>{
        p.number=i+1;
        const item=add('div','',index);
        add('strong',p.number+'. '+(glyph[p.type]||'○')+' ',item);
        item.append(doc.createTextNode(p.name));
        let best=null;
        const fits=(x,y)=>x>=10&&x<=W-10&&y>=10&&y<=H-10&&placed.every(q=>Math.hypot(x-q.x,y-q.y)>=19);
        if(fits(p.x,p.y))best={x:p.x,y:p.y};
        for(let radius=3;!best&&radius<=100;radius+=3){
          const steps=Math.max(12,Math.ceil(2*Math.PI*radius/3));
          for(let k=0;k<steps;k++){
            const angle=2*Math.PI*k/steps;
            const x=p.x+radius*Math.cos(angle),y=p.y+radius*Math.sin(angle);
            if(fits(x,y)){best={x,y};break;}
          }
        }
        p.pos=best||{x:p.x,y:p.y};placed.push(p.pos);
      });
      points.forEach(p=>{
        const {x,y}=p.pos;
        const a={fill:'#fff',stroke:'#111','stroke-width':1.2};
        if(p.type==='county'){
          draw('rect',{...a,x:x-8.5,y:y-8.5,width:17,height:17,rx:1});
          draw('rect',{x:x-6.5,y:y-6.5,width:13,height:13,fill:'none',stroke:'#111','stroke-width':.6});
        }else if(p.type==='permit'){
          draw('rect',{...a,x:x-8,y:y-8,width:16,height:16});
        }else if(p.type==='resident'){
          draw('polygon',{...a,points:x+','+(y-10)+' '+(x+10)+','+(y+8)+' '+(x-10)+','+(y+8)});
        }else{
          draw('circle',{...a,cx:x,cy:y,r:8.5});
        }
        draw('text',{x,y:y+(p.type==='resident'?5:3.4),'text-anchor':'middle','font-family':'Arial, sans-serif','font-size':10,'font-weight':'bold',fill:'#111'},String(p.number));
      });
      if(!selected.length) status.textContent='No selected locations in view; adjust the map or location checklist.';
      Promise.race([Promise.all(pending),new Promise(resolve=>setTimeout(()=>resolve(null),12000))]).then(results=>{
        if(run!==version||preview.closed)return;
        print.disabled=false;
        status.textContent=!selected.length?'No locations in current view; choose Show all locations.':results&&results.every(Boolean)?'Ready to print.':'Some map imagery may be missing; location labels remain available.';
      });
    }
    print.addEventListener('click',()=>preview.print());
    scope.addEventListener('click',()=>{showAll=!showAll;printZoom=1;panX=panY=0;render();});
    zoomIn.addEventListener('click',()=>{printZoom=Math.min(32,printZoom*1.25);render();});
    zoomOut.addEventListener('click',()=>{printZoom=Math.max(.5,printZoom/1.25);render();});
    panButtons.forEach(({b,dx,dy})=>b.addEventListener('click',()=>{panX+=dx*1120*.15/activeScale;panY+=dy*600*.15/activeScale;render();}));
    render();
  });

  reset();
  updateLabels();
}
