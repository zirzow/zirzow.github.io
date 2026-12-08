(() => {
  const byId = id => document.getElementById(id);
  const stage = byId('stage');
  const feedback = byId('feedback');
  const next = byId('continue-lab');
  const finish = byId('finish');
  const dialog = byId('atlas-detail');
  const parts = {
    rbc: ['Red blood cells', 'Hemoglobin inside these cells binds oxygen. Red cells also help carry carbon dioxide, much of it after conversion to bicarbonate. ABO and RhD antigens are markers on the red-cell surface.'],
    wbc: ['White blood cells', 'These cells help defend the body. This SEM shows the textured outer surface of a T lymphocyte. T lymphocytes help coordinate immune responses or destroy infected cells. B lymphocytes can differentiate into antibody-secreting plasma cells.'],
    platelet: ['Platelets', 'These small cell fragments collect at damaged blood vessels and help form a plug. Clotting proteins in the plasma help reinforce the plug with fibrin.'],
    plasma: ['Plasma', 'The pale fluid carries cells, salts, nutrients, antibodies, and clotting proteins. An antibody in plasma and an antigen on a red cell are different things.']
  };
  byId('atlas-labels').addEventListener('change', event => {
    byId('atlas-view').classList.toggle('show-labels', event.target.checked);
  });
  for (const hotspot of document.querySelectorAll('[data-atlas]')) {
    hotspot.addEventListener('click', () => {
      const [title, description] = parts[hotspot.dataset.atlas];
      byId('atlas-detail-title').textContent = title;
      byId('atlas-detail-text').textContent = description;
      dialog.showModal();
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
  let queue, cross, caseIndex, step, checks, firstTry, done, advance;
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
  function beginStage(title, prompt) {
    stage.replaceChildren();
    stage.classList.remove('stage-enter');
    void stage.offsetWidth;
    stage.classList.add('stage-enter');
    const heading = element('h3', title);
    heading.tabIndex = -1;
    stage.append(heading, element('p', prompt));
    heading.focus();
    next.hidden = true;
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
        message((result.correct ? 'Correct. ' : 'Try again. ') + result.explanation, result.correct ? 'correct' : 'retry');
        if (!result.correct) return;
        solved = true;
        checks++;
        if (attempts === 1) firstTry++;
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
    const outcome = element('span', 'Run reaction', 'assay-outcome');
    control.addEventListener('click', event => {
      if (control.getAttribute('aria-disabled') === 'true') event.stopImmediatePropagation();
    }, {capture:true});
    control.append(disk,outcome);
    return control;
  }

  function caseBench() {
    const sample = queue[caseIndex];
    progress('Case ' + (caseIndex + 1) + ' of ' + queue.length);
    if (step === 0) {
      beginStage('Read the unknown sample', 'Run each reagent well. Clumping indicates that the matching antigen was detected on the red cells in this simulation.');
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
        if (++revealed === reagents.length) choices.hidden = false;
      }));
      stage.append(wells, choices);
      return;
    }
    if (step === 1) {
      beginStage('Connect phenotype and genotype', 'Which listed ABO genotype could produce the type ' + sample.abo + ' phenotype?');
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
    beginStage('Check the red-cell inventory', 'Choose a donor unit compatible with the ' + typeName(sample) + ' sample under this simplified ABO/RhD model.');
    const match = shuffle(types.filter(unit => conflicts(unit,sample).length === 0))[0];
    const distractors = shuffle(types.filter(unit => conflicts(unit,sample).length > 0)).slice(0,3);
    const selection = distractors.length ? shuffle([match, ...distractors]) : shuffle(types).slice(0,4);
    stage.append(choiceQuestion(selection.map(unit => ({label:typeName(unit) + ' red cells',value:unit})), unit => {
      const blockers = conflicts(unit,sample);
      return {correct:!blockers.length, explanation:blockers.length
        ? 'This unit introduces ' + blockers.join(' and ') + '. The teaching model excludes this mismatch.'
        : typeName(unit) + ' introduces no A, B, or D mismatch in this model. Other antibodies and clinical testing still matter.'};
    }, () => {
      done++;
      caseIndex++;
      step = 0;
      if (caseIndex === queue.length) inheritance();
      else caseBench();
    }));
  }

  function inheritance() {
    progress('Inheritance challenge');
    beginStage('Build a Punnett square', 'Reveal the four cells. Each combines one allele from each parent in this simplified ABO cross.');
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
    beginStage('One last distinction', 'What does a D-negative typing result tell you about anti-D in the sample’s plasma?');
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
    caseIndex = step = checks = firstTry = done = 0;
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
    byId('score-summary').textContent = 'Four cases, one inheritance cross, and the final check completed. ' + score + '.';
    byId('printed-score').textContent = score;
    byId('printed-date').textContent = new Intl.DateTimeFormat('en-US',{dateStyle:'long',timeStyle:'short'}).format(new Date());
    updateName();
    byId('finish-title').focus();
    celebrate();
  }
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
