(() => {
  const byId = id => document.getElementById(id);
  const make = (tag, value) => {
    const element = document.createElement(tag);
    if (value) element.textContent = value;
    return element;
  };
  const source = 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/remote_pilot_study_guide.pdf';
  const assets = '/assets/drone-study/';
  const dialog = byId('figure-viewer');
  const image = byId('figure-image');
  const zoom = byId('figure-zoom');
  const openActivity = window.createDroneFigureInteractions(make);
  const chaptersPanel = byId('study-chapters');
  const picker = byId('chapter-picker');
  const search = byId('study-search');
  const progress = byId('study-progress');
  const storeKey = 'zirzow-part107-study-recalled';
  let remembered = new Set();
  try { remembered = new Set(JSON.parse(localStorage.getItem(storeKey) || '[]')); } catch {}
  let figures = [];
  let active = 0;
  let opener;
  let recallTotal = 0;
  const groups = [];

  function link(url, label) {
    const anchor = make('a', label);
    anchor.href = url;
    return anchor;
  }

  function cite(page, label) {
    return link(source + '#page=' + page, label + ' · PDF page ' + page);
  }

  function figureReferences(figure) {
    const refs = [figure.sourceUrl ? link(figure.sourceUrl, figure.sourceLabel) : cite(figure.page, 'FAA-G-8082-22 (2016)')];
    if (figure.currentSource) refs.push(' · ', link(figure.currentSource.url, figure.currentSource.label));
    return refs;
  }

  function figureDate(figure) {
    return figure.edition ? 'Training excerpt · ' + figure.edition + '. Check the FAA listing for the edition in effect on your flight date.' :
      figure.historical ? 'Historical training example · 2016. Use the linked current FAA publication for flight planning.' : '';
  }

  function updateProgress() {
    progress.textContent = remembered.size + ' of ' + recallTotal + ' recall prompts marked remembered';
  }

  function recall(id, question, answer) {
    const item = make('details');
    item.className = 'study-recall';
    const header = make('summary', 'Recall: ' + question);
    const button = make('button');
    button.type = 'button';
    function sync() {
      button.textContent = remembered.has(id) ? 'Remembered ✓' : 'Mark as remembered';
      button.setAttribute('aria-pressed', String(remembered.has(id)));
    }
    sync();
    button.addEventListener('click', () => {
      if (remembered.has(id)) remembered.delete(id);
      else remembered.add(id);
      try { localStorage.setItem(storeKey, JSON.stringify([...remembered])); } catch {}
      sync();
      updateProgress();
    });
    item.append(header, make('p', answer), button);
    return item;
  }

  function applyZoom() {
    byId('figure-stage').style.width = zoom.value + '%';
  }

  function showFigure(index, button) {
    active = index;
    const figure = figures[index];
    byId('figure-title').textContent = figure.title;
    image.src = assets + figure.file;
    image.alt = figure.title;
    byId('figure-full').replaceChildren(link(image.src, 'Open the original FAA figure'));
    const citation = byId('figure-citation');
    citation.replaceChildren(...figureReferences(figure));
    byId('figure-edition').textContent = figureDate(figure);
    if (figure.id === 'figure-02') citation.append(' · ', link('https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap3_section_2.html', 'FAA AIM § 3-2 · Airspace classes'), ' · ', link('https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107/subpart-B/section-107.41', '14 CFR § 107.41'));
    byId('figure-recall').replaceChildren(recall(figure.id, figure.question, figure.answer));
    byId('figure-prev').disabled = index === 0;
    byId('figure-next').disabled = index === figures.length - 1;
    zoom.value = '100';
    applyZoom();
    byId('figure-photo').scrollTo(0, 0);
    openActivity(figure);
    if (!dialog.open) {
      opener = button;
      dialog.showModal();
      byId('figure-close').focus();
    }
  }

  byId('figure-prev').addEventListener('click', () => { if (active > 0) showFigure(active - 1); });
  byId('figure-next').addEventListener('click', () => { if (active < figures.length - 1) showFigure(active + 1); });
  byId('figure-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus());
  zoom.addEventListener('change', applyZoom);

  function thumbnail(figure, index) {
    const wrapper = make('figure');
    wrapper.id = figure.id;
    wrapper.className = 'study-figure';
    const button = make('button');
    button.type = 'button';
    const preview = make('img');
    preview.src = assets + figure.file;
    preview.alt = '';
    preview.loading = 'lazy';
    preview.width = figure.width;
    preview.height = figure.height;
    button.append(preview, make('span', figure.title));
    button.addEventListener('click', () => showFigure(index, button));
    const caption = make('figcaption');
    if (figure.edition || figure.historical) caption.append(make('p', figure.edition ? 'FAA cycle: ' + figure.edition : 'Historical FAA example · 2016'));
    caption.append(...figureReferences(figure));
    wrapper.append(button, caption);
    return wrapper;
  }

  function addGroup(chapter) {
    const section = make('section');
    section.id = 'chapter-' + chapter.id;
    section.className = 'study-chapter';
    const name = chapter.id === '0' || chapter.id.startsWith('A') ? chapter.title : chapter.id + ' · ' + chapter.title;
    section.append(make('h2', name), make('p', chapter.summary));
    if (chapter.sources) {
      const refs = make('ul');
      chapter.sources.forEach(item => {
        const row = make('li');
        row.append(link(item.url, item.label));
        refs.append(row);
      });
      const current = make('details');
      current.append(make('summary', 'Current references'), refs);
      section.append(current);
    }
    section.append(cite(chapter.page, '2016 source guide'));
    if (chapter.question) section.append(recall('chapter-' + chapter.id, chapter.question, chapter.answer));
    const gallery = make('div');
    gallery.className = 'study-figures';
    const cards = figures.flatMap((figure, i) => {
      if (figure.chapter !== chapter.id) return [];
      const card = thumbnail(figure, i);
      gallery.append(card);
      return [{ element: card, text: [figure.title, figure.question, figure.answer].join(' ').toLowerCase() }];
    });
    if (cards.length) section.append(gallery);
    chaptersPanel.append(section);
    groups.push({ section, cards, text: (name + ' ' + chapter.summary).toLowerCase() });
    if (chapter.id !== '0') picker.append(new Option(name, section.id));
  }

  search.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    let found = false;
    for (const { section, cards, text } of groups) {
      const chapterMatch = text.includes(term);
      for (const card of cards) card.element.hidden = !chapterMatch && !card.text.includes(term);
      section.hidden = !chapterMatch && cards.every(card => card.element.hidden);
      found ||= !section.hidden;
    }
    byId('study-status').textContent = found ? '' : 'No chapters or figures match your search.';
  });

  picker.addEventListener('change', () => {
    if (!picker.value) return;
    search.value = '';
    search.dispatchEvent(new Event('input'));
    document.getElementById(picker.value).scrollIntoView();
  });

  const weather = [
    ['KRSW', 'Station identifier. KRSW is Southwest Florida International Airport.'],
    ['071355Z', 'Observation on the 7th of the month at 13:55 UTC. Z indicates UTC.'],
    ['09012G20KT', 'Wind from 090° true at 12 knots, gusting to 20 knots.'],
    ['3SM', 'Reported visibility is 3 statute miles. Check visibility from your actual control station before any Part 107 flight.'],
    ['BR', 'Mist.'],
    ['BKN018', 'The broken layer at 1,800 feet AGL establishes the ceiling in this example.'],
    ['20/19', 'Temperature 20°C and dew point 19°C. The small spread means the air is close to saturation.'],
    ['A2992', 'Altimeter setting 29.92 inches of mercury.']
  ];
  const weatherButtons = weather.map(([group, meaning]) => {
    const button = make('button', group);
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => {
      weatherButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      byId('metar-result').textContent = meaning;
    });
    return button;
  });
  byId('metar-groups').append(...weatherButtons);

  fetch(assets + 'content.json?v=4').then(response => {
    if (!response.ok) throw Error('Study content unavailable');
    return response.json();
  }).then(data => {
    figures = data.figures;
    recallTotal = data.chapters.length + figures.length;
    const valid = new Set([...data.chapters.map(chapter => 'chapter-' + chapter.id), ...figures.map(figure => figure.id)]);
    remembered = new Set([...remembered].filter(id => valid.has(id)));
    for (const chapter of data.chapters) addGroup(chapter);
    addGroup({ id: '0', page: 1, title: 'Source document cover', summary: 'U.S. Department of Transportation seal from the cover of the FAA study guide.' });
    updateProgress();
    byId('study-status').textContent = '';
    byId('study-controls').hidden = false;
  }).catch(() => { byId('study-status').textContent = 'The study guide could not load. Reload the page or open the FAA PDF above.'; });
})();
