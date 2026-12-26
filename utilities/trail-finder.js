
(() => {
'use strict';
const $=id=>document.getElementById(id),status=$('tf-search-status'),error=$('tf-error'),originLabel=$('tf-origin');
const MI=1609.344, MAX_RESULTS=1800, API=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'], GEO='https://nominatim.openstreetmap.org/search';
let center=null,centerName='',originMarker=null,radiusCircle=null,places=[],selected=null,searchVersion=0,searchController=null,localController=null,geoController=null,geoLast=0,localLayer=null,pick=false,expanded=false,oldOverflow='',oldRoot='',savedScroll=0,searching=false;
const cache=new Map(),geoCache=new Map(),layers=new Map(),mapCard=document.querySelector('.tf-map-card');
const setStatus=s=>{status.textContent=s;},fail=s=>{error.textContent=s;error.hidden=!s;};
if(!window.L){fail('Map library could not load. Please refresh when you have a connection.');return;}
const map=L.map('tf-map',{preferCanvas:true,zoomControl:true,scrollWheelZoom:true,worldCopyJump:true}).setView([28,-82],4);
const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
const aerial=L.tileLayer('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,maxNativeZoom:19,attribution:'Map services and data available from U.S. Geological Survey, National Geospatial Program.'});
const globalImagery=L.tileLayer('https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_NextGeneration/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg',{maxZoom:19,maxNativeZoom:8,attribution:'NASA GIBS / ESDIS, Blue Marble Next Generation · historical composite'});
let baseLayer=tiles;
$('tf-basemap').addEventListener('change',()=>{const v=$('tf-basemap').value;map.removeLayer(baseLayer);baseLayer=v==='imagery'?aerial:v==='global'?globalImagery:tiles;baseLayer.addTo(map);$('tf-map-hint').textContent=v==='imagery'?'USGS aerial imagery covers the United States and its territories.':v==='global'?'Global satellite overview (historical composite, low resolution).':'Drag to explore · pinch or use + / − to zoom';});
for(const l of [aerial,globalImagery])l.on('tileerror',()=>{if(baseLayer===l)$('tf-map-hint').textContent='Some imagery tiles are unavailable. Switch to Street map if needed.';});
map.attributionControl.addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors (paths)');
let tileWarn=false;tiles.on('tileerror',()=>{if(!tileWarn){tileWarn=true;$('tf-map-hint').textContent='Some map tiles could not load. You can still search and use the result list.';}});
L.control.scale({imperial:true,metric:true}).addTo(map);
const resultsLayer=L.layerGroup().addTo(map),centerLayer=L.layerGroup().addTo(map);
const clean=s=>String(s??'').trim();
function coord(o){const lat=Number(o?.lat),lng=Number(o?.lon);return o&&o.lat!=null&&o.lon!=null&&Number.isFinite(lat)&&Number.isFinite(lng)&&Math.abs(lat)<=90&&Math.abs(lng)<=180?[lat,lng]:null;}
function distance(a,b){const rad=Math.PI/180,dLat=(b[0]-a[0])*rad,dLng=(b[1]-a[1])*rad,aa=Math.sin(dLat/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin(dLng/2)**2;return 6371008.8*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,aa))));}
function fmtDist(m){return m<160?'Under 0.1 mi':(m/MI).toFixed(1)+' mi';}
function fmtLength(m){return m<160?Math.round(m)+' m':(m/MI).toFixed(2)+' mi';}
const radius=()=>Number($('tf-radius').value)*MI;
const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180;
function nearestPoint(line,p){let best=null,d=Infinity;const scale=Math.max(.0001,Math.cos(p[0]*Math.PI/180)),toXY=v=>[(v[1]-p[1])*scale,v[0]-p[0]];
 for(let i=0;i<line.length;i++){const a=line[i],b=line[Math.min(i+1,line.length-1)],x=toXY(a),y=toXY(b),dx=y[0]-x[0],dy=y[1]-x[1],den=dx*dx+dy*dy,t=den?Math.max(0,Math.min(1,-(x[0]*dx+x[1]*dy)/den)):0,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],m=distance(p,q);if(m<d){d=m;best=q;}}
 return {point:best,d};
}
function splitGeometry(arr){const lines=[];let line=[];for(const item of arr||[]){const p=coord(item);if(p)line.push(p);else{if(line.length>1)lines.push(line);line=[];}}if(line.length>1)lines.push(line);return lines;}
function geom(e){return e.type==='relation'?(e.members||[]).flatMap(m=>m.type==='way'?splitGeometry(m.geometry):[]):splitGeometry(e.geometry);}
function classify(t,isPark){const route=clean(t.route),bikeAllowed=/^(yes|designated|permissive|official)$/.test(clean(t.bicycle)),footAllowed=/^(yes|designated|permissive|official)$/.test(clean(t.foot)),bikeRoute=/^(bicycle|mtb)$/.test(route),walkRoute=/^(hiking|foot|walking|running)$/.test(route),bike=!/^(no|private)$/.test(t.bicycle||'')&&(bikeRoute||t.highway==='cycleway'||bikeAllowed),run=!/^(no|private)$/.test(t.foot||'')&&(walkRoute||(!bikeRoute&&t.highway!=='cycleway')||footAllowed);return isPark?{run:true,bike:true,kind:'park',label:'Park / recreation area'}:{run,bike,kind:bike?'bike':'run',label:bike&&run?'Shared-use path':bike?'Cycling route':walkRoute?'Walking / hiking route':'Running / walking trail'};}
function isPublic(t){return !/^(private|no|customers|military)$/.test(clean(t.access));}
function isPark(t){return /^(park|garden|nature_reserve|recreation_ground)$/.test(clean(t.leisure))||t.landuse==='recreation_ground'||t.boundary==='protected_area';}
function chooseName(t){return clean(t.name)||clean(t['name:en'])||clean(t.ref);}
function normalize(elements,p,r){
 const tagsByWay=new Map(elements.filter(e=>e.type==='way').map(e=>[e.id,e.tags||{}]));
 const out=[],seen=new Set();
 for(const e of elements){const t=e.tags||{},name=chooseName(t);if(!name||!isPublic(t))continue;const key=e.type+'/'+e.id;if(seen.has(key))continue;seen.add(key);
  const park=isPark(t),kind=classify(t,park);if(!kind.run&&!kind.bike)continue;
  const lines=park?[]:geom(e);let best=null,d=Infinity,length=0;
  if(lines.length){for(const line of lines){const n=nearestPoint(line,p);if(n.d<d){d=n.d;best=n.point;}for(let i=1;i<line.length;i++)length+=distance(line[i-1],line[i]);}}
  else{best=coord(e.center)||coord(e);if(best)d=distance(p,best);}
  if(!best||d>r)continue;
  const route=e.type==='relation'&&!!t.route;
  const metaTags=route?(e.members||[]).filter(m=>m.type==='way'&&splitGeometry(m.geometry).length).map(m=>({...t,...(tagsByWay.get(m.ref)||{})})):[t];
  out.push({key,name,t,park,...kind,point:best,d,length,lines,route,metaTags:metaTags.length?metaTags:[t],reportedLength:route?parseReportedLength(t.distance):0,ids:[key]});
 }
 // Combine adjoining same-name trail segments; retain distinct locations and routes.
 out.sort((a,b)=>a.d-b.d);const combined=[],bins=new Map();
 for(const item of out){if(item.route){combined.push(item);continue;}const k=item.name.toLowerCase()+'|'+item.kind,bucket=bins.get(k)||[];
  const existing=bucket.find(a=>distance(a.point,item.point)<(item.park?750:1800));
  if(existing){existing.lines.push(...item.lines);existing.length+=item.length;existing.ids.push(...item.ids);existing.metaTags.push(...item.metaTags);existing.run=existing.run||item.run;existing.bike=existing.bike||item.bike;if(item.d<existing.d){existing.point=item.point;existing.d=item.d;}}
  else{bucket.push(item);bins.set(k,bucket);combined.push(item);}
 }
 return combined.sort((a,b)=>a.d-b.d).slice(0,MAX_RESULTS);
}

const pavedValues=new Set('paved asphalt concrete concrete:lanes concrete:plates paving_stones sett cobblestone cobblestone:flattened bricks metal'.split(' '));
const unpavedValues=new Set('unpaved compacted fine_gravel gravel pebblestone ground dirt earth grass grass_paver mud sand rock stone clay woodchips crushed_stone shell shells'.split(' '));
function parseReportedLength(raw){const m=clean(raw).match(/^(\d+(?:[.,]\d+)?)\s*(km|mi|m|miles?|kilometers?|kilometres?)?$/i);if(!m)return 0;const v=Number(m[1].replace(',','.')),u=(m[2]||'km').toLowerCase();return v>0&&Number.isFinite(v)?v*(u==='m'?1:u.startsWith('mi')?MI:1000):0;}
function surfaceOf(raw){const vals=clean(raw).toLowerCase().split(/[;,]/).map(v=>v.trim()).filter(Boolean);if(!vals.length)return 'unknown';let p=false,u=false,other=false;for(const v of vals){if(pavedValues.has(v))p=true;else if(unpavedValues.has(v))u=true;else other=true;}return p&&u?'mixed':other?'unknown':p?'paved':u?'unpaved':'unknown';}
const sacRanks={strolling:1,hiking:1,mountain_hiking:2,demanding_mountain_hiking:3,alpine_hiking:3,demanding_alpine_hiking:3,difficult_alpine_hiking:3};
function ratingOf(t,mode){const generic={easy:1,moderate:2,intermediate:2,hard:3,difficult:3,advanced:3,expert:3}[clean(t.difficulty).toLowerCase()]||0;const sac=sacRanks[clean(t.sac_scale)]||0;
 const mtb=clean(t['mtb:scale']??t.mtb_scale),imba=clean(t['mtb:scale:imba']);let bike=0;if(/^[0-6][+-]?$/.test(mtb)){const n=Number(mtb[0]);bike=n===0?1:n<=2?2:3;}else if(/^[0-4]$/.test(imba)){const n=Number(imba);bike=n<=1?1:n===2?2:3;}
 return mode==='bike'?(bike||generic):mode==='run'?(sac||generic):Math.max(sac,bike,generic);
}
function summarizeMeta(p){
 if(p.park)return {surface:'unknown',surfaceLabel:'Not specified',difficulty:'unknown',difficultyLabel:'Not rated'};
 const tags=p.metaTags?.length?p.metaTags:[p.t||{}],mode=$('tf-activity').value,values=tags.map(t=>surfaceOf(t.surface)),paved=values.some(x=>x==='paved'||x==='mixed'),unpaved=values.some(x=>x==='unpaved'||x==='mixed'),unknown=values.some(x=>x==='unknown');
 let surface=paved&&unpaved?'mixed':unknown?'unknown':paved?'paved':unpaved?'unpaved':'unknown';
 const names=[...new Set(tags.flatMap(t=>clean(t.surface).split(/[;,]/).map(x=>x.trim()).filter(Boolean)))];const surfaceLabel=surface==='mixed'?'Mixed paved / unpaved':surface==='paved'?'Paved':surface==='unpaved'?'Unpaved':names.length?'Partly mapped / other':'Not specified';
 const ranks=tags.map(t=>ratingOf(t,mode)),highest=Math.max(0,...ranks),incomplete=ranks.some(x=>x===0),rank=incomplete&&highest<3?0:highest;
 const difficulty=['unknown','easy','moderate','hard'][rank]||'unknown',difficultyLabel=rank?['','Easy','Moderate','Hard'][rank]+(incomplete?' (partly rated)':''):highest? 'Partly rated — '+['','easy','moderate','hard'][highest]+' on recorded sections':'Not rated';
 return {surface,surfaceLabel:surfaceLabel+(names.length?' · '+names.map(x=>x.replaceAll('_',' ')).join(', '):''),difficulty,difficultyLabel};
}
function trailLength(p){return p.reportedLength||p.length||0;}
function lengthLabel(p){const len=trailLength(p);return len?fmtLength(len)+(p.reportedLength?' (reported route)':' (mapped sections)'):'Not specified';}
function trailFiltersActive(){return [$('tf-length').value,$('tf-surface').value,$('tf-difficulty').value].filter(Boolean).length;}
function fitsTrailFilters(p){const len=$('tf-length').value,surf=$('tf-surface').value,diff=$('tf-difficulty').value;if(!len&&!surf&&!diff)return true;if(p.park)return false;
 if(len){const l=trailLength(p)/MI;if(len==='unknown'){if(l>0)return false;}else{if(!l)return false;const [lo,hi]=len.split('-').map(Number);if(l<lo||hi&&l>=hi)return false;}}
 if(surf||diff){const m=summarizeMeta(p);if(surf&&m.surface!==surf||diff&&m.difficulty!==diff)return false;}return true;
}

