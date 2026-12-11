/* Finals: no "_" subscripts on screen. Text such as T_C, v_S, P_abs or ρ_{fluid} is shown as a real
   subscript (T<sub>C</sub>) as it appears; inside a drawing (SVG) the letters are lowered with a tspan, and in
   tooltips and placeholders Unicode subscripts are used where they exist. Display only: typed values, stored
   answers and every grade check are untouched. KaTeX math, code, inputs and scripts are left alone. */
(function () {
  // a one-letter symbol (Latin or Greek), "_" and the subscript: one to six letters/digits, or {…}
  var RE = /([A-Za-z\u0391-\u03A9\u03B1-\u03C9])_(?:\{([^{}\s]{1,10})\}|([A-Za-z0-9]{1,6}))(?![A-Za-z0-9_])/g;
  var SKIP = 'script, style, textarea, input, select, option, code, pre, kbd, samp, .katex, .katex-display, [contenteditable=""], [contenteditable="true"], .no-subs';
  var UNI = { 0: '\u2080', 1: '\u2081', 2: '\u2082', 3: '\u2083', 4: '\u2084', 5: '\u2085', 6: '\u2086', 7: '\u2087', 8: '\u2088', 9: '\u2089',
    a: '\u2090', e: '\u2091', h: '\u2095', i: '\u1D62', j: '\u2C7C', k: '\u2096', l: '\u2097', m: '\u2098', n: '\u2099', o: '\u2092', p: '\u209A',
    r: '\u1D63', s: '\u209B', t: '\u209C', u: '\u1D64', v: '\u1D65', x: '\u2093' };
  function ok(s, at, len) {
    // CONSTANT_NAMES, snake_case words and paths are not maths
    var before = s.charAt(at - 1), after = s.charAt(at + len);
    if (before === '_' || before === '\\') return false;
    if (/[A-Z]/.test(before) && /^[A-Z]{2,}$/.test(s.slice(at + 2, at + len))) return false;
    return !(after === '.' && /\w/.test(s.charAt(at + len + 1)));
  }
  function has(s) { RE.lastIndex = 0; return s.indexOf('_') >= 0 && RE.test(s); }
  function uni(s) {
    return s.replace(RE, function (m, base, br, plain, at, all) {
      if (!ok(all, at, m.length)) return m;
      var sub = br || plain, out = '';
      for (var i = 0; i < sub.length; i++) { var c = UNI[sub[i]] || UNI[sub[i].toLowerCase()]; if (!c) return base + sub; out += c; }
      return base + out;
    });
  }
  function skip(el) { return !el || !el.closest || !!el.closest(SKIP); }
  function fixText(n) {
    var v = n.nodeValue; if (!v || v.indexOf('_') < 0) return;
    if (/\\\(|\\\[|\$|:\/\//.test(v)) return;            // math still waiting for KaTeX, or a URL
    var p = n.parentNode; if (!p || p.nodeType !== 1 || skip(p)) return;
    var svg = p.namespaceURI === 'http://www.w3.org/2000/svg';
    if (svg && p.tagName.toLowerCase() !== 'text' && p.tagName.toLowerCase() !== 'tspan') return;
    RE.lastIndex = 0; var m, last = 0, frag = null;
    while ((m = RE.exec(v))) {
      if (!ok(v, m.index, m[0].length)) continue;
      frag = frag || document.createDocumentFragment();
      frag.appendChild(document.createTextNode(v.slice(last, m.index) + m[1]));
      var s;
      if (svg) { s = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); s.setAttribute('baseline-shift', 'sub'); s.setAttribute('font-size', '70%'); }
      else s = document.createElement('sub');
      s.textContent = m[2] || m[3];
      frag.appendChild(s);
      if (svg) { var z = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); z.textContent = '\u200B'; frag.appendChild(z); } // back on the baseline
      last = m.index + m[0].length;
    }
    if (!frag) return;
    frag.appendChild(document.createTextNode(v.slice(last)));
    p.replaceChild(frag, n);
  }
  var ATTRS = ['title', 'placeholder', 'aria-label', 'data-tip'];
  function fixAttrs(el) {
    if (!el.getAttribute) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]); if (a && has(a) && !/:\/\//.test(a)) { var t = uni(a); if (t !== a) el.setAttribute(ATTRS[i], t); }
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 || skip(root)) { if (root.nodeType === 1 && root.tagName === 'INPUT') fixAttrs(root); return; }
    fixAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n, texts = [];
    while ((n = w.nextNode())) { if (n.nodeType === 3) { if (n.nodeValue.indexOf('_') >= 0) texts.push(n); } else fixAttrs(n); }
    texts.forEach(fixText);
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') fixText(m.target);
        else if (m.type === 'attributes') fixAttrs(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  window.FinalsSubscripts = { text: uni, walk: walk };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
