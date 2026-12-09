/* Read aloud is shared by pages, tools, games, and journal layouts. */
(() => {
  const reader = document.createElement('script');
  reader.src = '/read-aloud.js';
  document.head.append(reader);
})();
/* One site masthead. Product-specific menus and game controls stay in the page. */
(() => {
  const mount = document.querySelector('[data-site-header-mount]');
  const existing = document.querySelector('.az-header');
  const header = existing || document.createElement('header');
  header.classList.add('az-header', 'az-shared-header');
  header.innerHTML = `<div class="az-nav">
    <a class="az-brand" href="/">ZIRZOWLAB<span>.</span></a>
    <button class="az-theme" type="button">Color theme</button>
    <details class="az-translate">
      <summary>Translate page</summary>
      <ul aria-label="Translation languages"></ul>
    </details>
    <nav aria-label="Main navigation"></nav>
  </div>`;
  if (mount) mount.replaceWith(header);
  else if (!existing) {
    const skip = document.body.firstElementChild;
    if (skip?.classList.contains('az-skip')) skip.after(header);
    else document.body.prepend(header);
  }

  const languages = [
    ['es', 'Español'], ['fr', 'Français'], ['pt', 'Português'], ['ht', 'Kreyòl ayisyen'],
    ['zh-CN', '简体中文'], ['zh-TW', '繁體中文'], ['ar', 'العربية'], ['hi', 'हिन्दी'],
    ['bn', 'বাংলা'], ['ru', 'Русский'], ['de', 'Deutsch'], ['vi', 'Tiếng Việt'],
    ['ja', '日本語'], ['ko', '한국어'], ['tl', 'Filipino']
  ];
  const menu = header.querySelector('.az-translate');
  const list = menu.querySelector('ul');
  const page = new URL('https://zirzowlab.org/');
  page.pathname = location.pathname;
  for (const [language, name] of languages) {
    const url = new URL('https://translate.google.com/translate');
    url.search = new URLSearchParams({ sl: 'en', tl: language, u: page.href });
    const link = document.createElement('a');
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.lang = language === 'tl' ? 'fil' : language;
    link.dir = 'auto';
    link.translate = false;
    link.textContent = name;
    const item = document.createElement('li');
    item.append(link);
    list.append(item);
  }
  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    menu.querySelector('summary').focus();
    event.stopPropagation();
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
})();

