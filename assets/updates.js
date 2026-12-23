/* "Get campaign updates" sign-up. Put <div data-updates="footer"></div> anywhere
   (the value says where it came from), or call BSBC_updates.mount(el, {source, email, compact}).
   Sends to the coalition script, which adds the person to "Add people here". */
(function () {
  var T = {
    en: {
      h: 'Get campaign updates',
      p: 'Hearings, votes and ways to help pass the bill. Unsubscribe anytime.',
      cp: "Want to know when there's a hearing, a vote or another way to help pass the bill?",
      first: 'First name (optional)', email: 'Email',
      btn: 'Sign me up', one: 'Yes, send me updates',
      to: 'We\'ll send them to {e}.',
      done: "You're on the list. Thanks!", bad: 'Enter a valid email.',
      err: "That didn't go through. Try again, or email bmoresmallbizrights@gmail.com.",
      cell: 'Cell', txt: 'Text me campaign updates too', more: 'Get texts too',
      legal: 'I agree to get recurring texts from the Baltimore Small Business Coalition about hearings, votes and ways to help. Message frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Not required to sign up.',
      priv: 'Privacy policy', needcell: 'Add your cell number to get texts.', badcell: 'Enter a 10-digit cell number.'
    },
    es: {
      h: 'Recibe noticias de la campaña',
      p: 'Audiencias, votaciones y formas de ayudar a aprobar la ley. Date de baja cuando quieras.',
      cp: '¿Quieres saber cuándo hay una audiencia, una votación u otra forma de ayudar a aprobar la ley?',
      first: 'Nombre (opcional)', email: 'Correo',
      btn: 'Inscríbeme', one: 'Sí, envíenme noticias',
      to: 'Las enviaremos a {e}.',
      done: '¡Listo! Ya estás en la lista.', bad: 'Escribe un correo válido.',
      err: 'No se pudo enviar. Inténtalo de nuevo o escribe a bmoresmallbizrights@gmail.com.',
      cell: 'Celular', txt: 'También envíenme mensajes de texto', more: 'Recibir mensajes de texto',
      legal: 'Acepto recibir mensajes de texto recurrentes de Baltimore Small Business Coalition sobre audiencias, votaciones y formas de ayudar. La frecuencia varía. Pueden aplicarse tarifas de mensajes y datos. Responde STOP para cancelar o HELP para ayuda. No es obligatorio para inscribirte.',
      priv: 'Política de privacidad', needcell: 'Escribe tu celular para recibir mensajes de texto.', badcell: 'Escribe un número de celular de 10 dígitos.'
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
    '.upd .upd-go{font:800 18px "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:10px 18px;min-height:44px;border:2px solid #1C1C1C;background:#D94F3D;color:#FFFFFF;cursor:pointer;flex:0 0 auto;}' +
    '.upd .upd-go:hover{background:#B83D2D;}.upd .upd-go:disabled{opacity:.6;cursor:default;}' +
    'div.upd label,div.upd input{margin:0;}.upd .upd-chk input{margin-top:2px;}.upd .upd-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;}' +
    '.upd .upd-msg{font-size:14px;font-weight:600;margin:10px 0 0;min-height:1.2em;}' +
    '.upd .upd-msg:empty{display:none;}.upd .upd-to{font-size:13px;color:#3D3D3D;margin:8px 0 0;}' +
    '.upd .upd-sms label{flex:none;}.upd .upd-sms{flex:1 1 100%;display:flex;flex-direction:column;gap:6px;margin-top:4px;}' +
    '.upd .upd-sms .upd-cellwrap{display:flex;flex-direction:column;gap:4px;font:700 13px "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.06em;max-width:260px;}' +
    '.upd .upd-chk{display:flex;flex-direction:row;align-items:flex-start;gap:8px;font:600 14px Lexend,sans-serif;text-transform:none;letter-spacing:0;flex:none;}' +
    '.upd .upd-chk input{width:24px;height:24px;min-height:0;margin:2px 0 0;padding:0;flex:none;accent-color:#D94F3D;}' +
    'div.upd p.upd-legal{font-size:12.5px;line-height:1.4;color:#3D3D3D;margin:0;}' +
    '.upd .upd-more{flex:1 1 100%;align-self:flex-start;background:none;border:0;padding:6px 0;min-height:40px;font:600 14px Lexend,sans-serif;color:#1C1C1C;text-decoration:underline;cursor:pointer;text-align:left;}' +
    '.upd .upd-sms[hidden]{display:none;}.upd h4{font-size:22px;}.upd{padding:16px 18px;}.upd p{margin-bottom:10px;}' +
    '.upd.compact .upd-go{flex:1 1 100%;}' +
    '.upd.bare{border:0;box-shadow:none;padding:0;background:none;max-width:none;margin:8px 0 0;}.upd.bare h4,.upd.bare .upd-p,.upd.bare .upd-more,.upd.bare .upd-sms,.upd.bare .upd-le{display:none;}.upd.bare label{flex:1 1 150px;}.upd.bare .upd-go{font-size:17px;padding:8px 14px;}.upd.bare .upd-msg{margin-top:6px;}' +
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
    el.classList.add('upd'); if (opts.compact) el.classList.add('compact'); if (opts.bare) el.classList.add('bare');
    el.innerHTML = '<h4></h4><p class="upd-p"></p><form novalidate>' +
      (email ? '' :
        '<label for="' + id + 'e"><span class="upd-le"></span><input id="' + id + 'e" name="email" type="email" autocomplete="email" required></label>') +
      (email ? '' : '<button type="submit" class="upd-go"></button>') +
      '<span class="upd-hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></span>' +
      '<button type="button" class="upd-more" aria-expanded="false" aria-controls="' + id + 's"></button>' +
      '<div class="upd-sms" id="' + id + 's" hidden><label class="upd-cellwrap" for="' + id + 'c"><span class="upd-lc"></span><input id="' + id + 'c" name="phone" type="tel" autocomplete="tel" maxlength="20"></label>' +
      '<label class="upd-chk" for="' + id + 'x"><input id="' + id + 'x" name="textok" type="checkbox"><span class="upd-lt"></span></label>' +
      '<p class="upd-legal"></p></div>' + (email ? '<button type="submit" class="upd-go"></button>' : '') + '</form>' +
      (email ? '<p class="upd-to"></p>' : '') +
      '<p class="upd-msg" aria-live="polite"></p>';
    var m = { el: el, opts: opts, email: email, done: false };
    function labels() {
      el.querySelector('h4').textContent = opts.title || t('h');
      el.querySelector('.upd-p').textContent = opts.text || (opts.compact ? t('cp') : t('p'));
      var lf = el.querySelector('.upd-lf'); if (lf) lf.textContent = t('first');
      var le = el.querySelector('.upd-le'); if (le) le.textContent = t('email');
      var to = el.querySelector('.upd-to'); if (to) to.textContent = t('to').replace('{e}', email);
      el.querySelector('.upd-lc').textContent = t('cell'); el.querySelector('.upd-lt').textContent = t('txt'); var lg = el.querySelector('.upd-legal'); lg.textContent = t('legal') + ' '; var pl = document.createElement('a'); pl.href = '/privacy'; pl.target = '_blank'; pl.style.color = 'inherit'; pl.textContent = t('priv'); lg.appendChild(pl);
      el.querySelector('.upd-more').textContent = t('more') + (el.querySelector('.upd-sms').hidden ? ' +' : ' \u2212');
      var ei = el.querySelector('input[type=email]'); if (ei && opts.placeholder) { ei.placeholder = opts.placeholder; ei.setAttribute('aria-label', opts.placeholder); }
      if (!m.done) el.querySelector('.upd-go').textContent = opts.btn || (email ? t('one') : t('btn'));
      else el.querySelector('.upd-msg').textContent = opts.done || t('done');
    }
    m.labels = labels; labels(); mounted.push(m);
    el.querySelector('.upd-more').addEventListener('click', function () {
      var box = el.querySelector('.upd-sms'); box.hidden = !box.hidden;
      this.setAttribute('aria-expanded', String(!box.hidden)); labels();
      if (!box.hidden) box.querySelector('input[type=tel]').focus();
    });

    el.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, msg = el.querySelector('.upd-msg'), btn = f.querySelector('.upd-go');
      var addr = email || (f.email.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(addr)) { msg.textContent = t('bad'); if (f.email) f.email.focus(); return; }
      var smsOpen = !el.querySelector('.upd-sms').hidden; if (!smsOpen) f.textok.checked = false;
      var ph = (f.phone.value || '').replace(/\D/g, ''); if (ph.length === 11 && ph[0] === '1') ph = ph.slice(1);
      if (f.textok.checked && !ph) { msg.textContent = t('needcell'); f.phone.focus(); return; }
      if (f.textok.checked && ph.length !== 10) { msg.textContent = t('badcell'); f.phone.focus(); return; }
      if (!endpoint()) { msg.textContent = t('err'); return; }
      btn.disabled = true; msg.textContent = '';
      var data = new URLSearchParams({ form: 'updates', email: addr, first: (f.first && f.first.value) || opts.first || '', source: opts.source || 'site', website: f.website.value, t: String(Math.round(performance.now())) });
      if (f.textok.checked) { data.append('phone', ph); data.append('textok', 'Yes'); data.append('consent', t('txt') + '. ' + t('legal')); }
      fetch(endpoint(), { method: 'POST', body: data }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r || !r.ok) throw new Error('failed');
        m.done = true; f.hidden = true; var to = el.querySelector('.upd-to'); if (to) to.hidden = true;
        msg.textContent = opts.done || t('done');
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
