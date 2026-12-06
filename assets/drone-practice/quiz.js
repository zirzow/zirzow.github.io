(() => {
  const $ = id => document.getElementById(id);
  const form = $('question-form');
  const options = $('options');
  const check = $('check');
  const next = $('next');
  const feedback = $('feedback');
  const letters = ['A', 'B', 'C'];
  let questions;
  let index = 0;
  let responses = [];
  let checked = false;

  function renderQuestion(focus) {
    const question = questions[index];
    checked = false;
    $('position').textContent = 'Question ' + (index + 1) + ' of ' + questions.length + ' · ' + question.topic;
    $('score').textContent = responses.filter(Boolean).length + ' correct of ' + responses.length + ' answered';
    $('prompt').textContent = question.prompt;
    $('choices').disabled = false;
    feedback.hidden = true;
    feedback.replaceChildren();
    check.hidden = false;
    check.disabled = true;
    next.hidden = true;
    next.textContent = index === questions.length - 1 ? 'See results' : 'Next question';
    options.replaceChildren(...question.options.map((text, choice) => {
      const label = document.createElement('label');
      label.className = 'uag-option';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'answer';
      radio.value = String(choice);
      const caption = document.createElement('span');
      caption.textContent = letters[choice] + '. ' + text;
      label.append(radio, caption);
      return label;
    }));
    if (focus) $('prompt').focus();
  }

  form.addEventListener('change', () => { if (!checked) check.disabled = false; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const selected = form.querySelector('input:checked');
    if (!selected || checked) return;
    const question = questions[index];
    const chosen = Number(selected.value);
    const correct = chosen === question.answer;
    checked = true;
    responses.push(correct);
    $('progress').value = responses.length;
    $('score').textContent = responses.filter(Boolean).length + ' correct of ' + responses.length + ' answered';
    $('choices').disabled = true;
    options.children[question.answer].classList.add('is-correct');
    if (!correct) options.children[chosen].classList.add('is-incorrect');
    feedback.classList.toggle('incorrect', !correct);
    const result = document.createElement('strong');
    result.textContent = (correct ? 'Correct. ' : 'Incorrect. Correct answer: ') +
      letters[question.answer] + '. ' + question.options[question.answer];
    const explanation = document.createElement('p');
    explanation.textContent = question.explanation;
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

  fetch('/assets/drone-practice/questions.json?v=2').then(response => {
    if (!response.ok) throw new Error('Questions unavailable');
    return response.json();
  }).then(bank => {
    questions = bank;
    $('progress').max = questions.length;
    $('load-status').hidden = true;
    $('practice').hidden = false;
    renderQuestion(false);
  }).catch(() => { $('load-status').textContent = 'The questions could not load. Reload the page to try again.'; });
})();