/* Shared theme and motion control styling. */
const headerControlsStyle = document.createElement('style');
headerControlsStyle.textContent = `
.az-header.az-shared-header { display:block; position:relative; z-index:40; width:100%;
  margin:0; padding:0; max-width:none; text-align:start; }
.az-shared-header .az-nav { justify-content:flex-start; }
.az-shared-header .az-translate { position:relative; }
.az-shared-header .az-translate summary { box-sizing:border-box; min-height:44px; padding:.65rem .75rem;
  border:1px solid var(--az-edge); border-radius:.6rem; color:var(--az-ink); cursor:pointer;
  font:600 15px/1.35 system-ui,sans-serif; white-space:nowrap; }
.az-shared-header .az-translate ul { position:absolute; z-index:35; inset:calc(100% + .25rem) 0 auto auto;
  width:min(15rem,80vw); max-height:min(24rem,60vh); overflow-y:auto; margin:0; padding:.35rem;
  list-style:none; border:1px solid var(--az-edge); border-radius:.6rem; background:var(--az-card);
  box-shadow:0 .5rem 1.25rem #0003; }
.az-shared-header .az-translate a { display:flex; align-items:center; min-height:44px; padding:.35rem .65rem;
  border-radius:.35rem; color:var(--az-ink); text-decoration:none; font:600 15px/1.35 system-ui,sans-serif; }
.az-shared-header .az-translate a:is(:hover,:focus-visible) { background:var(--az-soft); }
@media (max-width:520px) {
  .az-shared-header .az-translate ul { inset-inline-end:auto; inset-inline-start:0; }
}

.az-header .az-theme,.az-header .az-motion { position:relative; justify-content:center; }
.az-header .az-theme { min-width:48px; padding-inline:0; border:0; background:transparent; }
.az-header .az-theme:focus:not(:focus-visible) { outline:none; }
.az-header .az-theme:focus-visible { outline-offset:1px; }
.az-header .az-motion { width:44px; padding-inline:0; }
.az-header [data-az-tooltip]::after {
  content:attr(data-az-tooltip); position:absolute; z-index:20; inset-block-start:calc(100% + 7px);
  inset-inline-end:0; width:max-content; max-width:min(14rem,70vw); padding:6px 9px; border-radius:6px;
  background:var(--az-card); color:var(--az-ink); border:1px solid var(--az-edge);
  font:600 12px/1.4 system-ui,sans-serif; pointer-events:none; opacity:0;
}
.az-header [data-az-tooltip]:hover::after,.az-header [data-az-tooltip]:focus-visible::after { opacity:1; }
.az-header .az-research-nav { position: relative; display: inline-flex; align-items: stretch; }
.az-header .az-research-nav > a { padding-inline-end: 4px; }
.az-header .az-research-nav > button { min-width: 32px; padding: 0; border: 0; color: var(--az-ink);
  background: transparent; font: inherit; cursor: pointer; }
.az-header .az-research-nav > button:is(:hover, :focus-visible) { color: var(--az-nav-hover, var(--az-accent)); }
.az-header .az-research-nav > ul { position: absolute; z-index: 30; inset: 100% auto auto 0; min-width: 13rem;
  margin: 0; padding: .35rem; list-style: none; border: 1px solid var(--az-edge); border-radius: .5rem;
  background: var(--az-card); box-shadow: 0 .5rem 1.25rem #0003; }
.az-header .az-research-nav li a { width: 100%; }
.az-theme-track { position:relative; display:block; width:48px; height:24px; border:1px solid var(--az-edge); border-radius:20px; background:var(--az-soft); }
.az-theme-thumb { position:absolute; inset:2px auto auto 2px; display:grid; place-items:center; width:20px; height:20px; border-radius:50%; background:var(--az-accent); color:var(--az-card); font:700 14px/1 system-ui,sans-serif; }
.az-theme[aria-checked="true"] .az-theme-thumb { transform:translateX(24px); }
.az-motion-icon { display:block; box-sizing:border-box; width:13px; height:14px; border-inline:4px solid currentColor; }
.az-motion[data-paused] .az-motion-icon { width:0; height:0; margin-inline-start:2px; border:7px solid transparent; border-inline-start:11px solid currentColor; border-inline-end:0; }
.az-motion[aria-disabled="true"] { cursor:default; opacity:.65; }
`;
document.head.append(headerControlsStyle);

/* Remember the visitor's theme across all site pages. */
(() => {
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll('.az-theme')];
  let saved;
  try { saved = localStorage.getItem('az-theme'); } catch (_) {}
  function apply(theme) {
    const dark = theme === 'dark';
    root.dataset.azTheme = theme;
    for (const button of buttons) {
      button.setAttribute('role', 'switch');
      button.setAttribute('aria-label', 'Dark mode');
      button.setAttribute('aria-checked', String(dark));
      button.dataset.azTooltip = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.querySelector('.az-theme-thumb').textContent = dark ? '☾' : '☀';
    }
  }
  for (const button of buttons) {
    const track = document.createElement('span');
    const thumb = document.createElement('span');
    track.className = 'az-theme-track';
    track.setAttribute('aria-hidden', 'true');
    thumb.className = 'az-theme-thumb';
    track.append(thumb);
    button.replaceChildren(track);
    button.addEventListener('click', () => {
      const theme = root.dataset.azTheme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('az-theme', theme); } catch (_) {}
      apply(theme);
    });
  }
  apply(saved === 'light' ? 'light' : 'dark');
})();