const num=x=>Number(x).toFixed(5);
function boundsFor(p,r){const dy=r/111000,dx=Math.min(180,r/(111000*Math.max(.01,Math.cos(p[0]*Math.PI/180))));return [Math.max(-90,p[0]-dy),Math.max(-180,p[1]-dx),Math.min(90,p[0]+dy),Math.min(180,p[1]+dx)];}
function queryFor(p,r){const a='(around:'+Math.round(r)+','+num(p[0])+','+num(p[1])+')',b=boundsFor(p,r*1.12).map(num).join(','),publicTag='["access"!~"^(private|no|customers|military)$"]',paths='["highway"~"^(path|footway|cycleway|bridleway|track)$"]["footway"!~"^(sidewalk|crossing)$"]'+publicTag;
 return '[out:json][timeout:28];(nwr'+a+'["leisure"~"^(park|garden|nature_reserve|recreation_ground)$"]["name"]'+publicTag+';nwr'+a+'["landuse"="recreation_ground"]["name"]'+publicTag+';nwr'+a+'["boundary"="protected_area"]["name"]'+publicTag+';);out center 1800;(rel'+a+'["route"~"^(hiking|foot|walking|running|bicycle|mtb)$"]["name"]'+publicTag+';rel'+a+'["route"~"^(hiking|foot|walking|running|bicycle|mtb)$"]["ref"]'+publicTag+';)->.routes;(way'+a+paths+'["name"];.routes;);out geom('+b+') 2600;way(r.routes)('+b+');out tags 6500;';
}
function localQuery(b){return '[out:json][timeout:20];way('+b.map(num).join(',')+')["highway"~"^(path|footway|cycleway|bridleway|track)$"]["footway"!~"^(sidewalk|crossing)$"]["access"!~"^(private|no|customers|military)$"];out geom('+b.map(num).join(',')+') 3000;';}
async function fetchJSON(url,signal,timeout=34000){const ctrl=new AbortController(),cancel=()=>ctrl.abort(),timer=setTimeout(()=>ctrl.abort(),timeout);signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)cancel();try{const res=await fetch(url,{signal:ctrl.signal,referrerPolicy:'strict-origin-when-cross-origin',headers:{Accept:'application/json'}});if(!res.ok)throw Error('Service returned '+res.status);const data=await res.json();return data;}finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);}}
async function overpass(q,signal){const now=Date.now(),cached=cache.get(q);if(cached&&now-cached.time<300000)return cached.data;
 let last;for(const endpoint of API){if(signal?.aborted)throw new DOMException('Aborted','AbortError');try{const result=await fetchJSON(endpoint+'?'+new URLSearchParams({data:q}),signal);if(!Array.isArray(result.elements)||result.remark&&/runtime error|timed out|out of memory/i.test(result.remark))throw Error(result.remark||'No map data');cache.set(q,{time:now,data:result});if(cache.size>8)cache.delete(cache.keys().next().value);return result;}catch(e){if(signal?.aborted)throw e;last=e;}}
 throw last||Error('No map data');
}
let localEnabled=true,localBounds=null,localTimer=null,localFailedBounds=null;
function clearLocal(){clearTimeout(localTimer);localController?.abort();localController=null;if(localLayer){map.removeLayer(localLayer);localLayer=null;}localBounds=null;localFailedBounds=null;updateLocalButton();}
function updateLocalButton(){
 clearTimeout(localTimer);const b=map.getBounds(),w=distance([b.getCenter().lat,b.getWest()],[b.getCenter().lat,b.getEast()]),h=distance([b.getSouth(),b.getCenter().lng],[b.getNorth(),b.getCenter().lng]),button=$('tf-local'),label=$('tf-local-status'),tooWide=map.getZoom()<13||w>14000||h>14000||b.getWest()<-180||b.getEast()>180;
 button.setAttribute('aria-pressed',String(localEnabled));button.textContent='Local paths: '+(localEnabled?'On':'Off');button.title='Toggle mapped local paths';
 if(!localEnabled||tooWide){if(localController){localController.abort();localController=null;}if(localLayer){map.removeLayer(localLayer);localLayer=null;}localBounds=null;localFailedBounds=null;label.textContent=localEnabled?'Zoom in to see local paths.':'Local paths hidden.';return;}
 if(localBounds?.contains(b)||localController)return;
 if(localFailedBounds?.contains(b)){label.textContent='Paths unavailable; toggle to retry.';return;}
 label.textContent='Loading local paths…';localTimer=setTimeout(()=>loadLocalPaths(),850);
}
map.on('zoomend moveend',updateLocalButton);updateLocalButton();
function updateRadius(fit=false){centerLayer.clearLayers();if(!center)return;radiusCircle=L.circle(center,{radius:radius(),color:'#087c86',weight:2,dashArray:'6 6',fillColor:'#36a9b0',fillOpacity:.045,interactive:false}).addTo(centerLayer);if(centerName!=='Your location'){originMarker=L.circleMarker(center,{radius:8,color:'#fff',weight:3,fillColor:'#087c86',fillOpacity:1}).addTo(centerLayer);const tip=document.createElement('span');tip.textContent=centerName;originMarker.bindTooltip(tip);}if(fit)map.fitBounds(radiusCircle.getBounds(),{padding:[25,25],maxZoom:15});}
function setCenter(p,name,near=false){if(!validPoint(p))return;center=p;centerName=name;originLabel.textContent='Search from: '+name;$('tf-find').disabled=false;$('tf-fit').disabled=false;updateRadius(!near);if(near)map.setView(p,14,{animate:false});runSearch();}
function empty(message,title='No results'){const d=document.createElement('div');d.className='tf-empty';const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=message;d.append(h,p);$('tf-results').replaceChildren(d);}
function resetResults(){cancelElevation();places=[];selected=null;layers.clear();resultsLayer.clearLayers();$('tf-detail').replaceChildren();$('tf-detail').hidden=true;$('tf-count').textContent='—';}
async function runSearch(){
 if(!center)return;const id=++searchVersion,p=[...center],r=radius();searchController?.abort();searchController=new AbortController();clearLocal();resetResults();fail('');searching=true;$('tf-find').disabled=true;$('tf-find').textContent='Searching…';setStatus('Searching '+Math.round(r/MI)+' mi radius…');empty('Loading parks, named trails and bike routes. This may take a few moments.','Searching map data');
 try{const data=await overpass(queryFor(p,r),searchController.signal);if(id!==searchVersion)return;places=normalize(data.elements,p,r);drawResults();setStatus(places.length+' mapped place'+(places.length===1?'':'s')+' within '+Math.round(r/MI)+' mi');if(data.elements.filter(e=>e.geometry||e.members||e.center||e.lat!=null).length>=4300||places.length===MAX_RESULTS)fail('A large search may be incomplete. Try a smaller radius for more detailed results.');}
 catch(e){if(id!==searchVersion)return;resetResults();empty('The public trail data service did not respond. Try again in a moment or choose a smaller radius.','Search unavailable');fail('Could not load mapped trails. Your location and base map are still usable. Try Find nearby trails again.');setStatus('Search unavailable');}
 finally{if(id===searchVersion){searching=false;$('tf-find').disabled=false;$('tf-find').textContent='Find nearby trails';}}
}
const fitsActivity=p=>{const a=$('tf-activity').value;return a==='all'||(a==='parks'?p.park:a==='trails'?!p.park:p.park||(a==='bike'?p.bike:p.run));};
function matchesFilter(p){return p.name.toLowerCase().includes($('tf-filter').value.trim().toLowerCase())&&fitsTrailFilters(p);}
function markerColor(p){return p.park?'#21804d':p.run?'#16ce4b':'#1778b2';}
function popupContent(p){const box=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('div'),button=document.createElement('button');title.textContent=p.name;meta.textContent=p.label+' · '+fmtDist(p.d)+' away';button.type='button';button.textContent='Details & directions';button.addEventListener('click',()=>{if(expanded)toggleExpanded(false);selectPlace(p,true);});const dirs=document.createElement('div');dirs.className='tf-directions tf-popup-directions';for(const [label,mode] of [['Walk','walking'],['Cycle','bicycling'],['Drive','driving']])dirs.append(makeLink(label,directionURL(p.point,mode)));box.append(title,meta,dirs,button,trailFavoriteButton(p));return box;}
function drawResults(){
 const active=trailFiltersActive();$('tf-active-filters').textContent=active?active+' active':'';resultsLayer.clearLayers();layers.clear();
 for(const p of places.filter(fitsActivity).filter(matchesFilter)){const color=markerColor(p),group=L.featureGroup().addTo(resultsLayer);if(p.lines.length){for(const line of p.lines){L.polyline(line,{color,weight:4,opacity:.85,smoothFactor:1.2,bubblingMouseEvents:false}).addTo(group);}}
 L.circleMarker(p.point,{radius:p.park?7:5,weight:2,color:'#fff',fillColor:color,fillOpacity:1,bubblingMouseEvents:false}).addTo(group);group.on('click',e=>{if(pick){finishPick(e.latlng);return;}selectPlace(p,false);});group.bindPopup(()=>popupContent(p),{maxWidth:240});layers.set(p.key,group);}
 if(selected&&(!fitsActivity(selected)||!matchesFilter(selected)))closeDetail();
 renderList();
}
function renderList(){const list=$('tf-results'),shown=places.filter(fitsActivity).filter(matchesFilter);if($('tf-sort').value==='name')shown.sort((a,b)=>a.name.localeCompare(b.name));else shown.sort((a,b)=>a.d-b.d);$('tf-count').textContent=shown.length+' found';
 if(!shown.length){if(searching)empty('Loading mapped trail data.','Searching…');else if(!center)empty('Choose your device location, search a city, or select a map point.','Find your next route');else empty('Try another activity, clear trail or name filters, enlarge the radius, or zoom in and show local paths.','No matching places');return;}
 const frag=document.createDocumentFragment();for(const p of shown){const b=document.createElement('button'),title=document.createElement('strong'),meta=document.createElement('small');b.type='button';b.className='tf-result';b.dataset.key=p.key;b.setAttribute('aria-pressed',String(selected?.key===p.key));title.textContent=p.name;meta.textContent=fmtDist(p.d)+' away · '+p.label+(!p.park?' · '+(trailLength(p)?fmtLength(trailLength(p)):'Length unknown')+' · '+summarizeMeta(p).surfaceLabel.split(' · ')[0]+' · '+summarizeMeta(p).difficultyLabel:'');b.append(title,meta);b.addEventListener('click',()=>{selectPlace(p,true);const g=layers.get(p.key);if(g){map.setView(p.point,Math.max(map.getZoom(),14),{animate:false});g.openPopup(p.point);}});frag.append(b);}list.replaceChildren(frag);
}
function makeLink(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function directionURL(point,mode){const params=new URLSearchParams({api:'1',destination:point.map(x=>x.toFixed(6)).join(','),travelmode:mode});if(center)params.set('origin',center.map(x=>x.toFixed(6)).join(','));return 'https://www.google.com/maps/dir/?'+params;}
function fact(dl,label,value){if(!value)return;const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=clean(value).replaceAll('_',' ');div.append(dt,dd);dl.append(div);}

const ELEVATION_API='https://api.open-meteo.com/v1/elevation',elevationCache=new Map();
let elevationController=null,elevationLast=0;
function cancelElevation(){elevationController?.abort();elevationController=null;}
function lineLength(line){let n=0;for(let i=1;i<line.length;i++)n+=distance(line[i-1],line[i]);return n;}
function connectedProfile(lines){
 const nodes=new Map(),edges=[],key=p=>p.map(x=>x.toFixed(5)).join(','),seen=new Set();
 for(const line of lines||[]){if(line.length<2)continue;const a=key(line[0]),b=key(line.at(-1)),signature=[a,b].sort().join('|')+'|'+line.length+'|'+key(line[Math.floor(line.length/2)]);if(seen.has(signature))continue;seen.add(signature);const i=edges.length;edges.push({line,a,b});for(const k of new Set([a,b])){if(!nodes.has(k))nodes.set(k,[]);nodes.get(k).push(i);}}
 const used=new Set(),chains=[];
 function walk(first,start){let i=first,node=start,chain=[];while(i!=null&&!used.has(i)){used.add(i);const edge=edges[i],forward=node===edge.a,pts=forward?edge.line:edge.line.slice().reverse();for(let k=chain.length?1:0;k<pts.length;k++)chain.push(pts[k]);node=forward?edge.b:edge.a;const options=nodes.get(node)||[];if(options.length!==2)break;i=options.find(j=>!used.has(j));}if(chain.length>1)chains.push(chain);}
 for(const [node,incident] of nodes)if(incident.length!==2)for(const i of incident)if(!used.has(i))walk(i,node);
 for(let i=0;i<edges.length;i++)if(!used.has(i))walk(i,edges[i].a);
 let best=[],length=0;for(const line of chains){const l=lineLength(line);if(l>length){length=l;best=line;}}return {line:best,length,segments:chains.length};
}
function sampleProfile(line,length){const count=Math.max(3,Math.min(81,Math.ceil(length/90)+1)),out=[],cumulative=[0];for(let i=1;i<line.length;i++)cumulative.push(cumulative.at(-1)+distance(line[i-1],line[i]));let j=1;
 for(let i=0;i<count;i++){const d=length*i/(count-1);while(j<line.length-1&&cumulative[j]<d)j++;const a=line[j-1],b=line[j],f=Math.min(1,Math.max(0,(d-cumulative[j-1])/Math.max(.000001,cumulative[j]-cumulative[j-1]))),dl=((b[1]-a[1]+540)%360)-180;out.push({d,p:[a[0]+(b[0]-a[0])*f,((a[1]+dl*f+540)%360)-180]});}return out;
}
function gainLoss(values){const smooth=values.map((v,i)=>i===0||i===values.length-1?v:[values[i-1],v,values[i+1]].sort((a,b)=>a-b)[1]);let up=0,down=0,anchor=smooth[0];for(let i=1;i<smooth.length;i++){const delta=smooth[i]-anchor;if(Math.abs(delta)>=3||i===smooth.length-1){if(delta>=3)up+=delta;if(delta<=-3)down-=delta;anchor=smooth[i];}}return {up,down};}
const feet=m=>Math.round(m*3.280839895)+' ft';
function renderElevation(section,result){
 const {samples,values,profile}=result,{up,down}=gainLoss(values),min=Math.min(...values),max=Math.max(...values);
 const content=document.createElement('div');content.className='tf-elevation-metrics';
 for(const [label,value] of [['Est. gain',feet(up)],['Est. descent',feet(down)],['Low / high',feet(min)+' / '+feet(max)]]){const box=document.createElement('div'),a=document.createElement('span'),b=document.createElement('strong');a.textContent=label;b.textContent=value;box.append(a,b);content.append(box);}
 const canvas=document.createElement('canvas');canvas.className='tf-elevation-chart';canvas.width=640;canvas.height=240;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Estimated terrain elevation profile: '+feet(min)+' to '+feet(max)+', gain '+feet(up)+', descent '+feet(down));const slider=document.createElement('input');slider.type='range';slider.min='0';slider.max=String(values.length-1);slider.value='0';slider.setAttribute('aria-label','Explore elevation along the mapped trail');slider.className='tf-elevation-range';
 const readout=document.createElement('p');readout.className='tf-elevation-readout';
 const ctx=canvas.getContext('2d');
 function draw(){const i=Number(slider.value),w=canvas.width,h=canvas.height,x0=73,x1=w-27,y0=20,y1=h-40,pad=Math.max(2,(max-min)*.08),lo=min-pad,hi=max+pad,xx=j=>x0+(x1-x0)*samples[j].d/profile.length,yy=v=>y1-(y1-y0)*(v-lo)/(hi-lo);
  if(ctx){ctx.clearRect(0,0,w,h);ctx.fillStyle='#0a6e63';ctx.font='19px system-ui';ctx.textAlign='right';ctx.textBaseline='middle';for(let k=0;k<4;k++){const z=lo+(hi-lo)*k/3,y=yy(z);ctx.strokeStyle='#8aabae66';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();ctx.fillStyle=getComputedStyle(section).color;ctx.fillText(Math.round(z*3.28084)+' ft',x0-7,y);}
   ctx.beginPath();ctx.moveTo(x0,y1);values.forEach((v,j)=>ctx.lineTo(xx(j),yy(v)));ctx.lineTo(x1,y1);ctx.closePath();ctx.fillStyle='#209e8238';ctx.fill();ctx.beginPath();values.forEach((v,j)=>j?ctx.lineTo(xx(j),yy(v)):ctx.moveTo(xx(j),yy(v)));ctx.strokeStyle='#15977f';ctx.lineWidth=3;ctx.stroke();
   ctx.strokeStyle='#bd792b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xx(i),y0);ctx.lineTo(xx(i),y1);ctx.stroke();ctx.fillStyle='#bd792b';ctx.beginPath();ctx.arc(xx(i),yy(values[i]),5,0,Math.PI*2);ctx.fill();ctx.fillStyle=getComputedStyle(section).color;ctx.textAlign='left';ctx.fillText('0 mi',x0,y1+25);ctx.textAlign='right';ctx.fillText((profile.length/MI).toFixed(2)+' mi',x1,y1+25);}
  readout.textContent=(samples[i].d/MI).toFixed(2)+' mi · '+feet(values[i]);slider.setAttribute('aria-valuetext',readout.textContent);
 }
 slider.addEventListener('input',draw);canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*640;slider.value=String(Math.round(Math.max(0,Math.min(1,(x-73)/(613-73)))*(values.length-1)));draw();});
 const note=document.createElement('p');note.className='tf-elevation-note';note.textContent='Profile: '+fmtLength(profile.length)+' '+(profile.segments>1?'(longest connected mapped section; other sections excluded). ':'(connected mapped section). ')+'Direction follows mapped geometry; ascent changes if reversed. Terrain model ~90 m resolution; small hills, bridges and short steep changes may be missed. Gain/descent estimates smooth small changes. ';
 note.append(makeLink('Elevation: Open-Meteo / Copernicus DEM','https://open-meteo.com/en/docs/elevation-api'),document.createTextNode(' · '),makeLink('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'));
 section.replaceChildren(section.querySelector('h4'),content,canvas,slider,readout,note);draw();
}
async function loadElevation(p,section){cancelElevation();const profile=connectedProfile(p.lines);if(profile.length<20||profile.line.length<2){const text=document.createElement('p');text.textContent='Elevation unavailable: not enough connected mapped trail geometry.';section.replaceChildren(section.querySelector('h4'),text);return;}
 const samples=sampleProfile(profile.line,profile.length),key=p.key+'|'+profile.length.toFixed(1)+'|'+samples[0].p.join(',')+'|'+samples.at(-1).p.join(',');if(elevationCache.has(key)){renderElevation(section,elevationCache.get(key));return;}
 const ctrl=new AbortController();elevationController=ctrl;const message=document.createElement('p');message.textContent='Loading terrain elevation…';message.setAttribute('role','status');section.replaceChildren(section.querySelector('h4'),message);
 try{const delay=Math.max(0,1100-(Date.now()-elevationLast));if(delay)await new Promise(r=>setTimeout(r,delay));if(ctrl.signal.aborted)return;elevationLast=Date.now();const params=new URLSearchParams({latitude:samples.map(x=>x.p[0].toFixed(5)).join(','),longitude:samples.map(x=>x.p[1].toFixed(5)).join(',')});const data=await fetchJSON(ELEVATION_API+'?'+params,ctrl.signal,16000);if(ctrl.signal.aborted)return;
  const values=data.elevation;if(!Array.isArray(values)||values.length!==samples.length||values.some(v=>typeof v!=='number'||!Number.isFinite(v)))throw Error('Incomplete elevation data');const result={samples,values,profile};elevationCache.set(key,result);if(elevationCache.size>40)elevationCache.delete(elevationCache.keys().next().value);if(section.isConnected)renderElevation(section,result);
 }catch(e){if(ctrl.signal.aborted||!section.isConnected)return;message.textContent='Elevation data is unavailable for this trail right now.';const retry=document.createElement('button');retry.type='button';retry.textContent='Retry elevation';retry.addEventListener('click',()=>loadElevation(p,section));section.append(retry);}
 finally{if(elevationController===ctrl)elevationController=null;}
}
function elevationSection(p){const section=document.createElement('section');section.className='tf-elevation';const h=document.createElement('h4');h.textContent='Elevation profile';section.append(h);return section;}

