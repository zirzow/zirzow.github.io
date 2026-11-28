const form = document.getElementById('accession-form');
const accessions = document.getElementById('tree-accessions');
const examples = document.getElementById('load-coi-examples');
const status = document.getElementById('tree-build-status');
const output = document.getElementById('built-tree');
const layout = document.getElementById('tree-layout');
const labelMode = document.getElementById('tree-label-mode');
const exampleNames = new Map([...document.querySelectorAll('#starter-sequences + p + div tbody tr')]
  .map(row => [row.querySelector('a').textContent.trim(), {
    scientific: row.querySelector('th').textContent.trim(),
    common: row.dataset.commonName || ''
  }]));
const exampleIds = [...document.querySelectorAll('#starter-sequences + p + div tbody tr:not([data-extra-example]) a')]
  .map(link => link.textContent.trim());
const idsPattern = /^[A-Z]{1,6}_?\d{4,}(?:\.\d+)?$/;
let result;

function parseFasta(text) {
  return text.trim().split(/^>/m).filter(Boolean).map(record => {
    const [header, ...lines] = record.trim().split(/\r?\n/);
    return {id: header.split(/\s+/)[0], header, seq: lines.join('').replace(/\s/g, '').toUpperCase()};
  });
}

function referenceAlignment(reference, sequence) {
  const width = sequence.length + 1;
  const steps = new Uint8Array((reference.length + 1) * width);
  let previous = new Int32Array(width);
  let current = new Int32Array(width);
  for (let j = 1; j < width; j++) previous[j] = -3 * j;
  for (let i = 1; i <= reference.length; i++) {
    current[0] = -3 * i;
    for (let j = 1; j < width; j++) {
      const diagonal = previous[j - 1] + (reference[i - 1] === sequence[j - 1] ? 2 : -1);
      const up = previous[j] - 3;
      const left = current[j - 1] - 3;
      current[j] = Math.max(diagonal, up, left);
      steps[i * width + j] = current[j] === diagonal ? 0 : current[j] === up ? 1 : 2;
    }
    [previous, current] = [current, previous];
  }
  const sites = Array(reference.length).fill('-');
  for (let i = reference.length, j = sequence.length; i > 0 && j > 0;) {
    const step = steps[i * width + j];
    if (!step) sites[--i] = sequence[--j];
    else if (step === 1) i--;
    else j--;
  }
  return {score: previous[sequence.length], sites};
}

function alignRecords(records) {
  const reference = records[0].seq;
  const mapped = records.map(({seq}) => {
    const forward = referenceAlignment(reference, seq);
    const reverse = referenceAlignment(reference, [...seq].reverse().map(n =>
      ({A: 'T', C: 'G', G: 'C', T: 'A'})[n] ?? 'N').join(''));
    return (forward.score >= reverse.score ? forward : reverse).sites;
  });
  const sites = [...reference].flatMap((_, i) => mapped.every(row => /^[ACGT]$/.test(row[i])) ? [i] : []);
  if (sites.length < 200) throw Error('These accessions share fewer than 200 usable aligned positions. Try overlapping COI barcode records.');
  return records.map((record, i) => ({...record, seq: sites.map(site => mapped[i][site]).join('')}));
}

function neighborJoining(records, weights) {
  let nodes = records.map(({id}) => ({label: id, length: 0}));
  const sites = records[0].seq.length;
  let d = records.map(() => new Array(records.length).fill(0));
  for (let i = 0; i < records.length; i++) {
    for (let k = i + 1; k < records.length; k++) {
      const a = records[i].seq, b = records[k].seq;
      let mismatches = 0;
      for (let site = 0; site < sites; site++) {
        if (a[site] !== b[site]) mismatches += weights ? weights[site] : 1;
      }
      d[i][k] = d[k][i] = mismatches / sites;
    }
  }
  while (nodes.length > 2) {
    const n = nodes.length;
    const sums = d.map(row => row.reduce((a, b) => a + b, 0));
    let best = Infinity, a = 0, b = 1;
    for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) {
      const score = (n - 2) * d[i][j] - sums[i] - sums[j];
      if (score < best) { best = score; a = i; b = j; }
    }
    const distance = d[a][b];
    nodes[a].length = (distance + (sums[a] - sums[b]) / (n - 2)) / 2;
    nodes[b].length = distance - nodes[a].length;
    const keep = nodes.flatMap((_, i) => i === a || i === b ? [] : [i]);
    const merged = keep.map(i => (d[a][i] + d[b][i] - distance) / 2);
    nodes = [...keep.map(i => nodes[i]), {children: [nodes[a], nodes[b]], length: 0}];
    d = [...keep.map((i, k) => [...keep.map(j => d[i][j]), merged[k]]), [...merged, 0]];
  }
  nodes.forEach(node => { node.length = d[0][1] / 2; });
  return {children: nodes, length: 0};
}

