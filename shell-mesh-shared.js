import * as T from 'three';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {PLYLoader} from 'three/addons/loaders/PLYLoader.js';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

async function load(f){if(!f)throw Error('Select both mesh files.');if(f.size>100*1024*1024)throw Error('File exceeds 100 MB. Simplify a copy of the mesh first.');let ext=f.name.split('.').pop().toLowerCase(),g;
if(ext==='ply')g=new PLYLoader().parse(await f.arrayBuffer());
else if(ext==='stl')g=new STLLoader().parse(await f.arrayBuffer());
else {let root;if(ext==='obj')root=new OBJLoader().parse(await f.text());else if(ext==='glb')root=(await new GLTFLoader().parseAsync(await f.arrayBuffer(),'')).scene;else throw Error('Supported formats: OBJ, PLY, STL, GLB.');root.updateMatrixWorld(true);let data=[];root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,ix=o.geometry.index;for(let i=0;i<(ix?ix.count:p.count);i++){let v=V().fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(o.matrixWorld);data.push(v.x,v.y,v.z);}});g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(data,3));}
if(ext==='ply'&&!g.index)throw Error('PLY must contain indexed triangle faces, not just points.');if(!g.attributes.position||g.attributes.position.count<3)throw Error('Empty mesh.');if(g.index)g=g.toNonIndexed();const p=g.attributes.position;if(p.count%3||p.count>1500000)throw Error('Mesh must contain triangles and no more than 500,000 faces.');for(const n of p.array)if(!Number.isFinite(n))throw Error('Invalid vertex coordinates.');return g;}
function sample(g,n){const p=g.attributes.position,areas=[],tris=[];let total=0;for(let i=0;i<p.count;i+=3){const a=V().fromBufferAttribute(p,i),b=V().fromBufferAttribute(p,i+1),c=V().fromBufferAttribute(p,i+2);total+=b.clone().sub(a).cross(c.clone().sub(a)).length()/2;areas.push(total);tris.push([a,b,c]);}if(!(total>0))throw Error('Mesh has zero surface area.');let out=[];for(let i=0;i<n;i++){let t=total*(i+.5)/n,lo=0,hi=areas.length-1;while(lo<hi){let m=(lo+hi)>>1;if(areas[m]<t)lo=m+1;else hi=m;}let [a,b,c]=tris[lo],u=Math.sqrt(((i+1)*.61803398875)%1),v=((i+1)*.41421356237)%1;out.push(a.clone().multiplyScalar(1-u).addScaledVector(b,u*(1-v)).addScaledVector(c,u*v));}return out;}
function center(p){return p.reduce((a,b)=>a.add(b),V()).multiplyScalar(1/p.length);}
function rmsRadius(p,c){return Math.sqrt(p.reduce((s,v)=>s+v.distanceToSquared(c),0)/p.length);}

const pause=()=>new Promise(r=>setTimeout(r,0));
function closest(tree,p){const h=tree.closestPointToPoint(p,{});if(!h)throw Error('Could not find closest surface point.');return h.point;}

function shellShape(points, tree, withProjection = false) {
  const centroid = center(points);
  const radius = rmsRadius(points, centroid);
  const centered = points.map(point => point.clone().sub(centroid));
  const covariance = [V(), V(), V()];
  for (const p of centered) {
    covariance[0].addScaledVector(p, p.x);
    covariance[1].addScaledVector(p, p.y);
    covariance[2].addScaledVector(p, p.z);
  }
  const multiply = axis => V(...covariance.map(row => row.dot(axis)));
  const major = [V(1,0,0), V(0,1,0), V(0,0,1)].map(axis => {
    for (let i = 0; i < 24; i++) axis = multiply(axis).normalize();
    return axis;
  }).sort((a, b) => b.dot(multiply(b)) - a.dot(multiply(a)))[0];
  const axial = centered.map(point => point.dot(major));
  const ordered = [...axial].sort((a, b) => a - b);
  const percentile = (list, fraction) => list[Math.floor(fraction * (list.length - 1))];
  const low = percentile(ordered, .025);
  const high = percentile(ordered, .975);
  const axialSpan = high - low;
  const radial = centered.map((point, i) => point.clone().addScaledVector(major, -axial[i]));
  const transverseRms = Math.sqrt(radial.reduce((sum, point) => sum + point.lengthSq(), 0) / points.length);
  const axialRms = Math.hypot(...axial) / Math.sqrt(points.length);
  const elongation = axialRms / Math.max(transverseRms, radius * 1e-9);
  const subset = points.filter((_, i) => i % 12 === 0);
  let best = {error: Infinity, normal: null, offset: 0};
  const reflected = V();
  function check(normal, offset) {
    let sum = 0;
    for (const point of subset) {
      reflected.copy(point).addScaledVector(normal, -2 * (point.dot(normal) - offset));
      sum += reflected.distanceToSquared(closest(tree, reflected));
    }
    const error = Math.sqrt(sum / subset.length) / radius;
    if (error < best.error) best = {error, normal, offset};
  }
  for (let i = 0; i < 72; i++) {
    const z = (i + .5) / 72;
    const r = Math.sqrt(1 - z * z);
    const angle = i * Math.PI * (3 - Math.sqrt(5));
    const normal = V(r * Math.cos(angle), r * Math.sin(angle), z);
    for (const delta of [-.15, 0, .15]) check(normal, centroid.dot(normal) + delta * radius);
  }
  for (const step of [.15, .075, .035]) {
    const {normal, offset} = best;
    const u = normal.clone().cross(Math.abs(normal.z) < .9 ? V(0,0,1) : V(0,1,0)).normalize();
    const v = normal.clone().cross(u);
    const relativeOffset = offset - centroid.dot(normal);
    for (const axis of [u, v]) {
      for (const sign of [-1, 1]) {
        const tilted = normal.clone().addScaledVector(axis, sign * step).normalize();
        check(tilted, centroid.dot(tilted) + relativeOffset);
      }
    }
    for (const sign of [-1, 1]) check(normal, offset + sign * step * radius);
  }
  const depth = centered.map(point => point.dot(best.normal)).sort((a, b) => a - b);
  const planeDepth = percentile(depth, .975) - percentile(depth, .025);
  const type = best.error <= .045 && elongation < 1.45 ? 'bivalve'
    : best.error >= .10 && elongation >= 1.25 ? 'gastropod' : 'uncertain';
  const shape = {type, reflectionError: best.error, elongation, axialSpan, transverseRms, planeDepth};
  if (withProjection) Object.assign(shape, projectSpecimen(points, centroid, major, multiply));
  return shape;
}

