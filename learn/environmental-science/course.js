(() => {
  'use strict';
  document.querySelectorAll('.env-quiz').forEach(form => {
    const questions = [...form.querySelectorAll('.env-question')];
    const score = form.querySelector('.env-score');
    function clear() {
      questions.forEach(q => {
        delete q.dataset.result;
        const e = q.querySelector('.env-explanation');
        e.hidden = true;
        if (e.dataset.original) e.textContent = e.dataset.original;
      });
      score.textContent = '';
    }
    form.addEventListener('change', clear);
    form.addEventListener('reset', clear);
    form.addEventListener('submit', event => {
      event.preventDefault();
      let count = 0;
      questions.forEach(q => {
        const selected = q.querySelector('input:checked');
        const correct = selected?.value === q.dataset.answer;
        if (correct) count++;
        q.dataset.result = correct ? 'correct' : 'incorrect';
        const e = q.querySelector('.env-explanation');
        e.dataset.original ||= e.textContent;
        const answer = q.querySelector('input[value="' + q.dataset.answer + '"]').closest('label').textContent.trim();
        e.textContent = (correct ? 'Correct! ' : 'Not quite. Answer: ' + answer + '. ') + e.dataset.original;
        e.hidden = false;
      });
      score.textContent = 'Score: ' + count + ' of ' + questions.length + ' (' + Math.round(count / questions.length * 100) + '%).';
    });
  });
  const mrt = document.getElementById('env-mrt');
  mrt?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(mrt);
    const pool = Number(data.get('pool')), flux = Number(data.get('flux')), unit = String(data.get('unit'));
    const output = document.getElementById('env-mrt-result');
    if (!Number.isFinite(pool) || !Number.isFinite(flux) || pool <= 0 || flux <= 0 || !Number.isFinite(pool / flux)) {
      output.textContent = 'Enter positive, finite values for pool volume and flux.';
      return;
    }
    const fmt = n => n.toLocaleString(undefined, {maximumSignificantDigits: 8});
    output.textContent = fmt(pool) + ' L ÷ ' + fmt(flux) + ' L/' + unit.slice(0,-1) + ' = ' + fmt(pool / flux) + ' ' + unit;
  });
})();