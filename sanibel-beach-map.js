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
      .sheet { position: relative; width: 100%; aspect-ratio: 1120 / 460; border: 1px solid #777; overflow: hidden; background: white; }
      .sheet svg { position: absolute; inset: 0; width: 100%; height: 100%; }
      .basemap { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: hidden; background: white; }
      .basemap img { position: absolute; filter: grayscale(1) contrast(1.22) brightness(1.03); opacity: 1; }
      .index { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 2px 14px; font-size: 11px; line-height: 1.22; margin: 5px 0; } .index div { break-inside: avoid; } .index-title { font-size: 13px; margin: 5px 0 2px; } .index[hidden], .index-title[hidden] { display:none; }
      .foot { font-size: 11px; overflow-wrap: anywhere; } .legend { font-size: 12px; }
      @page { size: landscape; margin: 9mm; }
      @media print { body { margin: 0; } .actions { display: none; } main { max-width: none; }
        .sheet { break-inside: avoid; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        h1 { font-size: 17px; margin:0; } p { margin:3px 0; } .index { font-size: 8pt; gap: 1px 9px; } .index-title { font-size: 9pt; margin: 3px 0; } .foot { font-size: 7pt; } .sheet { width: min(100%, 255mm); margin-inline:auto; } .legend { font-size: 8pt; } }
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
    const status = add('span', '', actions);
    add('h1', 'Sanibel beaches and Lee County parking');
    const subtitle = add('p', '');
    add('p', '○ Hourly visitor parking   □ Sanibel A or B permit   △ Resident A permit only   ▣ Lee County annual pass', main, 'legend');
    const sheet = add('div', '', main, 'sheet');
    const indexTitle = add('h2','Parking location index',main,'index-title');
    const index = add('div','',main,'index');
    add('p', 'Printed: ' + new Date().toLocaleDateString(undefined, {year:'numeric', month:'long', day:'numeric'}) + ' • https://zirzowlab.org/journal/science-outreach/shell-ambassador/', main, 'foot');
    add('p', 'Map tiles: Esri, HERE, Garmin, USGS, OpenStreetMap contributors and the GIS User Community. Closely spaced print symbols may be slightly offset. Parking eligibility and closures may change; check official sources before visiting.', main, 'foot');
    const currentBounds = map.getBounds();
    const all = entries.map(entry => ({name: entry.querySelector('strong').textContent, latlng: L.latLng(Number(entry.dataset.lat), Number(entry.dataset.lng)), type: entry.dataset.parking}));
    let showAll = false, version = 0, printZoom = 1;
    const NS = 'http://www.w3.org/2000/svg';
    function render() {
      const run = ++version;
      print.disabled = true;
      status.textContent = 'Loading map imagery…';
      sheet.replaceChildren(); index.replaceChildren();
      const extent = showAll ? bounds : currentBounds;
      scope.textContent = showAll ? 'Use current map area' : 'Show all locations';
      const W=1120,H=460,X=0,Y=0,MW=W,MH=H;
      const nw = map.project(extent.getNorthWest(), 0), se = map.project(extent.getSouthEast(), 0);
      const sx=MW/Math.max(se.x-nw.x,.000001), sy=MH/Math.max(se.y-nw.y,.000001);
      // Fill the landscape print frame rather than shrinking the entire screen view into it.
      const scale = (showAll ? Math.min((MW-28)/(se.x-nw.x),(MH-28)/(se.y-nw.y)) : Math.max(sx,sy)) * printZoom;
      const cx=(nw.x+se.x)/2, cy=(nw.y+se.y)/2;
      const project = latlng => { const p=map.project(latlng,0); return {x:X+MW/2+(p.x-cx)*scale,y:Y+MH/2+(p.y-cy)*scale}; };
      const selected = all.filter(item => { const p=project(item.latlng); return p.x>=10&&p.x<=W-10&&p.y>=10&&p.y<=H-10; });
      subtitle.textContent = selected.length + ' locations • ' + (showAll && printZoom===1 ? 'All mapped parking locations' : 'Printed map area');
      zoomIn.disabled=printZoom>=4; zoomOut.disabled=printZoom<=0.5;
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
      if(!selected.length) status.textContent='No locations in current view; choose Show all locations.';
      Promise.race([Promise.all(pending),new Promise(resolve=>setTimeout(()=>resolve(null),12000))]).then(results=>{
        if(run!==version||preview.closed)return;
        print.disabled=false;
        status.textContent=!selected.length?'No locations in current view; choose Show all locations.':results&&results.every(Boolean)?'Ready to print.':'Some map imagery may be missing; location labels remain available.';
      });
    }
    print.addEventListener('click',()=>preview.print());
    scope.addEventListener('click',()=>{showAll=!showAll;printZoom=1;render();});
    zoomIn.addEventListener('click',()=>{printZoom=Math.min(4,printZoom*1.25);render();});
    zoomOut.addEventListener('click',()=>{printZoom=Math.max(.5,printZoom/1.25);render();});
    render();
  });

  reset();
  updateLabels();
}
