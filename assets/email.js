/* Email links: instead of jumping straight into the phone's mail app (which
   may not be set up), copy the address and show a small note with the
   option to open the mail app anyway. */
(function () {
  var css = '' +
    '.em-toast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:3000;width:min(420px,calc(100vw - 28px));background:#1C1C1C;color:#FFFFFF;border:2px solid #1C1C1C;box-shadow:5px 5px 0 #FAB829;padding:14px 16px;font:400 15px/1.45 "Lexend",sans-serif;text-align:left;}' +
    '.em-toast[hidden]{display:none;}' +
    '.em-toast b{display:block;font:700 18px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;color:#FAB829;margin-bottom:4px;}' +
    '.em-toast .em-addr{display:block;font-weight:600;word-break:break-all;margin-bottom:10px;}' +
    '.em-toast .em-row{display:flex;gap:10px;flex-wrap:wrap;}' +
    '.em-toast a,.em-toast button{font:700 15px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;padding:9px 12px;border:2px solid #FFFFFF;background:transparent;color:#FFFFFF;text-decoration:none;cursor:pointer;}' +
    '.em-toast a{background:#FFFFFF;color:#1C1C1C;}' +
    '.em-copied{background:#FAB829 !important;color:#1C1C1C !important;text-align:center;}' +
    '@media (min-width:761px){.em-toast{bottom:28px;}}';
  var es = function () { return (document.documentElement.lang || '').indexOf('es') === 0; };
  var T = {
    en: { copied: '\u2713 Copied! Paste it into any email', manual: 'Our email address', open: 'Open email app', close: 'Close', tap: '\u2713 Copied' },
    es: { copied: '\u2713 \u00a1Copiado! P\u00e9galo en cualquier correo', manual: 'Nuestro correo', open: 'Abrir app de correo', close: 'Cerrar', tap: '\u2713 Copiado' }
  };
  var toast, timer;
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    toast = document.createElement('div'); toast.className = 'em-toast'; toast.hidden = true;
    toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = '<b></b><span class="em-addr"></span><div class="em-row"><a href="#"></a><button type="button"></button></div>';
    document.body.appendChild(toast);
    toast.querySelector('button').addEventListener('click', hide);
    toast.querySelector('a').addEventListener('click', function () { setTimeout(hide, 300); });
  }
  function hide() { toast.hidden = true; clearTimeout(timer); }
  function show(addr, href, copied) {
    var t = es() ? T.es : T.en;
    toast.querySelector('b').textContent = copied ? t.copied : t.manual;
    toast.querySelector('.em-addr').textContent = addr;
    var a = toast.querySelector('a'); a.href = href; a.textContent = t.open;
    toast.querySelector('button').textContent = t.close;
    toast.hidden = false; clearTimeout(timer); timer = setTimeout(hide, 9000);
  }
  document.addEventListener('click', function (e) {
    var link = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!link || link.closest('.em-toast')) return;
    e.preventDefault();
    var href = link.getAttribute('href');
    var addr = decodeURIComponent(href.slice(7).split('?')[0]);
    var done = function (ok) {
      show(addr, href, ok);
      if (!ok || link.dataset.emBusy) return;
      // Show it on the button they tapped too, so it's obvious something happened
      var t = es() ? T.es : T.en, w = link.offsetWidth;
      link.dataset.emBusy = '1'; link.dataset.emHtml = link.innerHTML;
      link.style.minWidth = w + 'px'; link.classList.add('em-copied'); link.textContent = t.tap;
      setTimeout(function () { link.innerHTML = link.dataset.emHtml; link.classList.remove('em-copied'); link.style.minWidth = ''; delete link.dataset.emBusy; }, 2500);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(addr).then(function () { done(true); }, function () { done(false); });
    else done(false);
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