function selectPlace(p,showOnMobile,preserveSaved=false){if(!preserveSaved)favoriteTrailLayer.clearLayers();cancelElevation();if(selected){const old=layers.get(selected.key);old?.eachLayer(l=>{if(l instanceof L.Polyline)l.setStyle({weight:4,opacity:.85});});}selected=p;const g=layers.get(p.key);g?.eachLayer(l=>{if(l instanceof L.Polyline)l.setStyle({weight:6,opacity:1});});for(const b of $('tf-results').querySelectorAll('.tf-result'))b.setAttribute('aria-pressed',String(b.dataset.key===p.key));
 const detail=$('tf-detail'),head=document.createElement('div'),title=document.createElement('h3'),close=document.createElement('button'),desc=document.createElement('p'),dl=document.createElement('dl'),dirs=document.createElement('div'),info=document.createElement('p'),more=document.createElement('div');head.className='tf-detail-head';title.textContent=p.name;close.type='button';close.textContent='✕';close.setAttribute('aria-label','Close place details');close.addEventListener('click',closeDetail);head.append(title,close);desc.textContent=p.label+' · '+fmtDist(p.d)+' from search center';dl.className='tf-facts';const meta=summarizeMeta(p);fact(dl,'Surface',p.park?p.t.surface:meta.surfaceLabel);fact(dl,'Access',p.t.access||'Not specified');fact(dl,'Bikes',p.t.bicycle||(p.bike&&!p.park?'Mapped for cycling':'Not specified'));fact(dl,'Foot access',p.t.foot);fact(dl,'Opening hours',p.t.opening_hours);fact(dl,'Trail marker / ref',p.t.ref);if(!p.park){fact(dl,'Trail length',lengthLabel(p));fact(dl,'Mapped length',p.reportedLength&&p.length?fmtLength(p.length)+' (shown sections)':null);fact(dl,'Difficulty',meta.difficultyLabel);fact(dl,'Hiking rating',p.t.sac_scale);fact(dl,'MTB rating',p.t['mtb:scale']||p.t.mtb_scale);}fact(dl,'Wheelchair',p.t.wheelchair);fact(dl,'Lit',p.t.lit);fact(dl,'Operator',p.t.operator);fact(dl,'Fee',p.t.fee);
 dirs.className='tf-directions';for(const [label,mode] of [['Walk','walking'],['Cycle','bicycling'],['Drive','driving']])dirs.append(makeLink(label,directionURL(p.point,mode)));
 info.textContent='Directions from your search center to '+(p.park?'the mapped park point':'the nearest mapped trail point')+'. Verify the legal entrance and access before you go.';info.className='tf-direction-note';
 more.className='tf-more';more.append(makeLink('OpenStreetMap details','https://www.openstreetmap.org/'+p.key));try{const u=new URL(p.t.website||p.t['contact:website']);if(/^https?:$/.test(u.protocol))more.append(makeLink('Official website',u.href));}catch{}
 const profile=p.park?null:elevationSection(p);detail.replaceChildren(head,desc,trailFavoriteButton(p),dirs,...(profile?[profile]:[]),dl,info,more);detail.hidden=false;if(profile)loadElevation(p,profile);if(showOnMobile&&innerWidth<=950&&!expanded)detail.scrollIntoView({behavior:'smooth',block:'nearest'});}
function closeDetail(){favoriteTrailLayer.clearLayers();cancelElevation();if(selected){layers.get(selected.key)?.eachLayer(l=>{if(l instanceof L.Polyline)l.setStyle({weight:4,opacity:.85});});}selected=null;$('tf-detail').hidden=true;map.closePopup();for(const b of $('tf-results').querySelectorAll('.tf-result'))b.setAttribute('aria-pressed','false');}
function setPick(on){pick=on;$('tf-pick').setAttribute('aria-pressed',String(on));$('tf-pick').textContent=on?'Cancel point selection':'Choose map point';map.getContainer().style.cursor=on?'crosshair':'';$('tf-map-hint').textContent=on?'Tap or click the map to choose your search center.':'Drag to explore · pinch or use + / − to zoom';}
function finishPick(ll){setPick(false);map.closePopup();setCenter([ll.lat,((ll.lng+180)%360+360)%360-180],'Selected map point');}
map.on('click',e=>{if(pick)finishPick(e.latlng);});
$('tf-pick').addEventListener('click',()=>setPick(!pick));$('tf-area').addEventListener('click',()=>finishPick(map.getCenter()));$('tf-fit').addEventListener('click',()=>updateRadius(true));$('tf-find').addEventListener('click',()=>{updateRadius(false);runSearch();});
$('tf-radius').addEventListener('change',()=>{if(center){updateRadius(false);runSearch();}});$('tf-activity').addEventListener('change',drawResults);$('tf-filter').addEventListener('input',drawResults);$('tf-sort').addEventListener('change',renderList);

