/* Finals: no trailing zeros in a device page's text (1.00 → 1, 2.50 → 2.5, 0.0700 → 0.07).
   Worked lines, results, feedback, guide and explanatory text are trimmed as they appear.
   Left exactly as drawn: what represents the device itself — its rig / screen / meter displays,
   stopwatch, knobs, sliders, buttons and other control labels, select options, and graph axis scales.
   Only text is changed; values typed into fields and every grade check are untouched. */
(function () {
  var NUM = /(^|[^\d.])(\d+)\.(\d+)(?![\d.])/g;
  function trim(s) {
    return s.replace(NUM, function (m, pre, a, b) {
      var f = b.replace(/0+$/, '');
      return pre + a + (f ? '.' + f : '');
    });
  }
  // the device itself: keep its formatting
  var KEEP = 'button, select, option, output, input, textarea, script, style, canvas, .stopwatch, .readout, .value-readout, ' +
    '.knob, .knob-row, .tg-knob, .dmm-lcd, .dmm-scale, .lcd-strip, .rail-gauge, .seg, .counter, [class*="lcd"], [class*="screen"], [class*="display"], [class*="dial"], [class*="gauge"], label > output';
  function keepNode(el) {
    if (!el || !el.closest) return true;
    if (el.closest(KEEP)) return true;
    var svg = el.closest('svg');
    if (svg) {
      // inside a drawing only a graph's worked annotation ("Δx = 0.90 cm") is trimmed; rigs, screens and axis scales stay
      var idc = (svg.id || '') + ' ' + (svg.getAttribute('class') || '');
      if (!/graph/i.test(idc)) return true;
      var t = el.closest('text'); return !(t && /=/.test(t.textContent));
    }
    return false;
  }
  var busy = false;
  function fixText(n) {
    var v = n.nodeValue; if (!v || v.indexOf('.') < 0) return;
    var p = n.parentElement; if (keepNode(p)) return;
    var t = trim(v); if (t !== v) n.nodeValue = t;
  }
  function fixAttr(el) {
    if (el.hasAttribute && el.hasAttribute('placeholder') && !keepNode(el.parentElement)) {
      var v = el.getAttribute('placeholder'), t = trim(v); if (t !== v) el.setAttribute('placeholder', t);
    }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1) return;
    if (root.tagName === 'INPUT') { fixAttr(root); return; }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n = root;
    do { if (n.nodeType === 3) fixText(n); else if (n.tagName === 'INPUT') fixAttr(n); } while ((n = w.nextNode()));
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (ms) {
      if (busy) return; busy = true;
      try {
        ms.forEach(function (m) {
          if (m.type === 'characterData') fixText(m.target);
          else if (m.type === 'attributes') fixAttr(m.target);
          else m.addedNodes.forEach(walk);
        });
      } finally { busy = false; }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['placeholder'] });
  }
  window.FinalsTrimZeros = trim;
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
