(() => {
  if (document.querySelector('[data-zirzow-reader]')) return;
  const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const synth = supported ? window.speechSynthesis : null;
  const panel = document.createElement('aside');
  panel.className = 'zirzow-reader';
  panel.dataset.zirzowReader = '';
  panel.setAttribute('aria-label', 'Read aloud');
  panel.innerHTML = '<button type="button" class="zirzow-reader-start">Read aloud</button>' +
    '<button type="button" class="zirzow-reader-stop" hidden>Stop</button>' +
    '<p class="zirzow-reader-status" role="status" hidden></p>';
  const primary = panel.querySelector('.zirzow-reader-start');
  const stop = panel.querySelector('.zirzow-reader-stop');
  const status = panel.querySelector('.zirzow-reader-status');
  const theme = document.createElement('link');
  theme.rel = 'stylesheet';
  theme.href = '/read-aloud.css';
  document.head.append(theme);
  document.body.append(panel);

  const blocks = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,caption,td,th,summary,label,legend,button,blockquote,pre';
  const excluded = '[hidden],[inert],[aria-hidden="true"],script,style,template,noscript,svg,dialog:not([open]),[data-zirzow-reader],.sr-only,.visually-hidden,.az-skip';
  let state = 'idle';
  let items = [];
  let index = 0;
  let offset = 0;
  let cursor = 0;
  let utterance = null;
  let highlighted = null;

  function visible(element) {
    if (!element.isConnected || element.closest(excluded)) return false;
    const style = getComputedStyle(element);
    return style.visibility === 'visible' && style.opacity !== '0' && element.getClientRects().length > 0;
  }

  function collect() {
    const root = document.querySelector('main,[role="main"],#main-content') || document.body;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const groups = [];
    const visibility = new Map();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.data.trim()) continue;
      const parent = node.parentElement;
      if (!visibility.has(parent)) visibility.set(parent, visible(parent));
      if (!visibility.get(parent)) continue;
      const element = parent.closest(blocks) || parent;
      if (groups.at(-1)?.element === element) groups.at(-1).text += ' ' + node.data;
      else groups.push({ element, text:node.data });
    }
    return groups.flatMap(({element,text}) => {
      const words = text.trim().split(/\s+/);
      const chunks = [];
      let chunk = '';
      for (const word of words) {
        if (chunk && chunk.length + word.length > 220) {
          chunks.push({ element, text:chunk });
          chunk = '';
        }
        chunk += (chunk ? ' ' : '') + word;
      }
      if (chunk) chunks.push({element,text:chunk});
      return chunks;
    });
  }

  function announce(message, show = false) {
    status.hidden = false;
    status.classList.toggle('zirzow-reader-notice', show);
    status.textContent = message;
  }

  function controls() {
    primary.textContent = state === 'reading' ? 'Pause' : state === 'paused' ? 'Resume' : 'Read aloud';
    stop.hidden = state === 'idle';
  }

  function mark(element) {
    if (highlighted === element) return;
    highlighted?.classList.remove('zirzow-reader-current');
    highlighted = element;
    if (!element) return;
    element.classList.add('zirzow-reader-current');
    const rect = element.getBoundingClientRect();
    if (rect.top < 70 || rect.top > window.innerHeight - 90) {
      element.scrollIntoView({ block:'center', behavior:'instant' });
    }
  }

  function cancelCurrent() {
    utterance = null;
    synth.cancel();
  }

  function finish(message) {
    const focusPrimary = document.activeElement === stop;
    state = 'idle';
    cancelCurrent();
    mark(null);
    items = [];
    controls();
    if (focusPrimary) primary.focus();
    announce(message, !['Reading complete.', 'Reading stopped.'].includes(message));
  }

  function speakCurrent() {
    while (index < items.length && !visible(items[index].element)) {
      index++;
      offset = 0;
    }
    const current = items[index];
    if (!current) {
      finish('Reading complete.');
      return;
    }
    mark(current.element);
    cursor = offset;
    const speech = new SpeechSynthesisUtterance(current.text.slice(offset));
    speech.lang = current.element.closest('[lang]')?.lang || document.documentElement.lang || 'en';
    utterance = speech;
    speech.onboundary = event => {
      if (utterance === speech && event.name === 'word') cursor = offset + event.charIndex;
    };
    speech.onend = () => {
      if (utterance !== speech || state !== 'reading') return;
      index++;
      offset = 0;
      speakCurrent();
    };
    speech.onerror = () => {
      if (utterance === speech) finish('Read aloud stopped. Check your browser’s voice settings and try again.');
    };
    try {
      synth.speak(speech);
    } catch {
      finish('This browser could not start read aloud.');
    }
  }

  primary.addEventListener('click', () => {
    if (!supported) {
      announce('Read aloud is unavailable in this browser.', true);
      return;
    }
    if (state === 'reading') {
      state = 'paused';
      offset = cursor;
      cancelCurrent();
      controls();
      announce('Reading paused.');
      return;
    }
    if (state === 'idle') {
      items = collect();
      index = 0;
      offset = 0;
      if (!items.length) {
        announce('No visible text found.', true);
        return;
      }
    }
    state = 'reading';
    controls();
    announce('Reading page text.');
    speakCurrent();
  });
  stop.addEventListener('click', () => finish('Reading stopped.'));
  window.addEventListener('pagehide', () => {
    if (state !== 'idle') finish('Reading stopped.');
  });
})();
