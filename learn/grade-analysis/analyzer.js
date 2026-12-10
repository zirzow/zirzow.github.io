export function parseCsv(text) {
  const rows = [];
  let row = [], value = '', quoted = false, closed = false;
  const finishField = () => {
    row.push(value);
    value = '';
    closed = false;
  };
  const finishRow = () => {
    finishField();
    if (row.some(cell => cell.trim())) rows.push(row);
    row = [];
  };
  text = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') value += char;
      else if (text[i + 1] === '"') { value += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (char === ',') finishField();
    else if (char === '\r' || char === '\n') {
      finishRow();
      if (char === '\r' && text[i + 1] === '\n') i++;
    } else if (char === '"' && !value && !closed) quoted = true;
    else if (closed && (char === ' ' || char === '\t')) continue;
    else if (char === '"' || closed) throw new Error('Check the CSV for misplaced quotation marks.');
    else value += char;
  }
  if (quoted) throw new Error('A quoted CSV field is missing its closing quote.');
  finishRow();
  if (rows.length < 2) throw new Error('The CSV needs a header row and at least one row of scores.');
  return {header:rows[0], rows:rows.slice(1)};
}

export function parsePastedColumn(text) {
  const lines = text.replace(/^\uFEFF/, '').trim().split(/\r\n|\n|\r/);
  if (lines.some(line => line.includes('\t') || line.includes(','))) {
    throw new Error('Paste one column with one score per line.');
  }
  if (/^(?:scores?|grades?|points(?: earned)?|percent(?:age)?s?|marks?)(?:\s*\(%\))?$/i.test(lines[0].trim())) lines.shift();
  if (!lines.some(line => line.trim())) throw new Error('Paste at least one score.');
  return lines.map(line => [line]);
}

export function analyze(rows, column, format, maximum) {
  if (format === 'points' && !(Number.isFinite(maximum) && maximum > 0)) {
    throw new Error('Enter a points-possible value greater than zero.');
  }
  const values = [];
  const frequencies = new Map();
  let mean = 0, sumSquares = 0, skipped = 0;
  for (const row of rows) {
    const original = row[column]?.trim() ?? '';
    const number = format === 'percent' ? original.replace(/%$/, '').trim() : original;
    const raw = /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(number) ? Number(number) : NaN;
    const percent = format === 'percent' ? raw : Number((raw / maximum * 100).toPrecision(15));
    if (!Number.isFinite(percent)) { skipped++; continue; }
    values.push(percent);
    const delta = percent - mean;
    mean += delta / values.length;
    sumSquares += delta * (percent - mean);
    frequencies.set(percent, (frequencies.get(percent) ?? 0) + 1);
  }
  if (!values.length) throw new Error('No usable scores were found in the selected column.');
  values.sort((a,b) => a-b);
  let highest = 1;
  for (const count of frequencies.values()) highest = Math.max(highest, count);
  const modes = highest > 1 ? [...frequencies].filter(([,count]) => count === highest).map(([value]) => value).sort((a,b) => a-b) : [];
  const n = values.length;
  return {values, skipped, n, mean, median:values[Math.floor(n/2)] / 2 + values[Math.floor((n-1)/2)] / 2,
    modes, deviation:n > 1 ? Math.sqrt(Math.max(0,sumSquares)/(n-1)) : null, min:values[0], max:values[n-1]};
}

export function histogram(series) {
  const highest = Math.max(100, ...series.map(item => item.max));
  const width = Math.ceil(highest / 100) * 10;
  return {width, groups:series.map(item => {
    const counts = Array(10).fill(0);
    for (const value of item.values) counts[Math.min(9, Math.floor(value / width))]++;
    return counts;
  })};
}

const byId = id => document.getElementById('grade-' + id);
const colors = ['#168779','#8762ba'];
const display = new Intl.NumberFormat('en', {maximumFractionDigits:2});
const percent = value => display.format(value) + '%';

function assignment(letter) {
  const field = byId(letter);
  return {file:field.querySelector('input[type=file]'), column:field.querySelector('.grade-column'),
    field, mode:field.querySelector('.grade-input-mode'), paste:field.querySelector('.grade-paste'), format:field.querySelector('.grade-format'), max:field.querySelector('.grade-max'),
    source:null, revision:0, name:'Assignment ' + letter.toUpperCase()};
}

function describeError(error) {
  return error instanceof Error ? error.message : 'Unable to read this CSV.';
}

