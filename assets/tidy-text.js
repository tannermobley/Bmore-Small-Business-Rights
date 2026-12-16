/* Keeps a single word from sitting alone on the last line of a heading,
   paragraph, list item or button label. It glues the last two words
   together with a non-breaking space. Browsers that support
   text-wrap: pretty/balance already do this; this covers the rest
   (older iPhones). Runs again when a page redraws its content. */
(function () {
  var SEL = 'h1, h2, h3, h4, p, li, summary, figcaption, blockquote, button, .what, .who, strong, .cat-title, .tile span, .body span, .story-name, .pub-h';
  var MAX = 26; // don't glue two long words; they could overflow a narrow phone

  function lastTextNode(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, last = null;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) last = n;
    return last;
  }
  function tidy(el) {
    if (el.closest('svg, script, style, .a11y-panel')) return;
    var full = (el.textContent || '').trim();
    if (full.split(/\s+/).length < 3) return; // two-word labels are fine
    var t = lastTextNode(el);
    if (!t) return;
    var v = t.nodeValue;
    var m = v.match(/(\S+) (\S+)(\s*)$/);
    if (!m || (m[1] + ' ' + m[2]).length > MAX) return;
    // measure the nearest block (and the grid/flex item around it) before and after
    var box = el; while (box.parentElement && getComputedStyle(box).display === 'inline') box = box.parentElement;
    var wrap = box.parentElement || box;
    var before = box.getBoundingClientRect().width, beforeWrap = wrap.getBoundingClientRect().width;
    var old = t.nodeValue;
    t.nodeValue = v.slice(0, m.index) + m[1] + '\u00a0' + m[2] + m[3];
    // undo if gluing made anything wider or spill out (big headlines, narrow tiles)
    if (box.getBoundingClientRect().width > before + 0.5 || wrap.getBoundingClientRect().width > beforeWrap + 0.5 || box.scrollWidth > box.clientWidth + 1) t.nodeValue = old;
  }
  function run(root) {
    (root || document.body).querySelectorAll('*').forEach(function (el) {
      if (el.querySelector('[data-lang]')) return; // each language version is handled on its own
      var direct = false;
      for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { direct = true; break; }
      if (!direct) return;
      if (!el.hasAttribute('data-lang') && !el.matches(SEL) && getComputedStyle(el).display === 'inline') return;
      tidy(el);
    });
  }

  var css = document.createElement('style');
  css.textContent = 'h1,h2,h3,h4,summary,.cat-title,.story-name{text-wrap:balance;}p,li,figcaption,blockquote{text-wrap:pretty;}';
  document.head.appendChild(css);

  var timer;
  function start() {
    run();
    new MutationObserver(function (muts) {
      if (muts.every(function (m) { return m.type === 'characterData'; })) return;
      clearTimeout(timer); timer = setTimeout(run, 60);
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