function writeNewick(node) {
  const name = node.children ? '(' + node.children.map(writeNewick).join(',') + ')' : node.label;
  return name + ':' + node.length.toFixed(8);
}

const commonNameFields = document.getElementById('tree-common-name-fields');
const customCommonNames = new Map();

function tipLabels() {
  const names = new Map([...result.names].map(([id, {scientific, common}]) => {
    common = customCommonNames.get(id) || common;
    let name = id;
    let taxon = '';
    if (labelMode.value === 'scientific') name = scientific || id;
    if (labelMode.value === 'common') name = common || scientific || id;
    if (labelMode.value === 'both') name = common && scientific
      ? scientific + ' (' + common + ')' : scientific || common || id;
    if (scientific && (labelMode.value === 'scientific' || labelMode.value === 'both' ||
        (labelMode.value === 'common' && !common))) {
      taxon = scientific.match(/^[A-Z][a-z-]+(?:\s+(?!(?:sp|spp|cf|aff|nr)\.?(?:\s|$))[a-z][a-z-]*)?/)?.[0] || '';
    }
    return [id, {name, taxon}];
  }));
  const counts = new Map();
  for (const {name} of names.values()) counts.set(name, (counts.get(name) || 0) + 1);
  for (const [id, label] of names) {
    if (counts.get(label.name) > 1) label.name += ' · ' + id;
  }
  return names;
}

const statsToggle = document.getElementById('tree-statistics');
const statsSummary = document.getElementById('tree-statistics-summary');
const bootstrapReplicates = 200;

function internalSplits(tree, records) {
  const bits = new Map(records.map(({id}, i) => [id, 1n << BigInt(i)]));
  const all = (1n << BigInt(records.length)) - 1n;
  const splits = new Map();
  function visit(node) {
    if (!node.children) return bits.get(node.label);
    const mask = node.children.reduce((combined, child) => combined | visit(child), 0n);
    const other = all ^ mask;
    if ((mask & (mask - 1n)) && (other & (other - 1n))) {
      splits.set(mask < other ? mask : other, node);
    }
    return mask;
  }
  visit(tree);
  return splits;
}

async function bootstrapSupport(tree, records) {
  const original = internalSplits(tree, records);
  const counts = new Map([...original.keys()].map(split => [split, 0]));
  if (!counts.size || records.every(record => record.seq === records[0].seq)) return new Map();
  const sites = records[0].seq.length;
  const weights = new Uint16Array(sites);
  let seed = 1701;
  for (let replicate = 0; replicate < bootstrapReplicates; replicate++) {
    weights.fill(0);
    for (let i = 0; i < sites; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      weights[Math.floor(seed / 4294967296 * sites)]++;
    }
    const splits = internalSplits(neighborJoining(records, weights), records);
    for (const split of counts.keys()) {
      if (splits.has(split)) counts.set(split, counts.get(split) + 1);
    }
    if (replicate % 10 === 9) await new Promise(resolve => setTimeout(resolve, 0));
  }
  return new Map([...original].map(([split, node]) => [node, counts.get(split)]));
}

