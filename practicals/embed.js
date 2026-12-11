/* Finals embed mode for an imported practical device page.
   practicals/<device>/index.html?embed=<view-id> opens straight on that practical view,
   hides the lesson chrome (side rail, tabs, prev/next) and keeps the page on that view. */
(function () {
  // no trailing zeros in worked lines, results and feedback (device displays keep theirs): ../trim-zeros.js
  try { var me = document.currentScript && document.currentScript.src; if (me) document.write('<script src="' + me.replace(/embed\.js(\?.*)?$/, 'trim-zeros.js') + '"><\/script>'); } catch (e) {}
  // no "_" subscripts on screen (R_G shows as R with a lowered G): ../js/subscripts.js
  try { var me2 = document.currentScript && document.currentScript.src; if (me2) document.write('<script src="' + me2.replace(/practicals\/embed\.js(\?.*)?$/, 'js/subscripts.js') + '"><\/script>'); } catch (e) {}
  var v = new URLSearchParams(location.search).get('embed');
  if (!v) return;
  var root = document.documentElement;
  root.classList.add('finals-embed');
  root.setAttribute('data-embed-view', v);
  try { if (new URLSearchParams(location.search).get('theme')) root.setAttribute('data-theme', new URLSearchParams(location.search).get('theme')); } catch (e) {}
  function pin() { if (location.hash !== '#' + v) history.replaceState(null, '', location.pathname + location.search + '#' + v); }
  pin();
  window.addEventListener('hashchange', function () { if (location.hash !== '#' + v) { pin(); window.dispatchEvent(new HashChangeEvent('hashchange')); } });
  var css = document.createElement('style');
  css.textContent = '.finals-embed .view:not(#view-' + v + '){display:none!important}';
  document.head.appendChild(css);
  // Finals custom cursor: the host page draws its own cursor over the device (pointer positions are passed up);
  // with Basic theme, the cursor setting off or touch input, the normal system cursor stays
  var host = null;
  try { if (window.parent !== window && window.parent.FinalsEmbedHost) host = window.parent.FinalsEmbedHost; } catch (e) {}
  if (!host) return;
  function sync() { try { root.classList.toggle('finals-host-cursor', !!host.cursorOn()); } catch (e) {} }
  sync();
  function fwd(type) {
    return function (e) {
      if (e.pointerType === 'touch') { host.touch(); sync(); return; }
      host.pointer(type, e.clientX, e.clientY, window.frameElement); sync();
    };
  }
  window.addEventListener('pointermove', fwd('move'), true);
  window.addEventListener('pointerdown', fwd('down'), true);
  window.addEventListener('pointerup', fwd('up'), true);
  document.addEventListener('mouseleave', function () { host.pointer('leave', 0, 0, window.frameElement); });
  // host keys that are safe inside a device: F toggles fullscreen (never while typing, never when the device used the key)
  window.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tag = (t && t.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (t && t.isContentEditable)) return;
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); host.key('f'); }
  });
})();
