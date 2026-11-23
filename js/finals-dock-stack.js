/* Fixed stack just above the Pomodoro box (or bottom-right if there is no box),
   so session text can sit there without changing the box size. */
(function (global) {
  'use strict';
  var GAP = 8;
  var stackEl = null;
  var dockObs = null;
  var posTimer = 0;

  function visibleDock() {
    var dock = document.getElementById('timerDock');
    if (!dock) return null;
    try {
      var st = global.getComputedStyle(dock);
      if (st.display === 'none' || st.visibility === 'hidden') return null;
    } catch (e) {}
    var r = dock.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return dock;
  }

  function stackHasVisible() {
    if (!stackEl) return false;
    var kids = stackEl.children;
    for (var i = 0; i < kids.length; i++) {
      if (!kids[i].hidden) return true;
    }
    return false;
  }

  function ensureStack() {
    if (stackEl && stackEl.parentNode) return stackEl;
    stackEl = document.getElementById('pomoDockStack');
    if (!stackEl) {
      stackEl = document.createElement('div');
      stackEl.id = 'pomoDockStack';
      stackEl.className = 'pomo-dock-stack';
      stackEl.setAttribute('aria-live', 'polite');
      stackEl.hidden = true;
    }
    var parent = document.body || document.documentElement;
    if (stackEl.parentNode !== parent) parent.appendChild(stackEl);
    return stackEl;
  }

  function watchDock() {
    var dock = visibleDock();
    if (!dock || !global.ResizeObserver) return;
    if (dockObs) { try { dockObs.disconnect(); } catch (e) {} }
    dockObs = new ResizeObserver(schedulePlace);
    dockObs.observe(dock);
  }

  function placeStack() {
    if (!stackEl) return;
    if (!stackHasVisible()) {
      stackEl.hidden = true;
      return;
    }
    stackEl.hidden = false;
    watchDock();
    var dock = visibleDock();
    var s = stackEl.style;
    if (dock) {
      var r = dock.getBoundingClientRect();
      s.left = Math.max(8, r.left) + 'px';
      s.right = 'auto';
      s.width = r.width + 'px';
      s.maxWidth = 'min(420px, calc(100vw - 16px))';
      s.bottom = Math.max(8, global.innerHeight - r.top + GAP) + 'px';
      s.top = 'auto';
    } else {
      s.left = 'auto';
      s.right = 'max(12px, env(safe-area-inset-right, 0px))';
      s.width = 'auto';
      s.maxWidth = 'min(360px, calc(100vw - 24px))';
      s.bottom = 'max(16px, env(safe-area-inset-bottom, 0px))';
      s.top = 'auto';
    }
  }

  function schedulePlace() {
    if (posTimer) return;
    posTimer = global.requestAnimationFrame(function () {
      posTimer = 0;
      placeStack();
    });
  }

  function adopt(el) {
    if (!el) return;
    var stack = ensureStack();
    if (el.parentNode !== stack) stack.appendChild(el);
    placeStack();
  }

  global.FinalsDockStack = {
    place: placeStack,
    adopt: adopt,
    schedule: schedulePlace,
    visibleDock: visibleDock
  };

  function start() {
    global.addEventListener('resize', schedulePlace);
    if (global.visualViewport) global.visualViewport.addEventListener('resize', schedulePlace);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window);
