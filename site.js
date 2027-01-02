/* Consistent tab icons for shared pages and nested lessons. */
(() => {
  if (document.head.querySelector('link[href*="favicon-light.png"]')) return;
  document.head.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]').forEach(link => link.remove());
  document.head.insertAdjacentHTML('beforeend', '<link rel="icon" type="image/png" sizes="64x64" href="/favicon-light.png?v=heart1" media="(prefers-color-scheme: light)"><link rel="icon" type="image/png" sizes="64x64" href="/favicon-dark.png?v=heart1" media="(prefers-color-scheme: dark)"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=heart1">');
})();
/* External website links open a separate tab, including asynchronously added links. */
(() => {
  const siteHosts = new Set(['zirzowlab.org', 'www.zirzowlab.org', 'zirzow.github.io', 'amandazirzow.com', 'www.amandazirzow.com']);
  const isExternal = href => {
    try {
      const url = new URL(href, document.baseURI);
      return (url.protocol === 'http:' || url.protocol === 'https:') &&
        url.hostname !== location.hostname && !siteHosts.has(url.hostname);
    } catch (_) { return false; }
  };
  function prepare(link) {
    if (!link || !link.matches('a[href], area[href]') || !isExternal(link.getAttribute('href'))) return;
    if (link.getAttribute('target') !== '_blank') link.setAttribute('target', '_blank');
    const rel = (link.getAttribute('rel') || '').split(/\s+/).filter(Boolean).filter(token => token.toLowerCase() !== 'opener');
    if (!rel.some(token => token.toLowerCase() === 'noopener')) rel.push('noopener');
    const safeRel = rel.join(' ');
    if (link.getAttribute('rel') !== safeRel) link.setAttribute('rel', safeRel);
  }
  function scan(root) {
    if (root.nodeType === 1) prepare(root);
    if (root.querySelectorAll) root.querySelectorAll('a[href], area[href]').forEach(prepare);
  }
  scan(document);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') prepare(record.target);
      else record.addedNodes.forEach(scan);
    }
  });
  observer.observe(document.documentElement, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'target', 'rel']
  });
  // A link may be activated immediately after insertion, before the observer fires.
  for (const eventName of ['click', 'auxclick', 'focusin', 'contextmenu']) {
    document.addEventListener(eventName, event => {
      const link = event.target.closest?.('a[href], area[href]');
      if (link) prepare(link);
    }, true);
  }
})();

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
    <form class="az-header-search" role="search" action="/search.html" aria-label="Search Zirzow Lab"><label class="az-search-label" for="az-header-query">Search Zirzow Lab</label><input id="az-header-query" type="search" name="q" placeholder="Search Zirzow Lab" autocomplete="off" maxlength="160"><button type="submit" aria-label="Search the site">⌕</button></form>
    <nav aria-label="Main navigation"></nav>
  </div>`;
  if (mount) mount.replaceWith(header);
  else if (!existing) {
    const skip = document.body.firstElementChild;
    if (skip?.classList.contains('az-skip')) skip.after(header);
    else document.body.prepend(header);
  }

  const language = document.createElement('div');
  language.className = 'az-page-language';
  language.setAttribute('translate', 'no');
  language.innerHTML = `<button type="button" disabled>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>
    </svg><span data-language-label lang="es">Español</span>
  </button><span role="status" hidden></span>`;
  header.querySelector('.az-nav nav').before(language);
  import('/page-language.js?v=inline-spinner').then(module => module.setupPageLanguage(language)).catch(() => {
    const status = language.querySelector('[role="status"]');
    status.hidden = false;
    status.textContent = 'Traducción no disponible.';
  });
})();

/* Shared theme and motion control styling. */
const headerControlsStyle = document.createElement('style');
headerControlsStyle.textContent = `
.az-header.az-shared-header { display:block; position:relative; z-index:40; width:100%;
  margin:0; padding:0; max-width:none; text-align:start; }
