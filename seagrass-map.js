(() => {
  const get = id => document.getElementById('seagrass-' + id);
  const slider = get('year');
  const note = get('layer-note');
  const view = get('view');
  const species = get('species');
  const scientific = get('scientific-name');
  const selectedTaxon = get('selected-taxon');
  const layers = globalThis.seagrassLayers;
  const monitoring = globalThis.seagrassMonitoring;
  if (!globalThis.L || !layers) {
    note.textContent = 'The interactive map could not load. The source programs and GIS archive are linked below.';
    return;
  }

  const bounds = [[26.49082644330417, -82.91450072423183], [28.261633398985786, -81.71974139635286]];
  const map = L.map(get('map'), { scrollWheelZoom: true, maxZoom: 17 });
  const street = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    maxZoom: 17
  }).addTo(map);

  const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics and the GIS User Community',
    maxZoom: 17
  });
  get('satellite').addEventListener('change', event => {
    const enabled = event.target.checked;
    (enabled ? street : satellite).remove();
    (enabled ? satellite : street).addTo(map);
  });

  const bedYears = Object.keys(layers).sort();
  const overlay = L.imageOverlay(layers[bedYears.at(-1)], bounds, { opacity: .83 });
  const stations = L.layerGroup();
  const showLabels = get('show-labels');
  showLabels.checked = false;
  showLabels.addEventListener('change', () => {
    stations.eachLayer(marker => marker.fire(showLabels.checked ? 'showcode' : 'hidecode'));
  });
  const sites = monitoring?.sites ?? [];
  const fieldYears = [...new Set(sites.flatMap(([, , series]) => Object.keys(series)))].sort();
  const fieldBounds = sites.flatMap(([, , series]) => Object.values(series).map(([lat, lon]) => [lat, lon]));
  const selected = { observations: fieldYears.length - 1, beds: bedYears.length - 1 };
  const yearButtons = get('year-buttons');
  // Monitoring strata from the Florida DEP 2022 report (Table 5) and the 1999–2016 site map.
  const stationStrata = {
    'Estero Bay': 'EB01 EB02 EB03 EB04 EB05',
    'Gasparilla Sound': 'GAS02 GAS03 GAS04 GAS05 PIS06 PIS07',
    'Lemon Bay': 'GAS01 ICW01 ICW02 ICW03 ICW04 ICW05',
    'Lower East Charlotte Harbor': 'MC02 MC03 PIS01 PIS02 PIS03',
    'Matlacha Pass': 'MP01 MP02 MP03 MP04',
    'Myakka River': 'MYR01 MYR02 MYR03 MYR04 MYR05',
    'Peace River': 'MC08 PR01 PR02 PR03 PR04',
    'Pine Island Sound': 'PI01 PI02 PI03 PI04 PI06 PI07 PI08 PI09 PIS05',
    'San Carlos Bay': 'MP05 SC01 SC02 SC03',
    'Tidal Caloosahatchee River': 'CR01 CR02 CR02a CR02b CR03 CR04a CR04b CR05',
    'Upper West Charlotte Harbor': 'MC01 MC04 MC05 MC06 MC07'
  };
  const stationRegions = new Map(Object.entries(stationStrata)
    .flatMap(([region, codes]) => codes.split(' ').map(code => [code, region])));
  if (!fieldYears.length) {
    view.options[0].disabled = true;
    view.value = 'beds';
  }
  const commonNames = {
    'Halodule wrightii': 'Shoal grass',
    'Halophila decipiens': 'Paddle grass',
    'Halophila engelmannii': 'Star grass (Engelmann’s seagrass)',
    'Halophila sp.': 'Unidentified Halophila',
    'Ruppia maritima': 'Widgeon grass',
    'Syringodium filiforme': 'Manatee grass',
    'Thalassia testudinum': 'Turtle grass'
  };

  function scientificName(name) {
    const italic = document.createElement('i');
    italic.textContent = name.replace(/ sp\.$/, '');
    const nameParts = [italic];
    if (name.endsWith(' sp.')) nameParts.push(' sp.');
    return nameParts;
  }

  monitoring?.species.forEach((name, index) => {
    species.add(new Option(commonNames[name] ?? name, index));
    const scientificOption = new Option(name, index);
    scientificOption.classList.toggle('is-scientific', Boolean(commonNames[name]) && !name.endsWith(' sp.'));
    scientific.add(scientificOption);
  });

  const showTrends = monitoring && globalThis.createSeagrassTrends({
    get, taxa: monitoring.species, commonNames, scientificName
  });

  const comparison = sites.length ? globalThis.createSeagrassComparison({
    get, sites, taxa: monitoring.species, commonNames, stationRegions, scientificName, redrawMap: renderYear
  }) : null;

  function renderStations(year) {
    stations.clearLayers();
    let surveyed = 0;
    let scored = 0;
    sites.forEach(site => {
      const [program, station, series] = site;
      if (!series[year]) return;
      surveyed += 1;
      const [lat, lon, metrics] = series[year];
      const score = metrics.find(([id]) => id === Number(species.value));
      if (score) scored += 1;
      const mean = score?.[1] ?? 0;
      const popup = document.createElement('div');
      const heading = document.createElement('strong');
      const region = stationRegions.get(station) ?? '';
      heading.textContent = region ? region + ' · ' + station : 'Station ' + station;
      const detail = document.createElement('div');
      const taxon = monitoring.species[Number(species.value)];
      detail.append(year + ' · ' + (commonNames[taxon] ?? taxon));
      if (commonNames[taxon]) detail.append(' (', ...scientificName(taxon), ')');
      detail.append(score
        ? ' · Mean score ' + mean.toFixed(2) + ' / 5 (' + score[2] + ' records)'
        : ' · No score recorded');
      const source = document.createElement('a');
      source.href = 'https://data.florida-seacar.org/programs/details/' + program;
      source.textContent = 'SEACAR Program ' + program;
      const trendsLink = document.createElement('a');
      trendsLink.href = '#seagrass-trends';
      trendsLink.textContent = 'View station graphs';
      popup.append(heading, detail, source, document.createTextNode(' · '), trendsLink);
      const number = comparison?.numberOf(site) ?? 0;
      const marker = L.circleMarker([lat, lon], {
        radius: 6 + mean * 2,
        color: number ? '#a542cf' : score ? '#074937' : '#334155',
        weight: number ? 4 : 2,
        fillColor: mean > 0 ? '#06a76f' : '#f8fafc',
        fillOpacity: score ? .9 : 0
      }).bindPopup(popup).addTo(stations);
      if (number) {
        const badge = L.tooltip({ permanent: true, direction: 'center', className: 'seagrass-selection-number' })
          .setLatLng(marker.getLatLng()).setContent(String(number)).addTo(map);
        marker.on('remove', () => badge.remove());
      }
      const label = document.createElement('span');
      label.textContent = station;
      // Standalone permanent tooltips can be opened without adding hover behavior to the marker.
      const tooltip = L.tooltip({ permanent: true, direction: 'top', offset: [0, -5], className: 'seagrass-site-label' })
        .setLatLng(marker.getLatLng()).setContent(label);
      marker.on('showcode', () => tooltip.addTo(map));
      marker.on('hidecode remove', () => tooltip.remove());
      if (showLabels.checked) marker.fire('showcode');
      const selectStation = () => {
        if (comparison?.isActive()) {
          marker.closePopup();
          comparison.toggle(site);
        } else {
          showTrends(site, region, Number(species.value));
        }
      };
      marker.on('click', selectStation);
      const path = marker.getElement();
      if (path) {
        path.setAttribute('tabindex', '0');
        path.setAttribute('role', 'button');
        path.setAttribute('aria-label', (number ? 'Selection ' + number + ', ' : '') + heading.textContent + ', ' + detail.textContent);
        L.DomEvent.on(path, 'keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            L.DomEvent.stop(event);
            if (!comparison?.isActive()) marker.openPopup();
            selectStation();
          }
        });
      }
    });
    note.textContent = year + ' · ' + surveyed + ' surveyed stations · ' + scored + ' with a score for this selection';
  }

  const photos = globalThis.seagrassPhotos ?? {};
  const preview = get('photo-preview');
  const openPhoto = get('open-photo');
  const dialog = get('photo-dialog');

  function updatePhoto(taxon) {
    const photo = photos[taxon];
    get('photo').hidden = !photo;
    if (!photo) {
      preview.removeAttribute('src');
      return;
    }
    preview.src = photo.previewUrl ?? ('/assets/seagrass/' + photo.slug + '-preview.webp');
    openPhoto.setAttribute('aria-label', 'Enlarge photo of ' + commonNames[taxon]);
  }

  openPhoto.addEventListener('click', () => {
    const taxon = monitoring.species[Number(species.value)];
    const photo = photos[taxon];
    const full = get('photo-full');
    full.alt = commonNames[taxon] + ' (' + taxon + ')';
    full.src = photo.fullUrl ?? ('/assets/seagrass/' + photo.slug + '.webp');
    get('photo-title').replaceChildren(commonNames[taxon] + ' (', ...scientificName(taxon), ')');
    const source = document.createElement('a');
    source.href = photo.source;
    source.textContent = photo.author;
    const credit = get('photo-credit');
    credit.replaceChildren(photo.creditLabel ?? 'Photo by ', source, ' · ');
    if (photo.licenseUrl) {
      const license = document.createElement('a');
      license.href = photo.licenseUrl;
      license.textContent = photo.license;
      credit.append(license);
    } else {
      credit.append(photo.license);
    }
    if (!photo.fullUrl) credit.append(' · Resized for the web');
    dialog.showModal();
  });

  function renderYear() {
    const field = view.value === 'observations';
    const index = Number(slider.value);
    const year = (field ? fieldYears : bedYears)[index];
    selected[view.value] = index;
    slider.setAttribute('aria-valuetext', year);
    get('year-value').value = year;
    if (field) {
      const taxon = monitoring.species[Number(species.value)];
      scientific.value = species.value;
      scientific.classList.toggle('is-scientific', scientific.selectedOptions[0].classList.contains('is-scientific'));
      selectedTaxon.hidden = taxon !== 'Halophila sp.';
      selectedTaxon.replaceChildren(...(selectedTaxon.hidden ? [] : scientificName(taxon)));
      updatePhoto(taxon);
      renderStations(year);
      return;
    }
    updatePhoto(null);
    overlay.setUrl(layers[year]);
    Array.from(yearButtons.children).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const source = year === '2018' ? 'SWFWMD' : 'Florida Fish and Wildlife Conservation Commission';
    note.textContent = year + ' · ' + source + ' layer, via the CHNEP Water Atlas.';
  }

  function selectView() {
    const field = view.value === 'observations';
    if (field) comparison?.show?.();
    else comparison?.hide?.();
    get('label-option').hidden = !field;
    if (!field) get('trends').hidden = true;
    get('species-filter').style.display = field ? '' : 'none';
    yearButtons.style.display = field ? "none" : "";
    const years = field ? fieldYears : bedYears;
    slider.max = years.length - 1;
    get('year-ticks').replaceChildren(...years.map((year, index) => {
      const tick = document.createElement('span');
      tick.className = 'seagrass-tick';
      const isEndpoint = index === 0 || index === years.length - 1;
      const isMajorYear = index >= 3 && index <= years.length - 4 && Number(year) % 5 === 0;
      if (isEndpoint || isMajorYear) tick.dataset.year = year;
      return tick;
    }));
    slider.value = selected[view.value];
    if (field) {
      overlay.remove();
      stations.addTo(map);
      map.fitBounds(fieldBounds, { padding: [22, 22] });
    } else {
      stations.remove();
      overlay.addTo(map);
      map.fitBounds(bounds);
    }
    get('legend').textContent = field
      ? 'Larger green circles indicate higher mean scores. White circles indicate a recorded zero.'
      : 'Green areas show mapped seagrass beds.';
    renderYear();
  }

  bedYears.forEach((year, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = year;
    button.addEventListener('click', () => {
      slider.value = index;
      renderYear();
    });
    yearButtons.append(button);
  });
  view.addEventListener('change', selectView);
  slider.addEventListener('input', renderYear);
  species.addEventListener('change', renderYear);
  scientific.addEventListener('change', () => {
    species.value = scientific.value;
    renderYear();
  });
  get('slider-controls').hidden = false;
  selectView();
})();
