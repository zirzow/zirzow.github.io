(() => {
  if (document.querySelector('[data-zirzow-reader]')) return;
  const supported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const synth = supported ? window.speechSynthesis : null;
  const panel = document.createElement('aside');
  panel.className = 'zirzow-reader';
  panel.dataset.zirzowReader = '';
  panel.setAttribute('aria-label', 'Read aloud');
  panel.innerHTML = '<button type="button" class="zirzow-reader-start">Read aloud</button>' +
    '<button type="button" class="zirzow-reader-choose" aria-pressed="false" hidden>Start from…</button>' +
    '<button type="button" class="zirzow-reader-speed" aria-label="1.5× reading speed" aria-pressed="false" hidden>1.5×</button>' +
    '<select class="zirzow-reader-voice" aria-label="Reading voice" hidden><option value="">Voice: default</option></select>' +
    '<button type="button" class="zirzow-reader-stop" hidden>Stop</button>' +
    '<p class="zirzow-reader-status" role="status" hidden></p>';
  const primary = panel.querySelector('.zirzow-reader-start');
  const choose = panel.querySelector('.zirzow-reader-choose');
  const speed = panel.querySelector('.zirzow-reader-speed');
  const voiceMenu = panel.querySelector('.zirzow-reader-voice');
  const stop = panel.querySelector('.zirzow-reader-stop');
  const status = panel.querySelector('.zirzow-reader-status');
  const theme = document.createElement('link');
  theme.rel = 'stylesheet';
  theme.href = '/read-aloud.css?v=reader-voice';
  document.head.append(theme);
  document.body.append(panel);

  const blocks = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,figcaption,caption,td,th,summary,label,legend,button,blockquote,pre';
  const excluded = '.zl-listen,[hidden],[inert],[aria-hidden="true"],script,style,template,noscript,svg,dialog:not([open]),[data-zirzow-reader],.sr-only,.visually-hidden,.az-skip';
  let state = 'idle';
  let items = [];
  let index = 0;
  let offset = 0;
  let rate = 1;
  const biology = location.pathname.startsWith('/learn/biology-i/chapter-');
  const rates = [0.5,0.75,1,1.25,1.5,1.75,2];
  const menus = [];
  function rateMenu() {
    const menu=document.createElement('select');
    menu.className='zl-rate';
    menu.setAttribute('aria-label','Reading speed');
    for (const value of rates) menu.add(new Option(value+'×',String(value)));
    menu.value=String(rate);
    menus.push(menu);
    menu.onchange=()=>{
      rate=Number(menu.value);
      menus.forEach(other=>other.value=menu.value);
      try { localStorage.setItem('zl-reading-rate',menu.value) } catch {}
      applyPlaybackPreference();
    };
    return menu;
  }
  if (biology) {
    try {
      const saved=Number(localStorage.getItem('zl-reading-rate'));
      if(rates.includes(saved)) rate=saved;
    } catch {}
    const floating=rateMenu();
    floating.hidden=true;
    speed.replaceWith(floating);
  }
  let voices = new Map();
  let cursor = 0;
  let utterance = null;
  let highlighted = null;
  let choosing = false;
  let pointerSelection = null;

  function visible(element) {
    if (!element.isConnected || element.closest(excluded)) return false;
    const style = getComputedStyle(element);
    return style.visibility === 'visible' && style.opacity !== '0' && element.getClientRects().length > 0;
  }

  function collect(section) {
    const root = section || document.querySelector('[data-reading-now]') || document.querySelector('main,[role="main"],#main-content') || document.body;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const chunks = [];
    const visibility = new Map();
    let chunk;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.data.trim()) continue;
      const parent = node.parentElement;
      if (!visibility.has(parent)) visibility.set(parent, visible(parent));
      if (!visibility.get(parent)) continue;
      const element = parent.closest(blocks) || parent;
      for (const word of node.data.matchAll(/\S+/g)) {
        const text = word[0];
        if (!chunk || chunk.element !== element || (!biology && chunk.text.length + 1 + text.length > 220)) {
          chunk = { element, text:'', words:[] };
          chunks.push(chunk);
        }
        if (chunk.text) chunk.text += ' ';
        chunk.words.push({ node, start:word.index, end:word.index + text.length, offset:chunk.text.length });
        chunk.text += text;
      }
    }
    if (!biology) return chunks;
    const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('en',{granularity:'sentence'}) : null;
    const result=[];
    for (const block of chunks) {
      const ranges=segmenter ? segmenter.segment(block.text) : block.text.matchAll(/.+?(?:[.!?]+(?=\s|$)|$)\s*/g);
      let i=0;
      for(const part of ranges){
        const start=part.index, end=start+(part.segment ?? part[0]).length;
        const words=[];
        while(i<block.words.length && block.words[i].offset<end){
          const w=block.words[i++];
          words.push({...w,offset:w.offset-start});
        }
        if(words.length) result.push({element:block.element,words,text:block.text.slice(start,end).trimEnd()});
      }
    }
    return result;
  }

  function selectedPoint() {
    const selection = window.getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return null;
    const range = selection.getRangeAt(0);
    if (range===selectionRange) return null;
    if (range.startContainer.nodeType === Node.TEXT_NODE) {
      return { node:range.startContainer, offset:range.startOffset };
    }
    return null;
  }

  function locate(chunks, point) {
    if (!point) return null;
    for (const [position, chunk] of chunks.entries()) {
      const word = chunk.words.find(word => word.node === point.node && point.offset < word.end);
      if (word) return { index:position, offset:word.offset };
    }
    return null;
  }

  function selectMode(active) {
    choosing = active;
    choose.setAttribute('aria-pressed', String(active));
    choose.textContent = active ? 'Cancel' : 'Start from…';
  }

  function startReading(point, requirePoint = false, section = null) {
    const chunks = collect(section);
    const start = locate(chunks, point);
    if (requirePoint && !start) {
      announce('Click a word in the page text to start reading there.', true);
      return false;
    }
    if (!chunks.length) {
      announce('No visible text found.', true);
      return false;
    }
    cancelCurrent();
    selectMode(false);
    items = chunks;
    index = start?.index ?? 0;
    offset = start?.offset ?? 0;
    state = 'reading';
    controls();
    announce('Reading page text.');
    speakCurrent();
    return true;
  }

  function announce(message, show = false) {
    status.hidden = false;
    status.classList.toggle('zirzow-reader-notice', show);
    status.textContent = message;
  }

  const players = [];
  function refreshPlayers() {
    for (const {root,button,label,end} of players) {
      const active = state !== 'idle' && root()?.contains(items[index]?.element || null);
      const playing = active && state === 'reading';
      const title = playing ? 'Pause' : active ? 'Resume' : 'Play';
      button.querySelector('path').setAttribute('d',playing ? 'M4 3h4v14H4z M12 3h4v14h-4z' : 'M5 2L18 10L5 18Z');
      label.textContent = title;
      button.setAttribute('aria-label', title + ' section aloud');
      end.hidden = !active;
    }
  }
  function addPlayer(target,root,after) {
    const bar=document.createElement('div');
    bar.className='zl-listen';
    bar.innerHTML='<button type="button"><svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path/></svg><span>Play</span></button><span>Listen to this section</span><button type="button" hidden>Stop</button>';
    const [button,end]=bar.querySelectorAll('button');
    const label=button.querySelector('span');
    const caption=bar.children[1];
    caption.textContent='Speed';
    caption.after(rateMenu());
    players.push({root,button,label,end});
    button.onclick=()=>{
      const section=root();
      if(!section||!supported){primary.click();return}
      window.getSelection()?.removeAllRanges();
      if(state!=='idle'&&section.contains(items[index]?.element||null))primary.click();
      else startReading(null,false,section);
    };
    end.onclick=()=>{finish('Reading stopped.');button.focus()};
    if(after)target.after(bar);else target.prepend(bar);
  }
  if(biology){
    const style=document.createElement('style');
    style.textContent='.zl-listen{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;margin:0 0 16px;font-size:.9rem;color:var(--az-muted);font-weight:600}.zl-listen button{cursor:pointer;display:inline-flex;align-items:center;gap:7px;min-height:44px;padding:8px 18px;border-radius:24px;background:#08675b;color:white;border:1px solid transparent;font:700 1rem system-ui}.zl-listen button:hover{background:#064e47}.zl-listen button:focus-visible{outline:3px solid var(--az-accent);outline-offset:3px}.zl-listen button:last-child{background:var(--az-card);color:var(--az-ink);border-color:var(--az-edge);padding-inline:13px}.zl-listen button[hidden]{display:none!important}@media print{.zl-listen{display:none!important}}';
    style.textContent+='@media screen{::highlight(zl-sentence){background-color:#ffe183;color:#142d3a}}.zl-rate{width:auto;min-height:44px;font:600 16px system-ui;border:1px solid #7297a7;background:white;color:#14374b;border-radius:12px;padding:4px 8px;cursor:pointer}.zl-listen{gap:8px}.zl-listen button{padding-inline:12px}.zl-rate:focus-visible{outline:3px solid #e69f22;outline-offset:2px}@media(max-width:440px){.zl-listen>span{display:none}.zl-listen button{padding-inline:9px}}';
    document.head.append(style);
    const trail=document.getElementById('trail');
    if(trail)addPlayer(trail,()=>document.querySelector('[data-reading-now]'),true);
    else document.querySelectorAll('.bio-reading[id^="section-"]').forEach(section=>addPlayer(section,()=>section,false));
    refreshPlayers();
  }
  function controls() {
    if(biology) menus[0].hidden=state==="idle";
    refreshPlayers();
    primary.textContent = state === 'reading' ? 'Pause' : state === 'paused' ? 'Resume' : 'Read aloud';
    choose.hidden = speed.hidden = voiceMenu.hidden = stop.hidden = state === 'idle';
  }

  let selectionRange;
  function mark(element) {
    if(biology){
      const registry=window.CSS?.highlights;
      registry?.delete('zl-sentence');
      const sel=window.getSelection();
      if(selectionRange && sel?.rangeCount && sel.getRangeAt(0)===selectionRange) sel.removeAllRanges();
      selectionRange=null;
      if(!element)return;
      const words=items[index].words;
      const range=document.createRange();
      range.setStart(words[0].node,words[0].start);
      const last=words[words.length-1];
      range.setEnd(last.node,last.end);
      if(registry && window.Highlight) registry.set('zl-sentence',new Highlight(range));
      else if(sel && !sel.rangeCount){sel.addRange(range);selectionRange=range}
      const rect=range.getBoundingClientRect();
      if(rect.top<80 || rect.bottom>innerHeight-panel.offsetHeight-28)
        window.scrollBy({top:rect.top-Math.max(85,(innerHeight-panel.offsetHeight-rect.height)/2),behavior:'instant'});
      return;
    }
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
    const focusPrimary = [choose, speed, voiceMenu, stop].includes(document.activeElement);
    state = 'idle';
    selectMode(false);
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
    speech.rate = rate;
    speech.lang = current.element.closest('[lang]')?.lang || document.documentElement.lang || 'en';
    const voice = voices.get(voiceMenu.value);
    if (voice) speech.voice = voice;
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

  primary.addEventListener('pointerdown', () => { pointerSelection = selectedPoint(); });
  primary.addEventListener('click', event => {
    const point = selectedPoint() ?? (event.detail ? pointerSelection : null);
    pointerSelection = null;
    if (!supported) {
      announce('Read aloud is unavailable in this browser.', true);
      return;
    }
    if (point && startReading(point, true)) {
      window.getSelection()?.removeAllRanges();
      return;
    }
    if (state === 'reading') {
      selectMode(false);
      state = 'paused';
      offset = cursor;
      cancelCurrent();
      controls();
      announce('Reading paused.');
      return;
    }
    if (state === 'idle') {
      startReading(null);
      return;
    }
    selectMode(false);
    state = 'reading';
    controls();
    announce('Reading page text.');
    speakCurrent();
  });
  choose.addEventListener('click', () => {
    selectMode(!choosing);
    announce(choosing ? 'Click a word to start there. You can also select text and press Read aloud.' :
      'Start point selection canceled.', choosing);
  });
  document.addEventListener('click', event => {
    if (!choosing || panel.contains(event.target) || !event.detail) return;
    const caret = document.caretPositionFromPoint?.(event.clientX, event.clientY);
    const range = caret ? null : document.caretRangeFromPoint?.(event.clientX, event.clientY);
    const node = caret?.offsetNode ?? range?.startContainer;
    if (node?.nodeType !== Node.TEXT_NODE || !event.target.contains(node)) return;
    if (startReading({ node, offset:caret?.offset ?? range.startOffset }, true)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', event => {
    if (!choosing || event.key !== 'Escape') return;
    selectMode(false);
    choose.focus();
    announce('Start point selection canceled.');
  });
  function refreshVoices() {
    const selected = voiceMenu.value;
    voices = new Map(synth.getVoices().map(voice => [voice.voiceURI, voice]));
    const options = [...voices.values()].sort((a, b) => a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
    voiceMenu.replaceChildren(new Option('Voice: default', ''),
      ...options.map(voice => new Option(voice.name + ' (' + voice.lang + ')', voice.voiceURI)));
    voiceMenu.value = voices.has(selected) ? selected : '';
    voiceMenu.disabled = !voices.size;
  }

  function applyPlaybackPreference() {
    if (state !== 'reading') return;
    offset = cursor;
    cancelCurrent();
    speakCurrent();
  }

  if (supported) {
    refreshVoices();
    synth.addEventListener('voiceschanged', refreshVoices);
  }
  voiceMenu.addEventListener('change', () => {
    applyPlaybackPreference();
    if (state !== 'idle') announce(voices.get(voiceMenu.value)?.name || 'Default reading voice.');
  });
  speed.addEventListener('click', () => {
    rate = rate === 1 ? 1.5 : 1;
    speed.setAttribute('aria-pressed', String(rate === 1.5));
    applyPlaybackPreference();
    if (state !== 'idle') announce(rate === 1.5 ? 'Reading at 1.5 times normal speed.' : 'Normal reading speed.');
  });
  stop.addEventListener('click', () => finish('Reading stopped.'));
  window.addEventListener('pagehide', () => {
    if (state !== 'idle') finish('Reading stopped.');
  });
})();