function exportCsv(name, rows) {
  const quote = value => '"' + String(value ?? '').replaceAll('"','""') + '"';
  const csv = rows.map(row => row.map(quote).join(',')).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function plot(series, bins, fit) {
  const x = value => 64 + value / (bins.width * 10) * 648;
  const shares = bins.groups.map((group,i) => group.map(count => count / series[i].n * 100));
  const curves = series.map(item => {
    if (!fit || !(item.deviation > 0) || !Number.isFinite(item.deviation)) return [];
    // Approximate the expected percentage in each bin by integrating the fitted density.
    return Array.from({length:121}, (_,i) => {
      const center = bins.width * 10 * i / 120;
      const from = (center - bins.width / 2 - item.mean) / item.deviation;
      const to = (center + bins.width / 2 - item.mean) / item.deviation;
      const cdf = z => {
        const t = 1 / (1 + .2316419 * Math.abs(z));
        const tail = Math.exp(-z*z/2) / Math.sqrt(2*Math.PI) *
          t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t*1.330274429))));
        return z >= 0 ? 1-tail : tail;
      };
      return [center, Math.max(0, Math.min(100, (cdf(to)-cdf(from))*100))];
    });
  });
  const peak = Math.max(5, ...shares.flat(), ...curves.flat().map(([,share]) => share));
  const ceiling = Math.min(100, Math.ceil(peak / 5) * 5);
  const y = value => 278 - value / ceiling * 243;
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 740 336');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Histogram of score percentages. Use the histogram CSV for exact bin values.');
  function shape(tag, attrs, parent = svg, label) {
    const node = document.createElementNS(svg.namespaceURI,tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    if (label != null) node.textContent = label;
    parent.append(node);
    return node;
  }
  for (let i=0;i<=4;i++) {
    const tick = ceiling*i/4;
    shape('line',{x1:64,x2:712,y1:y(tick),y2:y(tick),class:'axis',opacity:.55});
    shape('text',{x:56,y:y(tick)+4,'text-anchor':'end'},svg,percent(tick));
  }
  for (let i=0;i<=10;i++) {
    const tick = bins.width*i;
    shape('text',{x:x(tick),y:299,'text-anchor':'middle'},svg,display.format(tick));
  }
  shape('text',{x:64,y:18},svg,'Share of scores');
  shape('text',{x:388,y:326,'text-anchor':'middle'},svg,'Assignment score (%)');
  shares.forEach((group,seriesIndex) => group.forEach((share,i) => {
    if (!share) return;
    const width = (64.8 - 6) / series.length;
    const bar = shape('rect',{x:x(i*bins.width)+3+seriesIndex*width,y:y(share),
      width:width-1,height:278-y(share),fill:colors[seriesIndex],rx:2});
    shape('title',{},bar,series[seriesIndex].name + ' · ' + display.format(i*bins.width) + '–' +
      display.format((i+1)*bins.width) + '% · ' + bins.groups[seriesIndex][i] + ' scores (' + percent(share) + ')');
  }));
  curves.forEach((points,i) => {
    if (points.length) shape('polyline',{points:points.map(([score,share]) => x(score)+','+y(share)).join(' '),
      fill:'none',stroke:colors[i],'stroke-width':3,'stroke-dasharray':'7 4'});
  });
  byId('chart').replaceChildren(svg);
  byId('legend').replaceChildren(...series.map((item,i) => {
    const li = document.createElement('li');
    const swatch = document.createElement('i');
    swatch.style.background = colors[i];
    swatch.setAttribute('aria-hidden','true');
    li.append(swatch, item.name);
    return li;
  }));
}