let userPosition=null,userMarker=null,userAccuracy=null,lastFixAccuracy=null,lastFixTime=0,watchId=null,pendingLocationAction='initial',locateError=false,locationStarted=false;
const userLayer=L.layerGroup().addTo(map);
const locationStatus=$('tf-location-status');
function updateUserPosition(pos){
 const p=[pos.coords.latitude,pos.coords.longitude];if(!validPoint(p))return;const previous=userPosition;userPosition=p;lastFixAccuracy=Number(pos.coords.accuracy);lastFixTime=Number(pos.timestamp)||Date.now();locateError=false;locationStatus.textContent='Location active'+(Number.isFinite(pos.coords.accuracy)?' · ±'+Math.round(pos.coords.accuracy)+' m':'');$('tf-stop-location').hidden=false;
 if(!userMarker){const icon=L.divIcon({className:'tf-user-marker',html:'<span class="tf-user-dot"></span>',iconSize:[22,22],iconAnchor:[11,11]});userMarker=L.marker(p,{icon,interactive:false,keyboard:false,zIndexOffset:1500}).addTo(userLayer);}
 else userMarker.setLatLng(p);
 const accuracy=Number(pos.coords.accuracy);if(Number.isFinite(accuracy)&&accuracy>0){if(!userAccuracy)userAccuracy=L.circle(p,{radius:accuracy,weight:1,color:'#1679ec',fillColor:'#1679ec',fillOpacity:.09,opacity:.55,interactive:false}).addTo(userLayer);else userAccuracy.setLatLng(p).setRadius(accuracy);}
 $('tf-locate').disabled=false;$('tf-locate').textContent='◎ Use my location';$('tf-recenter').disabled=false;
 const action=pendingLocationAction;pendingLocationAction=null;if(action==='search'||action==='initial'&&!center&&!pick){setCenter(p,'Your location',true);}else if(action==='recenter'){map.setView(p,Math.max(14,map.getZoom()),{animate:false});}else if(!previous&&!center&&!pick){setCenter(p,'Your location',true);}
 updateFollow(p,lastFixAccuracy,lastFixTime);
}
function onLocationError(err){followLocationError(err);locateError=true;locationStatus.textContent=err.code===1?'Location permission not granted':err.code===3?'Waiting for location signal':'Location unavailable';$('tf-locate').disabled=false;$('tf-locate').textContent='◎ Use my location';$('tf-recenter').disabled=false;if(pendingLocationAction!=='initial'&&pendingLocationAction)fail((err.code===1?'Location permission was denied.':err.code===3?'Location request timed out.':'Your location could not be found.')+' Search a city or choose a map point instead.');pendingLocationAction=null;if(err.code===1){if(watchId!==null)navigator.geolocation.clearWatch(watchId);watchId=null;$('tf-stop-location').hidden=true;}}
function startLocation(action='initial'){if(!navigator.geolocation){locationStatus.textContent='Location unavailable';if(action!=='initial')fail('Location is unavailable in this browser. Search a city or select a map point.');return;}
 if(userPosition&&action!=='initial'){if(action==='search'){setCenter(userPosition,'Your location',true);}else if(action==='recenter'){map.setView(userPosition,Math.max(14,map.getZoom()),{animate:false});}return;}
 pendingLocationAction=action;locationStatus.textContent='Finding your location…';$('tf-stop-location').hidden=false;if(action==='search'){$('tf-locate').disabled=true;$('tf-locate').textContent='Locating…';}
 if(watchId!==null){if(locateError){navigator.geolocation.clearWatch(watchId);watchId=null;}else return;}
 try{watchId=navigator.geolocation.watchPosition(updateUserPosition,onLocationError,{enableHighAccuracy:true,timeout:15000,maximumAge:15000});locationStarted=true;}catch(e){onLocationError({code:2});}
}
function stopLocation(){stopFollow('Location stopped.');locationStarted=false;if(watchId!==null)navigator.geolocation.clearWatch(watchId);watchId=null;userPosition=null;userMarker=null;userAccuracy=null;userLayer.clearLayers();pendingLocationAction=null;locationStatus.textContent='Location stopped';$('tf-stop-location').hidden=true;$('tf-locate').disabled=false;$('tf-locate').textContent='◎ Use my location';$('tf-recenter').disabled=false;}
$('tf-locate').addEventListener('click',()=>{fail('');startLocation('search');});$('tf-recenter').addEventListener('click',()=>{fail('');if(followState){setFollowCenter(true);if(userPosition)return;}startLocation('recenter');});$('tf-stop-location').addEventListener('click',stopLocation);
window.addEventListener('pagehide',()=>{if(watchId!==null)navigator.geolocation.clearWatch(watchId);watchId=null;});
window.addEventListener('pageshow',e=>{if(e.persisted&&locationStarted){userPosition=null;startLocation('initial');}});
// Location starts after the favorites and navigation controls have initialized.

$('tf-place-form').addEventListener('submit',async e=>{e.preventDefault();const q=$('tf-place').value.trim();if(!q)return;fail('');const resultBox=$('tf-place-results'),button=$('tf-geocode');resultBox.hidden=true;resultBox.replaceChildren();button.disabled=true;button.textContent='Finding…';geoController?.abort();geoController=new AbortController();try{let data=geoCache.get(q.toLowerCase());if(!data){if(Date.now()-geoLast<1200)await new Promise(r=>setTimeout(r,1200-(Date.now()-geoLast)));geoLast=Date.now();data=await fetchJSON(GEO+'?'+new URLSearchParams({q,format:'jsonv2',limit:'5',addressdetails:'1'}),geoController.signal,15000);if(!Array.isArray(data))throw Error('Invalid location results');geoCache.set(q.toLowerCase(),data);}if(!data.length){fail('No matching place. Try adding a state or country, or select a point on the map.');return;}for(const item of data){const p=coord({lat:item.lat,lon:item.lon});if(!p)continue;const b=document.createElement('button');b.type='button';b.textContent=item.display_name;b.addEventListener('click',()=>{resultBox.hidden=true;$('tf-place').value=item.display_name;setCenter(p,item.display_name);});resultBox.append(b);}resultBox.hidden=false;}catch(e){fail('Place search is temporarily unavailable. You can still choose a map point or use your location.');}finally{button.disabled=false;button.textContent='Find place';}});
async function loadLocalPaths(){
 if(!localEnabled||localController)return;const b=map.getBounds().pad(.12),bounds=[b.getSouth(),b.getWest(),b.getNorth(),b.getEast()];if(bounds[1]<-180||bounds[3]>180)return;
 const label=$('tf-local-status'),ctrl=new AbortController();localController=ctrl;
 try{const data=await overpass(localQuery(bounds),ctrl.signal);if(ctrl.signal.aborted||!localEnabled)return;const next=L.layerGroup();for(const e of data.elements){const t=e.tags||{};if(!isPublic(t))continue;const p=classify(t,false);if(!p.run&&!p.bike||$('tf-activity').value==='parks')continue;if($('tf-activity').value==='bike'&&!p.bike||$('tf-activity').value==='run'&&!p.run)continue;
 for(const line of geom(e)){const nearest=nearestPoint(line,center||[map.getCenter().lat,map.getCenter().lng]);if(!nearest.point)continue;const obj={key:e.type+'/'+e.id,name:chooseName(t)||'Unnamed '+(p.bike?'cycle / shared path':'walking path'),t,...p,park:false,point:nearest.point,d:nearest.d,length:line.slice(1).reduce((n,x,i)=>n+distance(line[i],x),0),lines:[line],metaTags:[t]};if(!fitsTrailFilters(obj))continue;
 const l=L.polyline(line,{color:p.bike&&!p.run?'#1778b2':p.run?'#16ce4b':'#1778b2',weight:4,opacity:.95,bubblingMouseEvents:false}).addTo(next);l.on('click',ev=>{if(pick){finishPick(ev.latlng);return;}selectPlace(obj,false);});l.bindPopup(()=>popupContent(obj));}}
 if(localLayer)map.removeLayer(localLayer);localLayer=next.addTo(map);localLayer.eachLayer(l=>l.bringToBack());localBounds=b;localFailedBounds=null;label.textContent=data.elements.length>=3000?'Path limit reached; zoom in.':next.getLayers().length?'Local paths shown.':'No matching local paths.';
 }catch(e){if(!ctrl.signal.aborted){localFailedBounds=b;label.textContent='Paths unavailable; toggle to retry.';}}
 finally{if(localController===ctrl){localController=null;updateLocalButton();}}
}
$('tf-local').addEventListener('click',()=>{localEnabled=!localEnabled;clearLocal();});
$('tf-activity').addEventListener('change',()=>{clearLocal();updateLocalButton();if(selected)selectPlace(selected,false);});
for(const id of ['tf-length','tf-surface','tf-difficulty'])$(id).addEventListener('change',()=>{drawResults();clearLocal();updateLocalButton();});
$('tf-clear-filters').addEventListener('click',()=>{for(const id of ['tf-length','tf-surface','tf-difficulty'])$(id).value='';drawResults();clearLocal();updateLocalButton();});
function toggleExpanded(on){expanded=on;const button=$('tf-fullscreen');if(on){oldOverflow=document.body.style.overflow;oldRoot=document.documentElement.style.overflow;savedScroll=window.scrollY;document.body.style.overflow='hidden';document.documentElement.style.overflow='hidden';}else{document.body.style.overflow=oldOverflow;document.documentElement.style.overflow=oldRoot;window.scrollTo(0,savedScroll);}mapCard.classList.toggle('tf-expanded',on);button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'Exit expanded map':'Expand map');button.textContent=on?'✕ Close expanded map':'⛶ Expand';requestAnimationFrame(()=>map.invalidateSize({pan:false}));}
$('tf-fullscreen').addEventListener('click',()=>toggleExpanded(!expanded));document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(pick)setPick(false);else if(expanded)toggleExpanded(false);else if(selected)closeDetail();}});new ResizeObserver(()=>map.invalidateSize({pan:false})).observe($('tf-map'));

