(() => {
  const dialog = document.getElementById('coloring-preview');
  const opener = document.getElementById('coloring-preview-open');
  if (typeof dialog.showModal !== 'function') return;
  const status = document.getElementById('coloring-preview-status');
  const pages = document.getElementById('coloring-preview-pages');
  const prev = document.getElementById('coloring-preview-prev');
  const next = document.getElementById('coloring-preview-next');
  const direct = document.getElementById('coloring-preview-direct');
  const pdfUrl = document.getElementById('coloring-download').href;
  const narrow = matchMedia('(max-width: 640px)');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cdn = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/';
  let documentPromise;
  let pdf;
  let page = 1;
  let revision = 0;

  function loadBook() {
    documentPromise ??= import(cdn + 'pdf.min.mjs').then(engine => {
      engine.GlobalWorkerOptions.workerSrc = cdn + 'pdf.worker.min.mjs';
      return engine.getDocument({ url: pdfUrl }).promise;
    }).catch(error => {
      documentPromise = undefined;
      throw error;
    });
    return documentPromise;
  }

  function visiblePages() {
    return narrow.matches || page === 1 || page === pdf.numPages ? [page] : [page, page + 1];
  }

  async function drawPage(number) {
    const source = await pdf.getPage(number);
    const original = source.getViewport({ scale: 1 });
    const viewport = source.getViewport({ scale: 1024 / Math.max(original.width, original.height) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', number === 1 ? 'Coloring book front cover' : 'Coloring book page ' + number);
    await source.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    return canvas;
  }

  async function render(direction = 0) {
    const token = ++revision;
    prev.disabled = next.disabled = true;
    direct.hidden = true;
    status.textContent = 'Loading pages…';
    try {
      pdf = await loadBook();
      if (token !== revision || !dialog.open) return;
      const numbers = visiblePages();
      const canvases = await Promise.all(numbers.map(drawPage));
      if (token !== revision || !dialog.open) return;
      const spread = document.createElement('div');
      spread.className = 'coloring-spread';
      if (canvases.length === 2) spread.classList.add('coloring-spread-pair');
      spread.append(...canvases);
      pages.replaceChildren(spread);
      if (direction && !motion.matches && !document.documentElement.hasAttribute('data-az-motion-paused')) {
        const leaf = direction > 0 ? canvases.at(-1) : canvases[0];
        const origin = direction > 0 ? 'left center' : 'right center';
        leaf.animate([
          { transform: 'perspective(1000px) rotateY(' + (direction * 54) + 'deg)', opacity: .45, transformOrigin: origin },
          { transform: 'perspective(1000px) rotateY(0deg)', opacity: 1, transformOrigin: origin }
        ], { duration: 480, easing: 'ease-out' });
      }
      status.textContent = (numbers.length === 1 ? 'Page ' + page : 'Pages ' + page + '–' + numbers[1]) + ' of ' + pdf.numPages;
      prev.disabled = page === 1;
      next.disabled = numbers.at(-1) >= pdf.numPages;
    } catch {
      if (token !== revision || !dialog.open) return;
      status.textContent = 'The preview could not open.';
      direct.hidden = false;
    }
  }

  function turn(direction) {
    if (!pdf || (direction < 0 ? prev.disabled : next.disabled)) return;
    if (direction > 0) page = visiblePages().at(-1) + 1;
    else page = Math.max(1, page - (narrow.matches || page === 2 ? 1 : 2));
    render(direction);
  }

  opener.hidden = false;
  opener.addEventListener('click', () => {
    dialog.showModal();
    render();
  });
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  dialog.addEventListener('keydown', event => {
    if (event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    turn(event.key === 'ArrowLeft' ? -1 : 1);
  });
  dialog.addEventListener('close', () => { revision += 1; });
  narrow.addEventListener('change', () => {
    if (!dialog.open || !pdf) return;
    if (!narrow.matches && page > 1 && page % 2 === 1) page -= 1;
    render();
  });
})();
