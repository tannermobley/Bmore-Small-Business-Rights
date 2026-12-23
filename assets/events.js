/* Events for the Resources page.
   Reads the "Events" tab of the coalition sheet through the Apps Script endpoint (?events=1).
   Upcoming events are listed by date; the day after an event it moves to "Past events" by itself.
   BSBC's own events get a highlighted card, and the next one also shows as a banner at the top. */
(function () {
  var SEED = [
    { date: '2027-01-31', tba: true, title: 'Neighborhood Captain Training', title_es: 'Capacitación para Capitanes de Vecindario',
      where: '', blurb: 'Learn how to bring the businesses on your block into the campaign.',
      blurb_es: 'Aprende a sumar a los negocios de tu cuadra a la campaña.', link: '', photo: '', ours: true, recap: '' },
    { date: '2026-12-16', time: '7:30 PM', title: 'BSBC Holiday Potluck', title_es: 'Comida navideña de BSBC',
      where: 'Meander Art Bar', blurb: 'Owners, neighbors and volunteers sharing food to close out the year.',
      blurb_es: 'Dueños, vecinos y voluntarios compartiendo comida para cerrar el año.',
      link: '', photo: '/assets/events/potluck-2026.jpg', ours: true, recap: 'https://lightroom.adobe.com/shares/6bd36e8f504d47268e23e10bfde9e621' }
  ];
  var T = {
    en: { title: 'Events', intro: 'Coalition events plus workshops and hearings worth your time.', upcoming: 'Coming up', past: 'Past events',
          ours: 'BSBC event', partner: 'Partner event', more: 'Show {n} more', morePast: 'More past events', none: 'Nothing on the calendar right now. Get updates below so you hear about the next one.',
          details: 'Details and RSVP', soon: 'Date coming soon', tbaDay: 'TBA', notify: 'Email me the details', notifyH: 'Get the details', notifyP: "We'll email you the date and place as soon as they're set.", recap: 'See photos', next: 'Next BSBC event', see: 'See details' },
    es: { title: 'Eventos', intro: 'Eventos de la coalición y talleres y audiencias que valen la pena.', upcoming: 'Próximamente', past: 'Eventos pasados',
          ours: 'Evento de BSBC', partner: 'Evento aliado', more: 'Ver {n} más', morePast: 'Más eventos pasados', none: 'No hay nada en el calendario por ahora. Recibe noticias abajo para enterarte del próximo.',
          details: 'Detalles y registro', soon: 'Fecha por anunciar', tbaDay: 'Pronto', notify: 'Envíenme los detalles', notifyH: 'Recibe los detalles', notifyP: 'Te enviaremos la fecha y el lugar en cuanto los tengamos.', recap: 'Ver fotos', next: 'Próximo evento de BSBC', see: 'Ver detalles' }
  };
  var events = SEED, sec = document.getElementById('events'), banner = document.getElementById('next-event');
  if (!sec) return;

  function lang() { return document.documentElement.lang === 'es' ? 'es' : 'en'; }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function safe(u) { return /^(https:\/\/|\/assets\/)/.test(u || '') ? u : ''; }
  function day(e) { var p = String(e.date).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function when(e, l) {
    if (e.tba) { var m = day(e).toLocaleDateString(l === 'es' ? 'es-US' : 'en-US', { month: 'long' }); return m.charAt(0).toUpperCase() + m.slice(1) + ' · ' + T[l].soon; }
    var d = day(e), s = d.toLocaleDateString(l === 'es' ? 'es-US' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    return s + (e.time ? ' · ' + e.time : '');
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }

  function card(e, l, past) {
    var t = T[l], title = (l === 'es' && e.title_es) || e.title, blurb = (l === 'es' && e.blurb_es) || e.blurb;
    var link = past ? safe(e.recap) : safe(e.link), label = past ? t.recap : t.details, d = day(e);
    var photo = safe(e.photo);
    var wide = photo && e.ours, alt = l === 'es' ? 'Fotos de ' + title : 'Photo from ' + title;
    var cls = e.ours ? ' ev-ours' : e.partner ? ' ev-partner' : ' ev-other';
    return '<article class="ev' + cls + (past ? ' ev-past' : '') + (wide ? ' ev-wide' : '') + '">' +
      (wide ? '<img class="ev-hero" src="' + esc(photo) + '" alt="' + esc(alt) + '" loading="lazy">' : '') +
      '<div class="ev-row">' +
      (photo && !wide ? '<img class="ev-photo" src="' + esc(photo) + '" alt="" loading="lazy">' :
        '<div class="ev-date" aria-hidden="true"><span>' + esc(d.toLocaleDateString(l === 'es' ? 'es-US' : 'en-US', { month: 'short' })) + '</span><b' + (e.tba ? ' class="ev-tba"' : '') + '>' + (e.tba ? esc(t.tbaDay) : d.getDate()) + '</b></div>') +
      '<div class="ev-body">' + (e.ours ? '<span class="ev-tag">' + esc(t.ours) + '</span>' : e.partner ? '<span class="ev-tag ev-tag-p">' + esc(t.partner) + '</span>' : '') +
      '<h3>' + (link && !e.ours && !e.partner ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">' + esc(title) + ' &rarr;</a>' : esc(title)) + '</h3><p class="ev-when">' + esc(when(e, l)) + (e.where ? ' · ' + esc(e.where) : '') + '</p>' +
      (blurb && (e.ours || e.partner) ? '<p class="ev-blurb">' + esc(blurb) + '</p>' : '') +
      (!past && e.tba && !link ? '<button type="button" class="ev-notify" data-ev="' + esc(e.title) + '">' + esc(t.notify) + '</button><div class="ev-signup" hidden></div>' : '') +
      (link && (e.ours || e.partner) ? '<a class="ev-link" href="' + esc(link) + '" target="_blank" rel="noopener" data-goatcounter-click="event-' + (past ? 'recap' : 'details') + '">' + esc(label) + ' &rarr;</a>' : '') +
      '</div></div></article>';
  }

  function render() {
    var l = lang(), t = T[l], now = today();
    var up = events.filter(function (e) { return day(e) >= now; }).sort(function (a, b) { return day(a) - day(b); });
    var past = events.filter(function (e) { return day(e) < now; }).sort(function (a, b) { return day(b) - day(a); }).slice(0, 3);
    // Our own events first within the same week, so they never get buried under outside listings
    function rank(e) { return e.ours ? 2 : e.partner ? 1 : 0; }
    up.sort(function (a, b) { var w = Math.floor((day(a) - now) / 6048e5) - Math.floor((day(b) - now) / 6048e5); return w || (rank(b) - rank(a)) || (day(a) - day(b)); });
    var SHOW = 3;
    function list(arr, isPast, label) {
      var first = arr.slice(0, isPast ? 1 : SHOW), rest = arr.slice(isPast ? 1 : SHOW);
      return first.map(function (e) { return card(e, l, isPast); }).join('') +
        (rest.length ? '<details class="ev-more"><summary>' + esc(label.replace('{n}', rest.length)) + '</summary>' +
          rest.map(function (e) { return card(e, l, isPast); }).join('') + '</details>' : '');
    }
    sec.innerHTML = '<h2>' + esc(t.title) + '</h2><p class="ev-intro">' + esc(t.intro) + '</p>' +
      '<h3 class="ev-head">' + esc(t.upcoming) + '</h3>' +
      (up.length ? list(up, false, t.more) : '<p class="ev-none">' + esc(t.none) + '</p>') +
      (past.length ? '<h3 class="ev-head">' + esc(t.past) + '</h3>' + list(past, true, t.morePast) : '');
    if (banner) {
      var next = up.filter(function (e) { return e.ours; })[0];
      banner.hidden = !next;
      if (next) banner.innerHTML = '<span class="ne-label">' + esc(t.next) + '</span> <b>' + esc((l === 'es' && next.title_es) || next.title) + '</b> <span class="ne-when">' + esc(when(next, l)) + '</span> <a href="#events">' + esc(t.see) + ' &rarr;</a>';
    }
  }

  sec.addEventListener('click', function (ev) {
    var b = ev.target.closest('.ev-notify'); if (!b) return;
    var box = b.nextElementSibling, t = T[lang()];
    if (!box.hasChildNodes() && window.BSBC_updates) window.BSBC_updates.mount(box, { source: 'event: ' + b.getAttribute('data-ev'), compact: true, title: t.notifyH, text: t.notifyP });
    box.hidden = !box.hidden; b.hidden = !box.hidden;
    if (!box.hidden) { var i = box.querySelector('input[type=email]'); if (i) i.focus(); }
  });
  render();
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  var ep = window.BSBC_ENDPOINT;
  if (ep && window.fetch) {
    fetch(ep + (ep.indexOf('?') > -1 ? '&' : '?') + 'events=1').then(function (r) { return r.json(); }).then(function (d) {
      if (d && Array.isArray(d.events) && d.events.length) { events = d.events; render(); }
    }).catch(function () {});
  }
})();