.az-shared-header .az-nav { justify-content:flex-start; }
.az-header-search{display:flex;flex:1 1 230px;max-width:320px;min-width:0;margin:0;align-items:center;border:1px solid var(--az-edge);border-radius:999px;background:var(--az-soft);overflow:hidden;}
.az-header-search:focus-within{outline:2px solid var(--az-accent);outline-offset:3px;}
.az-header-search .az-search-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}
.az-header-search input{min-width:0;flex:1;width:100%;min-height:44px;background:transparent;border:0;padding:0 8px 0 14px;color:var(--az-ink);font:500 14px system-ui,sans-serif;outline:none!important;}
.az-header-search button{min-height:44px;min-width:44px;border:0;background:transparent;color:var(--az-accent);font:700 24px system-ui,sans-serif;cursor:pointer;}
@media(max-width:650px){.az-header-search{flex:1 1 100%;max-width:none;order:1}.az-shared-header .az-nav nav{order:2}}
.az-page-language { position:relative; font:600 14px/1.3 system-ui,sans-serif; }
.az-header .az-page-language > button { display:inline-flex; align-items:center; gap:.45rem; min-height:44px;
  border:0; border-radius:0; padding:.3rem .2rem;
  background:transparent; color:var(--az-ink); font:inherit; cursor:pointer; box-shadow:none; }
