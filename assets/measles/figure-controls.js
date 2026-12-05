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
      document.getElementById('expanded-title').textContent = button.textContent === 'Expand map' ? 'U.S. measles cases by reporting jurisdiction' : 'Weekly confirmed U.S. measles cases by rash onset';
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

(() => {
  const status = document.getElementById('measles-export-status');
  const sourceUrl = 'https://www.cdc.gov/wcms/vizdata/measles/MeaslesCasesWeekly.json';

  function renderExport() {
    const plot = document.createElement('canvas');
    renderChart(plot, 1120, 510, 2);

    const report = document.createElement('canvas');
    report.width = 2400;
    report.height = 1440;
    const ctx = report.getContext('2d');
    ctx.scale(2, 2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 1200, 720);
    ctx.fillStyle = '#16302e';
    ctx.font = 'bold 29px system-ui';
    ctx.fillText(document.getElementById('measles-chart-title').textContent, 40, 53);
    ctx.font = '17px system-ui';
    ctx.fillText(document.getElementById('measles-chart-dates').textContent + ' · ' +
      document.getElementById('chart-detail').textContent, 40, 83);
    ctx.drawImage(plot, 40, 102, 1120, 510);

    const pageUrl = document.querySelector('link[rel="canonical"]')?.href ||
      location.origin + location.pathname;
    const accessed = new Date().toLocaleString('en-US', {
      year:'numeric', month:'short', day:'numeric', hour:'numeric', minute:'2-digit',
      second:'2-digit', timeZoneName:'short'
    });
    ctx.font = '15px system-ui';
    ctx.fillText('Source: ' + sourceUrl, 40, 640);
    ctx.fillText('Page: ' + pageUrl, 40, 667);
    ctx.fillText('Accessed: ' + accessed, 40, 694);
    return report.toDataURL('image/png');
  }

  document.getElementById('save-measles-chart').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = renderExport();
    link.download = 'us-weekly-confirmed-measles-cases.png';
    link.click();
  });

  document.getElementById('print-measles-chart').addEventListener('click', () => {
    const printWindow = window.open('', '_blank', 'popup');
    if (!printWindow) {
      status.hidden = false;
      status.textContent = 'Allow pop-ups to print the chart, or save it as a PNG.';
      return;
    }
    printWindow.opener = null;
    const doc = printWindow.document;
    doc.title = 'Weekly confirmed U.S. measles cases by rash onset';
    const style = doc.createElement('style');
    style.textContent = '@page{size:landscape;margin:12mm}body{margin:0}img{display:block;width:100%;height:auto}';
    doc.head.append(style);
    const image = doc.createElement('img');
    image.alt = doc.title;
    image.addEventListener('load', () => {
      printWindow.focus();
      printWindow.print();
    }, {once:true});
    doc.body.append(image);
    image.src = renderExport();
  });
})();