/* Mileage planner: routes follow connected OpenStreetMap ways, never straight-line guesses. */
const routeLayer=L.layerGroup().addTo(map);
let plannedRoute=null,routeController=null;
const routeStatus=$('tf-route-status');
function routeMessage(s){routeStatus.textContent=s;}
const routeHighways='footway|path|cycleway|track|pedestrian|bridleway|steps|residential|living_street|unclassified|service|tertiary|secondary';
function routeQuery(p,r){return '[out:json][timeout:30];way(around:'+Math.round(r)+','+p[0].toFixed(5)+','+p[1].toFixed(5)+')["highway"~"^('+routeHighways+')$"]["area"!="yes"];out geom 20001;';}
function routeAccess(t,mode){
 const h=t.highway, bike=mode==='bike', allowed=v=>/^(yes|designated|permissive|official)$/.test(v||''), denied=v=>/^(no|private|customers|military|destination|delivery|agricultural|forestry|permit|use_sidepath|dismount)$/.test(v||'');
 if(denied(t.access)||denied(t.vehicle)&&bike||denied(bike?t.bicycle:t.foot)||t['access:conditional']||t[bike?'bicycle:conditional':'foot:conditional']||t.construction||t.highway==='construction'||t.area==='yes')return false;
 if(h==='service'&&/^(driveway|parking_aisle|drive-through|emergency_access)$/.test(t.service||''))return false;
 if(bike&&(h==='steps'||/^(footway|pedestrian|bridleway)$/.test(h)&&!allowed(t.bicycle)))return false;
 if(!bike&&h==='cycleway'&&!allowed(t.foot)&&t.segregated!=='yes')return false;
 if(/^(secondary|tertiary)$/.test(h)){
  if(bike&&!allowed(t.bicycle)&&!Object.keys(t).some(k=>/^cycleway(:|$)/.test(k)&&/lane|track|shared_lane/.test(t[k])))return false;
  if(!bike&&!allowed(t.foot)&&!Object.keys(t).some(k=>/^sidewalk(:|$)/.test(k)&&/^(yes|both|left|right)$/.test(t[k])))return false;
 }
 return new RegExp('^('+routeHighways+')$').test(h);
}
function routeDirections(t,mode){
 let ow=mode==='bike'?(t['oneway:bicycle']??t.oneway):(t['oneway:foot']??'no');
 if(mode==='bike'&&ow==null&&t.junction==='roundabout')ow='yes';
 return ow==='-1'?[false,true]:/^(yes|1|true)$/.test(ow||'')?[true,false]:[true,true];
}
function roadBusy(t){const h=t.highway,s=String(t.maxspeed||'').toLowerCase(),v=parseFloat(s),speed=Number.isFinite(v)?v*(s.includes('mph')?1.609344:1):0;return /^(secondary|tertiary|primary|trunk|motorway)/.test(h)||speed>56||Number(t.lanes)>=4||t.motorroad==='yes';}
function surfaceKind(t){return pavedValues.has(t.surface)?'paved':unpavedValues.has(t.surface)?'unpaved':'unknown';}
function routeGraph(elements,origin,r,mode,shape,prefs={surface:'any',avoid:true}){
 if(elements.length>20000)throw Error('Too many mapped paths in this area. Try a shorter distance.');
 const nodes=[],adj=[],rev=[],ids=new Map(),segments=[];
 const node=(id,p)=>{if(ids.has(id))return ids.get(id);const i=nodes.length;ids.set(id,i);nodes.push(p);adj.push([]);rev.push([]);return i;};
 function add(u,v,id,weight,both,surface,busy){const len=distance(nodes[u],nodes[v]);if(len<.02)return;const e={u,v,id,len,cost:len*weight,both,surface,busy};adj[u].push(e);rev[v].push(e);}
 let snap=null;
 for(const w of elements){const t=w.tags||{};if(w.type!=='way'||!routeAccess(t,mode)||!w.nodes||!w.geometry)continue;
  const busy=roadBusy(t),surface=surfaceKind(t);if(prefs.avoid&&busy)continue;
  const dirs=routeDirections(t,mode),both=dirs[0]&&dirs[1],base=/^(footway|cycleway|path|pedestrian|track)$/.test(t.highway)?1:/^(living_street|residential)$/.test(t.highway)?1.12:1.23,weight=base*(busy?1.55:1)*(prefs.surface==='any'||surface===prefs.surface?1:surface==='unknown'?1.45:2.8);
  for(let i=1;i<w.nodes.length;i++){const a=coord(w.geometry[i-1]),b=coord(w.geometry[i]);if(!a||!b||distance(a,origin)>r+250&&distance(b,origin)>r+250||distance(a,b)<.02)continue;
   const u=node(w.nodes[i-1],a),v=node(w.nodes[i],b);if(u===v)continue;const id=segments.length,seg={u,v,id,dirs,both,weight,surface,busy};segments.push(seg);
   if(dirs[0])add(u,v,id,weight,both,surface,busy);if(dirs[1])add(v,u,id,weight,both,surface,busy);
   const near=nearestPoint([a,b],origin);if((shape!=='outback'||both)&&(!snap||near.d<snap.d))snap={...near,seg};
  }
 }
 if(!snap||snap.d>250)throw Error('No eligible mapped route within 250 m of the starting point. Choose a nearby path or another start.');
 const {u,v,id,dirs,both,weight,surface,busy}=snap.seg;
 let start=distance(nodes[u],snap.point)<.5?u:distance(nodes[v],snap.point)<.5?v:node('start',snap.point);
 if(start!==u&&start!==v){
  for(const a of [u,v]){adj[a]=adj[a].filter(e=>e.id!==id);rev[a]=rev[a].filter(e=>e.id!==id);}
  const i=segments.length; if(dirs[0]){add(u,start,i,weight,both,surface,busy);add(start,v,i+1,weight,both,surface,busy);}if(dirs[1]){add(v,start,i+1,weight,both,surface,busy);add(start,u,i,weight,both,surface,busy);}
 }
 return {nodes,adj,rev,start,offset:distance(origin,nodes[start])};
}
class RouteHeap{
 constructor(){this.a=[];}
 push(x){let i=this.a.length;this.a.push(x);while(i){const p=(i-1)>>1;if(this.a[p][0]<=x[0])break;this.a[i]=this.a[p];i=p;}this.a[i]=x;}
 pop(){const a=this.a,top=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1][0]<a[j][0])j++;if(a[j][0]>=last[0])break;a[i]=a[j];i=j;}a[i]=last;}return top;}
}
function routeTree(g,{reverse=false,both=false,max=Infinity}={}){
 const n=g.nodes.length,score=new Float64Array(n).fill(Infinity),len=new Float64Array(n).fill(Infinity),prev=new Array(n),heap=new RouteHeap();score[g.start]=len[g.start]=0;heap.push([0,g.start]);
 while(heap.a.length){const [d,u]=heap.pop();if(d!==score[u])continue;if(d>max)break;
  for(const e of (reverse?g.rev:g.adj)[u]){if(both&&!e.both)continue;const v=reverse?e.u:e.v,c=d+e.cost;if(c<score[v]&&c<=max){score[v]=c;len[v]=len[u]+e.len;prev[v]=e;heap.push([c,v]);}}
 }return {score,len,prev};
}
function routePath(tree,start,end,reverse=false){const path=[];let u=reverse?start:end,finish=reverse?end:start;while(u!==finish){const e=tree.prev[u];if(!e)return null;path.push(e);u=reverse?e.v:e.u;}return reverse?path:path.reverse();}
function routePoints(g,edges){return [g.nodes[g.start],...edges.map(e=>g.nodes[e.v])];}
function routeLength(points){let d=0;for(let i=1;i<points.length;i++)d+=distance(points[i-1],points[i]);return d;}
function routeStats(edges,multiplier=1){const totals={paved:0,unpaved:0,unknown:0,busy:0},used=new Map();let length=0,weighted=0;for(const e of edges){const d=e.len*multiplier;length+=d;weighted+=e.cost*multiplier;totals[e.surface||'unknown']+=d;if(e.busy)totals.busy+=d;used.set(e.id,(used.get(e.id)||0)+d);}return {totals,used,length,weighted};}
function alternativeRoutes(candidates,limit=3){candidates.sort((a,b)=>a.rank-b.rank);const picked=[];for(const c of candidates){if(picked.every(p=>{let shared=0;for(const [id,d] of c.used)shared+=Math.min(d,p.used.get(id)||0);return shared/Math.max(1,Math.min(c.length,p.length))<.77;})){picked.push(c);if(picked.length>=limit)break;}}return picked;}
function routeOutAndBack(g,target){
 const half=target/2,t=routeTree(g,{both:true,max:target*3.5+1500}),candidates=[],bins=Array.from({length:12},()=>[]),start=g.nodes[g.start];
 for(let u=0;u<g.nodes.length;u++)if(u!==g.start&&Number.isFinite(t.len[u])){const length=t.len[u],diff=Math.abs(length-half),quality=t.score[u]/length,rank=(length>=half?0:diff*2)+(quality-1)*half*.35+Math.max(0,length-half)*.025;const p=g.nodes[u],angle=Math.atan2(p[0]-start[0],(p[1]-start[1])*Math.cos(start[0]*Math.PI/180)),bin=Math.min(11,Math.floor((angle+Math.PI)/(Math.PI*2)*12));bins[bin].push({u,rank});}
 for(const bin of bins){bin.sort((a,b)=>a.rank-b.rank);for(const {u} of bin.slice(0,45)){const edges=routePath(t,g.start,u);if(!edges?.length)continue;const pts=[start],used=[];let d=0;
  for(const e of edges){const a=g.nodes[e.u],b=g.nodes[e.v];if(d+e.len>=half){const len=Math.max(0,half-d),f=Math.min(1,len/e.len);if(len>0){pts.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);used.push({...e,len,cost:e.cost*f});}break;}pts.push(b);used.push(e);d+=e.len;}
  const stats=routeStats(used,2);if(stats.length<50)continue;const diff=Math.abs(stats.length-target),rank=diff+Math.max(0,diff-target*.12)*2+(stats.weighted-stats.length)*.2;candidates.push({points:[...pts,...pts.slice(0,-1).reverse()],turn:pts.at(-1),overlap:null,rank,...stats});
 }}return alternativeRoutes(candidates);
}
function routeLoop(g,target){
 const max=target*3.0+1500,f=routeTree(g,{max}),b=routeTree(g,{reverse:true,max}),candidates=[];
 for(let u=0;u<g.nodes.length;u++)if(Number.isFinite(f.len[u]))for(const e of g.adj[u]){
  if(!Number.isFinite(b.len[e.v])||f.prev[u]?.id===e.id||b.prev[e.v]?.id===e.id)continue;
  const len=f.len[u]+e.len+b.len[e.v];if(len<Math.max(80,target*.25)||len>target*2.5)continue;
  const weighted=f.score[u]+e.cost+b.score[e.v];candidates.push({e,len,diff:Math.abs(len-target)+(weighted-len)*.2});
 }
 candidates.sort((a,b)=>a.diff-b.diff);const shortlist=candidates.slice(0,500);if(candidates.length>500){const step=Math.max(1,Math.floor((candidates.length-500)/700));for(let i=500;i<candidates.length&&shortlist.length<1200;i+=step)shortlist.push(candidates[i]);}
 const valid=[];for(const c of shortlist){const p=routePath(f,g.start,c.e.u),q=routePath(b,c.e.v,g.start,true);if(!p||!q)continue;const edges=[...p,c.e,...q],seen=new Set();let repeated=0;
  for(const e of edges){if(seen.has(e.id))repeated+=e.len;seen.add(e.id);}const stats=routeStats(edges),overlap=repeated/stats.length;if(overlap>.2||seen.size<3)continue;
  const diff=Math.abs(stats.length-target),rank=diff+Math.max(0,diff-target*.12)*2+overlap*target*.7+(stats.weighted-stats.length)*.2;valid.push({points:routePoints(g,edges),overlap:overlap*2,rank,...stats});
 }return alternativeRoutes(valid);
}
function gpxText(route){const name='Zirzow Lab '+(route.mode==='bike'?'cycling':'running')+' '+(route.shape==='loop'?'loop':'out and back')+' '+(route.length/MI).toFixed(2)+' mi';return '<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Zirzow Lab Trail Finder" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>'+name+'</name><desc>Suggested route on OpenStreetMap; verify local access and conditions.</desc></metadata>\n<trk><name>'+name+'</name><trkseg>\n'+route.points.map(p=>'<trkpt lat="'+p[0].toFixed(7)+'" lon="'+p[1].toFixed(7)+'"/>').join('\n')+'\n</trkseg></trk>\n</gpx>';}
let alternatives=[],routeElevationController=null;
function resetRoute(){stopFollow();document.querySelector('.tf-route-elevation-credit')?.remove();routeElevationController?.abort();routeElevationController=null;alternatives=[];routeLayer.clearLayers();plannedRoute=null;$('tf-route-export').disabled=true;$('tf-route-save').disabled=true;$('tf-route-save').setAttribute('aria-pressed','false');$('tf-route-save').textContent='☆ Save route';$('tf-route-follow').disabled=true;$('tf-map-follow').disabled=true;$('tf-route-clear').disabled=true;$('tf-route-summary').hidden=true;$('tf-route-alternatives').replaceChildren();$('tf-route-alternatives').hidden=true;}
function surfaceText(route){const t=route.totals,total=Math.max(1,t.paved+t.unpaved+t.unknown),pct=x=>Math.round(x/total*100)+'%';return 'Surface: '+pct(t.paved)+' paved · '+pct(t.unpaved)+' unpaved · '+pct(t.unknown)+' unknown';}
function showRoute(route,scroll=false){
 if(followState&&plannedRoute!==route)stopFollow();
 if(followState&&plannedRoute===route){if(scroll&&!expanded)$('tf-map').scrollIntoView({behavior:'smooth',block:'center'});return;}
 routeLayer.clearLayers();plannedRoute=route;const line=L.polyline(route.points,{color:'#782bd1',weight:6,opacity:.95,lineJoin:'round',interactive:false}).addTo(routeLayer);
 L.circleMarker(route.points[0],{radius:8,color:'#fff',weight:3,fillColor:'#782bd1',fillOpacity:1}).addTo(routeLayer).bindTooltip('Route start / finish');
 if(route.turn)L.circleMarker(route.turn,{radius:7,color:'#fff',weight:3,fillColor:'#a34615',fillOpacity:1}).addTo(routeLayer).bindTooltip('Turnaround point');
 if(route.offset>10)L.polyline([route.origin,route.points[0]],{color:'#782bd1',weight:2,dashArray:'4 7',opacity:.65,interactive:false}).addTo(routeLayer);
 const miles=route.length/MI,delta=(route.length-route.target)/MI;
 $('tf-route-actual').textContent='Route '+(route.index+1)+' · '+miles.toFixed(2)+' mi';
 $('tf-route-difference').textContent=Math.abs(delta)<.01?'On target':(delta>0?'+':'−')+Math.abs(delta).toFixed(2)+' mi vs target';
 $('tf-route-start-note').textContent=(route.offset>10?'Starts '+Math.round(route.offset)+' m from your selected position, on the nearest eligible mapped path. The dotted connector is not part of your GPX. ':'Starts on the nearest eligible mapped path. ')+(route.shape==='loop'&&route.overlap>.03?'Includes '+Math.round(route.overlap*100)+'% shared out-and-back segments. ':'')+'Check local access, crossings and conditions before your activity.';
 $('tf-route-summary').hidden=false;$('tf-route-export').disabled=false;$('tf-route-save').disabled=false;$('tf-route-follow').disabled=false;$('tf-map-follow').disabled=false;syncFavoriteButtons();$('tf-route-clear').disabled=false;
 for(const card of $('tf-route-alternatives').children){const active=Number(card.dataset.index)===route.index;card.classList.toggle('is-selected',active);const button=card.querySelector('button');button.setAttribute('aria-pressed',String(active));button.textContent=active?'Selected · view on map':'Select & view on map';}
 routeMessage(alternatives.length+' distinct route'+(alternatives.length===1?'':'s')+' found. Export the selected route.');map.fitBounds(line.getBounds(),{padding:[24,24],maxZoom:17});line.bringToFront();
 if(scroll&&innerWidth<=950&&!expanded)$('tf-map').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function routeElevationChart(route,card,samples,values){const {up,down}=gainLoss(values),min=Math.min(...values),max=Math.max(...values);card.querySelector('.tf-route-gain').textContent='Est. gain '+feet(up)+' · descent '+feet(down);const canvas=card.querySelector('canvas');canvas.hidden=false;canvas.setAttribute('aria-label','Estimated terrain profile: '+feet(min)+' to '+feet(max)+', gain '+feet(up)+', descent '+feet(down));const ctx=canvas.getContext('2d');if(!ctx)return;const x0=52,x1=390,y0=10,y1=100,pad=Math.max(2,(max-min)*.1),lo=min-pad,hi=max+pad,xx=i=>x0+(x1-x0)*samples[i].d/route.length,yy=v=>y1-(y1-y0)*(v-lo)/(hi-lo);ctx.clearRect(0,0,400,130);ctx.font='12px system-ui';ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillStyle=getComputedStyle(card).color;
 for(let i=0;i<3;i++){const v=lo+(hi-lo)*i/2,y=yy(v);ctx.fillText(Math.round(v*3.28084)+' ft',x0-5,y);ctx.strokeStyle='#9a9a9a55';ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();}
 ctx.beginPath();ctx.moveTo(x0,y1);values.forEach((v,i)=>ctx.lineTo(xx(i),yy(v)));ctx.lineTo(x1,y1);ctx.closePath();ctx.fillStyle='#782bd133';ctx.fill();ctx.beginPath();values.forEach((v,i)=>i?ctx.lineTo(xx(i),yy(v)):ctx.moveTo(xx(i),yy(v)));ctx.strokeStyle='#782bd1';ctx.lineWidth=2.5;ctx.stroke();ctx.fillStyle=getComputedStyle(card).color;ctx.textAlign='left';ctx.fillText('0 mi',x0,118);ctx.textAlign='right';ctx.fillText((route.length/MI).toFixed(2)+' mi',x1,118);
}
async function loadRouteElevations(routes){routeElevationController?.abort();const ctrl=new AbortController();routeElevationController=ctrl;
 for(const route of routes){if(ctrl.signal.aborted)return;const card=$('tf-route-alternatives').querySelector('[data-index="'+route.index+'"]');if(!card)continue;const label=card.querySelector('.tf-route-gain');try{const samples=sampleProfile(route.points,route.length),params=new URLSearchParams({latitude:samples.map(x=>x.p[0].toFixed(5)).join(','),longitude:samples.map(x=>x.p[1].toFixed(5)).join(',')}),key='route|'+params.toString();let values=elevationCache.get(key)?.values;
 if(!values){const delay=Math.max(0,1100-(Date.now()-elevationLast));if(delay)await new Promise(r=>setTimeout(r,delay));if(ctrl.signal.aborted)return;elevationLast=Date.now();const data=await fetchJSON(ELEVATION_API+'?'+params,ctrl.signal,16000);values=data.elevation;if(!Array.isArray(values)||values.length!==samples.length||values.some(v=>!Number.isFinite(v)))throw Error('Incomplete terrain data');elevationCache.set(key,{values});if(elevationCache.size>40)elevationCache.delete(elevationCache.keys().next().value);}
 if(!ctrl.signal.aborted&&card.isConnected)routeElevationChart(route,card,samples,values);
 }catch(e){if(!ctrl.signal.aborted&&card.isConnected)label.textContent='Elevation currently unavailable.';}}
 if(routeElevationController===ctrl)routeElevationController=null;
}
function showAlternatives(routes){alternatives=routes;const list=$('tf-route-alternatives');list.replaceChildren();list.hidden=false;
 for(const r of routes){const card=document.createElement('article');card.className='tf-route-option';card.dataset.index=r.index;const h=document.createElement('h3');h.textContent='Route '+(r.index+1);const miles=document.createElement('strong');miles.textContent=(r.length/MI).toFixed(2)+' mi';const delta=document.createElement('p');delta.textContent=Math.abs(r.length-r.target)/MI<.01?'On target':Math.abs(r.length-r.target)/MI<.1?'Near target':(r.length>r.target?'+':'−')+(Math.abs(r.length-r.target)/MI).toFixed(2)+' mi vs target';const surface=document.createElement('p');surface.className='tf-route-surface-info';surface.textContent=surfaceText(r);const road=document.createElement('p');road.className='tf-route-surface-info';road.textContent=r.totals.busy>0?'Potentially busy roads: '+(r.totals.busy/MI).toFixed(2)+' mi':'No flagged busy road segments';const gain=document.createElement('p');gain.className='tf-route-gain';gain.textContent='Loading elevation…';const chart=document.createElement('canvas');chart.width=400;chart.height=130;chart.hidden=true;chart.setAttribute('role','img');const button=document.createElement('button');button.type='button';button.setAttribute('aria-pressed','false');button.textContent='Select & view on map';button.addEventListener('click',()=>showRoute(r,true));card.append(h,miles,delta,surface,road,gain,chart,button);list.append(card);}
 const note=document.createElement('p');note.className='tf-route-pref-note';note.textContent='Elevation is estimated from terrain (~90 m resolution) using ';note.append(makeLink('Open-Meteo / Copernicus DEM','https://open-meteo.com/en/docs/elevation-api'),document.createTextNode('. Small hills and bridges may not be captured.'));list.after(note);note.classList.add('tf-route-elevation-credit');showRoute(routes[0]);loadRouteElevations(routes);
}
$('tf-route-form').addEventListener('submit',async e=>{
 e.preventDefault();const miles=Number($('tf-route-miles').value);if(!Number.isFinite(miles)||miles<.5||miles>50){routeMessage('Enter a distance from 0.5 to 50 miles.');return;}
 const mode=$('tf-route-mode').value,shape=$('tf-route-shape').value,source=$('tf-route-start').value,p=source==='gps'?userPosition:center,prefs={surface:$('tf-route-surface').value,avoid:$('tf-route-avoid').checked};
 if(!p){routeMessage(source==='gps'?'Waiting for your location. Allow location access, or select Search location as the start.':'Search a city or choose a point on the map first.');if(source==='gps')startLocation('recenter');return;}
 routeController?.abort();const ctrl=new AbortController();routeController=ctrl;resetRoute();$('tf-route-plan').disabled=true;$('tf-route-clear').disabled=false;routeMessage('Loading connected paths and planning your route…');
 const target=miles*MI,r=Math.min(12*MI,Math.max(MI,target*(shape==='loop'?.29:.51)+500));
 try{const data=await overpass(routeQuery(p,r),ctrl.signal);if(ctrl.signal.aborted)return;const g=routeGraph(data.elements,p,r,mode,shape,prefs);const result=shape==='loop'?routeLoop(g,target):routeOutAndBack(g,target);
  if(!result.length)throw Error(shape==='loop'?'No connected loop found at this start. Try a different distance or an out-and-back route.':'No suitable two-way path found. Choose a different start or activity.');
  showAlternatives(result.map((item,index)=>({...item,index,mode,shape,target,origin:p,offset:g.offset,prefs:{...prefs},length:routeLength(item.points)})));
 }catch(err){if(!ctrl.signal.aborted){routeMessage(err.message&&/^(Too many|No eligible|No connected|No suitable)/.test(err.message)?err.message:'Route data is temporarily unavailable. Try a shorter distance or try again later.');$('tf-route-clear').disabled=true;}}
 finally{if(routeController===ctrl){routeController=null;$('tf-route-plan').disabled=false;}}
});
$('tf-route-clear').addEventListener('click',()=>{routeController?.abort();routeController=null;$('tf-route-plan').disabled=false;resetRoute();routeMessage('Enter your distance to plan another route.');});
$('tf-route-export').addEventListener('click',()=>{if(!plannedRoute)return;const route=plannedRoute,url=URL.createObjectURL(new Blob([gpxText(route)],{type:'application/gpx+xml'})),a=document.createElement('a');a.href=url;a.download='zirzow-'+route.mode+'-'+route.shape+'-'+(route.length/MI).toFixed(2)+'mi.gpx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);});


/* Device-local favorite library. No account, server storage, or location history. */
const favoriteTrailLayer=L.layerGroup().addTo(map),favoriteStorageKey='zirzow.trailFinder.favorites.v1';
let favorites=[],favoriteStorageAvailable=true;
function validFavorite(f){return f&&typeof f.id==='string'&&typeof f.name==='string'&&typeof f.saved==='number'&&(f.kind==='trail'&&f.data&&validPoint(f.data.point)&&Array.isArray(f.data.lines)&&f.data.lines.every(l=>Array.isArray(l)&&l.length>=2&&l.every(validPoint))||f.kind==='route'&&f.data&&Array.isArray(f.data.points)&&f.data.points.length>=2&&f.data.points.every(validPoint)&&Number.isFinite(f.data.length)&&f.data.length>0&&validPoint(f.data.origin));}
try{const raw=localStorage.getItem(favoriteStorageKey);if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))favorites=parsed.filter(validFavorite);}}catch(e){favoriteStorageAvailable=false;}
const favoriteStatus=$('tf-favorite-status');
function persistFavorites(next){try{localStorage.setItem(favoriteStorageKey,JSON.stringify(next));favorites=next;favoriteStorageAvailable=true;return true;}catch(e){favoriteStorageAvailable=false;favoriteStatus.textContent='Could not save changes. Browser storage may be full or disabled.';$('tf-favorites-details').open=true;return false;}}
function favoriteRouteId(r){let h=2166136261;for(const p of r.points){const str=p.map(x=>x.toFixed(6)).join(',')+';';for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);}return 'route/'+(h>>>0).toString(36)+'/'+r.points.length+'/'+r.mode;}
function trailId(p){return 'trail/'+p.key;}
function hasFavorite(id){return favorites.some(f=>f.id===id);}
function routeName(r){return (r.mode==='bike'?'Cycling':'Running')+' '+(r.shape==='loop'?'loop':'out and back')+' · '+(r.length/MI).toFixed(2)+' mi';}
function syncFavoriteButtons(){for(const b of document.querySelectorAll('[data-favorite-key]')){const on=hasFavorite(b.dataset.favoriteKey);b.setAttribute('aria-pressed',String(on));b.textContent=on?'★ Saved favorite':'☆ Save favorite';}const b=$('tf-route-save'),on=!!plannedRoute&&hasFavorite(favoriteRouteId(plannedRoute));b.setAttribute('aria-pressed',String(on));b.textContent=on?'★ Route saved':'☆ Save route';}
function toggleFavorite(record){const existing=hasFavorite(record.id);if(!existing&&favorites.length>=100){favoriteStatus.textContent='Favorite limit reached. Remove an item to save a new one.';$('tf-favorites-details').open=true;return;}const next=existing?favorites.filter(f=>f.id!==record.id):[record,...favorites];if(!persistFavorites(next))return;$('tf-favorites-details').open=true;renderFavorites();favoriteStatus.textContent=existing?'Removed from favorites.':'Saved on this device.';syncFavoriteButtons();}
function trailFavoriteButton(p){const b=document.createElement('button');b.type='button';b.className='tf-favorite-toggle';b.dataset.favoriteKey=trailId(p);b.textContent=hasFavorite(trailId(p))?'★ Saved favorite':'☆ Save favorite';b.setAttribute('aria-pressed',String(hasFavorite(trailId(p))));b.addEventListener('click',()=>toggleFavorite({id:trailId(p),kind:'trail',name:p.name,saved:Date.now(),data:{key:p.key,name:p.name,t:p.t||{},park:p.park,run:p.run,bike:p.bike,kind:p.kind,label:p.label,point:p.point,d:p.d,length:p.length,lines:p.lines||[],route:p.route,metaTags:p.metaTags||[],reportedLength:p.reportedLength,ids:p.ids||[p.key]}}));return b;}
function savePlannedRoute(){if(!plannedRoute)return;const r=plannedRoute;toggleFavorite({id:favoriteRouteId(r),kind:'route',name:routeName(r),saved:Date.now(),data:{points:r.points,mode:r.mode,shape:r.shape,target:r.target,length:r.length,origin:r.origin,offset:r.offset,turn:r.turn||null,overlap:r.overlap,totals:r.totals,prefs:r.prefs||{surface:'any',avoid:true}}});}
function openFavorite(f){
 if(f.kind==='route'){routeController?.abort();routeController=null;$('tf-route-plan').disabled=false;resetRoute();const r={...f.data,index:0,totals:f.data.totals||{paved:0,unpaved:0,unknown:f.data.length,busy:0},target:Number.isFinite(f.data.target)?f.data.target:f.data.length};document.querySelector('.tf-route-planner details').open=true;$('tf-route-miles').value=(r.target/MI).toFixed(2);$('tf-route-mode').value=r.mode;$('tf-route-shape').value=r.shape;$('tf-route-surface').value=r.prefs?.surface||'any';$('tf-route-avoid').checked=r.prefs?.avoid!==false;showAlternatives([r]);favoriteStatus.textContent='Saved route loaded. You can follow or export it.';}
 else {const p={...f.data,d:center?distance(center,f.data.point):f.data.d||0};favoriteTrailLayer.clearLayers();const color=markerColor(p),group=L.featureGroup().addTo(favoriteTrailLayer);for(const line of p.lines)L.polyline(line,{color,weight:6,opacity:1}).addTo(group);L.circleMarker(p.point,{radius:8,color:'#fff',weight:2,fillColor:color,fillOpacity:1}).addTo(group).bindTooltip(()=>{const tip=document.createElement('span');tip.textContent=p.name;return tip;});if(p.lines.length)map.fitBounds(group.getBounds(),{padding:[25,25],maxZoom:17});else map.setView(p.point,16);selectPlace(p,false,true);favoriteStatus.textContent='Saved place loaded on the map.';}
 if(!expanded)$('tf-map').scrollIntoView({behavior:'smooth',block:'center'});
}
function renderFavorites(){const list=$('tf-favorite-list'),filter=$('tf-favorite-filter').value,items=favorites.filter(f=>filter==='all'||f.kind===filter);$('tf-favorite-count').textContent=favorites.length+' saved';list.replaceChildren();if(!items.length){const p=document.createElement('p');p.className='tf-favorite-empty';p.textContent=favorites.length?'No favorites of this type.':'Save a trail from its details or save a planned route to find it here.';list.append(p);return;}
 for(const f of items){const box=document.createElement('article'),name=document.createElement('strong'),sub=document.createElement('p'),buttons=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button');box.className='tf-favorite-item';name.textContent=f.name;sub.textContent=(f.kind==='route'?'Route · '+new Date(f.saved).toLocaleDateString():f.data.label||'Saved trail or park')+(f.kind==='route'?' · '+f.data.points[0].map(x=>x.toFixed(3)).join(', '):'');buttons.className='tf-favorite-buttons';open.type=remove.type='button';open.textContent=f.kind==='route'?'Open route':'View trail';open.addEventListener('click',()=>openFavorite(f));remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+f.name+' from favorites');remove.addEventListener('click',()=>{if(persistFavorites(favorites.filter(x=>x.id!==f.id))){renderFavorites();syncFavoriteButtons();favoriteStatus.textContent='Removed from favorites.';}});buttons.append(open);
 if(f.kind==='route'){const follow=document.createElement('button');follow.type='button';follow.textContent='Follow';follow.addEventListener('click',()=>{openFavorite(f);startFollow();});buttons.append(follow);}
 buttons.append(remove);box.append(name,sub,buttons);list.append(box);}
}
$('tf-route-save').addEventListener('click',savePlannedRoute);$('tf-favorite-filter').addEventListener('change',renderFavorites);renderFavorites();if(!favoriteStorageAvailable)favoriteStatus.textContent='Saved favorites could not be read. Check browser storage permissions.';

