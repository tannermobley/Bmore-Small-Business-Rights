/* Checks email and phone fields as people type, and catches common email typos.
   Used on the join and press forms. Exposes BSBCCheck.email(v) and BSBCCheck.phone(v) for the submit checks. */
(function () {
  var TYPOS = {
    'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com',
    'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.om': 'gmail.com', 'gmailcom': 'gmail.com', 'gmaill.com': 'gmail.com',
    'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'yhaoo.com': 'yahoo.com',
    'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmal.com': 'hotmail.com',
    'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'outlook.con': 'outlook.com', 'outloo.com': 'outlook.com',
    'iclod.com': 'icloud.com', 'icloud.co': 'icloud.com', 'icloud.con': 'icloud.com', 'icoud.com': 'icloud.com',
    'comcast.ner': 'comcast.net', 'comcast.com': 'comcast.net', 'verizon.ner': 'verizon.net', 'aol.co': 'aol.com', 'aol.con': 'aol.com'
  };
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(v || '').trim()); }
  function suggest(v) {
    var m = String(v || '').trim().match(/^([^\s@]+)@([^\s@]+)$/); if (!m) return '';
    var d = m[2].toLowerCase(), fix = TYPOS[d] || (/\.(con|cmo|ocm|vom|xom)$/.test(d) ? d.replace(/\.[a-z]+$/, '.com') : '');
    return fix ? m[1] + '@' + fix : '';
  }
  function digits(v) { var d = String(v || '').replace(/\D/g, ''); return d.length === 11 && d[0] === '1' ? d.slice(1) : d; }
  function phoneOk(v) { return !String(v || '').trim() || digits(v).length === 10; }
  function pretty(v) { var d = digits(v); return d.length === 10 ? d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6) : v; }

  function note(input) {
    var n = input.parentNode.querySelector('.field-note');
    if (!n) { n = document.createElement('div'); n.className = 'field-note'; n.setAttribute('aria-live', 'polite'); input.insertAdjacentElement('afterend', n); }
    return n;
  }
  function clear(input) { var n = note(input); n.innerHTML = ''; n.className = 'field-note'; input.removeAttribute('aria-invalid'); }
  function bad(input, html) { var n = note(input); n.innerHTML = html; n.className = 'field-note bad'; input.setAttribute('aria-invalid', 'true'); }

  function wire() {
    document.querySelectorAll('input[type=email]').forEach(function (el) {
      el.addEventListener('blur', function () {
        el.value = el.value.trim();
        if (!el.value) return clear(el);
        var s = suggest(el.value);
        if (s) {
          var n = note(el); n.className = 'field-note tip'; n.textContent = 'Did you mean ';
          var b = document.createElement('button'); b.type = 'button'; b.textContent = s;
          b.addEventListener('click', function () { el.value = s; clear(el); el.focus(); });
          n.appendChild(b); n.appendChild(document.createTextNode('?'));
          return;
        }
        if (!emailOk(el.value)) return bad(el, 'That email doesn\'t look right. Check for a missing @ or a typo.');
        clear(el);
      });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) clear(el); });
    });
    document.querySelectorAll('input[type=tel]').forEach(function (el) {
      el.addEventListener('blur', function () {
        if (!el.value.trim()) return clear(el);
        if (!phoneOk(el.value)) return bad(el, 'Phone numbers need 10 digits, like 410-555-1234.');
        el.value = pretty(el.value); clear(el);
      });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) clear(el); });
    });
  }
  // Social handle: turn "instagram.com/shopname/", "@@shopname" or "shopname" into @shopname
  document.querySelectorAll('input#social, input[name=social]').forEach(function (el) {
    el.addEventListener('blur', function () {
      var v = el.value.trim(); if (!v) return;
      var m = v.match(/(?:instagram|facebook|tiktok|x|twitter)\.com\/(?:@)?([A-Za-z0-9._]+)/i);
      if (!m && /\s/.test(v)) return;   // a name with spaces isn't a handle, so leave it as typed
      var h = m ? m[1] : v.replace(/^@+/, '');
      if (/^[A-Za-z0-9._]{2,30}$/.test(h)) el.value = '@' + h;
    });
  });
  var css = document.createElement('style');
  css.textContent = '.field-note{font-size:14px;line-height:1.4;margin:6px 0 0;min-height:0}.field-note:empty{display:none}' +
    '.field-note.bad{color:#B23A2B;font-weight:500}.field-note.tip{color:#1C1C1C}' +
    '.field-note button{font:inherit;font-weight:700;background:#FAB829;border:2px solid #1C1C1C;padding:1px 6px;margin:0 2px;cursor:pointer;color:#1C1C1C}' +
    'input[aria-invalid=true]{border-color:#B23A2B !important}';
  document.head.appendChild(css);
  window.BSBCCheck = { email: emailOk, phone: phoneOk, suggest: suggest };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
