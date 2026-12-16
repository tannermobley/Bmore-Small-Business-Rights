/* "I sent my letter" share card.
   Draws a 1080x1920 Instagram story image in the coalition's style, with the
   person's letter number and (optionally) their neighborhood, then lets them
   share it straight to their phone's share sheet or download it. */
(function () {
  var W = 1080, H = 1920;
  var INK = '#1C1C1C', YEL = '#FAB829', RED = '#D94F3D', SKY = '#C8E6F5', SKY2 = '#A8D4EC';
  var imgs = {};
  function load(src) {
    if (imgs[src]) return imgs[src];
    imgs[src] = new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
    return imgs[src];
  }
  function es() { return (document.documentElement.lang || '').indexOf('es') === 0; }

  var T = {
    en: { hook: ['Tired of', 'empty', 'storefronts?'], so: 'So I wrote my councilmember.', num: 'Letter #', of: 'of 750', count: 'letters sent', from: 'from ', turn: 'Your turn', mins: 'It takes one minute', url: 'bmoresmallbusinessrights.com', title: 'Share that you sent your letter', lead: 'Post this to your story so your friends send theirs too. Add a link sticker to bmoresmallbusinessrights.com.', hood: 'Your neighborhood (optional)', ph: 'Highlandtown, Pigtown, Waverly…', share: 'Share to your story', dl: 'Download image', close: 'Close', saved: 'Saved! Post it to your story.', open: 'Already sent yours? Make a share card', alt: 'Tired of empty storefronts? So I wrote my councilmember. Your turn.' },
    es: { hook: ['¿Cansado de', 'los locales', 'vacíos?'], so: 'Por eso le escribí a mi concejal.', num: 'Carta #', of: 'de 750', count: 'cartas enviadas', from: 'desde ', turn: 'Te toca', mins: 'Toma un minuto', url: 'bmoresmallbusinessrights.com', title: 'Comparte que enviaste tu carta', lead: 'Publícalo en tu historia para que tus amigos envíen la suya. Agrega un sticker de enlace a bmoresmallbusinessrights.com.', hood: 'Tu barrio (opcional)', ph: 'Highlandtown, Pigtown, Waverly…', share: 'Compartir en tu historia', dl: 'Descargar imagen', close: 'Cerrar', saved: '¡Listo! Publícalo en tu historia.', open: '¿Ya enviaste la tuya? Crea tu imagen para compartir', alt: '¿Cansado de los locales vacíos? Por eso le escribí a mi concejal. Te toca.' }
  };

  var state = { letterNo: 0, hood: '' };

  function fit(ctx, text, maxW, size, weight, family) {
    var s = size;
    do { ctx.font = weight + ' ' + s + 'px ' + family; if (ctx.measureText(text).width <= maxW) break; s -= 4; } while (s > 20);
    return s;
  }
  function shadowText(ctx, text, x, y, off, shadow, color) {
    ctx.fillStyle = shadow; ctx.fillText(text, x + off, y + off);
    ctx.fillStyle = color; ctx.fillText(text, x, y);
  }
  function boxed(ctx, x, y, w, h, fill, off) {
    ctx.fillStyle = INK; ctx.fillRect(x + off, y + off, w, h);
    ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(x, y, w, h);
  }

  var fontReady = null;
  function fonts() {
    if (fontReady) return fontReady;
    var list = [];
    if (window.FontFace) {
      var f = new FontFace('BSBC Card', 'url(assets/fonts/BarlowCondensed-ExtraBold.ttf)', { weight: '800' });
      list.push(f.load().then(function (ff) { document.fonts.add(ff); }).catch(function () {}));
    }
    if (document.fonts) list.push(document.fonts.load('500 40px "Lexend"').catch(function () {}));
    fontReady = Promise.all(list);
    return fontReady;
  }

  function draw(canvas) {
    var t = es() ? T.es : T.en;
    var ctx = canvas.getContext('2d');
    var COND = '"BSBC Card", "Barlow Condensed", "Arial Narrow", sans-serif', BODY = '"Lexend", sans-serif';
    return Promise.all([load('assets/coalition-banner.png'), load('assets/BSBC-favicon.png'), fonts()]).then(function (r) {
      var houses = r[0], logo = r[1];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
      ctx.fillStyle = SKY; ctx.fillRect(0, 0, W, H);
      // stripes live in the top/bottom zones Instagram covers anyway
      ['#E8895F', YEL, '#FFFFFF', RED, INK].forEach(function (c, i) { ctx.fillStyle = c; ctx.fillRect(i * W / 5, 0, W / 5 + 1, 36); ctx.fillRect(i * W / 5, H - 36, W / 5 + 1, 36); });

      var L = 84, maxW = W - 2 * L;
      // the hook: big, stacked, left-aligned, yellow shadow
      var y = 330, size = 210;
      ctx.font = '800 ' + size + 'px ' + COND;
      t.hook.forEach(function (ln) { var w = ctx.measureText(ln.toUpperCase()).width; if (w > maxW) size = Math.min(size, Math.floor(size * maxW / w)); });
      ctx.font = '800 ' + size + 'px ' + COND;
      t.hook.forEach(function (ln, i) {
        shadowText(ctx, ln.toUpperCase(), L, y, 12, YEL, INK);
        if (i < t.hook.length - 1) y += size * 0.9;
      });
      // the turn
      y += 100;
      ctx.font = '800 66px ' + COND;
      fit(ctx, t.so.toUpperCase(), maxW, 66, '800', COND);
      ctx.fillStyle = RED; ctx.fillText(t.so.toUpperCase(), L, y);

      // houses with the letter sticker slapped on top
      var hy = y + 40;
      if (houses) { var sx = 211, sw = 1497, sh = 1080, dw = 720, dh = dw * sh / sw; ctx.drawImage(houses, sx, 0, sw, sh, W - dw - 60, hy, dw, dh); }
      ctx.save();
      ctx.translate(L + 190, hy + 330); ctx.rotate(-0.08);
      var bw = 400, bh = state.hood ? 250 : 200;
      ctx.fillStyle = INK; ctx.fillRect(-bw / 2 + 12, -bh / 2 + 12, bw, bh);
      ctx.fillStyle = YEL; ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      ctx.textAlign = 'center'; ctx.fillStyle = INK;
      var big, small;
      if (state.letterNo > 0) { big = (t.num + state.letterNo.toLocaleString()).toUpperCase(); small = t.of.toUpperCase(); }
      else { var n = parseInt(((document.getElementById('sig-count') || {}).textContent || '').replace(/[^\d]/g, ''), 10) || 0; big = n ? n.toLocaleString() : '750'; small = t.count.toUpperCase(); }
      var top = -bh / 2;
      fit(ctx, big, bw - 50, 104, '800', COND); ctx.fillText(big, 0, top + 112);
      ctx.font = '800 44px ' + COND; ctx.fillText(small, 0, top + 164);
      if (state.hood) { var hd = (t.from + state.hood).toUpperCase(); fit(ctx, hd, bw - 50, 44, '800', COND); ctx.fillStyle = RED; ctx.fillText(hd, 0, top + 218); }
      ctx.restore();
      ctx.textAlign = 'left';

      // call to action block, kept above Instagram's bottom bar
      var cy = 1380, ch = 330;
      ctx.fillStyle = INK; ctx.fillRect(L, cy, maxW, ch);
      ctx.font = '800 132px ' + COND; ctx.fillStyle = YEL;
      var turn = t.turn.toUpperCase(); ctx.fillText(turn, L + 44, cy + 140);
      // a chunky drawn arrow (font arrows come out thin)
      var ax = L + 44 + ctx.measureText(turn).width + 36, ay = cy + 92;
      ctx.beginPath(); ctx.moveTo(ax, ay - 14); ctx.lineTo(ax + 80, ay - 14); ctx.lineTo(ax + 80, ay - 44); ctx.lineTo(ax + 140, ay); ctx.lineTo(ax + 80, ay + 44); ctx.lineTo(ax + 80, ay + 14); ctx.lineTo(ax, ay + 14); ctx.closePath(); ctx.fill();
      ctx.font = '500 36px ' + BODY; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(t.mins + ':', L + 46, cy + 212);
      fit(ctx, t.url.toUpperCase(), maxW - 90, 64, '800', COND); ctx.fillStyle = '#FFFFFF';
      ctx.fillText(t.url.toUpperCase(), L + 44, cy + 285);
      if (logo) { var lw = 170, lh = lw * 867 / 1024; ctx.drawImage(logo, 0, 0, 1024, 867, (W - lw) / 2, cy + ch + 40, lw, lh); }
      return canvas;
    });
  }
  function wrap(ctx, text, x, y, maxW, lh) {
    var words = text.split(' '), line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = test;
    });
    if (line) ctx.fillText(line, x, y);
  }

  var css = '' +
    '.sc-overlay{position:fixed;inset:0;z-index:2000;background:rgba(28,28,28,.6);display:flex;align-items:center;justify-content:center;padding:16px;}' +
    '.sc-overlay[hidden]{display:none;}' +
    '.sc-modal{position:relative;background:#C8E6F5;border:3px solid #1C1C1C;box-shadow:8px 8px 0 #1C1C1C;width:min(860px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:22px;display:grid;grid-template-columns:260px 1fr;gap:22px;align-items:start;font-family:"Lexend",sans-serif;color:#1C1C1C;}' +
    '.sc-modal canvas{width:100%;height:auto;border:3px solid #1C1C1C;box-shadow:5px 5px 0 #1C1C1C;background:#C8E6F5;display:block;}' +
    '.sc-modal h3{font:700 34px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;margin:4px 40px 10px 0;text-shadow:2px 2px 0 #FAB829;}' +
    '.sc-modal p{font-size:15px;line-height:1.5;margin:0 0 16px;}' +
    '.sc-modal label{display:block;font:700 16px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px;}' +
    '.sc-modal input{width:100%;box-sizing:border-box;border:2px solid #1C1C1C;padding:11px 12px;font:400 16px "Lexend",sans-serif;background:#FFFFFF;margin-bottom:16px;}' +
    '.sc-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:2px solid #1C1C1C;box-shadow:4px 4px 0 #1C1C1C;padding:13px 16px;font:700 21px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;cursor:pointer;margin-bottom:12px;}' +
    '.sc-share{background:#D94F3D;color:#FFFFFF;}' +
    '.sc-dl{background:#FFFFFF;color:#1C1C1C;}' +
    '.sc-note{font-size:14px;font-weight:600;min-height:1.2em;}' +
    '.sc-x{position:absolute;top:12px;right:12px;width:38px;height:38px;border:2px solid #1C1C1C;background:#FFFFFF;font-size:20px;line-height:1;cursor:pointer;}' +
    '.sc-open{display:inline-block;margin-top:14px;background:none;border:none;color:#FAB829;font:700 18px "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;text-decoration:underline;text-underline-offset:4px;cursor:pointer;padding:6px 0;}' +
    '@media (max-width:640px){.sc-modal{grid-template-columns:1fr;padding:18px;gap:14px;}.sc-modal canvas{width:58%;margin:0 auto;}.sc-modal h3{font-size:28px;}}';

  var overlay, canvas, last;
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    overlay = document.createElement('div'); overlay.className = 'sc-overlay'; overlay.hidden = true;
    overlay.innerHTML = '<div class="sc-modal" role="dialog" aria-modal="true" aria-labelledby="sc-title">' +
      '<canvas width="' + W + '" height="' + H + '" role="img"></canvas>' +
      '<div><button type="button" class="sc-x"></button><h3 id="sc-title"></h3><p class="sc-lead"></p>' +
      '<label for="sc-hood"></label><input id="sc-hood" type="text" maxlength="28" autocomplete="off">' +
      '<button type="button" class="sc-btn sc-share"></button><button type="button" class="sc-btn sc-dl"></button><p class="sc-note" aria-live="polite"></p></div></div>';
    document.body.appendChild(overlay);
    canvas = overlay.querySelector('canvas');
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    overlay.querySelector('.sc-x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !overlay.hidden) close(); });
    var timer;
    overlay.querySelector('#sc-hood').addEventListener('input', function (e) {
      state.hood = e.target.value.trim(); clearTimeout(timer); timer = setTimeout(function () { draw(canvas); }, 150);
    });
    overlay.querySelector('.sc-dl').addEventListener('click', download);
    overlay.querySelector('.sc-share').addEventListener('click', share);

    // a link under the letter form for people who already sent theirs
    var home = document.getElementById('an-home');
    if (home) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sc-open';
      b.addEventListener('click', function () { open(0); });
      home.parentNode.insertBefore(b, home.nextSibling);
    }
    labels();
    new MutationObserver(function () { labels(); if (!overlay.hidden) draw(canvas); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  function labels() {
    var t = es() ? T.es : T.en;
    overlay.querySelector('#sc-title').textContent = t.title;
    overlay.querySelector('.sc-lead').textContent = t.lead;
    overlay.querySelector('label').textContent = t.hood;
    overlay.querySelector('#sc-hood').placeholder = t.ph;
    overlay.querySelector('.sc-dl').textContent = t.dl;
    overlay.querySelector('.sc-share').textContent = t.share;
    overlay.querySelector('.sc-x').setAttribute('aria-label', t.close); overlay.querySelector('.sc-x').textContent = '✕';
    canvas.setAttribute('aria-label', t.alt);
    var b = document.querySelector('.sc-open'); if (b) b.textContent = t.open;
    var canShare = navigator.canShare && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] });
    overlay.querySelector('.sc-share').hidden = !canShare;
  }
  function open(letterNo) {
    if (!overlay) return;
    state.letterNo = letterNo || 0;
    last = document.activeElement;
    overlay.hidden = false; document.body.style.overflow = 'hidden';
    overlay.querySelector('.sc-note').textContent = '';
    draw(canvas);
    setTimeout(function () { overlay.querySelector('#sc-hood').focus(); }, 50);
  }
  function close() { overlay.hidden = true; document.body.style.overflow = ''; if (last && last.focus) last.focus(); }
  function blob() { return new Promise(function (res) { canvas.toBlob(res, 'image/png'); }); }
  function fileName() { return 'bsbc-letter' + (state.letterNo ? '-' + state.letterNo : '') + '.png'; }
  function download() {
    draw(canvas).then(blob).then(function (b) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName();
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      overlay.querySelector('.sc-note').textContent = (es() ? T.es : T.en).saved;
    });
  }
  function share() {
    draw(canvas).then(blob).then(function (b) {
      var f = new File([b], fileName(), { type: 'image/png' });
      return navigator.share({ files: [f], text: 'bmoresmallbusinessrights.com/campaign' });
    }).catch(function () {});
  }

  window.openShareCard = open;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