/* Shared footer: retain fallback if the request fails, and update copyright year after loading. */
function updateCopyrightYear(scope = document) {
  scope.querySelectorAll('[data-current-year]').forEach(element => {
    element.textContent = new Date().getFullYear();
  });
}
updateCopyrightYear();
document.querySelectorAll('[data-shared-footer]').forEach(async host => {
  try {
    const response = await fetch(new URL('/footer.html', location.origin), { cache: 'no-cache' });
    if (!response.ok) throw new Error('Footer unavailable');
    const template = document.createElement('template');
    template.innerHTML = await response.text();
    const footer = template.content.querySelector('footer.az-footer');
    if (!footer) throw new Error('Invalid footer');
    host.replaceChildren(footer);
    updateCopyrightYear(host);
  } catch (error) {
    updateCopyrightYear(host);
    console.warn('Using fallback footer:', error);
  }
});

/* One global decorative-animation control, next to the color theme toggle.
   Preferences persist across editorial pages. System reduced motion is honored. */
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  try { paused = localStorage.getItem('az-motion') === 'paused'; } catch (_) {}
  const theme = document.querySelector('.az-header .az-theme');
  if (!theme) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'az-motion';
  const icon = document.createElement('span');
  icon.className = 'az-motion-icon';
  icon.setAttribute('aria-hidden', 'true');
  button.append(icon);
  theme.after(button);
  function render() {
    const effective = paused || reduced.matches;
    root.toggleAttribute('data-az-motion-paused', effective);
    const label = reduced.matches ? 'Animations off by system preference'
      : effective ? 'Resume animations' : 'Pause animations';
    button.toggleAttribute('data-paused', effective);
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-disabled', String(reduced.matches));
    button.dataset.azTooltip = label;
  }
  button.addEventListener('click', () => {
    if (reduced.matches) return;
    paused = !paused;
    try { localStorage.setItem('az-motion', paused ? 'paused' : 'playing'); } catch (_) {}
    render();
  });
  if (reduced.addEventListener) reduced.addEventListener('change', render);
  render();
})();

/* Load newsletter after shared footer insertion, including nested posts. */
(()=>{let pending;function setup(){document.querySelectorAll('[data-newsletter]:not([data-loaded])').forEach(async host=>{host.dataset.loaded='true';try{if(!document.querySelector('link[href="/blog.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/blog.css';document.head.append(css)}pending ||= Promise.all([fetch('/newsletter.html',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.text()}),fetch('/newsletter-config.json',{cache:'no-cache'}).then(r=>r.json())]);const [html,config]=await pending;host.innerHTML=html;const form=host.querySelector('form');form.elements.source.value=location.pathname;const jerseyRequested=location.pathname.endsWith('/subscribe.html')&&new URLSearchParams(location.search).get('interest')==='jersey'&&host.id==='signup';if(jerseyRequested){const pref=form.querySelector('input[name="interests"][value="Caloosa Riders jersey updates"]');if(pref)pref.checked=true;const heading=host.querySelector('h2');if(heading)heading.textContent='Be part of the jersey reveal.';const intro=host.querySelector('.journal-signup > p:not(.az-kicker)');if(intro)intro.textContent='Register your interest in the upcoming Caloosa Riders jersey. Your preference will be saved with your regular signup; you can change it before submitting.';form.elements.source.value=location.pathname+'?interest=jersey';}const endpoint=config.endpoint;if(typeof endpoint==='string'&&/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)){form.action=endpoint;form.querySelector('button').disabled=false;form.querySelector('[data-newsletter-status]').textContent='Your details will be saved privately. No automatic emails are sent.'}}catch(e){console.warn('Newsletter unavailable',e)}})}setup();new MutationObserver(setup).observe(document.body,{childList:true,subtree:true});})();