/* Live following, based only on GPS fixes while the page is active. */
const followLayer=L.layerGroup().addTo(map);
let followState=null,followTimer=null,wakeLock=null,wakePending=false;
const followPanel=$('tf-follow-panel'),followStatus=$('tf-follow-status');
function cumulativeRoute(points){const cumulative=[0];for(let i=1;i<points.length;i++)cumulative.push(cumulative[i-1]+distance(points[i-1],points[i]));return cumulative;}
function segmentProjection(a,b,p){const scale=Math.max(.0001,Math.cos(p[0]*Math.PI/180)),wrap=x=>((x+540)%360)-180,ax=wrap(a[1]-p[1])*scale,ay=a[0]-p[0],dx=wrap(b[1]-a[1])*scale,dy=b[0]-a[0],den=dx*dx+dy*dy,f=den?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/den)):0,q=[a[0]+(b[0]-a[0])*f,wrap(a[1]+wrap(b[1]-a[1])*f)];return {f,q,d:distance(p,q)};}
function matchFollow(points,cumulative,p,previous,moved,accuracy){
 let nearest=null,best=null;const window=Math.max(130,moved*2.5+accuracy*2+35),backLimit=Math.max(60,accuracy*2);
 for(let i=1;i<points.length;i++){const r=segmentProjection(points[i-1],points[i],p),along=cumulative[i-1]+(cumulative[i]-cumulative[i-1])*r.f,c={...r,along,i};if(!nearest||c.d<nearest.d-.1||Math.abs(c.d-nearest.d)<=.1&&c.along<nearest.along)nearest=c;
 if(previous===null){const rank=c.d+(c.along>60&&distance(p,points[0])<45?100:0);if(!best||rank<best.rank)best={...c,rank};}
 else if(along>=previous-backLimit&&along<=previous+window){const delta=along-previous,rank=c.d+Math.max(0,-delta)*.8+Math.max(0,delta-moved-accuracy-20)*.12+Math.abs(delta)*.003;if(!best||rank<best.rank)best={...c,rank};}}
 return {nearest,best};
}
function setFollowCenter(on){if(!followState)return;followState.center=on;const b=$('tf-follow-center');b.setAttribute('aria-pressed',String(on));b.textContent='◎ Auto-center: '+(on?'On':'Off');if(on&&userPosition)map.setView(userPosition,Math.max(map.getZoom(),16),{animate:false});}
function setFollowStatus(message,state='normal'){followPanel.dataset.state=state;if(followStatus.textContent!==message)followStatus.textContent=message;}
function drawFollowProgress(s,d){let i=1;while(i<s.cum.length-1&&s.cum[i]<d)i++;const a=s.points[i-1],b=s.points[i],f=Math.max(0,Math.min(1,(d-s.cum[i-1])/Math.max(.001,s.cum[i]-s.cum[i-1]))),p=[a[0]+(b[0]-a[0])*f,a[1]+((((b[1]-a[1])+540)%360)-180)*f];const pts=[...s.points.slice(0,i),p];s.line.setLatLngs(pts);s.line.bringToFront();}