function setup() {
  const a = assignment('a'), b = assignment('b');
  const form = byId('form'), results = byId('results'), status = byId('status');
  const compare = byId('compare');
  const sameOption = b.mode.querySelector('[value="same"]');
  const normal = byId('normal');
  let current = [];
  let bins;

  const sourceFor = item => item === b && item.mode.value === 'same' ? a.source : item.source;
  const invalidate = () => { current = []; results.hidden = true; };

  function fillColumns(item) {
    const source = sourceFor(item);
    item.column.replaceChildren(new Option(source ? 'Choose score column' : 'Choose a file',''));
    source?.header.forEach((name,i) => item.column.add(new Option(name.trim() || 'Column ' + (i+1),String(i))));
    item.column.disabled = item.mode.value === 'paste' || !source;
    if (source?.header.length === 1) item.column.value = '0';
  }

  async function load(item) {
    const revision = ++item.revision;
    item.source = null;
    fillColumns(item);
    if (item === a && b.mode.value === 'same') fillColumns(b);
    invalidate();
    const file = item.file.files[0];
    if (!file) { status.textContent = ''; return; }
    status.textContent = 'Reading ' + item.name + '…';
    try {
      const next = parseCsv(await file.text());
      if (revision !== item.revision) return;
      item.source = next;
      fillColumns(item);
      if (item === a && b.mode.value === 'same') fillColumns(b);
      status.textContent = item.name + ' loaded. Choose its score column.';
    } catch (error) {
      if (revision === item.revision) status.textContent = describeError(error);
    }
  }

  for (const item of [a,b]) {
    item.file.addEventListener('change', () => load(item));
    item.format.addEventListener('change', () => {
      item.max.disabled = item.format.value === 'percent';
      item.max.closest('label').hidden = item.max.disabled;
    });
  }
  compare.addEventListener('change', () => {
    b.field.hidden = b.field.disabled = !compare.checked;
    invalidate();
  });
  function updateInput(item) {
    const paste = item.mode.value === 'paste';
    const ownFile = item.mode.value === 'csv';
    item.paste.disabled = item.paste.closest('label').hidden = !paste;
    item.file.disabled = item.file.closest('label').hidden = !ownFile;
    item.column.closest('label').hidden = paste;
    fillColumns(item);
  }

  a.mode.addEventListener('change', () => {
    updateInput(a);
    sameOption.disabled = a.mode.value !== 'csv';
    if (sameOption.disabled && b.mode.value === 'same') {
      b.mode.value = 'paste';
      updateInput(b);
    }
    status.textContent = '';
    invalidate();
  });
  b.mode.addEventListener('change', () => {
    updateInput(b);
    status.textContent = '';
    invalidate();
  });
  form.addEventListener('input', invalidate);
  form.addEventListener('submit', event => {
    event.preventDefault();
    invalidate();
    try {
      current = (compare.checked ? [a,b] : [a]).map(item => {
        const source = sourceFor(item);
        const paste = item.mode.value === 'paste';
        if (!paste && (!source || item.column.value === '')) throw new Error('Choose a CSV and a score column for ' + item.name + '.');
        try {
          const rows = paste ? parsePastedColumn(item.paste.value) : source.rows;
          const column = paste ? 0 : Number(item.column.value);
          return {name:item.name,...analyze(rows,column,item.format.value,item.max.valueAsNumber)};
        } catch (error) { throw new Error(item.name + ' · ' + describeError(error)); }
      });
      bins = histogram(current);
      byId('stats').replaceChildren(...current.map(item => {
        const row = document.createElement('tr');
        const cells = [item.name,item.n,item.skipped,percent(item.mean),percent(item.median),
          item.modes.length ? item.modes.map(percent).join(', ') : 'None',
          item.deviation == null ? '—' : display.format(item.deviation) + ' pp',percent(item.min),percent(item.max)];
        cells.forEach((value,i) => {
          const cell = document.createElement(i ? 'td' : 'th');
          if (!i) cell.scope = 'row';
          cell.textContent = value;
          row.append(cell);
        });
        return row;
      }));
      const difference = byId('difference');
      difference.hidden = current.length !== 2;
      if (!difference.hidden) difference.textContent = 'Difference in mean scores (B minus A) · ' +
        display.format(current[1].mean-current[0].mean) + ' percentage points. This comparison uses group distributions.';
      plot(current,bins,normal.checked);
      results.hidden = false;
      status.textContent = 'Analysis complete.';
    } catch (error) {
      status.textContent = describeError(error);
    }
  });
  normal.addEventListener('change', () => { if (current.length) plot(current,bins,normal.checked); });
  byId('summary-export').addEventListener('click', () => exportCsv('grade-summary.csv',[
    ['assignment','scores','skipped','mean_pct','median_pct','mode_pct','sample_sd_percentage_points','min_pct','max_pct'],
    ...current.map(s => [s.name,s.n,s.skipped,s.mean,s.median,s.modes.join(' | '),s.deviation,s.min,s.max])
  ]));
  byId('bins-export').addEventListener('click', () => exportCsv('grade-histogram.csv',[
    ['assignment','bin_start_pct','bin_end_pct','upper_bound_included','count','share_pct'],
    ...bins.groups.flatMap((group,i) => group.map((count,j) =>
      [current[i].name,j*bins.width,(j+1)*bins.width,j===9,count,count/current[i].n*100]))
  ]));
}

if (typeof document !== 'undefined' && byId('form')) setup();