.az-header .az-page-language > button:is(:hover,:focus-visible):not(:disabled) { color:var(--az-nav-hover,#7952ad); background:transparent; }
.az-header .az-page-language > button:focus-visible { outline:2px solid var(--az-nav-hover,#7952ad); outline-offset:3px; }
.az-header .az-page-language > button:disabled { opacity:.6; cursor:default; }
.az-page-language [role="status"]:not([hidden]) { position:absolute; inset:calc(100% + .35rem) 0 auto auto;
  background:var(--az-card); color:var(--az-ink); border:1px solid var(--az-edge); border-radius:.45rem;
  padding:.4rem .6rem; width:max-content; max-width:min(15rem,66vw); z-index:30; }
.az-page-language [role="status"][data-loading="true"]:not([hidden]) { inset:50% auto auto calc(100% + .2rem);
  transform:translateY(-50%); width:14px; height:14px; padding:0; border:0; border-radius:0; background:transparent;
  font-size:0; line-height:0; color:var(--az-nav-hover,#7952ad); pointer-events:none; }
.az-page-language [role="status"][data-loading="true"]::before { content:""; display:block; width:11px; height:11px;
  border:2px solid currentColor; border-right-color:transparent; border-radius:50%; animation:az-language-spin .8s linear infinite; }
@keyframes az-language-spin { to { transform:rotate(360deg); } }
html[data-az-motion-paused] .az-page-language [role="status"][data-loading="true"]::before { animation:none; }
@media(prefers-reduced-motion:reduce){.az-page-language [role="status"][data-loading="true"]::before { animation:none; }}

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
.az-header .az-nav-disclosure { position: relative; display: inline-flex; align-items: stretch; }
.az-header .az-nav-disclosure > a { padding-inline-end: 2px; }
.az-header .az-nav-disclosure > button { min-width: 32px; padding: 0; text-align: start; border: 0; color: var(--az-ink);
  background: transparent; font: inherit; font-size: 1.2em; cursor: pointer; }
.az-header .az-nav-disclosure > button:is(:hover, :focus-visible) { color: var(--az-nav-hover, var(--az-accent)); }
.az-header .az-nav-disclosure > ul { position: absolute; z-index: 30; inset: 100% auto auto 0; min-width: 13rem;
  margin: 0; padding: .35rem; list-style: none; border: 1px solid var(--az-edge); border-radius: .5rem;
  background: var(--az-card); box-shadow: 0 .5rem 1.25rem #0003; }
.az-header .az-nav-disclosure li a { width: 100%; }
.az-header .az-nav-disclosure .az-lab-menu {
  display:grid; grid-template-columns:1fr 44px; align-items:center;
}
.az-header .az-lab-menu > button {
  border:0; background:transparent; color:var(--az-ink); cursor:pointer;
  padding:0; height:44px; font:inherit; font-size:20px;
}
.az-header .az-lab-menu > button:is(:hover,:focus-visible) {color:var(--az-nav-hover)}
.az-header .az-lab-menu > button[aria-expanded=true] {transform:rotate(180deg)}
.az-header .az-lab-menu > ul {
  grid-column:1/-1; list-style:none; padding:0 0 0 5px; margin:0 0 5px 10px;
  border-radius:8px; background:var(--az-soft);
}
.az-header .az-lab-menu > ul[hidden] {display:none}
.az-header .az-lab-menu > ul li a {font-size:14px}
.az-header .az-nav-disclosure > ul {max-height:65vh; overflow-y:auto}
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
  apply(saved === 'dark' ? 'dark' : 'light');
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
(()=>{let pending;function setup(){document.querySelectorAll('[data-newsletter]:not([data-loaded])').forEach(async host=>{host.dataset.loaded='true';try{if(!document.querySelector('link[href="/blog.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/blog.css';document.head.append(css)}pending ||= Promise.all([fetch('/newsletter.html',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.text()}),fetch('/newsletter-config.json',{cache:'no-cache'}).then(r=>r.json())]);const [html,config]=await pending;host.innerHTML=html;const form=host.querySelector('form');form.elements.source.value=location.pathname;const jerseyRequested=location.pathname.endsWith('/subscribe.html')&&new URLSearchParams(location.search).get('interest')==='jersey'&&host.id==='signup';if(jerseyRequested){const pref=form.querySelector('input[name="interests"][value="Caloosa Riders jersey updates"]');if(pref)pref.checked=true;const heading=host.querySelector('h2');if(heading)heading.textContent='Be part of the jersey reveal.';const intro=host.querySelector('.journal-signup > p:not(.az-kicker)');if(intro)intro.textContent='Register your interest in the upcoming Caloosa Riders jersey. Your preference will be saved with your regular signup; you can change it before submitting.';form.elements.source.value=location.pathname+'?interest=jersey';}const friendParams=new URLSearchParams(location.search);if(location.pathname.endsWith('/subscribe.html')&&friendParams.get('interest')==='friends'&&host.id==='signup'){const topic=friendParams.get('topic');const topics={'virtual-labs':'Virtual labs','scientific-tools':'Scientific utilities','courses':'Course chapters','educator-resources':'Educator resources','multilingual-learning':'Multilingual learning'};const heading=host.querySelector('h2');if(heading)heading.textContent='Become a Friend of Zirzow Lab';const intro=host.querySelector('.journal-signup > p:not(.az-kicker)');if(intro)intro.textContent='Join for free and hear about new resources and project updates when available.';const pref=form.querySelector('input[value="Friends of Zirzow Lab"]');if(pref)pref.checked=true;form.elements.source.value=location.pathname+'?interest=friends';if(Object.hasOwn(topics,topic)){form.elements.source.value+='&topic='+encodeURIComponent(topic);const note=document.createElement('p');note.className='notice';note.textContent='Your roadmap preference: '+topics[topic]+'. It will be submitted with your signup.';form.prepend(note);}}const endpoint=config.endpoint;if(typeof endpoint==='string'&&/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)){form.action=endpoint;form.querySelector('button').disabled=false;form.querySelector('[data-newsletter-status]').textContent='Your details will be saved privately. No automatic emails are sent.'}}catch(e){console.warn('Newsletter unavailable',e)}})}setup();new MutationObserver(setup).observe(document.body,{childList:true,subtree:true});})();

/* Shared primary navigation. */
(() => {
  const researchPages = [
    ['Water Quality Lab', '/water-map.html', /^\/(?:water-.+|win-water-map|cwk-water-map|calusa-waterkeeper(?:-water-map)?)\.html$/],
    ['Shell Research Lab', '/shell-research.html', /^\/(?:shells|shell-.+|models)\.html$/],
    ['Mollusk Observation Explorer', '/research/mollusk-observations/'],
    ['Seagrass', '/seagrass.html', /^\/eyes-on-seagrass\.html$/]
  ];
  const labCourses = [
    ['General Biology I', '/virtual-labs/biology-i/'],
    ['General Biology II', '/virtual-labs/biology-ii/'],
    ['Microbiology', '/virtual-labs/microbiology/'],
    ['Environmental Science', '/virtual-labs/environmental-science/']
  ];
  const coursePages = [
    ['General Biology I', '/learn/biology-i/', /^\/learn\/biology-i\//],
    ['General Biology II', '/learn/biology-ii/', /^\/learn\/biology-ii\//],
    ['Microbiology', '/learn/microbiology/', /^\/learn\/microbiology\//],
    ['Introduction to Environmental Science', '/learn/environmental-science/', /^\/learn\/environmental-science\//],
    ['Part 107 Drone Pilot Certification Prep', '/learn/part-107/', /^\/learn\/part-107\//]
  ];
  const learnPages = [
    ['My learning (Student Portal)', '/learn/students/', /^\/learn\/students\//],
    ['Courses', '/learn/courses/', /^\/learn\/(?:courses|biology-i|biology-ii|microbiology|environmental-science|part-107)\//],
    ['Virtual Labs', '/virtual-labs/', /^\/virtual-labs\//],
    ['Biology Games', '/games.html', /^\/games\//],
    ['Study Resources', '/learn.html#study-resources', /^\/(?:biology-i{1,2}|microbiology)-vocab\.html$/],
    ['Educator Resource Center', '/learn/educators/', /^\/learn\/(?:educators|grade-analysis)\//],
    ['Open-Access Article Search', '/learn/article-search/'],
    ['Tutorials', '/learn/tutorials/', /^\/learn\/(?:tutorials|screenshots)\//]
  ];
  const utilityPages = [
    ['Scientific Data Studio', '/utilities/scientific-data-studio.html'],
    ['Scientific Image Studio', '/utilities/image-studio.html'],
    ['Laboratory Assistant', '/utilities/laboratory-assistant.html'],
    ['Scientific Calculator', '/utilities/scientific-calculator.html'],
    ['3D Model Builder', '/utilities/3d-builder.html'],
    ['Trail Finder', '/utilities/trail-finder.html'],
    ['Science Traveler', '/utilities/science-traveler.html']
  ];
  const links = [
    ['Endurance Lab', '/cycling.html', /^\/(?:cycling|running|racing|caloosa-riders)\.html$/],
    ['Art Studio', '/art.html'],
    ['Gifts', 'https://gift.zirzowlab.org/'],
    ['Journal', '/blog.html', /^\/(?:blog|posts|field-notes|studio-notes|journal)\//],
    ['About', '/about.html'],
    ['Support', '/support.html'],
    ['Search', '/search.html']
  ];
  const path = location.pathname;
  function makeLink([label, href, related]) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    if (path === href) link.setAttribute('aria-current', 'page');
    else if (href.includes('#') && path + location.hash === href) link.setAttribute('aria-current', 'location');
    else if (href === '/learn.html' && path.startsWith('/learn/')) link.setAttribute('aria-current', 'true');
    else if (related?.test(path)) link.setAttribute('aria-current', 'true');
    return link;
  }

  function makeDisclosure(label, href, pages, index) {
    const group = document.createElement('div');
    group.className = label === 'Research' ? 'az-nav-disclosure az-research-nav' : 'az-nav-disclosure';
    const parentLink = makeLink([label, href]);
    if (pages.some(([, url, related]) => path === url || related?.test(path))) {
      parentLink.setAttribute('aria-current', 'true');
    }
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = '▾';
    toggle.setAttribute('aria-label', label + ' submenu');
    const submenu = document.createElement('ul');
    submenu.id = 'az-' + label.toLowerCase() + '-submenu-' + index;
    toggle.setAttribute('aria-controls', submenu.id);
    const closeSubmenus = [];
    for (const page of pages) {
      const item = document.createElement('li');
      const link = makeLink(page);
      link.addEventListener('click', () => setOpen(false));
      item.append(link);
      const entries = page[1] === '/virtual-labs/' ? labCourses : page[1] === '/learn/courses/' ? coursePages : null;
      if (entries) {
        item.className = 'az-lab-menu';
        const arrow = document.createElement('button');
        arrow.type = 'button';
        arrow.textContent = '▾';
        arrow.setAttribute('aria-label', page[0] + ' submenu');
        const courses = document.createElement('ul');
        courses.id = 'az-' + (page[1] === '/virtual-labs/' ? 'lab' : 'overview') + '-courses-' + index;
        arrow.setAttribute('aria-controls', courses.id);
        for (const course of entries) {
          const row = document.createElement('li');
          const courseLink = makeLink(course);
          courseLink.addEventListener('click', () => setOpen(false));
          row.append(courseLink);
          courses.append(row);
        }
        function showCourses(open) {
          courses.hidden = !open;
          arrow.setAttribute('aria-expanded', String(open));
        }
        const closeCourses = () => showCourses(false);
        closeSubmenus.push(closeCourses);
        showCourses(false);
        arrow.addEventListener('click', () => showCourses(courses.hidden));
        item.addEventListener('keydown', event => {
          if (event.key === 'Escape' && !courses.hidden) {
            event.stopPropagation();
            closeCourses();
            arrow.focus();
          }
        });
        item.append(arrow, courses);
      }
      submenu.append(item);
    }

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      submenu.hidden = !open;
      if (!open) closeSubmenus.forEach(close => close());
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
    group.append(parentLink, toggle, submenu);
    return group;
  }

  for (const [index, nav] of [...document.querySelectorAll('.az-header .az-nav nav')].entries()) {
    const learn = makeDisclosure('Learn', '/learn.html', learnPages, index);
    const research = makeDisclosure('Research', '/research.html', researchPages, index);
    const [endurance, art, gifts, journal, about, support, search] = links.map(makeLink);
    const utilities = makeDisclosure('Utilities', '/utilities/', utilityPages, index);
    nav.replaceChildren(learn, research, utilities, journal, art, endurance, about, gifts, support, search);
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




/* Community impact: only lightweight, inline support elements. */
(()=>{const p=location.pathname;if(!document.querySelector('[data-zl-count]')&&p!=='/support.html'&&!/^\/(?:games|virtual-labs|utilities|journal|posts|field-notes|studio-notes|blog)\/.+/.test(p))return;if(!document.querySelector('link[href^="/community-support.css"]')){const css=document.createElement('link');css.rel='stylesheet';css.href='/community-support.css?v=1';document.head.append(css)}const script=document.createElement('script');script.src='/community-support.js?v=2';document.head.append(script)})();


/* Optional student learning tracker (does not grant educator privileges). */
(()=>{const p=location.pathname.replace(/index\.html$/,'');if(!/^\/(?:games\/[^/]+(?:\/[^/]+)?\/|virtual-labs\/environmental-science\/[^/]+\/|learn\/(?:biology-i\/(?:chapter-\d+|review-quiz)\/|environmental-science\/.+\/))$/.test(p)||/\/(?:biology-i|biology-ii|microbiology|environmental-science)\/$/.test(p)||/\/(?:nix-command|tidebreak)\//.test(p))return;const q=window.ZLStudentQueue=window.ZLStudentQueue||[];window.ZLStudentComplete=d=>q.push(d||{});const script=document.createElement('script');script.src='/student-learning.js?v=4';document.head.append(script);})();

/* Free Cloudflare Web Analytics: aggregate public-page usage only.
   No custom visitor ID, account data, activity scores or form contents. */
(() => {
  const locationPath = location.pathname.toLowerCase();
  if (!['zirzowlab.org','www.zirzowlab.org'].includes(location.hostname)) return;
  if (location.search || (location.hash && !/^#[a-zA-Z][a-zA-Z0-9_-]{0,50}$/.test(location.hash))) return;
  if (/(?:^|\/)(?:auth|account|accounts|login|signup|sign-in|admin|private|students|educators|student-research|profile|reset-password|certificate|certificates)(?:\/|\.html|$)/.test(locationPath)) return;
  if (/(?:^|\/)(?:privacy|learning-privacy|newsletter-privacy|subscribe|search|science-traveler|trail-finder)(?:\/|\.html|$)/.test(locationPath)) return;
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || navigator.doNotTrack === 'yes' || window.doNotTrack === '1') return;
  try { if (localStorage.getItem('zl-analytics-opt-out') === '1') return; } catch (_) { return; }
  if (document.querySelector('script[src*="static.cloudflareinsights.com/beacon.min.js"]')) return;
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.setAttribute('data-cf-beacon', JSON.stringify({token:'791c8320e31c465ebff30143df48f877'}));
  beacon.referrerPolicy = 'strict-origin-when-cross-origin';
  document.head.append(beacon);
})();

/* Founding campaign sharing; no marketing pixels or third-party widgets. */
(()=>{const b=document.getElementById('zl-share-campaign'),status=document.getElementById('zl-campaign-status');if(!b||!status)return;b.addEventListener('click',async()=>{const url='https://zirzowlab.org/support.html#founding-supporters';if(navigator.share){try{await navigator.share({title:'Founding Supporters of Zirzow Lab',text:'Help keep science education free and accessible.',url});return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(url);status.textContent='Campaign link copied.'}catch(_){status.textContent='Share this link: '+url}})})();
