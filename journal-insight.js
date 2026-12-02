for (const quiz of document.querySelectorAll('[data-journal-quiz]')) {
  const interactive = quiz.querySelector('[data-quiz-interactive]');
  const choices = [...quiz.querySelectorAll('[data-quiz-choice]')];
  const answer = choices[Number(quiz.dataset.answer)];
  const feedback = quiz.querySelector('[role="status"]');
  const explanation = quiz.querySelector('[data-quiz-explanation]');

  if (!answer || choices.length !== 4) continue;
  interactive.hidden = false;

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      for (const button of choices) {
        button.setAttribute('aria-pressed', String(button === choice));
        button.classList.toggle('is-correct', button === answer);
        button.classList.toggle('is-incorrect', button === choice && button !== answer);
      }

      feedback.firstElementChild.textContent = choice === answer
        ? 'Correct. '
        : `The correct answer is ${answer.textContent.trim()}. `;
      explanation.hidden = false;
    });
  }
}
