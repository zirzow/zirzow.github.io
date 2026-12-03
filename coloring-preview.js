(() => {
  const dialog = document.getElementById('coloring-preview');
  const opener = document.getElementById('coloring-preview-open');
  if (!dialog || !opener || typeof dialog.showModal !== 'function') return;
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
  const pageCache = new Map();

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
    if (pageCache.has(number)) return copyCanvas(pageCache.get(number));
    const source = await pdf.getPage(number);
    const original = source.getViewport({ scale: 1 });
    const viewport = source.getViewport({ scale: 1024 / Math.max(original.width, original.height) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', number === 1 ? 'Coloring book front cover' : 'Coloring book page ' + number);
    await source.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    pageCache.set(number, canvas);
    return copyCanvas(canvas);
  }

  function copyCanvas(source) {
    const canvas = source.cloneNode(false);
    canvas.getContext('2d').drawImage(source, 0, 0);
    return canvas;
  }

  async function flip(oldSpread, spread, direction) {
    const old = [...oldSpread.querySelectorAll('canvas')];
    const incoming = [...spread.querySelectorAll('canvas')];
    const forward = direction > 0;
    const outgoing = forward ? old.at(-1) : old[0];
    if (old.length !== 2 || incoming.length !== 2) {
      const animation = outgoing.animate([{transform:'perspective(1400px) rotateY(0deg)'},{transform:'perspective(1400px) rotateY('+(forward?-88:88)+'deg)',opacity:.15}],{duration:230,easing:'ease-in',fill:'forwards'});
      outgoing.style.transformOrigin=forward?'left center':'right center';
      await animation.finished.catch(()=>{});
      animation.cancel();
      outgoing.style.transformOrigin='';
      return;
    }
    const rect=outgoing.getBoundingClientRect(),base=oldSpread.getBoundingClientRect();
    const leaf=document.createElement('div');
    leaf.className='coloring-turn-leaf';
    leaf.setAttribute('aria-hidden','true');
    leaf.style.cssText='position:absolute;z-index:5;pointer-events:none;left:'+(rect.left-base.left)+'px;top:'+(rect.top-base.top)+'px;width:'+rect.width+'px;height:'+rect.height+'px;transform-style:preserve-3d;transform-origin:'+(forward?'left':'right')+' center;';
    const front=copyCanvas(outgoing),back=copyCanvas(forward?incoming[0]:incoming[1]);
    for(const face of [front,back])face.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;backface-visibility:hidden;border:0;box-shadow:0 2px 12px #0004;';
    back.style.transform='rotateY(180deg)';
    leaf.append(front,back);
    oldSpread.style.position='relative';
    oldSpread.style.perspective='1600px';
    outgoing.replaceWith(copyCanvas(forward?incoming[1]:incoming[0]));
    oldSpread.append(leaf);
    const animation=leaf.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(forward?-180:180)+'deg)'}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    await animation.finished.catch(()=>{});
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
      const oldSpread = pages.querySelector('.coloring-spread');
      if (oldSpread && direction && !motion.matches && !document.documentElement.hasAttribute('data-az-motion-paused')) {
        await flip(oldSpread, spread, direction);
      }
      if (token !== revision || !dialog.open) return;
      pages.replaceChildren(spread);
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
    else page = narrow.matches || page === 2 ? Math.max(1,page-1) : Math.max(1,page-2);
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