function likelihoodFit(tree, records) {
  const bases = 'ACGT';
  const sequences = new Map(records.map(({id, seq}) => [id, seq]));
  const nodes = [];
  function index(node) {
    const children = node.children?.map(index);
    return nodes.push({children, seq: sequences.get(node.label), length: Math.max(0, node.length)}) - 1;
  }
  const root = index(tree);
  const partial = new Float64Array(nodes.length * 4);
  function score(scale) {
    const decay = nodes.map(node => Math.exp(-4 * Math.max(1e-8, node.length * scale) / 3));
    let total = 0;
    for (let site = 0; site < records[0].seq.length; site++) {
      for (const [i, node] of nodes.entries()) {
        if (!node.children) {
          const observed = bases.indexOf(node.seq[site]);
          for (let base = 0; base < 4; base++) partial[i * 4 + base] = Number(base === observed);
          continue;
        }
        partial.fill(1, i * 4, i * 4 + 4);
        for (const child of node.children) {
          const offset = child * 4;
          const average = (partial[offset] + partial[offset + 1] +
            partial[offset + 2] + partial[offset + 3]) / 4;
          for (let base = 0; base < 4; base++) {
            partial[i * 4 + base] *= average * (1 - decay[child]) + decay[child] * partial[offset + base];
          }
        }
        const offset = i * 4;
        const maximum = Math.max(partial[offset], partial[offset + 1], partial[offset + 2], partial[offset + 3]);
        if (maximum === 0) return -Infinity;
        total += Math.log(maximum);
        for (let base = 0; base < 4; base++) partial[offset + base] /= maximum;
      }
      const offset = root * 4;
      total += Math.log((partial[offset] + partial[offset + 1] +
        partial[offset + 2] + partial[offset + 3]) / 4);
    }
    return total;
  }
  // Restrict the fit to one multiplier of the nonnegative NJ branch lengths.
  let low = 0, high = 32;
  const ratio = (Math.sqrt(5) - 1) / 2;
  let a = high - ratio * (high - low), b = low + ratio * (high - low);
  let left = score(a), right = score(b);
  for (let i = 0; i < 35; i++) {
    if (left < right) {
      low = a; a = b; left = right;
      b = low + ratio * (high - low); right = score(b);
    } else {
      high = b; b = a; right = left;
      a = high - ratio * (high - low); left = score(a);
    }
  }
  const candidates = [[0, score(0)], [1, score(1)], [32, score(32)], [a, left], [b, right]];
  return candidates.reduce((best, candidate) => candidate[1] > best[1] ? candidate : best);
}

async function updateTreeStatistics() {
  if (!statsToggle || !result) return;
  const current = result;
  statsSummary.hidden = !statsToggle.checked;
  drawTree(current.tree);
  if (!statsToggle.checked) return;
  statsSummary.textContent = 'Calculating alignment statistics…';
  current.statsJob ??= (async () => {
    const support = await bootstrapSupport(current.tree, current.records);
    const fit = likelihoodFit(current.tree, current.records);
    current.statistics = {support, fit};
  })();
  try {
    await current.statsJob;
    if (result !== current || !statsToggle.checked) return;
    const {support, fit: [scale, logL]} = current.statistics;
    statsSummary.textContent = (support.size
      ? 'Bootstrap support uses ' + bootstrapReplicates + ' resampled alignments. '
      : current.records.every(record => record.seq === current.records[0].seq)
        ? 'The aligned sequences are identical, so bootstrap support is omitted. '
        : 'This tree has no internal split with at least two specimens on each side. ') +
      (Number.isFinite(logL)
        ? 'JC69 log likelihood with a fitted branch-length scale = ' + logL.toFixed(2) +
          ' (scale ' + scale.toFixed(3) + ', fixed neighbor-joining topology).'
        : 'JC69 likelihood could not be fitted.');
    drawTree(current.tree);
  } catch {
    current.statsJob = null;
    if (result === current && statsToggle.checked) statsSummary.textContent = 'Statistics could not be calculated. Toggle them off and on to retry.';
  }
}

