(() => {
  const track = document.getElementById('range-track');
  const start = document.getElementById('from');
  const end = document.getElementById('to');
  const resetButton = document.getElementById('reset');
  start.dataset.endpoint = 'start';

  function paintRange() {
    track.style.setProperty('--start', (100 * start.value / start.max) + '%');
    track.style.setProperty('--end', (100 * end.value / end.max) + '%');
    start.style.zIndex = start.value === start.min ? '1' : '';
    end.style.zIndex = end.value === end.max ? '' : '1';
  }
  start.addEventListener('input', paintRange);
  end.addEventListener('input', paintRange);
  resetButton.addEventListener('click', paintRange);
  track.addEventListener('pointerdown', event => {
    if (event.target !== track || event.button !== 0) return;
    const rect = track.getBoundingClientRect();
    const thumbRadius = 0.65 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    const fraction = (event.clientX - rect.left - thumbRadius) / (rect.width - thumbRadius * 2);
    const week = Math.round(Math.max(0, Math.min(1, fraction)) * Number(end.max));
    const handle = week - Number(start.value) < Number(end.value) - week ? start : end;
    handle.value = week;
    handle.focus({preventScroll:true});
    handle.dispatchEvent(new Event('input', {bubbles:true}));
  });
  paintRange();

  const dialog = document.getElementById('measles-expanded');
  const outlet = document.getElementById('expanded-content');
  let expandedPanel, placeholder, opener;
  function resizeFigure() {
    requestAnimationFrame(() => {
      map.invalidateSize({pan:false});
      drawChart();
    });
  }
  for (const button of document.querySelectorAll('[data-expand-panel]')) {
    button.addEventListener('click', () => {
      opener = button;
      expandedPanel = document.getElementById(button.dataset.expandPanel);
      placeholder = document.createElement('div');
      expandedPanel.before(placeholder);
      outlet.append(expandedPanel);
      document.getElementById('expanded-title').textContent = button.textContent === 'Expand map' ? 'Expanded map' : 'Expanded chart';
      dialog.showModal();
      resizeFigure();
    });
  }
  document.getElementById('close-expanded').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    placeholder.replaceWith(expandedPanel);
    resizeFigure();
    opener.focus({preventScroll:true});
  });
})();