/* Spoken geometry-based maneuvers and connected-network rejoining. */
let voiceEnabled=true,autoReroute=false,navAudio=null,lastSpoken='',lastSpokenAt=0;
const speakSupported=typeof window.speechSynthesis!=='undefined'&&typeof window.SpeechSynthesisUtterance==='function';
const voiceToggle=$('tf-voice-toggle'),autoToggle=$('tf-auto-reroute'),audioStatus=$('tf-audio-status'),nextManeuver=$('tf-next-maneuver'),rerouteButton=$('tf-reroute-now');
function audioMessage(text){if(audioStatus.textContent!==text)audioStatus.textContent=text;}
function updateAudioControls(){voiceToggle.setAttribute('aria-pressed',String(voiceEnabled&&speakSupported));voiceToggle.textContent=speakSupported?'Voice: '+(voiceEnabled?'On':'Off'):'Voice unavailable';voiceToggle.disabled=!speakSupported;$('tf-repeat-cue').disabled=!speakSupported||!voiceEnabled;autoToggle.setAttribute('aria-pressed',String(autoReroute));autoToggle.textContent='Auto reroute: '+(autoReroute?'On':'Off');}
function unlockNavAudio(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;if(!navAudio||navAudio.state==='closed')navAudio=new Audio();if(navAudio.state==='suspended')navAudio.resume().catch(()=>{});}catch(e){}}
function navSpeak(message,{urgent=false,force=false}={}){if(!voiceEnabled||!speakSupported||!message||!followState)return;const now=Date.now();if(!force&&message===lastSpoken&&now-lastSpokenAt<15000)return;
 try{if(urgent)window.speechSynthesis.cancel();else if(window.speechSynthesis.speaking)return;const u=new SpeechSynthesisUtterance(message);u.lang='en-US';u.rate=.98;u.volume=1;u.onstart=()=>{if(followState)audioMessage('');};u.onerror=e=>{if(followState&&!/^(canceled|interrupted)$/.test(e.error||''))audioMessage('Voice playback unavailable. Tap Repeat cue to retry.');};lastSpoken=message;lastSpokenAt=now;window.speechSynthesis.speak(u);}catch(e){audioMessage('Voice playback unavailable.');}}
function navChime(){if(!voiceEnabled||!navAudio||navAudio.state!=='running')return;try{const now=navAudio.currentTime;for(let i=0;i<2;i++){const o=navAudio.createOscillator(),g=navAudio.createGain(),t=now+i*.24;o.type='sine';o.frequency.value=i?440:660;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.075,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);g.connect(navAudio.destination);o.start(t);o.stop(t+.21);}}catch(e){}}
function cancelNavAudio(){if(speakSupported)try{window.speechSynthesis.cancel();}catch(e){}lastSpoken='';lastSpokenAt=0;if(navAudio){try{navAudio.suspend().catch(()=>{});}catch(e){}}}
function navDistance(m){if(m>=400)return (m/MI).toFixed(1)+' miles';const ft=Math.max(20,Math.round(m*3.28084/10)*10);return ft+' feet';}
function bearing(a,b){const lat1=a[0]*Math.PI/180,lat2=b[0]*Math.PI/180,dl=((b[1]-a[1]+540)%360-180)*Math.PI/180;return Math.atan2(Math.sin(dl)*Math.cos(lat2),Math.cos(lat1)*Math.sin(lat2)-Math.sin(lat1)*Math.cos(lat2)*Math.cos(dl))*180/Math.PI;}
function pointAlong(points,cum,d){let lo=1,hi=cum.length-1;d=Math.min(cum.at(-1),Math.max(0,d));while(lo<hi){const m=(lo+hi)>>1;if(cum[m]<d)lo=m+1;else hi=m;}const i=lo,a=points[i-1],b=points[i],f=(d-cum[i-1])/Math.max(.00001,cum[i]-cum[i-1]);return [a[0]+(b[0]-a[0])*f,((a[1]+(((b[1]-a[1]+540)%360)-180)*f+540)%360)-180];}
function buildManeuvers(points,cum){const candidates=[];for(let i=1;i<points.length-1;i++){const at=cum[i];if(at<12||cum.at(-1)-at<12)continue;const p=points[i],before=pointAlong(points,cum,at-22),after=pointAlong(points,cum,at+22);if(distance(before,p)<7||distance(after,p)<7)continue;const angle=(bearing(p,after)-bearing(before,p)+540)%360-180,abs=Math.abs(angle);if(abs<35)continue;
 const text=abs>=155?'Turn around':abs>=110?'Make a sharp '+(angle>0?'right':'left'):abs>=65?'Turn '+(angle>0?'right':'left'):'Bear '+(angle>0?'right':'left');candidates.push({at,text,abs});}
 const cues=[];for(const c of candidates){const prev=cues.at(-1);if(prev&&c.at-prev.at<32){if(c.abs>prev.abs)cues[cues.length-1]=c;}else cues.push(c);}return cues;
}
function navCue(s){if(s.progress===null)return 'Head toward the route start';const remaining=s.total-s.progress;const c=s.cues.find(c=>c.at>=s.progress-5);if(!c)return remaining<20?'Route finish ahead':'Continue to the finish in '+navDistance(remaining);const d=c.at-s.progress;return d<=18?c.text+' now':'In '+navDistance(d)+', '+c.text.toLowerCase();}
function updateManeuver(s){const cue=s.cues.find(c=>c.at>=s.progress-5),remaining=s.total-s.progress,early=s.mode==='bike'?145:85,now=s.mode==='bike'?28:18;nextManeuver.textContent='Next: '+navCue(s);if(!cue){if(remaining<=early&&remaining>20&&!s.finishWarned){s.finishWarned=true;navSpeak('The route finish is in '+navDistance(remaining)+'.');}return;}const d=cue.at-s.progress;if(d<=now&&d>=-5&&cue.stage!==2){cue.stage=2;navSpeak(cue.text+' now.',{urgent:true});}else if(d<=early&&d>now&&!cue.stage){cue.stage=1;navSpeak('In '+navDistance(d)+', '+cue.text.toLowerCase()+'.');}}
function resetDeviation(s){if(s.rerouteController){s.rerouteController.abort();s.rerouteController=null;}if(s.offSince&&s.warned)navSpeak('Back on route.',{urgent:true});s.offSince=0;s.offFixes=0;s.warned=false;rerouteButton.hidden=true;rerouteButton.disabled=false;}
function handleDeviation(s,p,accuracy,stamp,nearest,best,threshold){const now=Date.now();if(!s.offSince){s.offSince=now;s.offFixes=0;s.warned=false;}s.offFixes++;s.offPoint=p;s.offAccuracy=accuracy;s.offStamp=stamp;
 const nearAnother=nearest.d<=threshold,confirmed=s.offFixes>=2&&now-s.offSince>=3000||nearest.d>Math.max(90,threshold+50)&&accuracy<=20;
 setFollowStatus(s.rerouteController?'Off route — calculating a connected way back…':nearAnother?'Near another section of the route. Progress paused.':'Off route — progress paused. Return to the purple route when safe.','off');nextManeuver.textContent='Next: return to the route';rerouteButton.hidden=nearest.d>1500;rerouteButton.disabled=!!s.rerouteController;
 if(confirmed&&!s.warned){s.warned=true;s.lastAlert=now;navChime();navSpeak('You appear to be off route. '+(autoReroute?'I will look for a way back.':'Return to the marked route when safe.'),{urgent:true});}else if(s.warned&&now-s.lastAlert>=45000&&!s.rerouteController){s.lastAlert=now;navChime();navSpeak('You are still off route.',{urgent:true});}
 if(autoReroute&&confirmed&&s.offFixes>=2&&now-s.offSince>=3000&&nearest.d<=1500&&!s.rerouteController&&now-(s.lastReroute||0)>=30000)rerouteFollow(s);
}
/* Rejoin only at a mapped vertex on the forward section of the active course. */
function connectedRejoin(g,points,cum,progress){const tree=routeTree(g,{max:6500}),key=p=>p.map(x=>x.toFixed(5)).join(','),index=new Map();for(let i=0;i<g.nodes.length;i++){if(!Number.isFinite(tree.score[i]))continue;const k=key(g.nodes[i]);if(!index.has(k))index.set(k,[]);index.get(k).push(i);}let best=null;const from=Math.max(0,(progress||0)-20),to=Math.min(cum.at(-1),(progress||0)+850);
 for(let i=0;i<points.length;i++){const at=cum[i];if(at<from||at>to||cum.at(-1)-at<1&&cum.at(-1)>to)continue;const p=points[i],bucket=index.get(key(p))||[];for(const n of bucket){if(distance(g.nodes[n],p)>1.5)continue;const skipped=Math.max(0,at-(progress||0)),back=Math.max(0,(progress||0)-at),score=tree.score[n]+skipped*.9+back*2;if(!best||score<best.score)best={n,i,at,score};}}
 if(!best)return null;const edges=routePath(tree,g.start,best.n);if(!edges)return null;const connector=routePoints(g,edges),suffix=points.slice(best.i);if(distance(connector.at(-1),suffix[0])<=1.5)connector[connector.length-1]=suffix[0];else return null;const joined=[...connector,...suffix.slice(1)];if(joined.length<2)return null;return {points:joined,join:routeLength(connector),at:best.at};
}
async function rerouteFollow(s,manual=false){if(followState!==s||s.rerouteController||!s.offPoint||Date.now()-s.offStamp>30000||s.offAccuracy>50)return;const p=s.offPoint.slice(),accuracy=s.offAccuracy,oldPoints=s.points,oldCum=s.cum,oldProgress=s.progress||0,ctrl=new AbortController();s.rerouteController=ctrl;s.lastReroute=Date.now();rerouteButton.disabled=true;setFollowStatus('Off route — calculating a connected way back…','off');audioMessage('Finding a connected rejoin route…');if(manual)navSpeak('Finding a route back.',{urgent:true});
 try{const nearest=matchFollow(oldPoints,oldCum,p,s.progress,0,accuracy).nearest;if(!nearest||nearest.d>1500)throw Error('Too far from the active route. Move closer to the route.');const r=Math.min(3500,Math.max(1200,nearest.d+1300)),data=await overpass(routeQuery(p,r),ctrl.signal);if(ctrl.signal.aborted||followState!==s||s.points!==oldPoints)return;if(!userPosition||Date.now()-lastFixTime>30000||distance(userPosition,p)>50){audioMessage('Position changed during rerouting. Waiting for a new fix.');s.lastReroute=Date.now()-15000;return;}
  const g=routeGraph(data.elements,p,r,s.mode,'connector',s.prefs);if(g.offset>Math.min(35,Math.max(12,accuracy+8)))throw Error('No eligible mapped path close enough to your location.');const result=connectedRejoin(g,oldPoints,oldCum,s.progress);if(!result)throw Error('No connected route back found under your current preferences.');if(ctrl.signal.aborted||followState!==s)return;
  s.baseProgress+=(oldProgress||0);s.points=result.points;s.cum=cumulativeRoute(s.points);s.total=s.cum.at(-1);s.progress=null;s.lastPoint=null;s.cues=buildManeuvers(s.points,s.cum);s.finishWarned=false;s.finished=false;s.rejoinAt=result.join;s.rejoinAnnounced=false;s.rerouted=true;s.offSince=0;s.offFixes=0;s.warned=false;
  if(map.hasLayer(routeLayer))map.removeLayer(routeLayer);if(s.activeLine)followLayer.removeLayer(s.activeLine);s.activeLine=L.polyline(s.points,{color:'#782bd1',weight:6,opacity:.95,interactive:false}).addTo(followLayer);s.line.setLatLngs([s.points[0]]);s.line.bringToFront();$('tf-follow-remaining').textContent=(s.total/MI).toFixed(2)+' mi';$('tf-follow-progress').textContent=(s.baseProgress/MI).toFixed(2)+' mi';$('tf-follow-bar').value=s.baseProgress/Math.max(1,s.baseProgress+s.total)*100;nextManeuver.textContent='Next: follow the rerouted purple path';setFollowStatus('Rerouted — new connected course to rejoin your route.');audioMessage('Reroute ready. Original saved route unchanged.');navSpeak('New route ready. Follow the purple path to rejoin your route.',{urgent:true});
 }catch(e){if(!ctrl.signal.aborted&&followState===s){setFollowStatus('Off route — no connected rejoin route available. Return when safe.','off');audioMessage(e.message&&/^(No eligible|No connected|Too far)/.test(e.message)?e.message:'Routing service unavailable. Try again when safe.');navSpeak('I could not find a connected way back. Return to the route when safe.',{urgent:true});}}
 finally{if(s.rerouteController===ctrl){s.rerouteController=null;rerouteButton.disabled=false;rerouteButton.hidden=!s.offSince;}}
}
voiceToggle.addEventListener('click',()=>{voiceEnabled=!voiceEnabled;updateAudioControls();if(voiceEnabled){unlockNavAudio();navSpeak('Voice guidance on. '+(followState?.offSince?'You appear to be off route. Return to the marked route when safe.':followState?navCue(followState):''),{urgent:true,force:true});}else{cancelNavAudio();audioMessage('Voice and audio alerts muted.');}});
autoToggle.addEventListener('click',()=>{autoReroute=!autoReroute;updateAudioControls();if(!autoReroute&&followState?.rerouteController){followState.rerouteController.abort();followState.rerouteController=null;rerouteButton.disabled=false;}if(autoReroute){audioMessage('Auto reroute enabled. Your location is sent to the mapping service only when rerouting is needed.');if(followState?.offSince&&followState.offFixes>=2&&Date.now()-followState.offSince>=3000)rerouteFollow(followState);}else audioMessage('Auto reroute off. You can reroute manually.');});
$('tf-repeat-cue').addEventListener('click',()=>{unlockNavAudio();if(followState)navSpeak(followState.offSince?'You appear to be off route. Return to the marked route when safe.':navCue(followState),{urgent:true,force:true});});
rerouteButton.addEventListener('click',()=>{if(followState)rerouteFollow(followState,true);});updateAudioControls();

