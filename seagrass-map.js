(() => {
  const mapNode = document.getElementById('seagrass-map');
  const slider = document.getElementById('seagrass-year');
  const note = document.getElementById('seagrass-layer-note');
  const output = document.getElementById('seagrass-year-value');
  const layers = globalThis.seagrassLayers;
  if (!globalThis.L || !layers) {
    note.textContent = 'The interactive map could not load. The original GIS archive is linked below.';
    return;
  }
  const bounds = [[26.49082644330417,-82.91450072423183],[28.261633398985786,-81.71974139635286]];
  const map = L.map(mapNode, {scrollWheelZoom:false, maxZoom:13});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom:13
  }).addTo(map);
  map.fitBounds(bounds);
  const years = Object.keys(layers).sort();
  const overlay = L.imageOverlay(layers[years.at(-1)], bounds, {opacity:.83}).addTo(map);
  const wrapper = document.getElementById('seagrass-year-buttons');
  const buttons = years.map((year, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = year;
    button.addEventListener('click', () => {
      slider.value = i;
      selectYear();
    });
    wrapper.append(button);
    return button;
  });
  function selectYear() {
    const index = Number(slider.value);
    const year = years[index];
    overlay.setUrl(layers[year]);
    slider.setAttribute('aria-valuetext', year);
    output.value = year;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const source = year === '2018' ? 'SWFWMD' : 'Florida Fish and Wildlife Conservation Commission';
    const context = index < 2 ? ' Few patches from this year are mapped in this archive within the displayed region.' : '';
    note.textContent = year + ' · ' + source + ' layer, via the CHNEP Water Atlas.' + context;
  }
  slider.max = years.length - 1;
  slider.value = slider.max;
  slider.addEventListener('input', selectYear);
  document.getElementById('seagrass-slider-controls').hidden = false;
  selectYear();
})();
