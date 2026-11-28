import {MeshBVH} from 'three-mesh-bvh';
import {load, sample, pause, shellShape, axialWidths, svgElement, shellPlot, appendMeasurementRow, downloadJSON} from './shell-mesh-shared.js?v=specimen-thumbnails-1';

const $ = id => document.getElementById(id);

const clusterFiles = $('clusterFiles');
const clusterSingleFile = $('clusterSingleFile');
const queue = [];
const clusterRun = $('clusterRun');
const clusterStatus = $('clusterStatus');
let clusterReport = null;
let busy = false;

function updateControls() {
  clusterFiles.disabled = clusterSingleFile.disabled = busy || queue.length === 8;
  $('clusterQueue').disabled = busy;
  clusterRun.disabled = busy || queue.length < 2;
}

function shapeDendrogram(features) {
  const distances = features.map(a => features.map(b =>
    Math.hypot(...a.map((value, index) => value - b[index]))));
  const active = features.map((_, index) => ({distance: 0, leaves: [index]}));
  while (active.length > 1) {
    let nearest = Infinity;
    let first = 0;
    let second = 1;
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const a = active[i].leaves;
        const b = active[j].leaves;
        const total = a.reduce((sum, x) => sum + b.reduce((subtotal, y) =>
          subtotal + distances[x][y], 0), 0);
        const average = total / (a.length * b.length);
        if (average < nearest) {
          nearest = average;
          first = i;
          second = j;
        }
      }
    }
    const a = active[first];
    const b = active[second];
    active.splice(second, 1);
    active.splice(first, 1, {distance: nearest, leaves: [...a.leaves, ...b.leaves], children: [a, b]});
  }
  return {distances, tree: active[0]};
}

function specimenThumbnail(projection) {
  const axial = projection.map(point => point[0]);
  const transverse = projection.map(point => point[1]);
  const axialMin = Math.min(...axial), axialMax = Math.max(...axial);
  const transverseMin = Math.min(...transverse), transverseMax = Math.max(...transverse);
  const scale = 44 / Math.max(axialMax - axialMin, transverseMax - transverseMin);
  const centerX = (transverseMin + transverseMax) / 2;
  const centerY = (axialMin + axialMax) / 2;
  const back = [], front = [];
  for (const [along, across, depth] of projection) {
    const x = (28 + (across - centerX) * scale).toFixed(1);
    const y = (28 - (along - centerY) * scale).toFixed(1);
    (depth < 0 ? back : front).push('M' + x + ' ' + y + 'h.1');
  }
  return [back.join(''), front.join('')];
}

function appendTipThumbnail(plot, thumbnail, y, name) {
  const group = svgElement('g', {
    class: 'cluster-tip-thumbnail', transform: 'translate(425 ' + (y - 28) + ')'
  });
  group.append(svgElement('title', {}, name + ' · side projection'));
  group.append(svgElement('rect', {width: 56, height: 56, rx: 7, fill: '#142334'}));
  for (const [index, d] of thumbnail.entries()) {
    group.append(svgElement('path', {
      d, fill: 'none', stroke: index ? '#a4e8f7' : '#56879e', 'stroke-width': .85, 'stroke-linecap': 'round'
    }));
  }
  plot.append(group);
}

function assessShellShape({type, reflectionError, elongation}) {
  if (type === 'bivalve' || type === 'gastropod') return type + '-like';
  if ((reflectionError > .045 && reflectionError < .10) ||
      (elongation >= 1.25 && elongation < 1.45)) return 'intermediate';
  return 'neither profile matched';
}

function renderShapeAssessment(specimens) {
  const body = $('clusterAssessmentRows');
  body.replaceChildren();
  for (const {id, name, assessment} of specimens) {
    appendMeasurementRow(body, id + ' · ' + name, [
      assessment.estimate,
      assessment.mirrorMismatch.toPrecision(4),
      assessment.elongation.toPrecision(4)
    ]);
  }
  $('clusterAssessment').hidden = !specimens.length;
}

function renderCluster(result, thumbnails) {
  const {specimens, distances, tree} = result;
  const rowHeight = 69;
  const baseline = 15 + specimens.length * rowHeight;
  const chart = shellPlot($('clusterPlot'), baseline + 60, 'Shell shape similarity dendrogram',
    'Branches connect shells at average-linkage merge distances. Each tip displays a side projection of the scan. The tables list exact distances and measurements.');
  const plot = $('clusterPlot').querySelector('svg');
  const maximum = tree.distance || 1;
  const x = distance => 413 - 365 * distance / maximum;
  const names = specimens.map(specimen => specimen.id);
  for (let i = 0; i <= (tree.distance ? 4 : 0); i++) {
    const value = tree.distance * i / 4;
    const position = x(value);
    chart.line(position, 15, position, baseline, '#dce5eb');
    chart.text(position, baseline + 19, String(Number(value.toPrecision(3))), {'text-anchor': 'middle'});
  }
  function branch(node) {
    const position = x(node.distance);
    if (!node.children) {
      const index = node.leaves[0];
      const y = 49 + tree.leaves.indexOf(index) * rowHeight;
      const {id, name} = specimens[index];
      const label = name.length > 32 ? name.slice(0, 29) + '…' : name;
      appendTipThumbnail(plot, thumbnails[index], y, name);
      chart.text(491, y + 5, id + ' · ' + label);
      return {position, y};
    }
    const [a, b] = node.children.map(branch);
    chart.line(position, a.y, a.position, a.y, '#006989');
    chart.line(position, b.y, b.position, b.y, '#006989');
    chart.line(position, a.y, position, b.y, '#006989');
    return {position, y: (a.y + b.y) / 2};
  }
  branch(tree);
  chart.text(230, baseline + 44, 'Average-linkage merge distance', {'text-anchor': 'middle'});
  const head = $('clusterDistanceHead');
  head.replaceChildren();
  const header = head.insertRow();
  for (const label of ['Specimen', ...names]) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = label;
    header.append(cell);
  }
  const distanceBody = $('clusterDistances');
  const featuresBody = $('clusterFeatures');
  distanceBody.replaceChildren();
  featuresBody.replaceChildren();
  for (const [index, specimen] of specimens.entries()) {
    appendMeasurementRow(distanceBody, specimen.id, distances[index].map(value => value.toPrecision(4)));
    appendMeasurementRow(featuresBody, specimen.id + ' · ' + specimen.name,
      specimen.features.map(value => value.toPrecision(5)));
  }
}

