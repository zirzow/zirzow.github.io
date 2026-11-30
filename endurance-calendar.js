(() => {
  const controls = document.getElementById('endurance-calendar-controls');
  const agenda = document.getElementById('endurance-agenda');
  const days = document.getElementById('endurance-days');
  const races = [...document.querySelectorAll('#upcoming-race-list article[data-race-end]')].map(card => {
    const title = card.querySelector('h3');
    const time = card.querySelector('time');
    card.id = 'race-' + card.dataset.raceEnd;
    return {title:title.textContent, start:time.dateTime.slice(0,10), end:card.dataset.raceEnd, date:card.querySelector('[data-race-date]').textContent.trim(), registration:card.querySelector('.race-location-copy > a.az-button'), link:'#' + card.id};
  });
  const firstRace = races[0];
  for (const item of document.querySelectorAll('#past-race-list li[data-race-end]')) {
    const end = item.dataset.raceEnd;
    const title = item.querySelector('strong').textContent;
    const date = item.textContent.slice(title.length).replace(/^\s*·\s*/, '');
    const start = item.dataset.raceStart || item.querySelector('time')?.dateTime.slice(0,10) || end;
    item.id ||= 'past-race-' + end;
    races.push({title, start, end, date, link:'#' + item.id, past:true});
  }
  races.sort((a, b) => a.start.localeCompare(b.start));
  const eastern = new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York',year:'numeric',month:'numeric'}).formatToParts(new Date());
  const getPart = type => Number(eastern.find(part => part.type === type).value);
  let month = new Date(getPart('year'), getPart('month') - 1, 1);
  if (firstRace) {
    const [year, number] = firstRace.start.split('-').map(Number);
    month = new Date(year, number - 1, 1);
  }
  const formatMonth = new Intl.DateTimeFormat('en-US', {month:'long',year:'numeric'});
  const makeLink = (race, text) => {
    const link = document.createElement('a');
    link.href = race.link;
    link.textContent = text;
    return link;
  };
  let dismiss = () => {};
  function makeEvent(events, label, accessibleName) {
    const wrapper = document.createElement('span');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'endurance-event';
    trigger.textContent = label;
    trigger.setAttribute('aria-label', accessibleName);
    trigger.setAttribute('aria-expanded', 'false');

    const panel = document.createElement('span');
    panel.className = 'endurance-event-popover';
    panel.setAttribute('popover', 'manual');
    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'endurance-event-close';
    closeButton.textContent = '×';
    closeButton.setAttribute('aria-label', 'Close race details');
    panel.append(closeButton);
    for (const event of events) {
      const title = document.createElement('strong');
      title.textContent = event.title;
      const date = document.createElement('span');
      date.textContent = event.date;
      panel.append(title, date);
      if (event.registration) {
        const registration = event.registration.cloneNode(false);
        registration.className = '';
        registration.textContent = 'Race registration';
        registration.setAttribute('aria-label', 'Register for ' + event.title);
        panel.append(registration);
      }
      panel.append(makeLink(event, event.past ? 'View past race' : 'View race card'));
    }
    wrapper.append(trigger, panel);

    let timer;
    function close() {
      clearTimeout(timer);
      if (!panel.matches(':popover-open')) return;
      panel.hidePopover();
      trigger.setAttribute('aria-expanded', 'false');
    }
    function open() {
      clearTimeout(timer);
      if (panel.matches(':popover-open')) return;
      dismiss();
      panel.showPopover();
      trigger.setAttribute('aria-expanded', 'true');
      dismiss = close;
      const anchor = trigger.getBoundingClientRect();
      const width = panel.offsetWidth, height = panel.offsetHeight;
      panel.style.left = Math.max(8, Math.min(anchor.left, document.documentElement.clientWidth - width - 8)) + 'px';
      panel.style.top = Math.max(8, anchor.bottom + height <= window.innerHeight - 8 ? anchor.bottom : anchor.top - height) + 'px';
    }
    function leave(event) {
      if (event.pointerType === 'touch') return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!panel.contains(document.activeElement)) close();
      }, 180);
    }
    for (const element of [trigger, panel]) {
      element.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') open();
      });
      element.addEventListener('pointerleave', leave);
    }
    trigger.addEventListener('click', open);
    closeButton.addEventListener('click', () => { close(); trigger.focus(); });
    wrapper.addEventListener('focusout', event => {
      if (!wrapper.contains(event.relatedTarget)) close();
    });
    wrapper.addEventListener('keydown', event => {
      if (event.key === 'Escape' && panel.matches(':popover-open')) {
        event.preventDefault();
        close();
        trigger.focus();
      }
    });
    return wrapper;
  }
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.endurance-event, .endurance-event-popover')) dismiss();
  });
  window.addEventListener('resize', () => dismiss());

  function render() {
    dismiss();
    const year = month.getFullYear(), m = month.getMonth();
    const key = year + '-' + String(m + 1).padStart(2, '0');
    const maxDay = new Date(year, m + 1, 0).getDate();
    document.getElementById('endurance-month').textContent = formatMonth.format(month);
    days.replaceChildren();
    for (let slot = 0; slot < month.getDay() + maxDay; slot += 7) {
      const row = days.insertRow();
      for (let weekday = 0; weekday < 7; weekday++) {
        const cell = row.insertCell();
        const day = slot + weekday - month.getDay() + 1;
        if (day < 1 || day > maxDay) continue;
        const date = key + '-' + String(day).padStart(2, '0');
        const events = races.filter(race => race.start <= date && race.end >= date);
        if (events.length) {
          cell.dataset.race = '';
          cell.append(makeEvent(events, day, date + ' · ' + events.map(race => race.title).join(', ')));
        } else cell.textContent = day;
      }
    }
    agenda.replaceChildren();
    const thisMonth = races.filter(race => race.start <= key + '-' + maxDay && race.end >= key + '-01');
    for (const race of thisMonth) {
      const item = document.createElement('li');
      item.append(makeEvent([race], race.title, race.title + ' details'), ' · ' + race.date);
      agenda.append(item);
    }
    if (!thisMonth.length) {
      const item = document.createElement('li');
      item.textContent = 'No races listed this month.';
      agenda.append(item);
    }
  }
  for (const [id,offset] of [['endurance-prev',-1],['endurance-next',1]]) {
    document.getElementById(id).addEventListener('click', () => {
      month = new Date(month.getFullYear(), month.getMonth() + offset, 1);
      render();
    });
  }
  render();
  controls.hidden = false;
})();