function projectSpecimen(points, centroid, major, multiply) {
  const perpendicular = direction => direction.addScaledVector(major, -direction.dot(major)).normalize();
  const candidates = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
  const side = candidates.map(perpendicular).map(axis => {
    for (let step = 0; step < 18; step++) axis = perpendicular(multiply(axis));
    return axis;
  }).sort((a, b) => b.dot(multiply(b)) - a.dot(multiply(a)))[0];
  const across = major.clone().cross(side).normalize();
  const projection = points.map(point => {
    const offset = point.clone().sub(centroid);
    return [offset.dot(major), offset.dot(side), offset.dot(across)];
  });
  return {projection, axes: {major, side}};
}

function axialRange(projection) {
  const axial = projection.map(point => point[0]).sort((a, b) => a - b);
  const low = axial[Math.floor(.025 * (axial.length - 1))];
  const high = axial[Math.floor(.975 * (axial.length - 1))];
  return {low, high};
}

function axialWidths(projection, {low, high} = axialRange(projection)) {
  const sections = Array.from({length: 8}, () => []);
  for (const [x, y] of projection) {
    if (high <= low || x < low || x > high) continue;
    const index = Math.min(sections.length - 1, Math.floor(sections.length * (x - low) / (high - low)));
    sections[index].push(y);
  }
  return sections.map((points, index) => {
    points.sort((a, b) => a - b);
    const last = points.length - 1;
    const width = points.length >= 12 ? points[Math.floor(.95 * last)] - points[Math.floor(.05 * last)] : null;
    return {startPercent: index * 12.5, endPercent: (index + 1) * 12.5, width};
  });
}

function svgElement(tag, attributes, caption) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  if (caption !== undefined) element.textContent = caption;
  return element;
}

function shellPlot(host, height, title, description) {
  const plot = svgElement('svg', {
    viewBox: '0 0 740 ' + height, role: 'img', 'aria-label': title + '. ' + description,
    'font-family': 'system-ui, sans-serif', 'font-size': 14, fill: '#183044'
  });
  plot.append(svgElement('title', {}, title));
  host.replaceChildren(plot);
  return {
    line(x1, y1, x2, y2, stroke = '#a7b6c3') {
      plot.append(svgElement('line', {x1, y1, x2, y2, stroke, 'stroke-width': 1.4}));
    },
    text(x, y, value, attributes = {}) {
      plot.append(svgElement('text', {x, y, ...attributes}, value));
    },
    dot(cx, cy, color, open = false) {
      plot.append(svgElement('circle', {
        cx, cy, r: 5.2, fill: open ? 'none' : color, stroke: color, 'stroke-width': 2
      }));
    }
  };
}

function appendMeasurementRow(body, label, values) {
  const row = body.insertRow();
  const heading = document.createElement('th');
  heading.scope = 'row';
  heading.textContent = label;
  row.append(heading);
  for (const value of values) row.insertCell().textContent = value;
}

function downloadJSON(data, filename) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export {V, load, sample, center, rmsRadius, pause, closest, shellShape, axialRange, axialWidths, shellPlot, appendMeasurementRow, downloadJSON};
