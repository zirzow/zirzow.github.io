import * as T from 'three';
import {OBJLoader} from 'three/addons/loaders/OBJLoader.js';
import {PLYLoader} from 'three/addons/loaders/PLYLoader.js';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

async function load(file, {maxFaces = 500000, maxMiB = 100} = {}) {
  if (!file) throw Error('Select a mesh file.');
  if (file.size > maxMiB * 1024 * 1024) throw Error('File exceeds ' + maxMiB + ' MB.');
  const extension = file.name.split('.').pop().toLowerCase();
  function validateCount(count) {
    if (count < 3 || count % 3) throw Error('The mesh must contain triangle faces.');
    if (count / 3 > maxFaces) {
      throw Error('The mesh has ' + (count / 3).toLocaleString() + ' triangles. The limit is ' +
        maxFaces.toLocaleString() + '. Try a simplified copy.');
    }
  }

  let geometry;
  if (extension === 'ply' || extension === 'stl') {
    const buffer = await file.arrayBuffer();
    geometry = extension === 'ply' ? new PLYLoader().parse(buffer) : new STLLoader().parse(buffer);
    if (extension === 'ply' && !geometry.index) throw Error('PLY must contain triangle faces, not just points.');
    validateCount(geometry.index?.count ?? geometry.attributes.position?.count ?? 0);
    if (geometry.index) geometry = geometry.toNonIndexed();
  } else {
    let root;
    if (extension === 'obj') root = new OBJLoader().parse(await file.text());
    else if (extension === 'glb') root = (await new GLTFLoader().parseAsync(await file.arrayBuffer(), '')).scene;
    else throw Error('Supported formats: OBJ, PLY, STL, GLB.');
    root.updateMatrixWorld(true);
    const meshes = [];
    let count = 0;
    root.traverse(mesh => {
      if (!mesh.isMesh || !mesh.geometry.attributes.position) return;
      meshes.push(mesh);
      count += mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count;
    });
    validateCount(count);
    geometry = new T.BufferGeometry();
    const [single] = meshes;
    if (meshes.length === 1 && !single.geometry.index && single.matrixWorld.equals(new T.Matrix4())) {
      geometry.setAttribute('position', single.geometry.attributes.position);
    } else {
      const vertices = new Float32Array(count * 3);
      const vertex = V();
      let offset = 0;
      for (const mesh of meshes) {
        const position = mesh.geometry.attributes.position;
        const index = mesh.geometry.index;
        for (let i = 0; i < (index?.count ?? position.count); i++) {
          vertex.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(mesh.matrixWorld);
          vertex.toArray(vertices, offset);
          offset += 3;
        }
      }
      geometry.setAttribute('position', new T.BufferAttribute(vertices, 3));
    }
  }
  for (const coordinate of geometry.attributes.position.array) {
    if (!Number.isFinite(coordinate)) throw Error('Invalid vertex coordinates.');
  }
  return geometry;
}

function sample(geometry, count) {
  const position = geometry.attributes.position;
  const areas = new Float64Array(position.count / 3);
  const a = V(), b = V(), c = V();
  let total = 0;
  for (let face = 0; face < areas.length; face++) {
    const index = face * 3;
    a.fromBufferAttribute(position, index);
    b.fromBufferAttribute(position, index + 1).sub(a);
    c.fromBufferAttribute(position, index + 2).sub(a);
    total += b.cross(c).length() / 2;
    areas[face] = total;
  }
  if (!(total > 0) || !Number.isFinite(total)) throw Error('Mesh surface area is invalid.');
  const points = [];
  for (let i = 0; i < count; i++) {
    const target = total * (i + .5) / count;
    let lo = 0, hi = areas.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (areas[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const index = lo * 3;
    const u = Math.sqrt(((i + 1) * .61803398875) % 1);
    const v = ((i + 1) * .41421356237) % 1;
    points.push(V().fromBufferAttribute(position, index).multiplyScalar(1 - u)
      .addScaledVector(b.fromBufferAttribute(position, index + 1), u * (1 - v))
      .addScaledVector(c.fromBufferAttribute(position, index + 2), u * v));
  }
  return points;
}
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

export {V, load, sample, center, rmsRadius, pause, closest, shellShape, axialRange, axialWidths, svgElement, shellPlot, appendMeasurementRow, downloadJSON};
