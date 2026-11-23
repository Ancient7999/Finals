/* Finals embed mode for an imported practical device page.
   practicals/<device>/index.html?embed=<view-id> opens straight on that practical view,
   hides the lesson chrome (side rail, tabs, prev/next) and keeps the page on that view. */
(function () {
  // no trailing zeros in worked lines, results and feedback (device displays keep theirs): ../trim-zeros.js
  try { var me = document.currentScript && document.currentScript.src; if (me) document.write('<script src="' + me.replace(/embed\.js(\?.*)?$/, 'trim-zeros.js') + '"><\/script>'); } catch (e) {}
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
})();
