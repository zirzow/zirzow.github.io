(() => {
  const byId = id => document.getElementById(id);
  const finish = byId('finish');
  const dialog = byId('atlas-detail');
  byId('atlas-labels').addEventListener('change', event => {
    byId('atlas-view').classList.toggle('show-labels', event.target.checked);
  });
  const hotspots = [...document.querySelectorAll('[data-atlas]')];
  for (const hotspot of hotspots) {
    hotspot.addEventListener('click', () => {
      for (const button of hotspots) {
        const active = button === hotspot;
        button.setAttribute('aria-pressed', String(active));
        byId(button.getAttribute('aria-controls')).classList.toggle('is-highlighted', active);
      }
      if (matchMedia('(max-width:720px)').matches) {
        byId(hotspot.getAttribute('aria-controls')).scrollIntoView({block:'nearest'});
      }
    });
  }

  for (const term of document.querySelectorAll('[data-term]')) {
    term.addEventListener('click', () => {
      const entry = byId('term-' + term.dataset.term);
      byId('atlas-detail-title').textContent = entry.textContent;
      byId('atlas-detail-text').textContent = entry.nextElementSibling.textContent;
      dialog.showModal();
    });
  }

  const groups = ['A', 'B', 'AB', 'O'];
  const reagents = ['A', 'B', 'D'];
  const types = groups.flatMap(abo => [false, true].map(d => ({ abo, d })));
  const typeName = type => type.abo + (type.d ? '+' : '−');
  const hasAntigen = (type, antigen) => antigen === 'D' ? type.d : type.abo.includes(antigen);
  const conflicts = (unit, sample) => reagents.filter(a => hasAntigen(unit,a) && !hasAntigen(sample,a));
  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function element(tag, label, className) {
    const node = document.createElement(tag);
    node.textContent = label;
    if (className) node.className = className;
    return node;
  }
  function button(label, onClick, className = 'lab-button') {
    const node = element('button', label, className);
    node.type = 'button';
    node.addEventListener('click', onClick);
    return node;
  }
  function illustration(className, x, y) {
    const art = element('span', '', className);
    art.style.setProperty('--art-x', x + '%');
    art.style.setProperty('--art-y', y + '%');
    art.setAttribute('aria-hidden', 'true');
    return art;
  }
  function celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.hasAttribute('data-az-motion-paused')) return;
    const burst = element('div', '', 'confetti');
    burst.setAttribute('aria-hidden','true');
    for (let i = 0; i < 52; i++) {
      const bit = element('i', '');
      bit.style.setProperty('--x', (i * 31 % 100) + '%');
      bit.style.setProperty('--color', ['#8cefe7','#ff8b9d','#ffd37b'][i % 3]);
      bit.style.setProperty('--drift', (i * 17 % 200 - 100) + 'px');
      bit.style.setProperty('--duration', (1 + (i % 12) * .08) + 's');
      burst.append(bit);
    }
    document.body.append(burst);
    setTimeout(() => burst.remove(), 2100);
  }
  function well(reagent, sample, onReveal) {
    const isControl = reagent === null;
    const label = isControl ? 'Control' : 'Anti-' + reagent;
    const control = button(label, () => {
      if (control.getAttribute('aria-disabled') === 'true') return;
      control.setAttribute('aria-disabled', 'true');
      const reveal = () => {
        const positive = !isControl && hasAntigen(sample, reagent);
        const outcomeText = positive ? 'Agglutination' : 'No agglutination';
        control.dataset.result = positive ? 'clump' : 'clear';
        delete control.dataset.dispensing;
        outcome.textContent = outcomeText;
        onReveal(label + ': ' + outcomeText + '.', positive);
      };
      if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
          document.documentElement.hasAttribute('data-az-motion-paused')) {
        reveal();
        return;
      }
      control.dataset.dispensing = 'true';
      outcome.textContent = isControl ? 'Adding control…' : 'Adding reagent…';
      setTimeout(reveal, 380);
    }, 'assay');
    const disk = element('span', '', 'well');
    disk.setAttribute('aria-hidden','true');
    for (let i = 0; i < 12; i++) {
      const particle = element('i', '');
      const x = 15 + (i % 4) * 20;
      const y = 17 + Math.floor(i / 4) * 25;
      particle.style.setProperty('--x', x + '%');
      particle.style.setProperty('--y', y + '%');
      particle.style.setProperty('--dx', ((i < 6 ? 32 : 58)-x+(i%3)*4)/.12 + '%');
      particle.style.setProperty('--dy', ((i < 6 ? 34 : 52)-y+(i%4)*4)/.12 + '%');
      disk.append(particle);
    }
    const drop = element('span', '', 'reagent-drop');
    drop.setAttribute('aria-hidden', 'true');
    const outcome = element('span', isControl ? 'Run control' : 'Add reagent', 'assay-outcome');
    if (isControl) {
      control.classList.add('assay-control');
      control.setAttribute('aria-describedby', 'dispatch-control-note');
    }
    control.addEventListener('click', event => {
      if (control.getAttribute('aria-disabled') === 'true') event.stopImmediatePropagation();
    }, {capture:true});
    disk.append(drop);
    control.append(disk, outcome);
    return control;
  }

  const patientNames = ['Maya Chen', 'Leo Brooks', 'Amara Reed', 'Eli Rivera', 'Rowan Vale'];
  const patientQuips = [
    ['My crane is terrible at sitting still.', 'One wing says we’re close.', 'My crane folded under the excitement.'],
    ['The duck is my emotional support duck.', 'He’s trying to look professional.', 'He wore a hat for the occasion.'],
    ['This frog takes waiting very seriously.', 'I think he’s trying to help.', 'He insists on taking the credit.'],
    ['He wore his best bow tie.', 'Please ignore the tiny roar.', 'That was his indoor roar.'],
    ['My bat normally works nights.', 'Look who’s suddenly wide awake.', 'He dressed up for the occasion.']
  ];
  const mismatchQuips = [
    'That’s the wrong fold.',
    'The duck requests a second opinion.',
    'The frog can’t watch. I’m still looking.',
    'Well, that ruffled his bow tie.',
    'The bat would like to unsee that.'
  ];
  const dispatchStatus = byId('dispatch-status');
  const sceneFrames = { open:0, verified:1, mismatch:2, filled:3 };
  function patientArt(index, state = 'open') {
    const frame = sceneFrames[state];
    if (index === patientNames.length - 1) {
      return illustration('patient-portrait patient-portrait-rowan', frame % 2 * 100, Math.floor(frame / 2) * 100);
    }
    return illustration('patient-portrait', index / 3 * 100, frame / 3 * 100);
  }

  const dispatchFridge = byId('dispatch-fridge');
  const dispatchNext = byId('dispatch-next');
  const typingChoices = byId('dispatch-types');
  const fridge = byId('dispatch-stock');
  const typingPanel = byId('dispatch-typing');
  const bay = byId('dispatch-bay');
  const requestForm = byId('dispatch-request');
  const requestType = byId('dispatch-request-type');
  const onHand = new Map();
  const opening = byId('dispatch-opening');
  const typingScene = illustration('bench-drawing', 0, 0);
  const fridgeScene = illustration('bench-drawing', 0, 100);
  byId('dispatch-typing-scene').append(typingScene);
  byId('dispatch-fridge-scene').append(fridgeScene);
  const bagsNeeded = 3;
  const pointsPerBag = 100;
  const varietyBonus = 25;
  const wrongChoicePenalty = 25;
  const shifts = [
    ['A+', 'O−', 'AB+', 'B+', 'AB−'],
    ['B+', 'O+', 'AB+', 'A−', 'A+'],
    ['AB+', 'AB−', 'A−', 'O−', 'B+']
  ];
  let shiftIndex = -1;
  let patientIndex, patientTypes, points, typed, matchedBags;

  function showPenalty() {
    document.querySelector('.dispatch-penalty')?.remove();
    const overlay = element('div', '', 'dispatch-penalty');
    overlay.setAttribute('aria-hidden', 'true');
    const cross = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    cross.setAttribute('viewBox', '0 0 100 100');
    cross.setAttribute('preserveAspectRatio', 'none');
    for (const line of ['M5 5 L95 95', 'M95 5 L5 95']) {
      const stroke = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      stroke.setAttribute('d', line);
      stroke.setAttribute('pathLength', '1');
      cross.append(stroke);
    }
    overlay.append(cross, element('strong', '−' + wrongChoicePenalty + ' points', 'dispatch-penalty-score'));
    document.body.append(overlay);
    setTimeout(() => overlay.remove(), 1250);
  }

  function announce(text, kind = '') {
    if (kind === 'retry') {
      points -= wrongChoicePenalty;
      byId('dispatch-score').textContent = points;
      text += ' −' + wrongChoicePenalty + ' points.';
      showPenalty();
    }
    const target = typed ? fridge : typingPanel;
    if (dispatchStatus.parentElement !== target) {
      if (typed) target.insertBefore(dispatchStatus, requestForm);
      else target.insertBefore(dispatchStatus, byId('dispatch-control-note'));
    }
    dispatchStatus.textContent = text;
    dispatchStatus.dataset.kind = kind;
  }

  function startShift() {
    shiftIndex = shiftIndex < 0 ? Math.floor(Math.random() * shifts.length) : (shiftIndex + 1) % shifts.length;
    patientTypes = shifts[shiftIndex].map(name => types.find(type => typeName(type) === name));
    patientIndex = points = 0;
    finish.hidden = true;
    opening.hidden = true;
    byId('dispatch-board').hidden = false;
    openPatient();
  }

  function showPatient(state, status, focus = false) {
    const patient = byId('dispatch-patient');
    const name = element('h3', patientNames[patientIndex]);
    name.tabIndex = -1;
    const quip = state === 'mismatch' ? mismatchQuips[patientIndex]
      : patientQuips[patientIndex][state === 'filled' ? 2 : typed ? 1 : 0];
    const recovery = Math.round(matchedBags.length / bagsNeeded * 100);
    const health = element('div', '', 'dispatch-health');
    const meter = element('progress', '');
    meter.setAttribute('aria-label', 'Simulated patient health');
    meter.max = 100;
    meter.value = recovery;
    health.append(element('span', 'Patient health', 'dispatch-health-label'), meter,
      element('span', recovery + '%', 'dispatch-health-value'));
    patient.dataset.state = state;
    patient.replaceChildren(name,
      element('p', typed ? 'Patient blood type: ' + typeName(patientTypes[patientIndex]) : 'Blood type unknown', 'dispatch-patient-type'),
      health, patientArt(patientIndex, state === 'accepted' ? 'verified' : state), element('p', status, 'patient-match-status'),
      element('p', quip, 'patient-quip'));
    if (typed) {
      const tray = element('ol', '', 'dispatch-tray');
      tray.setAttribute('aria-label', 'Compatible bags ready for transfusion');
      for (let i = 0; i < bagsNeeded; i++) {
        const unit = matchedBags[i];
        const slot = element('li', unit ? typeName(unit) + ' ready' : 'Bag ' + (i + 1));
        if (unit) {
          slot.dataset.ready = 'true';
          if (state !== 'mismatch' && i === matchedBags.length - 1) slot.classList.add('dispatch-tray-arrival');
        }
        tray.append(slot);
      }
      patient.append(tray);
    }
    patient.insertBefore(dispatchNext, patient.querySelector('.patient-quip'));
    if (focus) name.focus({ preventScroll:true });
  }

  function openPatient() {
    typed = false;
    matchedBags = [];
    fridge.hidden = true;
    requestForm.hidden = true;
    typingPanel.hidden = false;
    delete bay.dataset.phase;
    typingScene.style.setProperty('--art-x', '0%');
    dispatchNext.hidden = true;
    typingChoices.hidden = true;
    byId('dispatch-control-note').hidden = true;
    dispatchFridge.replaceChildren();
    announce('');
    byId('dispatch-progress').textContent = 'Patient ' + (patientIndex + 1) + ' of ' + patientTypes.length;
    byId('dispatch-score').textContent = points;
    showPatient('open', 'Waiting for blood typing', true);
    const sample = patientTypes[patientIndex];
    let revealed = 0;
    const cardWells = [...reagents, null];
    byId('dispatch-wells').replaceChildren(...cardWells.map(reagent => well(reagent, sample, (result, positive) => {
      revealed++;
      typingScene.style.setProperty('--art-x', '100%');
      typingChoices.hidden = revealed < cardWells.length;
      if (reagent === null) byId('dispatch-control-note').hidden = false;
      const explanation = reagent === null
        ? ' The red cells stayed separate without typing antibodies.'
        : positive
          ? ' Anti-' + reagent + ' antibodies bind the matching ' + reagent + ' antigens and cross-link red cells into visible clumps.'
          : ' No detectable ' + reagent + ' antigen reacts with Anti-' + reagent + ', so the red cells remain separate.';
      announce(result + explanation + (typingChoices.hidden ? '' : ' All four wells are complete. Select the blood type.'));
    })));
    typingChoices.replaceChildren(...types.map(type => {
      const option = button(typeName(type), () => {
        if (typed) return;
        if (type !== sample) {
          announce('Try again. Read anti-A and anti-B for the ABO group and anti-D for the sign.', 'retry');
          return;
        }
        typed = true;
        for (const choice of typingChoices.querySelectorAll('button')) choice.disabled = true;
        option.setAttribute('aria-pressed', 'true');
        showPatient('verified', 'Typing confirmed. Three compatible bags needed.');
        openFridge();
        announce('Correct. ' + typeName(sample) + '. Choose the first compatible bag.', 'correct');
      });
      option.setAttribute('aria-pressed', 'false');
      return option;
    }));
  }

  function stockForPatient() {
    const patient = patientTypes[patientIndex];
    const stock = new Map(types.map(unit => [unit, 1 + Math.floor(Math.random() * 2)]));
    const compatible = types.filter(unit => !conflicts(unit, patient).length);
    const available = compatible.reduce((total, unit) => total + stock.get(unit), 0);
    const shortageCase = shiftIndex === 0 && patientIndex === 1;
    const target = bagsNeeded - Number(shortageCase);
    if (available < target) {
      const unit = shuffle(compatible)[0];
      stock.set(unit, stock.get(unit) + target - available);
    }
    return stock;
  }

  function updateStock(unit) {
    const entry = onHand.get(unit);
    entry.count.textContent = entry.remaining ? entry.remaining + ' left' : 'Out of stock';
    entry.button.setAttribute('aria-label', typeName(unit) + ' red-cell bag, ' + entry.count.textContent);
    entry.button.disabled = entry.remaining === 0;
    entry.button.hidden = entry.remaining === 0;
  }

  function needsRestock() {
    const patient = patientTypes[patientIndex];
    return matchedBags.length < bagsNeeded &&
      !types.some(unit => onHand.get(unit).remaining > 0 && !conflicts(unit, patient).length);
  }

  function openFridge() {
    typingPanel.hidden = true;
    fridge.hidden = false;
    bay.dataset.phase = 'transfusion';
    fridgeScene.style.setProperty('--art-x', '0%');
    byId('dispatch-bag-count').textContent = '0 of ' + bagsNeeded + ' bags matched';
    const supply = stockForPatient();
    onHand.clear();
    dispatchFridge.replaceChildren(...shuffle(types).map(unit => {
      const bag = button('', () => {
        const entry = onHand.get(unit);
        if (bag.disabled || matchedBags.length >= bagsNeeded) return;
        const mismatch = conflicts(unit, patientTypes[patientIndex]);
        if (mismatch.length) {
          bag.disabled = true;
          bag.dataset.result = 'mismatch';
          showPatient('mismatch', 'Try another bag');
          announce('The ' + typeName(unit) + ' bag adds ' + mismatch.join(' and ') +
            (mismatch.length === 1 ? ' antigen' : ' antigens') + '. Choose another bag.', 'retry');
          dispatchFridge.querySelector('button:not(:disabled)')?.focus({ preventScroll:true });
          return;
        }
        entry.remaining--;
        updateStock(unit);
        bag.dataset.result = 'matched';
        recordBag(unit, entry.restocked);
      }, 'lab-button dispatch-bag');
      const count = element('span', '', 'dispatch-stock-count');
      onHand.set(unit, { button:bag, count, remaining:supply.get(unit), restocked:false });
      updateStock(unit);
      bag.append(element('strong', typeName(unit)), count);
      return bag;
    }));
    requestType.replaceChildren(...types.map(unit => {
      const option = element('option', typeName(unit));
      option.value = typeName(unit);
      return option;
    }));
    requestType.selectedIndex = -1;
    byId('dispatch-stock-title').focus({ preventScroll:true });
    bay.scrollIntoView?.({ block:'nearest' });
  }

  requestForm.addEventListener('submit', event => {
    event.preventDefault();
    if (requestForm.hidden || !needsRestock()) return;
    const unit = types.find(candidate => typeName(candidate) === requestType.value);
    if (!unit) return;
    if (conflicts(unit, patientTypes[patientIndex]).length) {
      announce(typeName(unit) + ' is incompatible with the patient in this simulation. Request another type.', 'retry');
      return;
    }
    const entry = onHand.get(unit);
    entry.remaining++;
    entry.restocked = true;
    updateStock(unit);
    requestForm.hidden = true;
    announce('One ' + typeName(unit) + ' bag arrived. Select it from the fridge.');
    entry.button.focus({ preventScroll:true });
  });

  function recordBag(unit, restocked) {
    const bonus = matchedBags.length && !restocked && !matchedBags.includes(unit) ? varietyBonus : 0;
    matchedBags.push(unit);
    points += pointsPerBag + bonus;
    byId('dispatch-score').textContent = points;
    byId('dispatch-bag-count').textContent = matchedBags.length + ' of ' + bagsNeeded + ' bags matched';
    const complete = matchedBags.length === bagsNeeded;
    showPatient(complete ? 'filled' : 'accepted', complete ? 'Transfusion complete · patient stabilized'
      : typeName(unit) + ' bag ready · ' + matchedBags.length + ' of ' + bagsNeeded);
    requestForm.hidden = !needsRestock();
    const reward = '+' + pointsPerBag + ' points' + (bonus ? ' and +' + bonus + ' variety bonus' : '') + '. ';
    const nextStep = complete ? patientNames[patientIndex] + ' is stabilized in the simulation.'
      : requestForm.hidden ? 'Choose another compatible bag.' : 'Request a compatible bag to restock the fridge.';
    announce('Compatible ' + typeName(unit) + ' bag. ' + reward + nextStep, 'correct');
    celebrate();
    if (!complete) {
      if (!requestForm.hidden) requestType.focus({ preventScroll:true });
      else dispatchFridge.querySelector('button:not(:disabled)')?.focus({ preventScroll:true });
      return;
    }
    fridgeScene.style.setProperty('--art-x', '100%');
    for (const bag of dispatchFridge.querySelectorAll('button')) bag.disabled = true;
    dispatchNext.textContent = patientIndex === patientTypes.length - 1 ? 'See shift results' : 'Next patient';
    dispatchNext.hidden = false;
    dispatchNext.focus({ preventScroll:true });
  }

  function updateName() {
    byId('printed-name').textContent = byId('certificate-name').value.trim() || 'Student';
  }

  function finishShift() {window.ZLStudentComplete?.({certificate:true});
    dispatchNext.hidden = true;
    finish.hidden = false;
    const score = points.toLocaleString('en-US') + ' points';
    byId('score-summary').textContent = 'All ' + patientTypes.length + ' fictional patients stabilized. ' + score + ' earned.';
    byId('printed-score').textContent = score;
    byId('printed-date').textContent = new Intl.DateTimeFormat('en-US', { dateStyle:'long', timeStyle:'short' }).format(new Date());
    updateName();
    byId('finish-title').focus({ preventScroll:true });
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.hasAttribute('data-az-motion-paused');
    finish.scrollIntoView({ behavior:smooth ? 'smooth' : 'instant', block:'start' });
    celebrate();
  }

  byId('start-dispatch').addEventListener('click', startShift);
  for (const link of document.querySelectorAll('[data-play-dispatch]')) {
    link.addEventListener('click', () => {
      if (!opening.hidden) byId('start-dispatch').focus({ preventScroll:true });
      else byId('dispatch-patient').querySelector('h3')?.focus({ preventScroll:true });
    });
  }
  byId('replay').addEventListener('click', () => {
    startShift();
    byId('dispatch').scrollIntoView({ block:'start' });
  });
  dispatchNext.addEventListener('click', () => {
    if (dispatchNext.hidden) return;
    if (patientIndex === patientTypes.length - 1) finishShift();
    else {
      patientIndex++;
      openPatient();
    }
  });

  byId('certificate-name').addEventListener('input',updateName);
  byId('print-certificate').addEventListener('click', () => {
    updateName();
    document.body.classList.add('print-blood-certificate');
    window.print();
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('print-blood-certificate'));
})();
