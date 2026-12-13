const preference = 'az-page-language';
const excluded = '[aria-hidden="true"],script,style,code,pre,kbd,samp,textarea,input:not([placeholder]),[contenteditable]:not([contenteditable="false"]),[translate="no"],.notranslate,[data-no-translate]';
const attributes = ['alt', 'title', 'aria-label', 'placeholder', 'data-az-tooltip'];
const labels = new Map(Object.entries({
  'Learn':'Aprender', 'Research':'Investigación', 'Research submenu':'Submenú de investigación',
  'Journal':'Diario', 'Art':'Arte', 'Endurance':'Resistencia', 'About':'Acerca de',
  'Main navigation':'Navegación principal', 'Skip to content':'Saltar al contenido',
  'Water Quality Lab':'Laboratorio de calidad del agua', 'Shell Research Lab':'Laboratorio de investigación de conchas',
  'Seagrass':'Pastos marinos', 'Dark mode':'Modo oscuro', 'Switch to light mode':'Cambiar al modo claro',
  'Switch to dark mode':'Cambiar al modo oscuro', 'Pause animations':'Pausar animaciones',
  'Resume animations':'Reanudar animaciones', 'Read aloud':'Leer en voz alta',
  'Pause':'Pausar', 'Resume':'Reanudar', 'Stop':'Detener', 'Start from…':'Empezar desde…',
  'Reading voice':'Voz de lectura', 'Voice: default':'Voz predeterminada'
}));

function remember(language) {
  try { localStorage.setItem(preference, language); } catch {}
}

function savedSpanish() {
  try { return localStorage.getItem(preference) === 'es'; } catch { return false; }
}

export function setupPageLanguage(control) {
  const button = control.querySelector('button');
  const label = button.querySelector('[data-language-label]');
  const status = control.querySelector('[role="status"]');
  const originalLanguage = document.documentElement.lang;
  const translated = new Map();
  const fixedOptions = new Set();
  const cache = new Map(labels);
  let active = false;
  let worker;
  let pending = null;
  let timer;

  function announce(message = '', loading = false) {
    status.dataset.loading = String(loading);
    status.textContent = message;
    status.hidden = !message;
  }

  function showLanguage(language) {
    const target = language === 'es' ? 'en' : 'es';
    label.lang = target;
    label.textContent = target === 'en' ? 'English' : 'Español';
  }

  function restore() {
    active = false;
    observer.disconnect();
    window.removeEventListener('scroll', schedule);
    clearTimeout(timer);
    timer = undefined;
    worker?.terminate();
    worker = undefined;
    pending = null;
    for (const [node, changes] of translated) {
      for (const change of changes.values()) {
        if (change.read() === change.output) change.write(change.original);
      }
    }
    translated.clear();
    for (const option of fixedOptions) {
      if (option.getAttribute('value') === option.dataset.azEnglishValue) option.removeAttribute('value');
      delete option.dataset.azEnglishValue;
    }
    fixedOptions.clear();
    document.documentElement.lang = originalLanguage;
    showLanguage('en');
  }

  function textEntry(node) {
    return {node, key:'text', read:() => node.data, write:text => { node.data = text; }};
  }

  function attributeEntry(node, key) {
    return {node, key, read:() => node.getAttribute(key), write:text => node.setAttribute(key, text)};
  }

  function apply(entry, translation) {
    if (!entry.node.isConnected || entry.read() !== entry.original || !translation) return;
    const output = entry.original.replace(/^(\s*)[\s\S]*?(\s*)$/, (_, before, after) => before + translation + after);
    if (output === entry.original) return;
    if (entry.key === 'text') {
      const option = entry.node.parentElement.closest('option');
      if (option && !option.hasAttribute('value')) {
        const value = option.value;
        option.dataset.azEnglishValue = value;
        option.value = value;
        fixedOptions.add(option);
      }
    }
    if (!translated.has(entry.node)) translated.set(entry.node, new Map());
    translated.get(entry.node).set(entry.key, {...entry, output});
    entry.write(output);
  }

  function schedule() {
    if (!active || pending || timer != null) return;
    timer = setTimeout(() => {
      timer = undefined;
      scan();
    }, 120);
  }

  const observer = new MutationObserver(schedule);

  function scan() {
    if (!active || pending) return;
    for (const node of translated.keys()) if (!node.isConnected) translated.delete(node);
    for (const option of fixedOptions) if (!option.isConnected) fixedOptions.delete(option);
    const waiting = new Map();
    const later = new Map();
    const position = new Map();

    function enqueue(entry) {
      const element = entry.key === 'text' ? entry.node.parentElement : entry.node;
      const box = element.closest('select') || element;
      if (!position.has(box)) {
        const rect = box.getBoundingClientRect();
        position.set(box, rect.width && rect.height ? rect.bottom > 0 && rect.top < innerHeight ? waiting : later : null);
      }
      const bucket = position.get(box);
      if (!bucket) return;
      const original = entry.read();
      const text = original?.trim();
      if (!text || !/[A-Za-z]{2}/.test(text) || translated.get(entry.node)?.get(entry.key)?.output === original) return;
      entry.original = original;
      if (cache.has(text)) {
        apply(entry, cache.get(text));
      } else if (bucket.has(text)) {
        bucket.get(text).push(entry);
      } else if (bucket.size < 12) {
        bucket.set(text, [entry]);
      }
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.nodeType === Node.ELEMENT_NODE && (node.matches(excluded) || node.hidden)
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) enqueue(textEntry(node));
      else for (const name of attributes) if (node.hasAttribute(name)) enqueue(attributeEntry(node, name));
      if (waiting.size >= 12) break;
    }
    for (const [text, entries] of later) {
      if (waiting.has(text)) waiting.get(text).push(...entries);
      else if (waiting.size < 12) waiting.set(text, entries);
    }
    if (!waiting.size) {
      document.documentElement.lang = 'es';
      announce();
      return;
    }
    pending = waiting;
    if (!worker) {
      try {
        worker = new Worker('/page-language-worker.js', {type:'module'});
      } catch {
        failed();
        return;
      }
      worker.addEventListener('message', event => {
        if (!active || event.target !== worker || !pending) return;
        if (event.data.error || event.data.results?.length !== pending.size) {
          failed();
          return;
        }
        let index = 0;
        for (const [text, entries] of pending) {
          const translation = event.data.results[index++]?.trim() || text;
          cache.set(text, translation);
          entries.forEach(entry => apply(entry, translation));
        }
        document.documentElement.lang = 'es';
        pending = null;
        schedule();
      });
      worker.addEventListener('error', failed);
    }
    announce('Traduciendo la página…', true);
    worker.postMessage([...waiting.keys()]);
  }

  function failed() {
    if (!active) return;
    restore();
    remember('en');
    announce('No se pudo cargar la traducción. Pulsa Español para volver a intentar.');
  }

  function translatePage() {
    if (active) return;
    active = true;
    remember('es');
    showLanguage('es');
    observer.observe(document.body, {
      subtree:true, childList:true, characterData:true, attributes:true,
      attributeFilter:['hidden', 'class', 'aria-hidden', ...attributes]
    });
    window.addEventListener('scroll', schedule, {passive:true});
    scan();
  }

  button.addEventListener('click', () => {
    if (!active) {
      translatePage();
      return;
    }
    restore();
    remember('en');
    announce();
  });
  button.disabled = false;
  if (savedSpanish()) translatePage();
}
