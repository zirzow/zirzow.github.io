(() => {
  const controls = document.getElementById('endurance-calendar-controls');
  const agenda = document.getElementById('endurance-agenda');
  const days = document.getElementById('endurance-days');
  const races = [...document.querySelectorAll('#upcoming-race-list article[data-race-end]')].map(card => {
    const title = card.querySelector('h3');
    const time = card.querySelector('time');
    card.id = 'race-' + card.dataset.raceEnd;
    return {title:title.textContent, start:time.dateTime.slice(0,10), end:card.dataset.raceEnd, date:time.textContent, link:'#' + card.id};
  });
  const eastern = new Intl.DateTimeFormat('en-US', {timeZone:'America/New_York',year:'numeric',month:'numeric'}).formatToParts(new Date());
  const getPart = type => Number(eastern.find(part => part.type === type).value);
  let month = new Date(getPart('year'), getPart('month') - 1, 1);
  const firstRace = races[0];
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
  function render() {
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
          const link = makeLink(events[0], day);
          link.setAttribute('aria-label', date + ' · ' + events.map(race => race.title).join(', '));
          cell.append(link);
        } else cell.textContent = day;
      }
    }
    agenda.replaceChildren();
    const thisMonth = races.filter(race => race.start <= key + '-' + maxDay && race.end >= key + '-01');
    for (const race of thisMonth) {
      const item = document.createElement('li');
      item.append(makeLink(race, race.title), ' · ' + race.date);
      agenda.append(item);
    }
    if (!thisMonth.length) {
      const item = document.createElement('li');
      item.textContent = 'No upcoming races listed this month.';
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
