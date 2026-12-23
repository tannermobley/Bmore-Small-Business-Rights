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
    en: { head: ['Sick of', 'your favorite', 'local shops', 'closing?'], tag: ['Me too. So I told City Council:', 'Protect Baltimore small businesses.'], keep: 'This one’s for {shop}.', sub: 'Protect Baltimore small businesses.', turn: 'Your turn', mins: 'Send a letter in one minute', url: 'bmoresmallbusinessrights.com', title: 'Share that you sent your letter', lead: 'Post this to your story so your friends send theirs too. Add a link sticker to bmoresmallbusinessrights.com.', hood: 'A favorite spot that closed (optional)', ph: 'The place you still miss', share: 'Share to your story', dl: 'Download image', close: 'Close', saved: 'Saved! Post it to your story.', open: 'Already sent yours? Make a share card', alt: 'Sick of your favorite local shops closing? Me too. So I told City Council: protect Baltimore small businesses. Your turn.' },
    es: { head: ['¿Harto de', 'que cierren', 'tus negocios', 'favoritos?'], tag: ['Yo también. Le pedí al Concejo:', 'Protejan los pequeños negocios de Baltimore.'], keep: 'Esta va por {shop}.', sub: 'Protejamos los pequeños negocios de Baltimore.', turn: 'Te toca', mins: 'Envía una carta en un minuto', url: 'bmoresmallbusinessrights.com', title: 'Comparte que enviaste tu carta', lead: 'Publícalo en tu historia para que tus amigos envíen la suya. Agrega un sticker de enlace a bmoresmallbusinessrights.com.', hood: 'Un lugar favorito que cerró (opcional)', ph: 'El lugar que todavía extrañas', share: 'Compartir en tu historia', dl: 'Descargar imagen', close: 'Cerrar', saved: '¡Listo! Publícalo en tu historia.', open: '¿Ya enviaste la tuya? Crea tu imagen para compartir', alt: '¿Harto de que cierren tus negocios favoritos? Yo también. Le pedí al Concejo: protejan los pequeños negocios de Baltimore. Te toca.' }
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
      var houses = r[0];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';
      var cx = W / 2, maxW = W - 150;

      // bold red field
      ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H);

      // the hook
      var size = 210, ky = 215;
      ctx.font = '800 ' + size + 'px ' + COND;
      t.head.forEach(function (ln) { var w = ctx.measureText(ln.toUpperCase()).width; if (w > maxW) size = Math.min(size, Math.floor(size * maxW / w)); });
      ctx.font = '800 ' + size + 'px ' + COND;
      var lh = size * (es() ? 0.98 : 0.92), y = ky + size * 0.78;
      var sh = Math.round(size * 0.055); t.head.forEach(function (ln, i) { shadowText(ctx, ln.toUpperCase(), cx, y + i * lh, sh, INK, YEL); });
      y += (t.head.length - 1) * lh;

      // the answer, in a black block: what I did, what it is about, and who it is for
      var l1 = t.tag[0].toUpperCase(), l2 = t.tag[1].toUpperCase(), l3 = state.hood ? t.keep.replace('{shop}', state.hood).toUpperCase() : '';
      var s1 = fit(ctx, l1, maxW - 70, 56, '800', COND), w1 = ctx.measureText(l1).width;
      var s2 = fit(ctx, l2, maxW - 70, 64, '800', COND), w2 = ctx.measureText(l2).width;
      var s3 = 0, w3 = 0; if (l3) { s3 = fit(ctx, l3, maxW - 70, 52, '800', COND); w3 = ctx.measureText(l3).width; }
      var bw2 = Math.max(w1, w2, w3) + 70, bh2 = s1 + s2 + 66 + (l3 ? s3 + 26 : 0), by2 = y + 64;
      ctx.fillStyle = INK; ctx.fillRect(cx - bw2 / 2, by2, bw2, bh2);
      ctx.font = '800 ' + s1 + 'px ' + COND; ctx.fillStyle = '#FFFFFF'; ctx.fillText(l1, cx, by2 + 22 + s1 * 0.8);
      ctx.font = '800 ' + s2 + 'px ' + COND; ctx.fillStyle = YEL; ctx.fillText(l2, cx, by2 + 38 + s1 + s2 * 0.8);
      if (l3) { ctx.font = '800 ' + s3 + 'px ' + COND; ctx.fillStyle = '#FFFFFF'; ctx.fillText(l3, cx, by2 + 64 + s1 + s2 + s3 * 0.8); }
      y = by2 + bh2 - 70;

      // houses sit on the call-to-action sign; the sky band starts just above them
      var dwH = 820, dhH = dwH * 1080 / 1497;
      var hy = Math.max(y + 130, 1440 + 70 - dhH);
      // a light blue sky band behind the rowhouses, wavy top edge
      ctx.fillStyle = SKY; ctx.beginPath(); ctx.moveTo(0, hy + 40);
      for (var x = 0; x <= W; x += 60) ctx.lineTo(x, hy + 40 + Math.sin(x / 95) * 14);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(0, hy + 40);
      for (var x2 = 0; x2 <= W; x2 += 60) ctx.lineTo(x2, hy + 40 + Math.sin(x2 / 95) * 14);
      ctx.stroke();
      if (houses) {
        ctx.save(); ctx.beginPath(); ctx.moveTo(0, hy + 44);
        for (var x3 = 0; x3 <= W; x3 += 60) ctx.lineTo(x3, hy + 44 + Math.sin(x3 / 95) * 14);
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
        var k = houses.naturalWidth / 1920, sx = 211 * k, sw = 1497 * k, sh = 1080 * k, dw = 820, dh = dw * sh / sw; ctx.drawImage(houses, sx, 0, sw, sh, cx - dw / 2, hy, dw, dh);
        ctx.restore();
      }

      // call to action card, inside Instagram's safe area
      var bw = W - 150, bh = 250, bx = cx - bw / 2, by = 1440;
      ctx.fillStyle = INK; ctx.fillRect(bx + 14, by + 14, bw, bh);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx, by, bw, bh);
      ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.strokeRect(bx, by, bw, bh);
      ctx.font = '800 120px ' + COND;
      var turn = t.turn.toUpperCase(), tw = ctx.measureText(turn).width, aw = 120, gap = 30;
      var tx = cx - (tw + gap + aw) / 2;
      ctx.textAlign = 'left'; ctx.fillStyle = RED; ctx.fillText(turn, tx, by + 128);
      var ax = tx + tw + gap, ay = by + 86; ctx.fillStyle = INK;
      ctx.beginPath(); ctx.moveTo(ax, ay - 13); ctx.lineTo(ax + 66, ay - 13); ctx.lineTo(ax + 66, ay - 40); ctx.lineTo(ax + aw, ay); ctx.lineTo(ax + 66, ay + 40); ctx.lineTo(ax + 66, ay + 13); ctx.lineTo(ax, ay + 13); ctx.closePath(); ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = '500 36px ' + BODY; ctx.fillStyle = INK; ctx.fillText(t.mins, cx, by + 186);
      fit(ctx, t.url.toUpperCase(), bw - 80, 44, '800', COND); ctx.fillStyle = INK; ctx.fillText(t.url.toUpperCase(), cx, by + 230);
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
    '.sc-modal input{width:100%;box-sizing:border-box;border:2px solid #1C1C1C;padding:11px 12px;font:400 16px "Lexend",sans-serif;background:#FFFFFF;margin-bottom:28px;}' +
    '.sc-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:2px solid #1C1C1C;box-shadow:4px 4px 0 #1C1C1C;padding:13px 16px;font:700 21px/1 "Barlow Condensed",sans-serif;text-transform:uppercase;letter-spacing:.04em;cursor:pointer;margin-bottom:12px;}' +
    '.sc-share{background:#D94F3D;color:#FFFFFF;}' +
    '.sc-dl{background:#FFFFFF;color:#1C1C1C;}' +
    '.sc-note{font-size:14px;font-weight:600;min-height:1.2em;}' +
    '.sc-gfm{margin-top:18px;border-top:2px solid #1C1C1C;padding-top:14px;}.sc-gfm[hidden]{display:none;}.sc-gfm p{margin:0 0 10px;}' +
    'a.sc-gfm-b{background:#FAB829;color:#1C1C1C;text-decoration:none;box-sizing:border-box;}' +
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
      '<label for="sc-hood"></label><input id="sc-hood" type="text" maxlength="32" autocomplete="off">' +
      '<button type="button" class="sc-btn sc-share"></button><button type="button" class="sc-btn sc-dl"></button><p class="sc-note" aria-live="polite"></p><div class="sc-upd" hidden></div><div class="sc-gfm" hidden><p class="sc-gfm-t"></p><a class="sc-btn sc-gfm-b" target="_blank" rel="noopener" href="https://gofundme.com/f/defend-baltimore-small-businesses-now" data-goatcounter-click="donate-after-letter"></a></div></div></div>';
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
    overlay.querySelector('.sc-gfm-t').textContent = es() ? 'Somos voluntarios. ¿Puedes aportar $10 para imprimir letreros y llevar a más dueños a la alcaldía?' : 'We\'re all volunteers. Can you chip in $10 to print window signs and get more owners to City Hall?';
    overlay.querySelector('.sc-gfm-b').textContent = es() ? 'Contribuir en GoFundMe' : 'Chip in on GoFundMe';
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
    var up = overlay.querySelector('.sc-upd'), who = window.__letterWho || {};
    if (who.optin !== 'Yes' && window.BSBC_updates && !up.getAttribute('data-done')) {
      up.hidden = false; up.setAttribute('data-done', '1'); up.style.marginTop = '16px';
      window.BSBC_updates.mount(up, { source: 'letter thank-you', email: who.email, first: who.first, compact: true });
    }
    var g = overlay.querySelector('.sc-gfm');
    if (state.letterNo) { g.hidden = false; try { sessionStorage.setItem('gfmSeen', '1'); } catch (e) {} }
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
      return navigator.share({ files: [f] });
    }).catch(function () {});
  }

  window.openShareCard = open;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
