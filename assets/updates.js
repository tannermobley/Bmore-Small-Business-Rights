/* "Get campaign updates" sign-up. Put <div data-updates="footer"></div> anywhere
   (the value says where it came from), or call BSBC_updates.mount(el, {source, email, compact}).
   Sends to the coalition script, which adds the person to "Add people here". */
(function () {
  var T = {
    en: {
      h: 'Get campaign updates',
      p: "We'll email you when there's a hearing, a vote or another way to help pass the Small Business Bill of Rights. You can unsubscribe anytime.",
      cp: "Want to know when there's a hearing, a vote or another way to help pass the bill?",
      first: 'First name (optional)', email: 'Email',
      btn: 'Sign me up', one: 'Yes, send me updates',
      to: 'We\'ll send them to {e}.',
      done: "You're on the list. Thanks!", bad: 'Enter a valid email.',
      err: "That didn't go through. Try again, or email bmoresmallbizrights@gmail.com."
    },
    es: {
      h: 'Recibe noticias de la campaña',
      p: 'Te avisaremos por correo cuando haya una audiencia, una votación u otra forma de ayudar a aprobar la Carta de Derechos para Pequeños Negocios. Puedes darte de baja cuando quieras.',
      cp: '¿Quieres saber cuándo hay una audiencia, una votación u otra forma de ayudar a aprobar la ley?',
      first: 'Nombre (opcional)', email: 'Correo',
      btn: 'Inscríbeme', one: 'Sí, envíenme noticias',
      to: 'Las enviaremos a {e}.',
      done: '¡Listo! Ya estás en la lista.', bad: 'Escribe un correo válido.',
      err: 'No se pudo enviar. Inténtalo de nuevo o escribe a bmoresmallbizrights@gmail.com.'
    }
  };
  var css =
    '.upd{background:#FFFFFF;border:2px solid #1C1C1C;box-shadow:5px 5px 0 #1C1C1C;padding:20px;color:#1C1C1C;text-align:left;max-width:520px;margin:0 auto;}' +
    '.upd h4{font:800 26px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;margin:0 0 8px;color:#1C1C1C;}' +
    '.upd p{font-size:15px;line-height:1.5;margin:0 0 12px;color:#1C1C1C;}' +
    '.upd form{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin:0;}' +
    '.upd label{display:flex;flex-direction:column;gap:4px;flex:1 1 160px;font:700 13px "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.06em;color:#1C1C1C;}' +
    '.upd input{font:16px Lexend,sans-serif;padding:10px 12px;border:2px solid #1C1C1C;border-radius:0;background:#FFFFFF;color:#1C1C1C;min-height:44px;box-sizing:border-box;width:100%;}' +
    '.upd input:focus{outline:3px solid #FAB829;outline-offset:1px;}' +
    '.upd button{font:800 18px "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:10px 18px;min-height:44px;border:2px solid #1C1C1C;background:#D94F3D;color:#FFFFFF;cursor:pointer;flex:0 0 auto;}' +
    '.upd button:hover{background:#B83D2D;}.upd button:disabled{opacity:.6;cursor:default;}' +
    '.upd .upd-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;}' +
    '.upd .upd-msg{font-size:14px;font-weight:600;margin:10px 0 0;min-height:1.2em;}' +
    '.upd .upd-to{font-size:13px;color:#3D3D3D;margin:8px 0 0;}' +
    '.upd.compact{box-shadow:none;padding:14px 16px;background:#FFF6DC;}.upd.compact h4{font-size:20px;}.upd.compact p{font-size:14px;}';
  var styled = false;
  function lang() { return (document.documentElement.lang || '').toLowerCase().indexOf('es') === 0 || (document.body && document.body.classList.contains('es')) ? 'es' : 'en'; }
  function t(k) { return T[lang()][k]; }
  function endpoint() { return window.BSBC_ENDPOINT || ''; }
  var mounted = [];

  function mount(el, opts) {
    opts = opts || {};
    if (!styled) { var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); styled = true; }
    var id = 'upd' + Math.random().toString(36).slice(2, 8);
    var email = String(opts.email || '').trim();
    el.classList.add('upd'); if (opts.compact) el.classList.add('compact');
    el.innerHTML = '<h4></h4><p class="upd-p"></p><form novalidate>' +
      (email ? '' :
        '<label for="' + id + 'f"><span class="upd-lf"></span><input id="' + id + 'f" name="first" type="text" autocomplete="given-name" maxlength="60"></label>' +
        '<label for="' + id + 'e"><span class="upd-le"></span><input id="' + id + 'e" name="email" type="email" autocomplete="email" required></label>') +
      '<span class="upd-hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></span>' +
      '<button type="submit"></button></form>' +
      (email ? '<p class="upd-to"></p>' : '') +
      '<p class="upd-msg" aria-live="polite"></p>';
    var m = { el: el, opts: opts, email: email, done: false };
    function labels() {
      el.querySelector('h4').textContent = t('h');
      el.querySelector('.upd-p').textContent = opts.compact ? t('cp') : t('p');
      var lf = el.querySelector('.upd-lf'); if (lf) lf.textContent = t('first');
      var le = el.querySelector('.upd-le'); if (le) le.textContent = t('email');
      var to = el.querySelector('.upd-to'); if (to) to.textContent = t('to').replace('{e}', email);
      if (!m.done) el.querySelector('button').textContent = email ? t('one') : t('btn');
      else el.querySelector('.upd-msg').textContent = t('done');
    }
    m.labels = labels; labels(); mounted.push(m);

    el.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, msg = el.querySelector('.upd-msg'), btn = f.querySelector('button');
      var addr = email || (f.email.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(addr)) { msg.textContent = t('bad'); if (f.email) f.email.focus(); return; }
      if (!endpoint()) { msg.textContent = t('err'); return; }
      btn.disabled = true; msg.textContent = '';
      var data = new URLSearchParams({ form: 'updates', email: addr, first: (f.first && f.first.value) || opts.first || '', source: opts.source || 'site', website: f.website.value, t: String(Math.round(performance.now())) });
      fetch(endpoint(), { method: 'POST', body: data }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !r.ok) throw new Error('failed');
        m.done = true; f.hidden = true; var to = el.querySelector('.upd-to'); if (to) to.hidden = true;
        msg.textContent = t('done');
      }).catch(function () { btn.disabled = false; msg.textContent = t('err'); });
    });
    return el;
  }

  function relabel() { mounted.forEach(function (m) { m.labels(); }); }
  function init() {
    document.querySelectorAll('[data-updates]').forEach(function (el) { mount(el, { source: el.getAttribute('data-updates') }); });
    var mo = new MutationObserver(relabel);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    if (document.body) mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  window.BSBC_updates = { mount: mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