function clearClusterResult() {
  clusterReport = null;
  $('clusterFileIssues').replaceChildren();
  $('clusterAssessment').hidden = true;
  $('clusterResult').hidden = true;
}

function renderQueue() {
  const list = $('clusterQueueList');
  list.replaceChildren();
  for (const [index, entry] of queue.entries()) {
    const row = document.createElement('li');
    const controls = document.createElement('div');
    controls.className = 'shell-actions';
    const label = document.createElement('label');
    label.textContent = 'Model name for ' + entry.file.name + ' ';
    const name = document.createElement('input');
    name.type = 'text';
    name.maxLength = 100;
    name.value = entry.name;
    name.placeholder = 'Optional';
    name.addEventListener('input', () => {
      entry.name = name.value;
      clearClusterResult();
      clusterStatus.textContent = queue.length + ' scans selected.';
    });
    label.append(name);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'az-button secondary';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + entry.file.name + ' from position ' + (index + 1));
    remove.addEventListener('click', () => {
      queue.splice(index, 1);
      clearClusterResult();
      renderQueue();
      (list.children[index]?.querySelector('button') ||
        list.lastElementChild?.querySelector('button') || clusterSingleFile).focus();
    });
    controls.append(label, remove);
    row.append(controls);
    list.append(row);
  }
  $('clusterQueue').hidden = !queue.length;
  clusterStatus.textContent = queue.length ? queue.length + ' scans selected.' : '';
  updateControls();
}

for (const picker of [clusterFiles, clusterSingleFile]) {
  picker.addEventListener('change', () => {
    const additions = [...picker.files];
    picker.value = '';
    if (!additions.length) return;
    if (queue.length + additions.length > 8) {
      clusterStatus.textContent = 'The list holds up to eight scans. Select fewer files or remove a scan first.';
      return;
    }
    queue.push(...additions.map(file => ({file, name: ''})));
    clearClusterResult();
    renderQueue();
  });
}

clusterRun.addEventListener('click', async () => {
  if (busy || queue.length < 2) return;
  const files = queue.map(({file, name}) => ({file, name: name.trim() || file.name}));
  clearClusterResult();
  busy = true;
  updateControls();
  try {
    const specimens = [];
    const thumbnails = [];
    const skippedFiles = [];
    for (const [index, {file, name}] of files.entries()) {
      const filename = file.name;
      clusterStatus.textContent = 'Assessing ' + (index + 1) + ' of ' + files.length + ' · ' + name;
      await pause();
      let geometry;
      try {
        geometry = await load(file, {maxFaces: 1500000, maxMiB: 150});
        const shape = shellShape(sample(geometry, 5000), new MeshBVH(geometry), true);
        if (!(shape.axialSpan > 0)) throw Error('Mesh has no measurable axial span.');
        const widest = Math.max(...axialWidths(shape.projection).map(section => section.width ?? 0));
        thumbnails.push(specimenThumbnail(shape.projection));
        const assessment = {
          estimate: assessShellShape(shape), mirrorMismatch: shape.reflectionError, elongation: shape.elongation
        };
        specimens.push({id: 'S' + (index + 1), filename, name, assessment, features: [
          shape.transverseRms / shape.axialSpan, shape.planeDepth / shape.axialSpan,
          widest / shape.axialSpan, shape.reflectionError
        ]});
      } catch (error) {
        skippedFiles.push({filename, name, reason: error.message});
        const issue = document.createElement('li');
        issue.textContent = filename + ' · ' + error.message;
        $('clusterFileIssues').append(issue);
      } finally {
        geometry?.dispose();
      }
    }
    renderShapeAssessment(specimens);
    if (specimens.length) $('clusterAssessmentHeading').focus();
    if (specimens.length < 2) throw Error('At least two readable meshes are needed.');
    clusterStatus.textContent = 'Building the similarity tree…';
    await pause();
    clusterReport = {
      method: 'Average-linkage hierarchical clustering with Euclidean feature distances',
      featureOrder: ['transverseRmsToAxialSpan', 'mirrorPlaneDepthToAxialSpan',
        'widestSampledSectionToAxialSpan', 'normalizedMirrorMismatch'],
      specimens, skippedFiles,
      ...shapeDendrogram(specimens.map(specimen => specimen.features))
    };
    renderCluster(clusterReport, thumbnails);
    $('clusterResult').hidden = false;
    clusterStatus.textContent = 'Similarity tree complete · ' + specimens.length + ' of ' + files.length + ' files used.';
  } catch (error) {
    clusterStatus.textContent = 'Could not build the tree. ' + error.message;
  } finally {
    busy = false;
    updateControls();
  }
});

$('clusterExport').addEventListener('click', () => {
  if (clusterReport) downloadJSON(clusterReport, 'shell-shape-similarity.json');
});

updateControls();
