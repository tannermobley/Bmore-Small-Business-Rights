// Keeps the member count and the logo wall up to date from the coalition's sheet.
// If the sheet can't be reached, the page just keeps what's written in the HTML.
(function () {
  var E = window.BSBC_ENDPOINT;
  if (!E || !window.fetch) return;
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[’']/g, '').replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|llc|inc|co|company|ltd|corp)\b/g, ' ').replace(/\s+/g, ' ').trim();
  }
  fetch(E + '?members=1').then(function (r) { return r.json(); }).then(function (d) {
    if (!d || !d.ok) return;
    var n = Math.floor((Number(d.count) || 0) / 5) * 5;
    if (n > 125) {
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), node, list = [];
      while ((node = walker.nextNode())) if (/125\+|más de 125|Más de 125/.test(node.nodeValue)) list.push(node);
      list.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/125\+/g, n + '+').replace(/(más de |Más de )125/g, '$1' + n); });
    }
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
        tile.appendChild(img); wall.insertBefore(tile, wall.firstChild);
      });
    }
  }).catch(function () {});
})();
