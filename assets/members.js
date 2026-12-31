// Keeps the member count and the logo wall up to date from the coalition's sheet.
// If the sheet can't be reached, the page just keeps what's written in the HTML.
(function () {
  var E = window.BSBC_ENDPOINT;
  if (!E || !window.fetch) return;
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|llc|inc|co|company|ltd|corp)\b/g, ' ').replace(/\s+/g, ' ').trim();
  }
  // Links for members whose sign-up gave an Instagram handle instead of a full https link.
  // The script's feed only sends https links, so these fill the gap. Add new ones here.
  var LINKS = {
    "Pluto's Bookshop": "https://www.instagram.com/plutos_bookshop/",
    "Mama Koko's": "https://www.instagram.com/atmamakokos/",
    "You Know You Ashy": "https://www.instagram.com/youknowyouashy/",
    "Arguing Goldfish Podcast": "https://www.instagram.com/arguinggoldfish/",
    "TLC Nails & Esthetics": "https://www.instagram.com/tlcnailsesthetics/",
    "Four Hour Day": "https://www.instagram.com/fourhourday.org/",
    "Summercraft": "https://www.instagram.com/summercraftkombucha/",
    "Read & Riot Bookhouse": "https://www.instagram.com/readnriotbaltimore/",
    "Care Task Doula, LLC": "https://www.instagram.com/caretaskdoula/"
  };
  // Members whose owners said they are Latino-owned, in case the feed leaves out the owners answer.
  var LATINO = ["TLC Nails & Esthetics", "Read & Riot Bookhouse"];
  var LINK_BY = {}, LATINO_BY = {};
  Object.keys(LINKS).forEach(function (k) { LINK_BY[norm(k)] = LINKS[k]; });
  LATINO.forEach(function (k) { LATINO_BY[norm(k)] = 1; });
  var BASE = 150;
  function apply(n) {
    if (!(n > BASE)) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), node, list = [];
    var re = new RegExp('\\b' + BASE + '\\+|(más de |Más de )' + BASE + '\\b');
    while ((node = walker.nextNode())) if (re.test(node.nodeValue)) list.push(node);
    list.forEach(function (t) {
      t.nodeValue = t.nodeValue.replace(new RegExp('\\b' + BASE + '\\+', 'g'), n + '+').replace(new RegExp('(más de |Más de )' + BASE + '\\b', 'g'), '$1' + n);
    });
    BASE = n;
  }
  try { apply(Number(localStorage.getItem('bsbcCount'))); } catch (e) {}
  fetch(E + '?members=1').then(function (r) { return r.json(); }).then(function (d) {
    if (!d || !d.ok) return;
    var n = Math.floor((Number(d.count) || 0) / 5) * 5;
    try { localStorage.setItem('bsbcCount', String(n)); } catch (e) {}
    apply(n);
    var wall = document.getElementById('logo-wall');
    if (wall && d.members && d.members.length) {
      var have = {};
      Array.prototype.forEach.call(wall.querySelectorAll('img'), function (i) { have[norm(i.alt)] = 1; });
      d.members.slice().reverse().forEach(function (m) {
        if (have[norm(m.name)]) return;
        var tile = document.createElement('div'); tile.className = 'logo-tile';
        var img = document.createElement('img'); img.src = m.logo; img.alt = m.name; img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        img.onerror = function () { tile.remove(); };
        // Google can turn a transparent logo's background black when it resizes it. Check a copy,
        // and if it came back almost all black, show the business name instead of a black box.
        img.onload = function () {
          var probe = new Image(); probe.crossOrigin = 'anonymous'; probe.referrerPolicy = 'no-referrer';
          probe.onload = function () {
            try {
              var c = document.createElement('canvas'); c.width = 40; c.height = 40;
              var x = c.getContext('2d'); x.drawImage(probe, 0, 0, 40, 40);
              var px = x.getImageData(0, 0, 40, 40).data, dark = 0;
              for (var k = 0; k < px.length; k += 4) if (px[k + 3] > 200 && px[k] < 30 && px[k + 1] < 30 && px[k + 2] < 30) dark++;
              if (dark > 1500) { var holder = tile.querySelector('a') || tile; holder.textContent = m.name; tile.classList.add('name-only'); }
            } catch (e) {}
          };
          probe.src = m.logo;
        };
        if (/latin/i.test(String(m.owners || '')) || LATINO_BY[norm(m.name)]) tile.setAttribute('data-owner', 'latino');
        var link = (m.link && /^https:\/\//.test(m.link)) ? m.link : LINK_BY[norm(m.name)];
        if (link) {
          var a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener';
          a.appendChild(img); tile.appendChild(a);
        } else tile.appendChild(img);
        // New members go right after the pinned tiles, so the pinned ones stay on the first screen.
        var pins = wall.querySelectorAll('.logo-tile[data-pin]'), last = pins[pins.length - 1];
        wall.insertBefore(tile, last ? last.nextSibling : wall.firstChild);
      });
      if (window.orderLogos) window.orderLogos();
    }
  }).catch(function () {});
})();
