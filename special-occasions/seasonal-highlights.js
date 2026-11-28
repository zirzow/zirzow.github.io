/* Seasonal shop highlights stay hidden unless seasonal-highlights.json explicitly enables them.
   Date windows are inclusive and use the visitor's local calendar. */
(async () => {
  const host = document.querySelector('[data-seasonal-highlights]');
  if (!host) return;
  let settings;
  try {
    const response = await fetch('/special-occasions/seasonal-highlights.json', {cache: 'no-cache'});
    if (!response.ok) return;
    settings = await response.json();
  } catch {
    return;
  }
  if (settings.enabled !== true) return;

  const now = new Date();
  const date = [now.getMonth() + 1, now.getDate()]
    .map(part => String(part).padStart(2, '0')).join('-');
  const highlight = settings.highlights.find(({start, end}) => start <= end
    ? date >= start && date <= end
    : date >= start || date <= end);
  if (!highlight) return;

  const fragment = document.getElementById('seasonal-highlight-template').content.cloneNode(true);
  fragment.querySelector('.so-icon span').textContent = highlight.icon;
  fragment.querySelector('.az-kicker').textContent = highlight.label;
  fragment.querySelector('h2').textContent = highlight.title;
  fragment.querySelector('[data-highlight-description]').textContent = highlight.description;
  fragment.querySelector('a').href = settings.shopUrl;
  host.replaceChildren(fragment);
  host.hidden = false;
})();