/* Shared primary navigation. */
(() => {
  const researchPages = [
    ['Water Quality Lab', '/water-map.html', /^\/(?:water-.+|win-water-map|cwk-water-map|calusa-waterkeeper(?:-water-map)?)\.html$/],
    ['Shell Research Lab', '/shell-research.html', /^\/(?:shells|shell-.+|models)\.html$/],
    ['Seagrass', '/seagrass.html', /^\/eyes-on-seagrass\.html$/]
  ];
  const links = [
    ['Learn', '/learn.html', /^\/(?:games(?:\.html|\/)|(?:biology-i{1,2}|microbiology)-vocab\.html$)/],
    ['Endurance', '/cycling.html', /^\/(?:cycling|running|racing|caloosa-riders)\.html$/],
    ['Art', '/art.html'],
    ['Journal', '/blog.html', /^\/(?:blog|posts|field-notes|studio-notes|journal)\//],
    ['About', '/about.html']
  ];
  const path = location.pathname;
  function makeLink([label, href, related]) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    if (path === href) link.setAttribute('aria-current', 'page');
    else if (href === '/learn.html' && path.startsWith('/learn/')) link.setAttribute('aria-current', 'true');
    else if (related?.test(path)) link.setAttribute('aria-current', 'true');
    return link;
  }

  for (const [index, nav] of [...document.querySelectorAll('.az-header .az-nav nav')].entries()) {
    const group = document.createElement('div');
    group.className = 'az-research-nav';
    const researchLink = makeLink(['Research', '/research.html']);
    if (researchPages.some(([, href, related]) => path === href || related?.test(path))) {
      researchLink.setAttribute('aria-current', 'true');
    }
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = '▾';
    toggle.setAttribute('aria-label', 'Research submenu');
    const submenu = document.createElement('ul');
    submenu.id = 'az-research-submenu-' + index;
    toggle.setAttribute('aria-controls', submenu.id);
    for (const page of researchPages) {
      const item = document.createElement('li');
      item.append(makeLink(page));
      submenu.append(item);
    }

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      submenu.hidden = !open;
    }

    setOpen(false);
    toggle.addEventListener('click', () => setOpen(submenu.hidden));
    group.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !submenu.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
    group.addEventListener('focusout', event => {
      if (!group.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('click', event => {
      if (!group.contains(event.target)) setOpen(false);
    });
    group.append(researchLink, toggle, submenu);
    const [learn, endurance, art, journal, about] = links.map(makeLink);
    nav.replaceChildren(learn, group, journal, art, endurance, about);
  }
})();

/* Moderated comments: opt-in editorial pages, inert until owner deploys endpoint. */
(async()=>{
 if(document.querySelector('[data-journal-community]'))return;
 const page=location.pathname;
 if(!/^\/(?:science|shells|shell-morphometrics|models|nature|diving|cycling|caloosa-riders|art|calusa-waterkeeper|calusa-waterkeeper-water-map|cwk-water-map|win-water-map|water-research|water-map|blog)\.html$/.test(page)&&!/^\/(?:blog|posts|field-notes|journal)\/[a-z0-9/_-]+(?:\.html|\/)?$/.test(page))return;
 const main=document.querySelector('main');if(!main)return;
 try{
 const config=await fetch('/comments-config.json',{cache:'no-store'}).then(r=>r.json());
 if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(config.endpoint||''))return;
 const section=document.createElement('section');section.className='az-wrap';section.id='community-comments';section.setAttribute('aria-label','Community comments');
 const iframe=document.createElement('iframe');iframe.title='Moderated community comments';iframe.loading='lazy';iframe.style.cssText='width:100%;height:780px;border:1px solid var(--az-edge,#888);border-radius:12px;background:var(--az-card,transparent)';
 const url=new URL(config.endpoint);url.searchParams.set('page',page);url.searchParams.set('theme',document.documentElement.dataset.azTheme==='light'?'light':'dark');iframe.src=url.href;
 section.append(iframe);main.append(section);
 }catch(e){console.warn('Community comments unavailable',e)}
})();