function updateFollow(p,accuracy,stamp){
 const s=followState;if(!s)return;const age=Date.now()-stamp;accuracy=Number.isFinite(accuracy)&&accuracy>=0?accuracy:100;s.lastFix=stamp;$('tf-follow-gps').textContent=age>30000?'GPS signal stale':'GPS ±'+Math.round(accuracy)+' m';
 if(s.center&&age<30000)map.panTo(p,{animate:false});
 if(age>30000||accuracy>80){setFollowStatus('Waiting for a fresher, more accurate GPS fix. Progress paused.','off');if(!s.gpsWarned&&Date.now()-(s.lastGPSAlert||0)>45000){s.gpsWarned=true;s.lastGPSAlert=Date.now();navSpeak('GPS signal is weak. Route guidance paused.',{urgent:true});}return;}s.gpsWarned=false;
 const moved=s.lastPoint?distance(s.lastPoint,p):0;s.lastPoint=p;
 const {nearest,best}=matchFollow(s.points,s.cum,p,s.progress,moved,accuracy),threshold=Math.max(35,Math.min(85,accuracy*1.6+15));
 if(!nearest)return;$('tf-follow-offset').textContent=Math.round(nearest.d)+' m';
 if(nearest.d>threshold||!best||best.d>threshold){handleDeviation(s,p,accuracy,stamp,nearest,best,threshold);return;}
 resetDeviation(s);
 s.progress=s.progress===null?best.along:Math.max(s.progress,best.along);const remaining=Math.max(0,s.total-s.progress),percent=Math.min(100,(s.baseProgress+s.progress)/Math.max(1,s.baseProgress+s.total)*100);
 $('tf-follow-progress').textContent=((s.baseProgress+s.progress)/MI).toFixed(2)+' mi';$('tf-follow-remaining').textContent=(remaining/MI).toFixed(2)+' mi';$('tf-follow-bar').value=percent;drawFollowProgress(s,s.progress);
 if(remaining<20&&distance(p,s.points.at(-1))<=threshold&&s.progress>s.total*.9){setFollowStatus('Route finish reached! Stop following when ready.');nextManeuver.textContent='Route finish reached';if(!s.finished){s.finished=true;navSpeak('Route finish reached. Well done.',{urgent:true});}}
 else{setFollowStatus((s.rerouted?'On rerouted course · ':'On route · ')+Math.round(percent)+'% along the mapped course.');if(s.rerouted&&!s.rejoinAnnounced&&s.progress>=s.rejoinAt){s.rejoinAnnounced=true;navSpeak('You have rejoined the planned route.',{urgent:true});}updateManeuver(s);}
}
function followLocationError(err){if(!followState)return;if((err.code===1||followState.lastFix&&Date.now()-followState.lastFix>30000)&&!followState.gpsWarned&&Date.now()-(followState.lastGPSAlert||0)>45000){followState.gpsWarned=true;followState.lastGPSAlert=Date.now();navSpeak('GPS signal unavailable. Route guidance paused.',{urgent:true});}$('tf-follow-gps').textContent='GPS unavailable';setFollowStatus(err.code===1?'Location permission denied. Allow location in browser settings, then start following again.':'Location signal unavailable. Progress paused.','off');}
async function acquireWake(){if(!followState||!$('tf-follow-awake').checked||document.visibilityState!=='visible'||!navigator.wakeLock||wakeLock||wakePending)return;wakePending=true;try{const lock=await navigator.wakeLock.request('screen');if(!followState||!$('tf-follow-awake').checked){await lock.release();return;}wakeLock=lock;lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null;});}catch(e){$('tf-follow-awake').checked=false;setFollowStatus('Screen wake lock is unavailable. Keep the page open manually.');}finally{wakePending=false;}}
function releaseWake(){const lock=wakeLock;wakeLock=null;if(lock)lock.release().catch(()=>{});}
function stopFollow(message){if(!followState)return;followState.rerouteController?.abort();cancelNavAudio();if(!map.hasLayer(routeLayer))routeLayer.addTo(map);followState=null;clearInterval(followTimer);followTimer=null;followLayer.clearLayers();followPanel.hidden=true;mapCard.classList.remove('tf-following');requestAnimationFrame(()=>map.invalidateSize({pan:false}));$('tf-follow-awake').checked=false;releaseWake();$('tf-route-follow').textContent='◎ Follow route';$('tf-map-follow').textContent='◎ Follow route';if(message)routeMessage(message);}
function startFollow(){if(!plannedRoute)return;if(followState){if(!expanded)$('tf-map').scrollIntoView({behavior:'smooth',block:'center'});return;}if(!navigator.geolocation){routeMessage('Live following needs browser location access.');return;}const points=plannedRoute.points,cum=cumulativeRoute(points);if(cum.at(-1)<=0)return;const line=L.polyline([points[0]],{color:'#1562c4',weight:7,opacity:.95,interactive:false}).addTo(followLayer);followState={points,cum,total:cum.at(-1),progress:null,baseProgress:0,center:true,lastPoint:null,lastFix:0,line,mode:plannedRoute.mode,prefs:plannedRoute.prefs||{surface:'any',avoid:true},cues:buildManeuvers(points,cum),offSince:0,offFixes:0,warned:false,lastReroute:0};followPanel.hidden=false;mapCard.classList.add('tf-following');$('tf-follow-bar').value=0;$('tf-follow-progress').textContent='—';$('tf-follow-remaining').textContent=(cum.at(-1)/MI).toFixed(2)+' mi';$('tf-follow-offset').textContent='—';$('tf-follow-gps').textContent='Waiting for GPS';$('tf-route-follow').textContent='◎ Following route';$('tf-map-follow').textContent='◎ Following route';setFollowStatus('Waiting for GPS…');nextManeuver.textContent='Next: waiting for GPS';rerouteButton.hidden=true;audioMessage(speakSupported?'Voice cues use mapped geometry, not intersection or live traffic data.':'Spoken directions are unavailable in this browser. Visual cues remain available.');updateAudioControls();if(voiceEnabled){unlockNavAudio();navSpeak('Route following started. Voice guidance on.',{urgent:true,force:true});}setFollowCenter(true);
 if(userPosition&&Date.now()-lastFixTime<30000)updateFollow(userPosition,lastFixAccuracy,lastFixTime);else startLocation('recenter');
 if(watchId===null)startLocation('initial');
 followTimer=setInterval(()=>{if(followState&&Date.now()-(followState.lastFix||Date.now())>30000){$('tf-follow-gps').textContent='GPS signal stale';setFollowStatus('GPS updates paused. Keep the page open and allow location.','off');if(!followState.gpsWarned&&Date.now()-(followState.lastGPSAlert||0)>45000){followState.gpsWarned=true;followState.lastGPSAlert=Date.now();navSpeak('GPS updates paused. Keep the page open.',{urgent:true});}}},5000);
 requestAnimationFrame(()=>{map.invalidateSize({pan:false});if(!expanded)$('tf-follow-panel').scrollIntoView({behavior:'smooth',block:'start'});});
}
$('tf-route-follow').addEventListener('click',startFollow);$('tf-map-follow').addEventListener('click',startFollow);$('tf-follow-stop').addEventListener('click',()=>stopFollow('Stopped following. Selected route remains on the map.'));$('tf-follow-center').addEventListener('click',()=>setFollowCenter(!followState?.center));$('tf-follow-awake').addEventListener('change',()=>{$('tf-follow-awake').checked?acquireWake():releaseWake();});if(!navigator.wakeLock)$('tf-follow-awake').parentElement.hidden=true;
map.on('dragstart',()=>{if(followState)setFollowCenter(false);});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(followState)acquireWake();}else releaseWake();});window.addEventListener('pagehide',releaseWake);
startLocation('initial');

})();