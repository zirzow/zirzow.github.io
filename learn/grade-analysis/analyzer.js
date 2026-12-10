export function parseCsv(text, separator = ',') {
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
    } else if (char === separator) finishField();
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

export function parsePastedAssignments(text, format, maximum) {
  let source;
  try {
    source = parseCsv(text, '\t');
  } catch {
    throw new Error('Paste the spreadsheet headers followed by at least one row of scores.');
  }
  const {header, rows} = source;
  if (header.length > 8) throw new Error('Paste up to eight assignment columns.');
  if (header.some(name => !name.trim()) || rows.some(row => row.length > header.length)) {
    throw new Error('Include an assignment name above every score column.');
  }
  return header.map((heading, column) => {
    const name = heading.trim();
    try {
      return {name, ...analyze(rows, column, format, maximum)};
    } catch (error) {
      throw new Error(name + ' · ' + describeError(error));
    }
  });
}

export function parsePastedColumn(text) {
  const lines = text.replace(/^\uFEFF/, '').trim().split(/\r\n|\n|\r/);
  if (lines.some(line => line.includes('\t'))) {
    throw new Error('Paste one column with one score per line.');
  }
  const name = /\p{L}/u.test(lines[0]) ? lines.shift().trim() : '';
  if (lines.some(line => line.includes(','))) {
    throw new Error('Paste one column with one score per line.');
  }
  if (!lines.some(line => line.trim())) throw new Error('Paste at least one score.');
  return {name, rows:lines.map(line => [line])};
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

export function histogram(series, count = 10) {
  const highest = Math.max(100, ...series.map(item => item.max));
  const width = Math.ceil(highest / 100) * 100 / count;
  return {width, groups:series.map(item => {
    const counts = Array(count).fill(0);
    for (const value of item.values) counts[Math.min(count - 1, Math.floor(value / width + 1e-12))]++;
    return counts;
  })};
}

const byId = id => document.getElementById('grade-' + id);
const colors = ['#168779','#8762ba','#ae551d','#2568a8','#ad3556','#647f18','#7b573c','#455164'];
const display = new Intl.NumberFormat('en', {maximumFractionDigits:2});
const percent = value => display.format(value) + '%';
const statistics = [
  {label:'Scores', key:'scores', raw:s => s.n},
  {label:'Skipped', key:'skipped', raw:s => s.skipped},
  {label:'Mean', key:'mean_pct', raw:s => s.mean, show:s => percent(s.mean)},
  {label:'Median', key:'median_pct', raw:s => s.median, show:s => percent(s.median)},
  {label:'Mode', key:'mode_pct', raw:s => s.modes.join(' | '), show:s => s.modes.map(percent).join(', ') || 'None'},
  {label:'Sample SD', key:'sample_sd_percentage_points', raw:s => s.deviation,
    show:s => s.deviation == null ? '—' : display.format(s.deviation) + ' pp'},
  {label:'Min', key:'min_pct', raw:s => s.min, show:s => percent(s.min)},
  {label:'Max', key:'max_pct', raw:s => s.max, show:s => percent(s.max)}
];
const safeCsvName = name => /^[\s\uFEFF]*[=+@-]/.test(name) ? "'" + name : name;

function assignment(field, letter) {
  return {file:field.querySelector('input[type=file]'), column:field.querySelector('.grade-column'),
    nameInput:field.querySelector('.grade-name'), mode:field.querySelector('.grade-input-mode'), paste:field.querySelector('.grade-paste'), format:field.querySelector('.grade-format'), max:field.querySelector('.grade-max'),
    source:null, revision:0, letter, name:'Assignment ' + letter.toUpperCase()};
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

const panelLetter = index => 'ABCDEFGH'[index];

function plot(series, bins, fit) {
  const count = bins.groups[0].length;
  const shares = bins.groups.map((group,i) => group.map(count => count / series[i].n * 100));
  const curves = series.map(item => {
    if (!fit || !(item.deviation > 0) || !Number.isFinite(item.deviation)) return [];
    // Approximate the expected percentage in each bin by integrating the fitted density.
    return Array.from({length:121}, (_,i) => {
      const center = bins.width * count * i / 120;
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
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  const separate = series.length >= 3;
  const height = separate ? Math.ceil(series.length / 2) * 214 + 45 : 336;
  svg.setAttribute('viewBox','0 0 740 ' + height);
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label', separate ? 'Assignment histograms with shared axes. Panels in order: ' + series.map((item, i) => panelLetter(i) + ', ' + item.name).join('; ') + '. Use the histogram CSV for exact values.' : 'Histogram of score percentages. Use the histogram CSV for exact bin values.');
  function shape(tag, attrs, parent = svg, label) {
    const node = document.createElementNS(svg.namespaceURI,tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    if (label != null) node.textContent = label;
    parent.append(node);
    return node;
  }
  function drawPanel(indices, panelIndex) {
    const offsetX = separate ? panelIndex % 2 * 370 : 0;
    const offsetY = separate ? Math.floor(panelIndex / 2) * 214 + 21 : 0;
    const panel = shape('g', {transform:'translate(' + offsetX + ',' + offsetY + ')'});
    const left = separate ? 52 : 64;
    const width = separate ? 294 : 648;
    const bottom = separate ? 171 : 278;
    const chartHeight = separate ? 132 : 243;
    const maximum = bins.width * count;
    const x = score => left + score / maximum * width;
    const y = share => bottom - share / ceiling * chartHeight;
    const tickCount = separate ? 2 : 4;
    for (let i = 0; i <= tickCount; i++) {
      const tick = ceiling * i / tickCount;
      shape('line', {x1:left, x2:left+width, y1:y(tick), y2:y(tick), class:'axis', opacity:.55}, panel);
      shape('text', {x:left-7, y:y(tick)+4, 'text-anchor':'end'}, panel, percent(tick));
    }
    const tickInterval = Math.ceil(count / (separate ? 4 : 10));
    for (let i = 0; i < count; i += tickInterval) {
      shape('text', {x:x(bins.width*i), y:bottom+20, 'text-anchor':'middle'}, panel, display.format(bins.width*i));
    }
    shape('text', {x:x(maximum), y:bottom+20, 'text-anchor':'middle'}, panel, display.format(maximum));

    if (separate) {
      const name = series[indices[0]].name;
      const letter = shape('text', {x:left, y:22}, panel, panelLetter(panelIndex));
      letter.style.fontWeight = 'bold';
      const text = shape('text', {x:left+20, y:22}, panel, name.length > 35 ? name.slice(0, 34) + '…' : name);
      shape('title', {}, text, name);
    }

    const binGap = separate ? 2 : 6;
    const barWidth = (width / count - binGap) / indices.length;
    indices.forEach((seriesIndex, position) => {
      shares[seriesIndex].forEach((share, i) => {
        if (!share) return;
        const bar = shape('rect', {x:x(i*bins.width)+binGap/2+position*barWidth, y:y(share),
          width:barWidth-Math.min(1,barWidth/4), height:bottom-y(share), fill:colors[seriesIndex], rx:2}, panel);
        shape('title', {}, bar, series[seriesIndex].name + ' · ' + display.format(i*bins.width) + '–' +
          display.format((i+1)*bins.width) + '% · ' + bins.groups[seriesIndex][i] + ' scores (' + percent(share) + ')');
      });
      const points = curves[seriesIndex];
      if (points.length) {
        shape('polyline', {points:points.map(([score,share]) => x(score)+','+y(share)).join(' '),
          fill:'none', stroke:colors[seriesIndex], 'stroke-width':separate ? 2 : 3,
          'stroke-dasharray':position === 0 ? '7 4' : '3 3'}, panel);
      }
    });
  }

  if (separate) series.forEach((_, i) => drawPanel([i], i));
  else drawPanel(series.map((_, i) => i), 0);
  shape('text', {x:separate ? 52 : 64, y:18}, svg, 'Share of scores');
  shape('text', {x:370, y:height-10, 'text-anchor':'middle'}, svg, 'Assignment score (%)');
  byId('chart').replaceChildren(svg);
  const legend = byId('legend');
  legend.hidden = separate;
  legend.replaceChildren(...series.map((item,i) => {
    const li = document.createElement('li');
    const swatch = document.createElement('i');
    swatch.style.background = colors[i];
    swatch.setAttribute('aria-hidden','true');
    li.append(swatch, item.name);
    return li;
  }));
}

function heatmap(series, bins) {
  const shares = bins.groups.map((counts, row) => counts.map(count => count / series[row].n * 100));
  const maximum = Math.ceil(Math.max(1, ...shares.flat()) / 5) * 5;
  const columns = bins.groups[0].length;
  const left = 203, top = 24, width = 512, rowHeight = 37;
  const cellWidth = width / columns;
  const bottom = top + rowHeight * series.length;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 740 ' + (bottom + 105));
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Score distribution heatmap. Assignment names by row: ' +
    series.map(item => item.name).join(', ') + '. Darker cells indicate a greater share of scores in that bin. The histogram CSV contains exact values.');

  function shape(tag, attrs, label, parent = svg) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (label != null) node.textContent = label;
    parent.append(node);
    return node;
  }

  function shade(share) {
    const t = share / maximum;
    const rgb = [237-220*t, 244-170*t, 249-141*t].map(Math.round);
    return 'rgb(' + rgb.join(',') + ')';
  }

  shares.forEach((row, i) => {
    const name = series[i].name;
    const y = top + rowHeight * i;
    const label = shape('text', {x:left-10, y:y+22, 'text-anchor':'end'},
      name.length > 25 ? name.slice(0, 24) + '…' : name);
    shape('title', {}, name + ' (n = ' + series[i].n + ')', label);
    row.forEach((share, j) => {
      const x = left + cellWidth * j;
      const cell = shape('rect', {x, y, width:cellWidth-1, height:rowHeight-2, rx:2, fill:shade(share)});
      const from = display.format(j * bins.width), to = display.format((j+1) * bins.width);
      shape('title', {}, name + ' · ' + from + '–' + to + '% · ' + percent(share) +
        ' (' + bins.groups[i][j] + ' of ' + series[i].n + ' scores)', cell);
      if (columns <= 10 && share > 0) {
        const value = shape('text', {x:x+cellWidth/2, y:y+22, 'text-anchor':'middle'}, Math.round(share) + '%');
        value.style.fill = share / maximum >= .62 ? '#fff' : '#162f41';
        value.style.pointerEvents = 'none';
      }
    });
  });
  const interval = Math.ceil(columns / 5);
  const boundaries = [...Array(columns).keys()].filter(i => i % interval === 0).concat(columns);
  for (const i of boundaries) {
    shape('text', {x:left+cellWidth*i, y:bottom+17, 'text-anchor':'middle'}, display.format(i * bins.width));
  }
  shape('text', {x:left+width/2, y:bottom+39, 'text-anchor':'middle'}, 'Assignment score (%)');

  const keyX = left + 152, keyY = bottom + 57;
  for (let i = 0; i < 32; i++) {
    shape('rect', {x:keyX+i*6, y:keyY, width:6, height:11, fill:shade(maximum*i/31)});
  }
  shape('text', {x:keyX, y:keyY+27, 'text-anchor':'start'}, '0%');
  shape('text', {x:keyX+192, y:keyY+27, 'text-anchor':'end'}, percent(maximum));
  shape('text', {x:keyX+96, y:keyY+27, 'text-anchor':'middle'}, 'Share of scores');
  byId('heatmap-chart').replaceChildren(svg);
}

export function boxSummary(values) {
  const quantile = fraction => {
    const position = (values.length - 1) * fraction;
    const lower = Math.floor(position);
    return values[lower] + (values[Math.ceil(position)] - values[lower]) * (position - lower);
  };
  const q1 = quantile(.25), median = quantile(.5), q3 = quantile(.75);
  const range = 1.5 * (q3 - q1);
  const low = values.find(value => value >= q1 - range);
  const high = values.findLast(value => value <= q3 + range);
  const outliers = [...new Set(values.filter(value => value < low || value > high))];
  return {q1, median, q3, low, high, outliers};
}

function boxPlot(series, maximum) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const description = [];
  const bottom = Math.max(263, 38 + 110 * series.length);
  svg.setAttribute('viewBox', '0 0 740 ' + (bottom + 73));
  svg.setAttribute('role', 'img');
  const x = value => 64 + 648 * (value / maximum);
  function shape(tag, attrs, label) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attrs)) if (value != null) node.setAttribute(key, value);
    if (label != null) node.textContent = label;
    svg.append(node);
  }
  for (let i = 0; i <= 5; i++) {
    const value = maximum * (i / 5);
    shape('line', {x1:x(value), x2:x(value), y1:30, y2:bottom, class:'axis', opacity:.55});
    shape('text', {x:x(value), y:bottom + 22, 'text-anchor':'middle'}, display.format(value));
  }
  shape('text', {x:388, y:bottom + 57, 'text-anchor':'middle'}, 'Assignment score (%)');
  series.forEach((item, i) => {
    const {q1, median, q3, low, high, outliers} = boxSummary(item.values);
    const y = 84 + 110 * i;
    const color = colors[i];
    const line = (x1, y1, x2, y2, stroke = color) =>
      shape('line', {x1, y1, x2, y2, stroke, 'stroke-width':2});
    shape('text', {x:64, y:y-31, textLength:item.name.length > 68 ? 648 : undefined}, item.name);
    line(x(low), y, x(high), y);
    for (const value of [low, high]) line(x(value), y-10, x(value), y+10);
    shape('rect', {x:x(q1), y:y-19, width:Math.max(1, x(q3)-x(q1)), height:38, fill:color});
    line(x(median), y-19, x(median), y+19, q1 === q3 ? color : '#fff');
    for (const value of outliers) shape('circle', {cx:x(value), cy:y, r:3.5, fill:'none', stroke:color});
    const summary = 'Q1 ' + percent(q1) + ' · Median ' + percent(median) + ' · Q3 ' + percent(q3) +
      ' · Whiskers ' + percent(low) + ' to ' + percent(high);
    shape('text', {x:64, y:y+42}, summary);
    description.push(item.name + ': ' + summary + '.');
  });
  svg.setAttribute('aria-label', 'Box-and-whisker plot. ' + description.join(' ') +
    ' Outlier scores are shown as circles.');
  byId('box-chart').replaceChildren(svg);
}

export function describeDistribution({values, n, mean, deviation, min, max}) {
  if (min === max) return 'all scores were identical';
  if (n < 8) return 'skewness was not classified because fewer than eight scores were available';
  if (!(deviation > 0) || !Number.isFinite(deviation)) return 'skewness could not be calculated';
  const cubes = values.reduce((sum, value) => sum + ((value - mean) / deviation) ** 3, 0);
  const skew = n * cubes / (n - 1) / (n - 2);
  const magnitude = Math.abs(skew);
  const label = magnitude < 0.5 ? 'showed low skewness' :
    'was ' + (magnitude < 1 ? 'moderately' : 'strongly') + (skew > 0 ? ' right-skewed' : ' left-skewed');
  return label + ' (G₁ = ' + display.format(skew) + ')';
}

function figureCaption(method, accessed, series, lettered = false) {
  const timestamp = new Intl.DateTimeFormat('en-US', {
    year:'numeric', month:'long', day:'numeric', hour:'numeric', minute:'2-digit', second:'2-digit', timeZoneName:'short'
  }).format(accessed);
  const findings = series.map((item, index) => {
    const identifier = (lettered ? 'Panel ' + panelLetter(index) + ' (' + item.name + ')' : item.name) +
      ', with n = ' + item.n + ' scores,';
    const result = describeDistribution(item);
    return /^(showed|was) /.test(result) ? identifier + ' ' + result + '.' :
      (lettered ? 'In panel ' + panelLetter(index) + ' (' + item.name + ', n = ' + item.n + '), ' :
        'For ' + item.name + ' (n = ' + item.n + '), ') + result + '.';
  });
  return [
    'Note. ' + method,
    ...(findings.length ? ['Distribution asymmetry was summarized using adjusted Fisher–Pearson skewness (G₁). ' + findings.join(' ')] : []),
    ['Zirzow, A. C. (n.d.). ', 'Grade distribution analyzer', '. Zirzow Lab. ' +
      'https://zirzowlab.org/learn/grade-analysis/'],
    'Accessed ' + timestamp + '.'
  ];
}

async function savePng(svg, series, caption, filename, figure) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !svg) throw new Error('The figure could not be saved.');
  function wrap(text, width) {
    const lines = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
      const next = line ? line + ' ' + word : word;
      if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; }
      else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }
  ctx.font = '14px system-ui, sans-serif';
  const legend = (figure.hasInternalLabels ? [] : series).map(item => wrap(item.name + ' (n = ' + item.n + ')', 650));
  const lines = caption.flatMap(line => Array.isArray(line) ? [line] : wrap(line, 680));
  ctx.font = 'italic 16px system-ui, sans-serif';
  const titleLines = wrap(figure.title, 680);
  const titleHeight = 36 + 22 * titleLines.length;
  const chartHeight = Number(svg.getAttribute('viewBox').split(' ')[3]);
  const height = titleHeight + chartHeight + 36 + 21 * (lines.length + legend.flat().length);
  canvas.width = 1480;
  canvas.height = height * 2;
  ctx.scale(2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0,0,740,height);
  ctx.fillStyle = '#162f41';
  const copy = svg.cloneNode(true);
  copy.setAttribute('width','740');
  copy.setAttribute('height',String(chartHeight));
  for (const label of copy.querySelectorAll('text')) {
    label.setAttribute('fill','#162f41');
    label.style.fontSize = '13px';
    label.style.fontFamily = 'system-ui, sans-serif';
  }
  for (const line of copy.querySelectorAll('.axis')) line.setAttribute('stroke','#8193a0');
  const chartUrl = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], {type:'image/svg+xml;charset=utf-8'}));
  try {
    const image = new Image();
    image.src = chartUrl;
    await image.decode();
    ctx.drawImage(image,0,0);
  } finally { URL.revokeObjectURL(chartUrl); }
  ctx.font = '14px system-ui, sans-serif';
  let y = chartHeight + 15;
  for (const [index, labels] of legend.entries()) {
    ctx.fillStyle = colors[index];
    ctx.fillRect(27,y-11,12,12);
    ctx.fillStyle = '#162f41';
    for (const label of labels) { ctx.fillText(label,47,y,660); y += 21; }
  }
  y += 12;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Figure ' + figure.number, 27, y);
  y += 24;
  ctx.font = 'italic 16px system-ui, sans-serif';
  for (const title of titleLines) {
    ctx.fillText(title, 27, y, 680);
    y += 22;
  }
  y += 6;
  ctx.font = '14px system-ui, sans-serif';
  for (const line of lines) {
    if (Array.isArray(line)) {
      let x = 27;
      line.forEach((part, i) => {
        ctx.font = (i === 1 ? 'italic ' : '') + '14px system-ui, sans-serif';
        ctx.fillText(part, x, y, 713 - x);
        x += ctx.measureText(part).width;
      });
    } else ctx.fillText(line, 27, y, 686);
    y += 21;
  }
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The figure could not be saved.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function setup() {
  const a = assignment(byId('a'), 'A');
  const assignments = [a];
  const form = byId('form'), results = byId('results'), status = byId('status');
  const addButton = byId('add');
  const normal = byId('normal');
  let current = [];

  let bins;
  let caption;
  let boxCaption;
  let histogramFigure;
  let boxFigure;
  let heatmapFigure;
  let heatmapCaption;
  const accessed = new Date();
  const binCount = byId('bin-count');
  const statOptions = statistics.map(stat => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = true;
    label.append(checkbox, ' ' + stat.label);
    byId('stat-options').append(label);
    return {stat, checkbox};
  });
  const selectedStats = () => statOptions.filter(({checkbox}) => checkbox.checked).map(({stat}) => stat);

  function renderStats() {
    const visible = selectedStats();
    const difference = byId('difference');
    difference.hidden = current.length !== 2 || !visible.some(stat => stat.key === 'mean_pct');
    if (!difference.hidden) difference.textContent = 'Difference in mean scores (second minus first) · ' +
      display.format(current[1].mean-current[0].mean) + ' percentage points. This comparison uses group distributions.';
    byId('stat-head').replaceChildren(...['Assignment', ...visible.map(stat => stat.label)].map(text => {
      const th = document.createElement('th');
      th.scope = 'col';
      th.textContent = text;
      return th;
    }));
    byId('stats').replaceChildren(...current.map(item => {
      const row = document.createElement('tr');
      const name = document.createElement('th');
      name.scope = 'row';
      name.textContent = item.name;
      row.append(name);
      visible.forEach(stat => {
        const cell = document.createElement('td');
        cell.textContent = stat.show ? stat.show(item) : stat.raw(item);
        row.append(cell);
      });
      return row;
    }));
  }

  function refreshPlot() {
    if (!current.length) return;
    const count = Number(binCount.value);
    bins = histogram(current, count);
    plot(current, bins, normal.checked);
    const lettered = current.length >= 3;
    const fitted = normal.checked && current.some(item => item.deviation > 0 && Number.isFinite(item.deviation));
    caption = figureCaption((lettered ? 'Panels A–' + panelLetter(current.length - 1) +
      ' show assignment score distributions on common horizontal and vertical scales. ' : '') +
      'Bars give the percentage of scores within each of ' + count + ' equal-width score bins.' +
      (fitted ? ' Dashed lines show normal distributions fitted to the observed scores for assignments with nonzero variance.' : ''),
      accessed, current, lettered);
    renderCaption('caption', histogramFigure, caption);
    heatmap(current, bins);
    heatmapCaption = figureCaption('Rows represent assignments and columns represent ' + count +
      ' equal-width score bins. Cell shading represents the percentage of scores in each assignment that fell in that bin. A single color scale applies across rows.',
      accessed, []);
    renderCaption('heatmap-caption', heatmapFigure, heatmapCaption);
  }

  function renderBoxPlot() {
    boxPlot(current, bins.width * bins.groups[0].length);
    boxCaption = figureCaption('Boxes span the middle 50% of scores. The line marks the median. Whiskers extend to the outermost scores within 1.5 times the interquartile range of the box. Circles mark outlier scores.', accessed, current);
    renderCaption('box-caption', boxFigure, boxCaption);
  }

  function renderCaption(id, figure, lines) {
    const heading = document.createElement('p');
    const label = document.createElement('strong');
    label.textContent = 'Figure ' + figure.number;
    const title = document.createElement('em');
    title.textContent = figure.title;
    heading.append(label, document.createElement('br'), title);
    byId(id).replaceChildren(heading, ...lines.map(line => {
      const p = document.createElement('p');
      if (Array.isArray(line)) {
        const title = document.createElement('cite');
        title.textContent = line[1];
        p.append(line[0], title, line[2]);
      } else p.textContent = line;
      return p;
    }));
  }

  const sourceFor = item => item.mode.value === 'same' ? a.source : item.source;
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
    if (item === a) assignments.filter(entry => entry.mode.value === 'same').forEach(fillColumns);
    invalidate();
    const file = item.file.files[0];
    if (!file) { status.textContent = ''; return; }
    status.textContent = 'Reading ' + item.name + '…';
    try {
      const next = parseCsv(await file.text());
      if (revision !== item.revision) return;
      item.source = next;
      fillColumns(item);
      if (item === a) assignments.filter(entry => entry.mode.value === 'same').forEach(fillColumns);
      status.textContent = item.name + ' loaded. Choose its score column.';
    } catch (error) {
      if (revision === item.revision) status.textContent = describeError(error);
    }
  }

  function updateInput(item) {
    const paste = item.mode.value === 'paste';
    const ownFile = item.mode.value === 'csv';
    item.paste.disabled = item.paste.closest('label').hidden = !paste;
    item.file.disabled = item.file.closest('label').hidden = !ownFile;
    item.column.closest('label').hidden = paste;
    fillColumns(item);
  }

  function bindAssignment(item) {
    item.file.addEventListener('change', () => load(item));
    item.format.addEventListener('change', () => {
      item.max.disabled = item.format.value === 'percent';
      item.max.closest('label').hidden = item.max.disabled;
    });
    item.mode.addEventListener('change', () => {
      updateInput(item);
      if (item === a) {
        const canShare = a.mode.value === 'csv';
        for (const other of assignments.slice(1)) {
          other.mode.querySelector('[value="same"]').disabled = !canShare;
          if (!canShare && other.mode.value === 'same') {
            other.mode.value = 'paste';
            updateInput(other);
          }
        }
      }
      status.textContent = '';
      invalidate();
    });
  }

  function updateCount() {
    addButton.disabled = assignments.length === 8;
    byId('count').textContent = assignments.length + ' of 8 assignments';
  }

  bindAssignment(a);
  updateCount();
  addButton.addEventListener('click', () => {
    if (assignments.length >= 8) return;
    const letter = [...'BCDEFGH'].find(candidate => assignments.every(item => item.letter !== candidate));
    const field = byId('assignment-template').content.firstElementChild.cloneNode(true);
    const item = assignment(field, letter);
    field.querySelector('legend').textContent = item.name;
    const remove = field.querySelector('.grade-remove');
    remove.setAttribute('aria-label', 'Remove ' + item.name);
    item.mode.querySelector('[value="same"]').disabled = a.mode.value !== 'csv';
    assignments.push(item);
    byId('fields').append(field);
    bindAssignment(item);
    remove.addEventListener('click', () => {
      item.revision++;
      assignments.splice(assignments.indexOf(item), 1);
      field.remove();
      updateCount();
      invalidate();
      status.textContent = '';
      addButton.focus();
    });
    updateCount();
    invalidate();
    status.textContent = '';
    item.nameInput.focus();
  });
  const entryMode = byId('entry-mode');
  const bulk = byId('bulk');
  const individual = byId('individual');
  const bulkFormat = byId('bulk-format');
  const bulkMax = byId('bulk-max');
  function updateEntryMode() {
    const useBulk = entryMode.value === 'bulk';
    bulk.hidden = bulk.disabled = !useBulk;
    individual.hidden = individual.disabled = useBulk;
    status.textContent = '';
    invalidate();
  }

  function updateBulkFormat() {
    bulkMax.disabled = bulkFormat.value === 'percent';
    bulkMax.closest('label').hidden = bulkMax.disabled;
  }

  entryMode.addEventListener('change', updateEntryMode);
  bulkFormat.addEventListener('change', updateBulkFormat);
  updateEntryMode();
  updateBulkFormat();
  form.addEventListener('input', invalidate);
  form.addEventListener('submit', event => {
    event.preventDefault();
    invalidate();
    try {
      current = entryMode.value === 'bulk'
        ? parsePastedAssignments(byId('bulk-text').value, bulkFormat.value, bulkMax.valueAsNumber)
        : analyzeIndividualAssignments();
      renderStats();
      const names = current.length <= 2 ? current.map(item => item.name).join(' and ') : current.length + ' Assignments';
      histogramFigure = {number:1, title:'Score Distribution for ' + names, hasInternalLabels:current.length >= 3};
      boxFigure = {number:2, title:'Box-and-Whisker Plot for ' + names};
      heatmapFigure = {number:3, title:'Score Distribution Heatmap for ' + names, hasInternalLabels:true};
      refreshPlot();
      renderBoxPlot();
      results.hidden = false;
      status.textContent = 'Analysis complete.';
    } catch (error) {
      status.textContent = describeError(error);
    }
  });

  function analyzeIndividualAssignments() {
    return assignments.map(item => {
      const source = sourceFor(item);
      const paste = item.mode.value === 'paste';
      if (!paste && (!source || item.column.value === '')) throw new Error('Choose a CSV and a score column for ' + item.name + '.');
      try {
        const pasted = paste ? parsePastedColumn(item.paste.value) : null;
        const rows = pasted?.rows ?? source.rows;
        const column = paste ? 0 : Number(item.column.value);
        return {name:item.nameInput.value.trim() || pasted?.name || item.name,...analyze(rows,column,item.format.value,item.max.valueAsNumber)};
      } catch (error) { throw new Error(item.name + ' · ' + describeError(error)); }
    });
  }

  normal.addEventListener('change', refreshPlot);
  binCount.addEventListener('change', refreshPlot);
  byId('stat-options').addEventListener('change', renderStats);
  async function downloadFigure(button, chart, lines, filename, figure) {
    if (!current.length) return;
    button.disabled = true;
    try {
      await savePng(byId(chart).querySelector('svg'), current, lines, filename, figure);
      status.textContent = 'Figure saved as PNG.';
    } catch (error) {
      status.textContent = describeError(error);
    } finally {
      button.disabled = false;
    }
  }
  byId('png').addEventListener('click', event => downloadFigure(event.currentTarget, 'chart', caption, 'grade-distribution.png', histogramFigure));
  byId('box-png').addEventListener('click', event => downloadFigure(event.currentTarget, 'box-chart', boxCaption, 'grade-box-plot.png', boxFigure));
  byId('heatmap-png').addEventListener('click', event =>
    downloadFigure(event.currentTarget, 'heatmap-chart', heatmapCaption, 'grade-distribution-heatmap.png', heatmapFigure));
  byId('summary-export').addEventListener('click', () => {
    const visible = selectedStats();
    exportCsv('grade-summary.csv', [
      ['assignment', ...visible.map(stat => stat.key)],
      ...current.map(item => [safeCsvName(item.name), ...visible.map(stat => stat.raw(item))])
    ]);
  });
  byId('bins-export').addEventListener('click', () => exportCsv('grade-histogram.csv',[
    ['assignment','bin_start_pct','bin_end_pct','upper_bound_included','count','share_pct'],
    ...bins.groups.flatMap((group,i) => group.map((count,j) =>
      [safeCsvName(current[i].name),j*bins.width,(j+1)*bins.width,j===group.length-1,count,count/current[i].n*100]))
  ]));
}

if (typeof document !== 'undefined' && byId('form')) setup();
