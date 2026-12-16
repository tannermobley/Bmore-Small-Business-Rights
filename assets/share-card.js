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
    en: { kicker: 'I wrote my councilmember', head: ['Keep the charm', 'in Charm City'], sub: 'Baltimore small businesses need a Bill of Rights.', num: 'Letter #', of: 'of', count: 'letters and counting', from: 'From ', cta: 'Send yours in a minute', title: 'Share that you sent your letter', lead: 'Post this to your story so your friends send theirs too.', hood: 'Your neighborhood (optional)', ph: 'Highlandtown, Pigtown, Waverly…', share: 'Share to your story', dl: 'Download image', close: 'Close', saved: 'Saved! Post it to your story.', open: 'Already sent yours? Make a share card' },
    es: { kicker: 'Le escribí a mi concejal', head: ['Mantengamos', 'el encanto de', 'Charm City'], sub: 'Los pequeños negocios de Baltimore necesitan un Bill of Rights.', num: 'Carta #', of: 'de', count: 'cartas y contando', from: 'Desde ', cta: 'Envía la tuya en un minuto', title: 'Comparte que enviaste tu carta', lead: 'Publícalo en tu historia para que tus amigos envíen la suya.', hood: 'Tu barrio (opcional)', ph: 'Highlandtown, Pigtown, Waverly…', share: 'Compartir en tu historia', dl: 'Descargar imagen', close: 'Cerrar', saved: '¡Listo! Publícalo en tu historia.', open: '¿Ya enviaste la tuya? Crea tu imagen para compartir' }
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

  function draw(canvas) {
    var t = es() ? T.es : T.en;
    var ctx = canvas.getContext('2d');
    var COND = '"Barlow Condensed", "Arial Narrow", sans-serif', BODY = '"Lexend", sans-serif';
    return Promise.all([
      load('assets/coalition-banner.png'), load('assets/BSBC-favicon.png'),
      document.fonts ? Promise.all([document.fonts.load('700 100px "Barlow Condensed"'), document.fonts.load('500 40px "Lexend"')]).catch(function () {}) : null
    ]).then(function (r) {
      var houses = r[0], logo = r[1];
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
      // background + stripes
      ctx.fillStyle = SKY; ctx.fillRect(0, 0, W, H);
      ['#E8895F', YEL, '#FFFFFF', RED, INK].forEach(function (c, i) { ctx.fillStyle = c; ctx.fillRect(i * W / 5, 0, W / 5 + 1, 28); ctx.fillRect(i * W / 5, H - 28, W / 5 + 1, 28); });
      // kicker
      ctx.font = '700 58px ' + COND; ctx.fillStyle = RED;
      ctx.fillText(t.kicker.toUpperCase(), W / 2, 170);
      // headline
      var lines = t.head, y = 300;
      lines.forEach(function (ln) {
        var s = fit(ctx, ln.toUpperCase(), W - 120, 168, '700', COND);
        shadowText(ctx, ln.toUpperCase(), W / 2, y, 10, YEL, INK);
        y += s * 0.92;
      });
      // houses
      if (houses) {
        var sx = 211, sw = 1497, sh = 1080, dw = 860, dh = dw * sh / sw;
        ctx.drawImage(houses, sx, 0, sw, sh, (W - dw) / 2, y - 20, dw, dh);
        y += dh - 10;
      } else { y += 60; }
      // letter number box
      var bw = 820, bh = 230, bx = (W - bw) / 2, by = y + 10;
      boxed(ctx, bx, by, bw, bh, YEL, 16);
      ctx.fillStyle = INK;
      if (state.letterNo > 0) {
        ctx.font = '700 120px ' + COND; ctx.fillText((t.num + state.letterNo.toLocaleString()).toUpperCase(), W / 2, by + 132);
        ctx.font = '600 46px ' + COND; ctx.fillText((t.of + ' 750').toUpperCase(), W / 2, by + 192);
      } else {
        var n = parseInt(((document.getElementById('sig-count') || {}).textContent || '').replace(/[^\d]/g, ''), 10) || 0;
        ctx.font = '700 120px ' + COND; ctx.fillText(n ? n.toLocaleString() : '750', W / 2, by + 132);
        ctx.font = '600 46px ' + COND; ctx.fillText((n ? t.count : 'letters').toUpperCase(), W / 2, by + 192);
      }
      y = by + bh + 90;
      // neighborhood
      if (state.hood) {
        var hood = (t.from + state.hood).toUpperCase();
        fit(ctx, hood, W - 160, 70, '700', COND);
        shadowText(ctx, hood, W / 2, y, 5, '#FFFFFF', INK);
        y += 80;
      }
      // sub line
      ctx.font = '500 40px ' + BODY; ctx.fillStyle = INK;
      wrap(ctx, t.sub, W / 2, y + 10, W - 200, 54);
      // footer CTA
      var fy = H - 300;
      boxed(ctx, 90, fy, W - 180, 170, '#FFFFFF', 12);
      ctx.fillStyle = RED; ctx.font = '700 50px ' + COND; ctx.fillText(t.cta.toUpperCase(), W / 2 + (logo ? 60 : 0), fy + 72);
      ctx.fillStyle = INK; fit(ctx, 'BMORESMALLBUSINESSRIGHTS.COM', W - 440, 48, '700', COND);
      ctx.fillText('BMORESMALLBUSINESSRIGHTS.COM', W / 2 + (logo ? 60 : 0), fy + 132);
      if (logo) ctx.drawImage(logo, 0, 0, 1024, 867, 125, fy + 22, 150, 127);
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
    canvas.setAttribute('aria-label', t.kicker + '. ' + t.head.join(' ') + '.');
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
