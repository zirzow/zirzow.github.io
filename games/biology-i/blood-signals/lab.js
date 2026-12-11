(() => {
  const byId = id => document.getElementById(id);
  const stage = byId('stage');
  const feedback = byId('feedback');
  const next = byId('continue-lab');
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
  const genotypes = {'IᴬIᴬ':'A', 'Iᴬi':'A', 'IᴮIᴮ':'B', 'Iᴮi':'B', 'IᴬIᴮ':'AB', 'ii':'O'};
  const crosses = [
    { top:['Iᴬ','i'], side:['Iᴮ','i'], cells:['IᴬIᴮ','Iᴮi','Iᴬi','ii'], ask:'O' },
    { top:['Iᴬ','Iᴮ'], side:['i','i'], cells:['Iᴬi','Iᴮi','Iᴬi','Iᴮi'], ask:'B' },
    { top:['Iᴬ','i'], side:['Iᴬ','i'], cells:['IᴬIᴬ','Iᴬi','Iᴬi','ii'], ask:'A' }
  ];
  const files = [
    {name:'The smudged label', brief:'Only the accession number is readable. Rebuild the label from the three reagent wells.'},
    {name:'The split sample', brief:'A second bench needs your result. Compare all three reactions before sending the type.'},
    {name:'The cooler delivery', brief:'A new sample just arrived at the bench. Look closely for the difference between spread-out cells and clumps.'},
    {name:'The last sample', brief:'One tube remains in the rack. Use the pattern across all three wells to close the shift.'}
  ];
  let queue, cross, caseIndex, step, checks, firstTry, done, advance;
  let streak, bestStreak, caseFirstTry;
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
  function message(text, kind = '') {
    feedback.textContent = text;
    feedback.dataset.kind = kind;
  }
  function illustration(className, x, y) {
    const art = element('span', '', className);
    art.style.setProperty('--art-x', x + '%');
    art.style.setProperty('--art-y', y + '%');
    art.setAttribute('aria-hidden', 'true');
    return art;
  }
  function beginStage(title, prompt, panels = [0, 1]) {
    stage.replaceChildren();
    stage.classList.remove('stage-enter');
    void stage.offsetWidth;
    stage.classList.add('stage-enter');
    const heading = element('h3', title);
    heading.tabIndex = -1;
    const scene = element('div', '', 'bench-scene');
    const copy = element('div', '');
    const drawings = element('div', '', 'bench-drawings');
    copy.append(heading, element('p', prompt));
    drawings.append(...panels.map(panel =>
      illustration('bench-drawing', panel % 2 * 100, Math.floor(panel / 2) * 100)));
    scene.append(copy, drawings);
    stage.append(scene);
    heading.focus();
    next.hidden = true;
    next.textContent = 'Continue';
    advance = null;
    message('');
  }
  function choiceQuestion(options, evaluate, onAdvance) {
    const grid = element('div', '', 'choice-grid');
    let attempts = 0;
    let solved = false;
    for (const item of options) {
      const option = button(item.label, () => {
        if (solved) return;
        attempts++;
        const result = evaluate(item.value);
        if (!result.correct) {
          streak = 0;
          updateScore();
          option.classList.add('choice-retry');
          message('Try again. ' + result.explanation, 'retry');
          return;
        }
        solved = true;
        checks++;
        if (attempts === 1) {
          firstTry++;
          streak++;
          bestStreak = Math.max(streak, bestStreak);
        }
        updateScore();
        const prefix = attempts === 1 && streak >= 2 ? streak + ' in a row! ' : 'Correct. ';
        message(prefix + result.explanation, 'correct');
        option.setAttribute('aria-pressed','true');
        for (const candidate of grid.querySelectorAll('button')) {
          candidate.setAttribute('aria-disabled','true');
        }
        advance = onAdvance;
        next.hidden = false;
      });
      option.setAttribute('aria-pressed','false');
      grid.append(option);
    }
    return grid;
  }
  const optionsFor = values => values.map(value => ({ label:value, value }));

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
  function progress(label) {
    byId('case-progress').textContent = label;
    byId('progress').value = done;
  }

  function updateScore() {
    byId('shift-solves').textContent = firstTry;
    byId('shift-streak').textContent = streak;
    byId('shift-best').textContent = bestStreak;
  }

  function renderFiles(list, completed = false) {
    list.replaceChildren(...files.map((file, index) => {
      const solved = completed || index < caseIndex;
      const active = !completed && index === caseIndex;
      const card = element('li', '', 'case-file');
      card.dataset.state = solved ? 'solved' : active ? 'active' : 'pending';
      if (active) card.setAttribute('aria-current', 'step');
      card.append(element('span', 'Case ' + (index + 1)), element('strong', solved ? typeName(queue[index]) : file.name));
      if (solved) card.append(element('span', 'Closed', 'case-stamp'));
      return card;
    }));
  }

  function well(reagent, sample, onReveal) {
    const control = button('Anti-' + reagent, () => {
      const positive = hasAntigen(sample, reagent);
      const outcomeText = positive ? 'Agglutination' : 'No agglutination';
      control.dataset.result = positive ? 'clump' : 'clear';
      outcome.textContent = outcomeText;
      control.setAttribute('aria-disabled','true');
      message('Anti-' + reagent + ' result. ' + outcomeText + '.');
      onReveal();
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
    const outcome = element('span', 'Add reagent', 'assay-outcome');
    control.addEventListener('click', event => {
      if (control.getAttribute('aria-disabled') === 'true') event.stopImmediatePropagation();
    }, {capture:true});
    control.append(drop, disk, outcome);
    return control;
  }

  function caseBench() {
    const sample = queue[caseIndex];
    progress('Case ' + (caseIndex + 1) + ' of ' + queue.length);
    if (step === 0) {
      const file = files[caseIndex];
      renderFiles(byId('case-files'));
      caseFirstTry = firstTry;
      beginStage(file.name, file.brief + ' Clumping means the matching antigen was detected.');
      const assayCount = element('p', '0 of 3 reagent tests run', 'assay-count');
      const wells = element('div', '', 'assays');
      const choices = choiceQuestion(types.map(type => ({ label:typeName(type), value:type })), type => ({
        correct:type === sample,
        explanation:type === sample
          ? 'The three reactions support ' + typeName(sample) + '. Anti-D indicates whether the D antigen was detected.'
          : 'Match the ABO letters to clumping in anti-A and anti-B, then use anti-D for the sign.'
      }), () => { step++; caseBench(); });
      choices.hidden = true;
      let revealed = 0;
      for (const reagent of reagents) wells.append(well(reagent,sample,() => {
        revealed++;
        assayCount.textContent = revealed + ' of 3 reagent tests run';
        if (revealed === reagents.length) {
          choices.hidden = false;
          message(feedback.textContent + ' All results are in. Choose the blood type.');
        }
      }));
      stage.append(wells, assayCount, choices);
      return;
    }
    if (step === 1) {
      beginStage('Connect phenotype and genotype', 'Which listed ABO genotype could produce the type ' + sample.abo + ' phenotype?', [0, 3]);
      const possible = Object.keys(genotypes).filter(g => genotypes[g] === sample.abo);
      const distractors = shuffle(Object.keys(genotypes).filter(g => genotypes[g] !== sample.abo)).slice(0,3);
      stage.append(choiceQuestion(optionsFor(shuffle([possible[0], ...distractors])), genotype => ({
        correct:genotypes[genotype] === sample.abo,
        explanation:genotypes[genotype] === sample.abo
          ? 'Possible ABO genotype' + (possible.length > 1 ? 's are ' : ' is ') + possible.join(' or ') + '.'
          : genotype + ' produces type ' + genotypes[genotype] + ' in this model.'
      }), () => { step++; caseBench(); }));
      return;
    }
    beginStage('Check the red-cell inventory', 'Choose a donor unit compatible with the ' + typeName(sample) + ' sample under this simplified ABO/RhD model.', [1, 2]);
    const match = shuffle(types.filter(unit => conflicts(unit,sample).length === 0))[0];
    const distractors = shuffle(types.filter(unit => conflicts(unit,sample).length > 0)).slice(0,3);
    const selection = distractors.length ? shuffle([match, ...distractors]) : shuffle(types).slice(0,4);
    stage.append(choiceQuestion(selection.map(unit => ({label:typeName(unit) + ' red cells',value:unit})), unit => {
      const blockers = conflicts(unit,sample);
      return {correct:!blockers.length, explanation:blockers.length
        ? 'This unit introduces ' + blockers.join(' and ') + '. The teaching model excludes this mismatch.'
        : typeName(unit) + ' introduces no A, B, or D mismatch in this model. Other antibodies and clinical testing still matter.'};
    }, () => closeCase(sample)));
  }

  function closeCase(sample) {
    const file = files[caseIndex];
    done++;
    caseIndex++;
    step = 0;
    renderFiles(byId('case-files'));
    progress('Case ' + caseIndex + ' closed');
    beginStage(file.name + ' · case closed', 'Sample identified as ' + typeName(sample) + '. You solved ' + (firstTry - caseFirstTry) + ' of 3 checks on the first try.', [2, 3]);
    if (firstTry - caseFirstTry === 3) {
      stage.append(element('p', 'Perfect case', 'perfect-case'));
    }
    next.textContent = caseIndex === queue.length ? 'Open inheritance challenge' : 'Open next case';
    advance = caseIndex === queue.length ? inheritance : caseBench;
    next.hidden = false;
  }

  function inheritance() {
    progress('Inheritance challenge');
    beginStage('Build a Punnett square', 'Reveal the four cells. Each combines one allele from each parent in this simplified ABO cross.', [0, 3]);
    const table = element('table','');
    table.append(element('caption', 'ABO alleles from two parents'));
    const header = table.createTHead().insertRow();
    header.append(element('th','Alleles'));
    for (const allele of cross.top) {
      const th = element('th',allele); th.scope = 'col'; header.append(th);
    }
    const tbody = table.createTBody();
    const chance = cross.cells.filter(g => genotypes[g] === cross.ask).length * 25;
    const question = element('div','');
    question.hidden = true;
    question.append(element('p', 'What is the chance that a child in this cross has type ' + cross.ask + '?'));
    question.append(choiceQuestion([0,25,50,75,100].map(percent => ({label:percent + '%',value:percent})), percent => ({
      correct:percent === chance,
      explanation:percent === chance ? chance / 25 + ' out of four equally likely cells show that phenotype.' : 'Count cells labeled type ' + cross.ask + ' and divide by four.'
    }), () => { done++; finalCheck(); }));
    let revealed = 0;
    for (const [row, allele] of cross.side.entries()) {
      const tr = tbody.insertRow();
      const th = element('th',allele); th.scope = 'row'; tr.append(th);
      for (const col of [0,1]) {
        const genotype = cross.cells[row * 2 + col];
        const reveal = button('Reveal', () => {
          if (reveal.getAttribute('aria-disabled') === 'true') return;
          reveal.textContent = genotype + ' · type ' + genotypes[genotype];
          reveal.removeAttribute('aria-label');
          reveal.setAttribute('aria-disabled','true');
          if (++revealed === 4) question.hidden = false;
        });
        reveal.setAttribute('aria-label','Reveal combination for ' + allele + ' and ' + cross.top[col]);
        tr.insertCell().append(reveal);
      }
    }
    const tableWrap = element('div','','table-wrap');
    tableWrap.append(table);
    stage.append(tableWrap,question);
  }

  function finalCheck() {
    progress('Final knowledge check');
    beginStage('One last distinction', 'What does a D-negative typing result tell you about anti-D in the sample’s plasma?', [1, 3]);
    const answers = [
      'Anti-D must already be present.',
      'The D antigen was not detected. Anti-D may develop after exposure.',
      'Anti-D can only occur in people with group O.'
    ];
    stage.append(choiceQuestion(optionsFor(answers), answer => ({
      correct:answer === answers[1],
      explanation:answer === answers[1]
        ? 'The typing well tests for D antigen on red cells. A separate antibody screen examines plasma.'
        : 'A red-cell antigen test does not by itself establish whether the corresponding antibody is in plasma.'
    }), () => {
      done++;
      finishRun();
    }));
  }

  function startRun() {
    const dSigns = shuffle([true,true,false,false]);
    queue = shuffle(groups).map((abo,index) => types.find(type => type.abo === abo && type.d === dSigns[index]));
    cross = shuffle(crosses)[0];
    caseIndex = step = checks = firstTry = done = streak = bestStreak = 0;
    updateScore();
    byId('start-lab').hidden = true;
    byId('mission-intro').hidden = true;
    byId('run').hidden = false;
    finish.hidden = true;
    caseBench();
  }
  function updateName() {
    byId('printed-name').textContent = byId('certificate-name').value.trim() || 'Student';
  }
  function finishRun() {
    progress('All checkpoints complete');
    byId('run').hidden = true;
    finish.hidden = false;
    const score = firstTry + ' of ' + checks + ' correct on the first try';
    byId('score-summary').textContent = 'Four cases, one inheritance cross, and the final check completed. ' + score + '. Best streak: ' + bestStreak + '.';
    renderFiles(byId('finished-files'), true);
    byId('printed-score').textContent = score;
    byId('printed-date').textContent = new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeStyle:'short'}).format(new Date());
    updateName();
    byId('finish-title').focus();
    celebrate();
  }
  const dispatchPuzzles = [
    { requests: ['A+', 'O−', 'AB+', 'B+', 'AB−'], units: ['O−', 'A−', 'B−', 'B+', 'AB−', 'A+', 'O+'] },
    { requests: ['B+', 'O+', 'AB+', 'A−', 'A+'], units: ['O+', 'B−', 'A+', 'A−', 'AB−', 'AB+', 'B+'] },
    { requests: ['AB+', 'AB−', 'A−', 'O−', 'B+'], units: ['A−', 'B−', 'AB+', 'O−', 'B+', 'A+', 'O+'] }
  ];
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
  function patientArt(index, state = 'open') {
    if (index === patientNames.length - 1) {
      const rowanFrames = { open:0, verified:1, mismatch:2, filled:3 };
      const frame = rowanFrames[state];
      return illustration('patient-portrait patient-portrait-rowan', frame % 2 * 100, Math.floor(frame / 2) * 100);
    }
    const row = state === 'filled' ? 2 : state === 'mismatch' ? 1 : 0;
    return illustration('patient-portrait', index / 3 * 100, row * 50);
  }

  function galleryGroup(name, images) {
    const group = element('div', '', 'art-gallery-group');
    const grid = element('div', '', 'art-gallery-grid');
    for (const [caption, art] of images) {
      const figure = element('figure', '');
      figure.append(art, element('figcaption', caption));
      grid.append(figure);
    }
    group.append(element('h3', name), grid);
    return group;
  }

  const gallery = byId('dispatch-art-gallery');
  for (const [index, name] of patientNames.entries()) {
    const states = [['Waiting', 'open'], ['Wrong bag', 'mismatch'], ['Transfusion underway', 'filled']];
    if (index === patientNames.length - 1) states.splice(1, 0, ['Match confirmed', 'verified']);
    gallery.append(galleryGroup(name, states.map(([label, state]) => [label, patientArt(index, state)])));
  }
  gallery.append(galleryGroup('The lab duck',
    ['Inspecting a mystery sample', 'Watching the reagent wells', 'Checking the fridge', 'Celebrating the shift']
      .map((label, i) => [label, illustration('bench-drawing', i % 2 * 100, Math.floor(i / 2) * 100)])));

  const cast = byId('dispatch-cast');
  cast.append(...patientNames.map((name, index) => {
    const card = element('div', '', 'patient-cast-card');
    card.append(patientArt(index), element('strong', name),
      element('span', patientQuips[index][0], 'patient-quip'));
    return card;
  }));
  let dispatchIndex = -1;
  let dispatchUnits, dispatchRequests, assignments, selectedUnit, dispatched;
  const dispatchPointsPerMatch = 100;

  function startDispatch() {
    dispatchIndex = dispatchIndex < 0
      ? Math.floor(Math.random() * dispatchPuzzles.length)
      : (dispatchIndex + 1) % dispatchPuzzles.length;
    const puzzle = dispatchPuzzles[dispatchIndex];
    const getType = name => types.find(type => typeName(type) === name);
    dispatchUnits = shuffle(puzzle.units).map(getType);
    dispatchRequests = puzzle.requests.map(getType);
    assignments = dispatchRequests.map(() => null);
    selectedUnit = null;
    dispatched = false;
    cast.hidden = true;
    byId('start-dispatch').hidden = true;
    byId('dispatch-board').hidden = false;
    dispatchStatus.textContent = 'Pick a unit from the fridge to start.';
    dispatchStatus.dataset.kind = '';
    renderDispatch();
    byId('dispatch-fridge').querySelector('button').focus();
  }

  function mismatchReason(unit, request) {
    const mismatch = conflicts(unit, request);
    return mismatch.length
      ? 'adds ' + mismatch.join(' and ') + (mismatch.length === 1 ? ' antigen' : ' antigens')
      : '';
  }

  function renderDispatch(focusRequest = null) {
    const fridge = byId('dispatch-fridge');
    const requests = byId('dispatch-requests');
    const verified = assignments.filter((index, request) =>
      index !== null && !mismatchReason(dispatchUnits[index], dispatchRequests[request])).length;
    byId('dispatch-score').textContent = verified * dispatchPointsPerMatch;
    byId('dispatch-matched').textContent = verified;
    fridge.replaceChildren(...dispatchUnits.map((unit, index) => {
      const assigned = assignments.includes(index);
      const bag = button('', () => {
        selectedUnit = selectedUnit === index ? null : index;
        renderDispatch();
        fridge.children[index].focus();
        dispatchStatus.textContent = selectedUnit === null
          ? 'Selection cleared. Choose another unit.'
          : typeName(unit) + ' bag selected. Choose a patient.';
        dispatchStatus.dataset.kind = '';
      }, 'lab-button dispatch-bag');
      bag.disabled = assigned || dispatched;
      bag.setAttribute('aria-pressed', String(selectedUnit === index));
      bag.append(element('strong', typeName(unit)), element('span', assigned ? 'Assigned' : 'Available'));
      return bag;
    }));
    requests.replaceChildren(...dispatchRequests.map((request, index) => {
      const slot = button('', () => {
        if (selectedUnit === null && assignments[index] === null) {
          dispatchStatus.textContent = 'Choose a bag from the fridge first.';
          dispatchStatus.dataset.kind = '';
          return;
        }
        assignments[index] = selectedUnit;
        selectedUnit = null;
        const assigned = dispatchUnits[assignments[index]];
        const reason = assigned ? mismatchReason(assigned, request) : '';
        if (reason) {
          dispatchStatus.textContent = patientNames[index] + ': the ' + typeName(assigned) +
            ' bag ' + reason + '. Swap it and try again.';
        } else if (assigned) {
          dispatchStatus.textContent = 'Correct match for ' + patientNames[index] +
            '. This bag counts for ' + dispatchPointsPerMatch + ' points.';
        } else {
          dispatchStatus.textContent = 'Bag returned to the fridge. ' + patientNames[index] + ' is waiting for a unit.';
        }
        dispatchStatus.dataset.kind = reason ? 'retry' : assigned ? 'correct' : '';
        renderDispatch(index);
      }, 'lab-button dispatch-slot');
      const unit = dispatchUnits[assignments[index]];
      const mismatch = unit ? mismatchReason(unit, request) : '';
      slot.disabled = dispatched;
      slot.dataset.state = dispatched ? 'filled' : mismatch ? 'mismatch' : unit ? 'verified' : 'open';
      const expression = dispatched ? 2 : unit ? 1 : 0;
      slot.append(patientArt(index, slot.dataset.state), element('span', patientNames[index], 'patient-name'),
        element('strong', typeName(request)));
      if (mismatch) {
        slot.append(element('span', 'Swap ' + typeName(unit) + ' · ' + mismatch, 'patient-match-status'));
      } else if (dispatched) {
        slot.append(element('span', typeName(unit) + ' transfusion underway', 'patient-match-status'));
      } else if (unit) {
        slot.append(element('span', typeName(unit) + ' matched · +' + dispatchPointsPerMatch, 'patient-match-status'));
      } else {
        slot.append(element('span', 'Waiting for a bag'));
      }
      slot.append(element('span', mismatch ? mismatchQuips[index] : patientQuips[index][expression], 'patient-quip'));
      return slot;
    }));
    byId('dispatch-check').disabled = dispatched || verified !== dispatchRequests.length;
    byId('dispatch-replay').hidden = !dispatched;
    if (focusRequest !== null) requests.children[focusRequest].focus();
  }

  function checkDispatch() {
    if (byId('dispatch-check').disabled) return;
    dispatched = true;
    renderDispatch();
    dispatchStatus.textContent = 'All five matches verified. The simulated transfusions are underway. You earned ' +
      dispatchRequests.length * dispatchPointsPerMatch + ' points!';
    dispatchStatus.dataset.kind = 'correct';
    byId('dispatch-replay').focus();
    celebrate();
  }

  byId('start-dispatch').addEventListener('click', startDispatch);
  byId('dispatch-replay').addEventListener('click', startDispatch);
  byId('dispatch-check').addEventListener('click', checkDispatch);

  byId('start-lab').addEventListener('click',startRun);
  byId('replay').addEventListener('click',startRun);
  next.addEventListener('click', () => advance?.());
  byId('certificate-name').addEventListener('input',updateName);
  byId('print-certificate').addEventListener('click', () => {
    updateName();
    document.body.classList.add('print-blood-certificate');
    window.print();
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('print-blood-certificate'));
})();