function drawTree(root) {
  const labels = tipLabels();
  const svg = document.getElementById('built-tree-graphic');
  svg.replaceChildren();
  const circular = layout.value === 'circular';
  let count = 0, maxDepth = 0;
  const assign = (node, depth = 0) => {
    node.depth = depth;
    maxDepth = Math.max(maxDepth, depth);
    if (node.children) {
      node.children.forEach(child => assign(child, depth + Math.max(0, child.length)));
      node.first = node.children[0].first;
      node.last = node.children.at(-1).last;
    } else node.first = node.last = count++;
    node.index = (node.first + node.last) / 2;
  };
  assign(root);
  const height = circular ? 490 : Math.max(160, 60 + 32 * count);
  const labelWidth = Math.max(110, ...[...labels.values()].map(({name}) => name.length * 8)) + 16;
  const width = circular ? Math.max(740, 360 + 2 * labelWidth) : Math.max(740, 550 + labelWidth);
  svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
  const svgNode = (tag, attrs) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    svg.append(el);
    return el;
  };
  const angle = index => -.5 * Math.PI + index * 2 * Math.PI / count;
  const point = (index, depth) => circular
    ? [width / 2 + depth * Math.cos(angle(index)), 245 + depth * Math.sin(angle(index))]
    : [28 + depth, 30 + 32 * index];
  const scale = depth => depth / (maxDepth || 1) * (circular ? 165 : 510);
  const line = ([x1, y1], [x2, y2]) => svgNode('line', {x1, y1, x2, y2, stroke: '#276576', 'stroke-width': 2});
  const walk = node => {
    const radius = scale(node.depth);
    if (node.children) {
      const indexes = node.children.map(child => child.index);
      const first = indexes[0], last = indexes.at(-1);
      if (circular && radius > 0) {
        const start = point(first, radius), end = point(last, radius);
        svgNode('path', {d: 'M' + start.join(' ') + ' A' + radius + ' ' + radius + ' 0 ' +
          (angle(last) - angle(first) > Math.PI ? '1' : '0') + ' 1 ' + end.join(' '),
        fill: 'none', stroke: '#276576', 'stroke-width': 2});
      } else if (!circular) line(point(first, radius), point(last, radius));
      for (const child of node.children) {
        const from = point(child.index, radius), to = point(child.index, scale(child.depth));
        line(from, to);
        if (statsToggle?.checked) {
          const support = result.statistics?.support.get(child);
          const label = svgNode('text', {
            x: (from[0] + to[0]) / 2 + 3, y: (from[1] + to[1]) / 2 - 5,
            fill: '#153449', 'font-size': 11, 'font-family': 'system-ui',
            stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke'
          });
          label.textContent = child.length.toFixed(3) +
            (support === undefined ? '' : ' · ' + (100 * support / bootstrapReplicates).toFixed(1) + '%');
        }
        walk(child);
      }
    } else {
      const tip = point(node.index, radius);
      svgNode('circle', {cx: tip[0], cy: tip[1], r: 3, fill: '#276576'});
      const label = point(node.index, radius + (circular ? 12 : 9));
      const text = svgNode('text', {x: label[0], y: label[1] + 4, fill: '#153449', 'font-size': 14,
        'font-family': 'system-ui', 'text-anchor': circular && Math.cos(angle(node.index)) < -.01 ? 'end' : 'start'
      });
      const {name, taxon} = labels.get(node.label);
      if (taxon) {
        const scientific = document.createElementNS(text.namespaceURI, 'tspan');
        scientific.setAttribute('font-style', 'italic');
        scientific.textContent = taxon;
        text.append(scientific, name.slice(taxon.length));
      } else {
        text.textContent = name;
      }
    }
  };
  walk(root);
}

function showCommonNameFields(treeResult) {
  if (!commonNameFields) return;
  commonNameFields.replaceChildren();
  for (const [id, {scientific}] of treeResult.names) {
    const row = document.createElement('label');
    row.style.display = 'block';
    row.textContent = scientific ? scientific + ' · ' + id : id;
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 64;
    input.value = customCommonNames.get(id) || '';
    input.placeholder = 'Custom common name';
    row.append(' ', input);
    commonNameFields.append(row);
    input.addEventListener('input', () => {
      const value = input.value.trim();
      if (value) {
        customCommonNames.set(id, value);
        if (!['common', 'both'].includes(labelMode.value)) labelMode.value = 'both';
      } else {
        customCommonNames.delete(id);
      }
      drawTree(treeResult.tree);
    });
  }
}

function showTree(records) {
  result = {
    tree: neighborJoining(records),
    records,
    sites: records[0].seq.length,
    names: new Map(records.map(({id, header}) => [id, exampleNames.get(id) || {
      scientific: header.match(/^\S+\s+([A-Z][a-z-]+\s+(?:[a-z-]+\b|sp\.))/)?.[1] || '',
      common: ''
    }]))
  };
  if (records.length > 12) layout.value = 'rectangular';
  showCommonNameFields(result);
  drawTree(result.tree);
  output.hidden = false;
  if (statsToggle?.checked) void updateTreeStatistics();
  status.textContent = 'Tree ready · ' + records.length + ' accessions · ' + result.sites + ' shared COI positions.';
}

async function fetchRecords(ids, report, timeout) {
  const batchSize = 50;
  const batches = [];
  for (let offset = 0; offset < ids.length; offset += batchSize) {
    if (offset) await new Promise(resolve => setTimeout(resolve, 350));
    const query = new URLSearchParams({
      id: ids.slice(offset, offset + batchSize).join(','), db: 'nuccore', report, retmode: 'text'
    });
    const response = await fetch('https://www.ncbi.nlm.nih.gov/sviewer/viewer.fcgi?' + query,
      {signal: AbortSignal.timeout(timeout)});
    if (!response.ok) throw Error('NCBI could not retrieve these accessions.');
    batches.push(await response.text());
  }
  return batches.join('\n');
}

