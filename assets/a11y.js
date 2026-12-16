/* Accessibility tools for bmoresmallbusinessrights.com
   - Skip link and keyboard focus outlines (only show when using a keyboard)
   - "Accessibility" menu: bigger text, easier-to-read font, more contrast,
     underlined links, stop animations, read the page aloud
   Settings are remembered in this browser. Nothing changes for anyone who
   doesn't open the menu. */
(function () {
  var KEY = 'bsbc-a11y';
  var OPTS = ['speak', 'big', 'font', 'contrast', 'links', 'still'];
  var root = document.documentElement;
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}

  function apply() {
    OPTS.forEach(function (k) { root.classList.toggle('a11y-' + k, !!saved[k]); });
    if (saved.font && !document.getElementById('a11y-font')) {
      var l = document.createElement('link');
      l.id = 'a11y-font'; l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap';
      document.head.appendChild(l);
    }
  }
  apply(); // runs in <head>, before the page paints

  /* More contrast: deepen the brand red and darken gray text, element by element,
     so the look stays the same, just stronger. Undone exactly when switched off. */
  var touched = [];
  function rgb(str) { var m = (str || '').match(/\d+(\.\d+)?/g); return m ? m.map(Number) : null; }
  function isRed(c) { return c && c.length >= 3 && (c[3] === undefined || c[3] > 0) && c[0] > 170 && c[1] < 95 && c[2] < 80; }
  function isMidGray(c) { if (!c || (c[3] !== undefined && c[3] === 0)) return false; var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]); return mx - mn < 40 && mx > 55 && mx < 150; }
  function isPaleOnRed(c, bg) { return c && c[0] > 235 && c[1] > 215 && c[2] > 210 && !(c[0] === 255 && c[1] === 255 && c[2] === 255) && isRed(bg); }
  function setImp(el, prop, val) { touched.push([el, prop, el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)]); el.style.setProperty(prop, val, 'important'); }
  function contrastOn() {
    if (touched.length) return;
    document.querySelectorAll('body *').forEach(function (el) {
      if (el.closest('.a11y-panel, svg')) return;
      var cs = getComputedStyle(el), c = rgb(cs.color), bg = rgb(cs.backgroundColor);
      if (isRed(bg)) setImp(el, 'background-color', '#A83224');
      if (isRed(c)) setImp(el, 'color', '#9E2E22');
      else if (isMidGray(c)) setImp(el, 'color', '#1C1C1C');
      else if (isPaleOnRed(c, bg)) setImp(el, 'color', '#FFFFFF');
      if (isRed(rgb(cs.borderLeftColor))) setImp(el, 'border-left-color', '#A83224');
    });
  }
  function contrastOff() {
    touched.reverse().forEach(function (t) { t[0].style.removeProperty(t[1]); if (t[2]) t[0].style.setProperty(t[1], t[2], t[3]); });
    touched = [];
  }
  function syncContrast() { if (document.readyState === 'loading') return; saved.contrast ? contrastOn() : contrastOff(); }

  var css = '' +
    '.a11y-skip{position:absolute;left:12px;top:-80px;z-index:10000;background:#1C1C1C;color:#FFFFFF;padding:12px 18px;font:700 16px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;text-decoration:none;border:3px solid #FAB829;}' +
    '.a11y-skip:focus{top:12px;}' +
    ':focus-visible{outline:3px solid #1C1C1C !important;outline-offset:3px !important;box-shadow:0 0 0 6px #FAB829 !important;}' +
    '.a11y-btn{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;flex-shrink:0;background:#FFFFFF;border:2px solid #1C1C1C;box-shadow:3px 3px 0 #1C1C1C;cursor:pointer;padding:0;margin-left:10px;}' +
    '.a11y-btn:hover,.a11y-btn[aria-expanded="true"]{background:#FAB829;}' +
    '.a11y-btn svg{width:24px;height:24px;}' +
    '.a11y-btn{position:relative;}' +
    '.a11y-btn:after{content:attr(data-tip);position:absolute;top:calc(100% + 9px);right:-2px;background:#1C1C1C;color:#FFFFFF;padding:6px 10px;font:700 14px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.05em;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .12s;z-index:5;}' +
    '.a11y-btn:hover:after,.a11y-btn:focus-visible:after{opacity:1;}' +
    '.a11y-btn[aria-expanded="true"]:after{opacity:0 !important;}' +
    'html.a11y-speak main p,html.a11y-speak main li,html.a11y-speak main h1,html.a11y-speak main h2,html.a11y-speak main h3,html.a11y-speak main blockquote,html.a11y-speak main td{cursor:pointer;}' +
    '.a11y-speaking{background:#FAB829 !important;color:#1C1C1C !important;box-shadow:0 0 0 4px #FAB829 !important;}' +
    '.a11y-hint{font-size:13px;line-height:1.4;margin:-2px 0 10px;color:#1C1C1C;}' +
    '.a11y-right{display:flex;align-items:center;flex-shrink:0;}' +
    '.a11y-panel{position:fixed;z-index:9999;right:16px;top:64px;width:min(330px,calc(100vw - 32px));max-height:calc(100vh - 90px);overflow:auto;background:#FFFFFF;border:3px solid #1C1C1C;box-shadow:6px 6px 0 #1C1C1C;padding:16px;font-family:"Lexend",sans-serif;color:#1C1C1C;text-align:left;}' +
    '.a11y-panel[hidden]{display:none;}' +
    '.a11y-panel h2{font:800 24px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;margin:0 0 12px;letter-spacing:.02em;text-shadow:2px 2px 0 #FAB829;}' +
    '.a11y-opt{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;background:#FFFFFF;color:#1C1C1C;border:2px solid #1C1C1C;padding:10px 12px;margin:0 0 8px;font:700 17px/1.1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.03em;cursor:pointer;text-align:left;}' +
    '.a11y-opt:hover{background:#C8E6F5;}' +
    '.a11y-opt .sw{flex-shrink:0;width:38px;height:20px;border:2px solid #1C1C1C;background:#FFFFFF;position:relative;}' +
    '.a11y-opt .sw:after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;background:#1C1C1C;transition:left .15s;}' +
    '.a11y-opt[aria-pressed="true"]{background:#FAB829;}' +
    '.a11y-opt[aria-pressed="true"] .sw:after{left:20px;}' +
    '.a11y-row{display:flex;gap:8px;margin-top:4px;}' +
    '.a11y-row button{flex:1;border:2px solid #1C1C1C;box-shadow:3px 3px 0 #1C1C1C;padding:10px;font:700 16px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.03em;cursor:pointer;}' +
    '.a11y-read{background:#1C1C1C;color:#FFFFFF;}' +
    '.a11y-reset{background:#FFFFFF;color:#1C1C1C;}' +
    /* the options */
    'html.a11y-big main p,html.a11y-big main li,html.a11y-big main blockquote,html.a11y-big main summary,html.a11y-big main td,html.a11y-big main th,html.a11y-big main label,html.a11y-big footer p,html.a11y-big .counter-bar{font-size:120% !important;line-height:1.55 !important;}' +
    'html.a11y-big main p p,html.a11y-big main li p,html.a11y-big main li li{font-size:100% !important;}' +
    'html.a11y-font body,html.a11y-font body *:not(svg):not(svg *){font-family:"Atkinson Hyperlegible",Verdana,sans-serif !important;letter-spacing:.01em !important;}' +
    'html.a11y-links main a,html.a11y-links footer a{text-decoration:underline !important;text-underline-offset:3px;text-decoration-thickness:2px;}' +
    'html.a11y-still *,html.a11y-still *:before,html.a11y-still *:after{animation:none !important;transition:none !important;scroll-behavior:auto !important;}' +
    '@media print{.a11y-btn,.a11y-panel,.a11y-skip{display:none !important;}}';

  var T = {
    en: { speak: 'Tap text to hear it', hint: 'Turn this on, then tap any paragraph or heading and it will be read out loud. You can also highlight text to hear just that part.', title: 'Accessibility', open: 'Accessibility options', skip: 'Skip to main content', big: 'Bigger text', font: 'Easier-to-read font', contrast: 'More contrast', links: 'Underline links', still: 'Stop animations', read: 'Read page aloud', stop: 'Stop reading', reset: 'Reset', close: 'Close' },
    es: { speak: 'Toca el texto para escucharlo', hint: 'Actívalo y luego toca cualquier párrafo o título para escucharlo en voz alta. También puedes seleccionar texto para escuchar solo esa parte.', title: 'Accesibilidad', open: 'Opciones de accesibilidad', skip: 'Saltar al contenido', big: 'Texto más grande', font: 'Letra más fácil de leer', contrast: 'Más contraste', links: 'Subrayar enlaces', still: 'Detener animaciones', read: 'Leer la página en voz alta', stop: 'Dejar de leer', reset: 'Restablecer', close: 'Cerrar' }
  };
  function lang() { return (root.lang || 'en').indexOf('es') === 0 ? 'es' : 'en'; }

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#C8E6F5" stroke="#1C1C1C" stroke-width="2"/><circle cx="12" cy="6.6" r="1.9" fill="#D94F3D"/><path d="M6.5 9.6c3.7 1 7.3 1 11 0M12 10.6v4.2M12 14.6l-2.7 4.6M12 14.6l2.7 4.6" fill="none" stroke="#1C1C1C" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

    // skip link
    var main = document.querySelector('main');
    if (main) {
      if (!main.id) main.id = 'main';
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      var skip = document.createElement('a');
      skip.className = 'a11y-skip'; skip.href = '#' + main.id;
      document.body.insertBefore(skip, document.body.firstChild);
    }

    // menu button goes next to the EN/ES switch (pages without one get only the skip link)
    var toggle = document.querySelector('.site-bar .lang-toggle, .site-bar .lang');
    var btn = null, panel = null;
    if (toggle) {
      var wrap = document.createElement('div'); wrap.className = 'a11y-right';
      toggle.parentNode.insertBefore(wrap, toggle); wrap.appendChild(toggle);
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'a11y-btn';
      btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'a11y-panel');
      btn.innerHTML = ICON; wrap.appendChild(btn);

      panel = document.createElement('div');
      panel.id = 'a11y-panel'; panel.className = 'a11y-panel'; panel.hidden = true;
      panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'a11y-title');
      var h = '<h2 id="a11y-title"></h2>';
      OPTS.forEach(function (k) { h += '<button type="button" class="a11y-opt" data-k="' + k + '" aria-pressed="false"><span></span><i class="sw" aria-hidden="true"></i></button>'; });
      h = h.replace('</button>', '</button><p class="a11y-hint"></p>');
      h += '<div class="a11y-row"><button type="button" class="a11y-read"></button><button type="button" class="a11y-reset"></button></div>';
      panel.innerHTML = h;
      document.body.appendChild(panel);

      btn.addEventListener('click', function () { panel.hidden ? openP() : closeP(); });
      panel.addEventListener('click', function (e) {
        var o = e.target.closest('.a11y-opt');
        if (o) { var k = o.dataset.k; saved[k] = !saved[k]; save(); if (k === 'speak' && !saved.speak) stopReading(); }
        if (e.target.closest('.a11y-reset')) { saved = {}; save(); stopReading(); }
        if (e.target.closest('.a11y-read')) { reading ? stopReading() : readPage(); }
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { closeP(); btn.focus(); } });
      document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) closeP(); });
      if (!('speechSynthesis' in window)) { panel.querySelector('.a11y-read').hidden = true; panel.querySelector('[data-k="speak"]').hidden = true; panel.querySelector('.a11y-hint').hidden = true; }
    }

    function openP() {
      var r = btn.getBoundingClientRect();
      panel.style.top = Math.round(r.bottom + 10) + 'px';
      panel.hidden = false; btn.setAttribute('aria-expanded', 'true'); label();
      panel.querySelector('.a11y-opt').focus();
    }
    function closeP() { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }

    function save() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} apply(); syncContrast(); label(); }

    function label() {
      var t = T[lang()];
      if (skip) skip.textContent = t.skip;
      if (!btn) return;
      btn.setAttribute('aria-label', t.open); btn.setAttribute('data-tip', t.title);
      panel.querySelector('.a11y-hint').textContent = t.hint;
      panel.querySelector('#a11y-title').textContent = t.title;
      panel.querySelectorAll('.a11y-opt').forEach(function (o) {
        o.querySelector('span').textContent = t[o.dataset.k];
        o.setAttribute('aria-pressed', String(!!saved[o.dataset.k]));
      });
      panel.querySelector('.a11y-read').textContent = reading ? t.stop : t.read;
      panel.querySelector('.a11y-reset').textContent = t.reset;
    }

    // read aloud, sentence by sentence (long single utterances get cut off in some browsers)
    var reading = false;
    function readPage() {
      var src = document.querySelector('main') || document.body;
      var text = (src.innerText || '').replace(/\s+/g, ' ').trim();
      var parts = text.match(/[^.!?¿¡]+[.!?]*/g) || [text];
      var l = lang() === 'es' ? 'es-US' : 'en-US';
      speechSynthesis.cancel(); reading = true; label();
      parts.forEach(function (p, i) {
        var u = new SpeechSynthesisUtterance(p.trim()); u.lang = l; u.rate = 0.95;
        if (i === parts.length - 1) u.onend = function () { reading = false; label(); };
        speechSynthesis.speak(u);
      });
    }
    function say(text, el) {
      if (!('speechSynthesis' in window) || !text) return;
      speechSynthesis.cancel();
      document.querySelectorAll('.a11y-speaking').forEach(function (x) { x.classList.remove('a11y-speaking'); });
      var parts = text.replace(/\s+/g, ' ').trim().match(/[^.!?¿¡]+[.!?]*/g) || [text];
      var l = lang() === 'es' ? 'es-US' : 'en-US';
      if (el) el.classList.add('a11y-speaking');
      parts.forEach(function (p, i) {
        var u = new SpeechSynthesisUtterance(p.trim()); u.lang = l; u.rate = 0.95;
        if (i === parts.length - 1) u.onend = function () { if (el) el.classList.remove('a11y-speaking'); };
        speechSynthesis.speak(u);
      });
    }
    // Tap text to hear it: reads a highlighted selection, or the paragraph/heading that was tapped.
    // Links, buttons and form fields keep working normally.
    document.addEventListener('click', function (e) {
      if (!saved.speak || e.target.closest('a, button, input, textarea, select, summary, label, iframe, .a11y-panel, .site-bar')) return;
      var sel = String(window.getSelection ? window.getSelection() : '').trim();
      if (sel.length > 1) { say(sel); return; }
      var el = e.target.closest('main p, main li, main h1, main h2, main h3, main h4, main blockquote, main td, main th, footer p');
      if (el) say(el.innerText, el);
    });
    function stopReading() { if ('speechSynthesis' in window) speechSynthesis.cancel(); document.querySelectorAll('.a11y-speaking').forEach(function (x) { x.classList.remove('a11y-speaking'); }); reading = false; label(); }

    syncContrast();
    label();
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
