window.createDroneFigureInteractions = function (make) {
  const parts = document.getElementById('figure-parts');
  const activity = document.getElementById('figure-activity');
  const atlas = document.getElementById('figure-photo');
  const stage = document.getElementById('figure-stage');
  const shapes = [
    ['A', 'High-altitude band', 'Class A generally begins at 18,000 feet MSL and continues through FL600, inclusive. FL600 is a pressure flight level, nominally 60,000 feet on the standard altimeter setting.', '18,000 ft MSL–FL600'],
    ['B', 'Largest stacked shelf', 'Class B generally extends from the surface to 10,000 feet MSL around some of the busiest airports. Its outer shelves have individually charted floors and ceilings. Part 107 flights inside Class B require prior ATC authorization.', 'Typically to 10,000 ft MSL'],
    ['C', 'Two-tier shelf', 'Class C usually has a 5-nautical-mile surface core and a 10-nautical-mile shelf. The shelf typically starts 1,200 feet above airport elevation, and the top is typically 4,000 feet above airport elevation. The sectional publishes actual limits in MSL. Part 107 flights inside Class C require prior ATC authorization.', 'Typically to +4,000 ft'],
    ['D', 'Surface column', 'Class D generally extends from the surface to 2,500 feet above airport elevation around an airport with an operating control tower. Check the charted MSL ceiling and published operating hours. Part 107 flights inside Class D require prior ATC authorization.', 'Typically to +2,500 ft'],
    ['E', 'Controlled airspace around the shelves', 'Class E can start at the surface, 700 or 1,200 feet AGL, or another published altitude. It generally extends up to but excludes 18,000 feet MSL where it underlies Class A, and also exists above FL600. Under § 107.41, prior ATC authorization is required within the lateral boundaries of a Class E surface area designated for an airport.', 'SFC / 700 / 1,200 ft AGL'],
    ['G', 'Uncontrolled area near the surface', 'Class G is uncontrolled airspace. Where it lies beneath Class E, it runs from the surface to the local Class E floor, excluding the floor itself. That floor varies by location. Part 107 operating limits and applicable restrictions still apply.', 'Below the local E floor']
  ];

  function element(tag, text, className) {
    const node = make(tag, text);
    if (className) node.className = className;
    if (tag === 'button') node.type = 'button';
    return node;
  }

  function startMatching() {
    const diagram = element('div', null, 'airspace-diagram');
    diagram.setAttribute('aria-label', 'Schematic based on FAA Figure 2-1. Airspace classes A, B, C, D, E and G.');
    const bank = element('div', null, 'airspace-bank');
    const controls = element('div', null, 'study-controls');
    const toggle = element('button', 'Hide labels and match');
    const reset = element('button', 'Clear matches');
    const note = element('p', 'Select a class on the diagram to see what it represents.');
    const status = element('p', null, 'figure-explanation');
    status.setAttribute('role', 'status');
    const completed = new Set();
    const targets = new Map();
    const tokens = new Map();
    let matching = false;
    let selected = '';

    function select(value) {
      selected = value;
      for (const [key, button] of tokens) button.setAttribute('aria-pressed', String(value === key));
      if (value) status.textContent = 'Class ' + value + ' selected. Choose a region on the diagram.';
    }

    function match(target) {
      if (!selected) {
        status.textContent = 'Choose a class label first, or drag one onto this region.';
        return;
      }
      if (selected !== target) {
        status.textContent = 'Class ' + selected + ' does not match this region. Try another.';
        return;
      }
      completed.add(target);
      render();
      const [, , meaning] = shapes.find(([key]) => key === target);
      status.textContent = completed.size + ' of ' + shapes.length + ' matched. ' +
        (completed.size === shapes.length ? 'All classes matched. ' : '') + meaning;
      select('');
    }

    for (const [value, hint, meaning, height] of shapes) {
      const target = element('button', null, 'airspace-zone airspace-' + value.toLowerCase());
      const label = element('span', 'Class ' + value);
      const altitude = element('small', height, 'airspace-altitude');
      label.append(altitude);
      target.append(label);
      target.addEventListener('click', () => {
        if (matching && !completed.has(value)) match(value);
        else status.textContent = meaning;
      });
      target.addEventListener('dragover', event => { if (matching) event.preventDefault(); });
      target.addEventListener('drop', event => {
        if (!matching) return;
        event.preventDefault();
        const dropped = event.dataTransfer.getData('text/plain');
        if (tokens.has(dropped) && !completed.has(dropped)) {
          select(dropped);
          match(value);
        }
      });
      targets.set(value, { target, hint, label, altitude, height });
      diagram.append(target);
    }

    for (const value of ['D', 'A', 'G', 'C', 'E', 'B']) {
      const token = element('button', 'Class ' + value);
      token.draggable = true;
      token.addEventListener('click', () => select(value));
      token.addEventListener('dragstart', event => {
        event.dataTransfer.setData('text/plain', value);
        event.dataTransfer.effectAllowed = 'move';
        select(value);
      });
      tokens.set(value, token);
      bank.append(token);
    }

    function render() {
      for (const [value, { target, hint, label, altitude, height }] of targets) {
        const known = !matching || completed.has(value);
        target.setAttribute('aria-label', known ? 'Class ' + value + ', ' + height : 'Match region: ' + hint);
        label.replaceChildren(known ? 'Class ' + value : '?');
        if (known) label.append(altitude);
        target.classList.toggle('matched', matching && known);
      }
      for (const [value, button] of tokens) button.disabled = completed.has(value);
      bank.hidden = !matching;
      reset.hidden = !matching;
      toggle.textContent = matching ? 'Show all labels' : 'Hide labels and match';
      note.textContent = matching ?
        'Drag a label onto its region, or select a label and then select a region. One example of each class is shown.' :
        'Select a class for its floor, ceiling, and flight rules. AGL means above ground level, MSL means mean sea level, SFC means surface, and + means above airport elevation. Heights are typical examples. Use current charts for actual limits.';
    }

    toggle.addEventListener('click', () => {
      matching = !matching;
      completed.clear();
      select('');
      status.textContent = '';
      render();
    });
    reset.addEventListener('click', () => {
      completed.clear();
      select('');
      status.textContent = 'Matches cleared.';
      render();
    });
    controls.append(toggle, reset);
    activity.append(note, controls, bank, diagram, status);
    render();
  }

  function identify(figure) {
    const status = element('section', null, 'figure-explanation');
    status.setAttribute('aria-live', 'polite');
    status.append(element('p', 'Select a numbered marker to identify that part of the figure.'));
    const markers = [];
    const outlines = [];
    function explain(part, button) {
      for (const marker of markers) marker.setAttribute('aria-pressed', String(marker === button));
      for (const { box, owner } of outlines) box.hidden = owner !== button;
      status.replaceChildren(element('strong', part.title), element('p', part.meaning));
    }
    figure.parts.forEach((part, i) => {
      const button = element('button', String(i + 1), 'figure-hotspot');
      button.style.left = part.x + '%';
      button.style.top = part.y + '%';
      button.setAttribute('aria-label', 'Identify part ' + (i + 1) + ' of ' + figure.title);
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => explain(part, button));
      if (part.outline) {
        const box = element('span', null, 'figure-hotspot-outline');
        for (const [key, value] of Object.entries(part.outline)) box.style[key] = value + '%';
        box.setAttribute('aria-hidden', 'true');
        box.hidden = true;
        outlines.push({ box, owner: button });
        stage.append(box);
      }
      markers.push(button);
      stage.append(button);
    });
    activity.append(status);
  }

  return figure => {
    activity.replaceChildren();
    for (const button of stage.querySelectorAll('.figure-hotspot, .figure-hotspot-outline')) button.remove();
    const matching = figure.id === 'figure-02';
    atlas.hidden = matching;
    document.getElementById('figure-zoom-label').hidden = matching;
    if (matching) startMatching();
    else identify(figure);
  };
};