async function addRecordNames(treeResult) {
  try {
    const records = (await fetchRecords([...treeResult.names.keys()], 'genbank', 10000))
      .split(/^\/\/\s*$/m);
    if (result !== treeResult) return;
    for (const record of records) {
      const id = record.match(/^VERSION\s+(\S+)/m)?.[1];
      const scientific = record.match(/^  ORGANISM[ \t]+([^\r\n]+)/m)?.[1].trim();
      if (!treeResult.names.has(id) || !scientific) continue;
      const source = record.match(/^SOURCE[ \t]+([^\r\n]+)/m)?.[1].trim();
      const common = source?.startsWith(scientific + ' (') && source.endsWith(')')
        ? source.slice(scientific.length + 2, -1) : '';
      treeResult.names.set(id, {scientific, common: common || treeResult.names.get(id).common});
    }
    if (!commonNameFields?.contains(document.activeElement)) showCommonNameFields(treeResult);
    if (labelMode.value !== 'accession') drawTree(treeResult.tree);
  } catch {
    // The fallback labels stay available if NCBI metadata cannot be retrieved.
  }
}

async function build(useExamples) {
  const buttons = [...form.querySelectorAll('button')];
  buttons.forEach(button => { button.disabled = true; });
  output.hidden = true;
  result = undefined;
  status.textContent = 'Loading sequences…';
  try {
    if (useExamples) {
      const response = await fetch('/data/shell-coi-alignment.fa');
      if (!response.ok) throw Error('The example alignment could not load.');
      const records = parseFasta(await response.text()).map(record => ({
        ...record, id: record.id.split('_').at(-1)
      }));
      if (records.length !== 8 || records.some(record => !/^[ACGT]+$/.test(record.seq) || record.seq.length !== records[0].seq.length)) {
        throw Error('The example alignment is incomplete.');
      }
      showTree(records);
      void addRecordNames(result);
    } else {
      const ids = [...new Set(accessions.value.toUpperCase().split(/[\s,;]+/).filter(Boolean))];
      if (ids.length < 3 || ids.some(id => !idsPattern.test(id))) {
        throw Error('Enter at least 3 different GenBank nucleotide accession numbers.');
      }
      const records = parseFasta(await fetchRecords(ids, 'fasta', 20000));
      const byId = new Map(records.map(record => [record.id, record]));
      const ordered = ids.map(id => byId.get(id) || (!id.includes('.') && records.find(record => record.id.startsWith(id + '.'))));
      if (ordered.some(record => !record)) throw Error('One or more accessions were not returned. Check the identifiers and version numbers.');
      if (new Set(ordered.map(record => record.id)).size !== ids.length) throw Error('Choose different GenBank records rather than duplicate versions of the same record.');
      if (ordered.some(record => !/(?:\bCOI\b|\bCO1\b|\bCOX1\b|cytochrome (?:c )?oxidase subunit (?:I|1)\b)/i.test(record.header) ||
          record.seq.length < 200 || record.seq.length > 2000 || !/^[ACGTRYSWKMBDHVN]+$/.test(record.seq))) {
        throw Error('Use partial COI nucleotide records 200–2,000 bases long. Whole genomes and other genes are outside this exercise.');
      }
      status.textContent = 'Aligning COI records and building the tree…';
      await new Promise(resolve => setTimeout(resolve, 0));
      showTree(alignRecords(ordered));
      void addRecordNames(result);
    }
  } catch (error) {
    status.textContent = error.name === 'TimeoutError' || error instanceof TypeError
      ? 'The sequence service could not be reached. Try again or use the example set.' : error.message;
  } finally {
    buttons.forEach(button => { button.disabled = false; });
  }
}

statsToggle?.addEventListener('change', updateTreeStatistics);
form.addEventListener('submit', event => {event.preventDefault(); build(false);});
examples.addEventListener('click', () => {
  accessions.value = exampleIds.join('\n');
  build(true);
});
for (const control of [layout, labelMode]) {
  control.addEventListener('change', () => { if (result) drawTree(result.tree); });
}
document.getElementById('download-built-tree').addEventListener('click', () => {
  if (!result) return;
  const url = URL.createObjectURL(new Blob([writeNewick(result.tree) + ';\n'], {type: 'text/plain'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'shell-coi-tree.nwk';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
