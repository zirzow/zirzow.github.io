(() => {
  const $ = id => document.getElementById(id);
  const form = $('question-form');
  const options = $('options');
  const check = $('check');
  const next = $('next');
  const feedback = $('feedback');
  const letters = ['A', 'B', 'C', 'D'];
  const definitions = {
    ACS: 'Airman Certification Standards. The FAA’s outline of the knowledge and skills assessed for a certificate or rating.',
    AGL: 'Above Ground Level. Height above the terrain directly below the aircraft.',
    AIM: 'Aeronautical Information Manual. The FAA’s guide to flight information and operating practices.',
    ATC: 'Air Traffic Control. The service that manages aircraft traffic and issues applicable airspace authorizations.',
    BR: 'Mist. In a METAR, BR indicates mist reducing visibility.',
    CFR: 'Code of Federal Regulations. Title 14 contains federal aviation regulations.',
    CTAF: 'Common Traffic Advisory Frequency. A radio frequency for local airport traffic advisories and position reports.',
    FAA: 'Federal Aviation Administration. The U.S. agency responsible for regulating civil aviation.',
    FM: 'From. In a TAF, FM introduces a new set of forecast conditions beginning at the stated UTC date and time.',
    FRIA: 'FAA-Recognized Identification Area. A defined area where eligible drone operations can take place without Remote ID equipment under specified conditions.',
    GPS: 'Global Positioning System. Satellite navigation used to determine position and support drone features such as return to home.',
    ID: 'Identification. Remote ID is the broadcast of drone identification and location information.',
    KT: 'Knots. One knot is one nautical mile per hour.',
    LAANC: 'Low Altitude Authorization and Notification Capability. An FAA system used to request drone access to eligible controlled airspace.',
    METAR: 'Meteorological Aerodrome Report. The FAA calls it an aviation routine weather report. It records observed conditions at or near an airport.',
    MSL: 'Mean Sea Level. The reference used for many charted elevations and airspace limits.',
    NOTAM: 'Notice to Airmen. An aviation notice about a time-sensitive condition, restriction, or hazard.',
    PIREP: 'Pilot Report. A report of weather or flight conditions observed by a pilot.',
    RPM: 'Revolutions Per Minute. The number of rotations a propeller or motor completes in one minute.',
    SM: 'Statute Miles. The visibility unit used in U.S. METARs and the Part 107 flight visibility rule.',
    TAF: 'Terminal Aerodrome Forecast. An aviation weather forecast for an airport and its immediate vicinity.',
    TFR: 'Temporary Flight Restriction. A time-limited restriction on flight in a defined area.',
    UA: 'Unmanned Aircraft. In a source citation, UA also identifies the FAA Remote Pilot ACS knowledge codes.',
    UAG: 'Unmanned Aircraft General – Small. The FAA test code for the initial Part 107 knowledge exam.',
    HALE: 'High-Altitude Long-Endurance.',
    MALE: 'Medium-Altitude Long-Endurance.',
    UAS: 'Unmanned Aircraft System. An unmanned aircraft and the equipment needed to operate it.',
    UTC: 'Coordinated Universal Time. The time reference used in aviation weather reports and forecasts.',
    VRB: 'Variable. In a METAR wind group, the wind direction is variable.',
    mph: 'Miles Per Hour. Here, miles are statute miles.',
    ft: 'Feet. A unit used for aircraft altitude, obstacle height, and cloud separation.',
    lb: 'Pound. A unit used for aircraft and payload weight.',
    '09012G20KT': 'METAR wind group. Wind from 090° true at 12 knots, gusting to 20 knots.',
    'BKN018': 'Broken clouds at 1,800 feet above ground level. A broken layer covers five to seven eighths of the sky.',
    'OVC040': 'Overcast clouds at 4,000 feet above ground level. Overcast covers the entire sky.',
    'VRB03KT': 'METAR wind group. Variable wind direction at 3 knots.',
    'FM071400': 'TAF change group. New forecast conditions begin on the 7th day of the month at 14:00 UTC.',
    '22015G28KT': 'METAR wind group. Wind from 220° true at 15 knots, gusting to 28 knots.'
  };
  const terms = new RegExp('\\b(' + Object.keys(definitions).sort((a, b) => b.length - a.length).join('|') + ')(s)?\\b', 'gi');
  const definition = $('acronym-definition');
  const termTitle = $('acronym-term');
  const termBody = $('acronym-body');
  let trigger;

  function closeDefinition(restoreFocus = false) {
    if (definition.matches(':popover-open')) definition.hidePopover();
    if (restoreFocus) trigger?.focus();
  }

  definition.addEventListener('beforetoggle', event => {
    if (event.newState === 'closed') trigger?.setAttribute('aria-expanded', 'false');
  });
  definition.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDefinition(true);
    }
  });
  $('acronym-close').addEventListener('click', () => closeDefinition(true));

  function glossaryText(text) {
    const fragment = document.createDocumentFragment();
    let offset = 0;
    for (const match of text.matchAll(terms)) {
      const term = Object.keys(definitions).find(key => key.toLowerCase() === match[1].toLowerCase());
      // Match uppercase abbreviations, with lowercase variants for ordinary measurement units.
      if (!term || (match[1] !== term && !(term === 'KT' && match[1] === 'kt'))) continue;
      fragment.append(text.slice(offset, match.index));
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'uag-acronym';
      button.textContent = match[0];
      button.setAttribute('aria-label', match[0] + ', show definition');
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', 'acronym-definition');
      button.addEventListener('click', () => {
        const alreadyOpen = trigger === button && definition.matches(':popover-open');
        closeDefinition();
        if (alreadyOpen) return;
        trigger = button;
        const definitionText = definitions[term];
        const separator = definitionText.indexOf('. ');
        const fullTerm = separator < 0 ? definitionText : definitionText.slice(0, separator);
        termTitle.textContent = match[0] + ' — ' + fullTerm;
        termBody.textContent = separator < 0 ? '' : definitionText.slice(separator + 2);
        definition.showPopover();
        button.setAttribute('aria-expanded', 'true');
        const rect = button.getBoundingClientRect();
        const width = definition.offsetWidth;
        const height = definition.offsetHeight;
        definition.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) + 'px';
        definition.style.top = Math.max(8, rect.bottom + 8 + height < window.innerHeight ?
          rect.bottom + 8 : rect.top - height - 8) + 'px';
        $('acronym-close').focus({ preventScroll: true });
      });
      fragment.append(button);
      offset = match.index + match[0].length;
    }
    fragment.append(text.slice(offset));
    return fragment;
  }

  for (const element of document.querySelectorAll('[data-uag-glossary]')) {
    element.replaceChildren(glossaryText(element.textContent));
  }

  let questions;
  let index = 0;
  let responses = [];
  let checked = false;

  function renderQuestion(focus) {
    const question = questions[index];
    closeDefinition();
    checked = false;
    $('position').textContent = 'Question ' + (index + 1) + ' of ' + questions.length + ' · ' + question.topic;
    $('score').textContent = responses.filter(Boolean).length + ' correct of ' + responses.length + ' answered';
    $('prompt').replaceChildren(glossaryText(question.prompt));
    $('choices').disabled = false;
    feedback.hidden = true;
    feedback.replaceChildren();
    check.hidden = false;
    check.disabled = true;
    next.hidden = true;
    next.textContent = index === questions.length - 1 ? 'See results' : 'Next question';
    options.replaceChildren(...question.options.map((text, choice) => {
      const label = document.createElement('div');
      label.className = 'uag-option';
      const radio = document.createElement('input');
      radio.type = Array.isArray(question.answer) ? 'checkbox' : 'radio';
      radio.name = 'answer';
      radio.value = String(choice);
      const caption = document.createElement('span');
      radio.setAttribute('aria-label', letters[choice] + '. ' + text);
      caption.append(glossaryText(letters[choice] + '. ' + text));
      label.addEventListener('click', event => {
        if (!checked && !event.target.closest('button, input')) radio.click();
      });
      label.append(radio, caption);
      return label;
    }));
    if (focus) $('prompt').focus();
  }

  form.addEventListener('change', () => { if (!checked) check.disabled = !options.querySelector('input:checked'); });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const chosen = Array.from(options.querySelectorAll('input:checked'), input => Number(input.value));
    if (!chosen.length || checked) return;
    const question = questions[index];
    const answers = [].concat(question.answer);
    const correct = chosen.length === answers.length && answers.every(a => chosen.includes(a));
    checked = true;
    responses.push(correct);
    $('progress').value = responses.length;
    $('score').textContent = responses.filter(Boolean).length + ' correct of ' + responses.length + ' answered';
    for (const radio of options.querySelectorAll('input')) radio.disabled = true;
    for (const a of answers) options.children[a].classList.add('is-correct');
    for (const a of chosen) if (!answers.includes(a)) options.children[a].classList.add('is-incorrect');
    feedback.classList.toggle('incorrect', !correct);
    const result = document.createElement('strong');
    result.append(glossaryText((correct ? 'Correct. ' : 'Incorrect. Correct answer: ') +
      answers.map(a => letters[a] + '. ' + question.options[a]).join(' • ')));
    const explanation = document.createElement('p');
    explanation.append(glossaryText(question.explanation));
    feedback.hidden = false;
    const citations = document.createElement('ul');
    citations.className = 'uag-citations';
    citations.setAttribute('aria-label', 'Sources for this explanation');
    for (const source of question.sources) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = source.url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = source.label;
      item.append(link);
      citations.append(item);
    }
    feedback.append(result, explanation, citations);
    check.hidden = true;
    next.hidden = false;
    next.focus();
  });

  next.addEventListener('click', () => {
    if (!checked) return;
    index++;
    if (index < questions.length) {
      renderQuestion(true);
      return;
    }
    const score = responses.filter(Boolean).length;
    const scorePercent = Math.round(score / questions.length * 100);
    const passed = score / questions.length >= .7;
    $('summary').textContent = score + ' of ' + questions.length + ' correct (' + scorePercent + '%). ' +
      (passed ? 'You reached the 70% practice benchmark.' : 'The practice benchmark is 70%.');
    const categories = new Map();
    questions.forEach(({topic}, i) => {
      const counts = categories.get(topic) ?? { total: 0, correct: 0 };
      counts.total++;
      counts.correct += Number(responses[i]);
      categories.set(topic, counts);
    });
    $('categories').replaceChildren(...Array.from(categories, ([topic, counts]) => {
      const item = document.createElement('li');
      item.textContent = topic + ': ' + counts.correct + ' of ' + counts.total;
      return item;
    }));
    $('practice').hidden = true;
    $('results').hidden = false;
    $('results-title').focus();
  });

  $('restart').addEventListener('click', () => {
    index = 0;
    responses = [];
    $('progress').value = 0;
    $('results').hidden = true;
    $('practice').hidden = false;
    renderQuestion(true);
  });

  fetch('/assets/drone-practice/questions.json?v=5').then(response => {
    if (!response.ok) throw new Error('Questions unavailable');
    return response.json();
  }).then(bank => {
    questions = new URLSearchParams(location.search).get('set') === 'aircraft' ? bank.filter(q => q.set === 'aircraft') : bank;
    $('progress').max = questions.length;
    $('load-status').hidden = true;
    $('practice').hidden = false;
    renderQuestion(false);
  }).catch(() => { $('load-status').textContent = 'The questions could not load. Reload the page to try again.'; });
})();
