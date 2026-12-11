/* Guided tasks: replaces each device's passive tutorial with step-by-step tasks.
   A device registers its tasks with GuidedTasks.register(cfg) (practicals/<device>/js/tasks.js):
     cfg = { view, replace?, mount?, reset?, tasks: [{ title, text, tip, done(), solve(), el? }] }
   The docked bar shows "Task n/N", watches the device until done() is true, then offers "Next task".
   Show tip reveals the hint; Auto-solve runs solve() on the device itself. */
(function () {
  'use strict';
  var POLL = 250;
  var labs = [];
  var cur = null;           // the open lab
  var panel = null, timer = 0;

  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // numbers in task prose: no trailing zeros (2.50 → 2.5, 980.0 → 980)
  function num(v, dp) { var n = +v; if (!isFinite(n)) return String(v); var s = n.toFixed(dp == null ? 4 : dp); return s.indexOf('.') < 0 ? s : s.replace(/0+$/, '').replace(/\.$/, ''); }
  // set a field the way typing does, so the device reacts to it
  function type(inp, v) {
    if (typeof inp === 'string') inp = document.querySelector(inp);
    if (!inp) return;
    inp.value = String(v);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function val(inp) { if (typeof inp === 'string') inp = document.querySelector(inp); if (!inp) return NaN; var s = String(inp.value).trim().replace(',', '.').replace(/[−–]/g, '-').replace(/\s/g, ''); return s ? Number(s) : NaN; }
  function near(a, b, rel) { return isFinite(a) && isFinite(b) && (b === 0 ? Math.abs(a) < 1e-9 : Math.abs(a - b) / Math.abs(b) <= (rel == null ? .01 : rel)); }
  function until(cond, ms) {
    var t0 = Date.now();
    return new Promise(function (res) {
      (function f() { var ok = false; try { ok = !!cond(); } catch (e) { ok = false; } if (ok || Date.now() - t0 > (ms || 8000)) return res(ok); setTimeout(f, 40); })();
    });
  }

  function viewOn(lab) {
    var v = document.getElementById('view-' + lab.view);
    if (!v) return true;
    if (v.hidden) return false;
    return v.classList.contains('active') || v.classList.contains('on') || v.offsetParent !== null || getComputedStyle(v).display !== 'none';
  }

  function build() {
    panel = h('div', 'gt-panel');
    panel.id = 'gt-panel';
    panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'Guided tasks');
    panel.hidden = true;
    panel.innerHTML =
      '<div class="gt-head">' +
        '<span class="gt-label">Guided tasks</span><span class="gt-count" id="gt-count" aria-live="polite"></span>' +
        '<button type="button" class="gt-icon" id="gt-min" aria-label="Minimise" title="Minimise">–</button>' +
        '<button type="button" class="gt-icon" id="gt-close" aria-label="Close guided tasks" title="Close">×</button>' +
      '</div>' +
      '<div class="gt-prog" aria-hidden="true"><i id="gt-bar"></i></div>' +
      '<div class="gt-body">' +
        '<div class="gt-title" id="gt-title"></div>' +
        '<div class="gt-text" id="gt-text"></div>' +
        '<div class="gt-tip" id="gt-tip" hidden></div>' +
        '<div class="gt-done" id="gt-done" role="status" hidden><span class="gt-check" aria-hidden="true">✓</span><span id="gt-done-t">Task completed!</span></div>' +
        '<div class="gt-note" id="gt-note" hidden></div>' +
      '</div>' +
      '<div class="gt-actions">' +
        '<button type="button" class="gt-btn" id="gt-tipbtn">Show tip</button>' +
        '<button type="button" class="gt-btn" id="gt-solve">Auto-solve</button>' +
        '<button type="button" class="gt-btn gt-main" id="gt-next" hidden>Next task →</button>' +
        '<button type="button" class="gt-btn gt-quiet" id="gt-restart">Restart tasks</button>' +
      '</div>';
    document.body.appendChild(panel);
    var q = function (id) { return panel.querySelector('#' + id); };
    q('gt-close').addEventListener('click', close);
    q('gt-min').addEventListener('click', function () { setMin(!panel.classList.contains('min')); });
    panel.querySelector('.gt-head').addEventListener('click', function (e) { if (panel.classList.contains('min') && !e.target.closest('button')) setMin(false); });
    q('gt-tipbtn').addEventListener('click', showTip);
    q('gt-solve').addEventListener('click', solve);
    q('gt-next').addEventListener('click', next);
    q('gt-restart').addEventListener('click', function () { if (cur) start(cur, true); });
  }
  function $p(id) { return panel.querySelector('#' + id); }
  function setMin(on) {
    panel.classList.toggle('min', on);
    $p('gt-min').textContent = on ? '+' : '–';
    $p('gt-min').setAttribute('aria-label', on ? 'Expand' : 'Minimise');
    $p('gt-min').title = on ? 'Expand' : 'Minimise';
  }
  function target(t) { if (!t || !t.el) return null; try { return typeof t.el === 'function' ? t.el() : document.querySelector(t.el); } catch (e) { return null; } }
  function clearTarget() { document.querySelectorAll('.gt-target').forEach(function (e) { e.classList.remove('gt-target'); }); }

  function render() {
    var lab = cur, n = lab.tasks.length, i = lab.idx;
    clearTarget();
    if (i >= n) {
      $p('gt-count').textContent = 'All ' + n + ' tasks done';
      $p('gt-bar').style.width = '100%';
      $p('gt-title').textContent = 'All tasks completed!';
      $p('gt-text').textContent = lab.finish || 'Every step of the practical is done. Restart tasks to go through it again, or close this bar to keep working freely.';
      $p('gt-tip').hidden = true; $p('gt-done').hidden = true; $p('gt-note').hidden = true;
      $p('gt-tipbtn').hidden = true; $p('gt-solve').hidden = true; $p('gt-next').hidden = true;
      panel.classList.add('gt-finished'); panel.classList.remove('gt-ok');
      return;
    }
    var t = lab.tasks[i];
    panel.classList.remove('gt-finished');
    panel.classList.toggle('gt-ok', !!lab.ok);
    $p('gt-count').textContent = 'Task ' + (i + 1) + '/' + n;
    $p('gt-bar').style.width = ((i + (lab.ok ? 1 : 0)) / n * 100) + '%';
    $p('gt-title').textContent = t.title;
    $p('gt-text').textContent = t.text;
    var tip = $p('gt-tip');
    tip.hidden = !lab.tipOn;
    tip.textContent = lab.tipOn ? 'Tip: ' + (typeof t.tip === 'function' ? t.tip() : t.tip || 'Follow the task text on the device.') : '';
    $p('gt-done').hidden = !lab.ok;
    $p('gt-done-t').textContent = i + 1 === n ? 'Task completed! That was the last one.' : 'Task completed!';
    $p('gt-note').hidden = !lab.note; $p('gt-note').textContent = lab.note || '';
    $p('gt-tipbtn').hidden = !!lab.ok || !!lab.tipOn;
    $p('gt-solve').hidden = !!lab.ok;
    $p('gt-solve').disabled = !!lab.busy; $p('gt-solve').textContent = lab.busy ? 'Solving…' : 'Auto-solve';
    $p('gt-next').hidden = !lab.ok;
    $p('gt-next').textContent = i + 1 === n ? 'Finish ✓' : 'Next task →';
    if (lab.tipOn && !lab.ok) { var el = target(t); if (el) el.classList.add('gt-target'); }
  }
  function enter(lab) {
    lab.ok = false; lab.tipOn = false; lab.note = ''; lab.busy = false;
    var t = lab.tasks[lab.idx];
    if (t && t.start) { try { t.start(); } catch (e) { /* optional */ } }
    render();
  }
  function poll() {
    if (!cur || panel.hidden) return;
    if (!viewOn(cur)) { close(); return; }
    if (cur.idx >= cur.tasks.length || cur.ok) return;
    var t = cur.tasks[cur.idx], d = false;
    try { d = !!t.done(); } catch (e) { d = false; }
    if (d) complete();
  }
  function complete() {
    cur.ok = true; cur.note = ''; cur.busy = false;
    render();
    var nb = $p('gt-next'); if (nb && !panel.classList.contains('min')) { try { nb.focus({ preventScroll: true }); } catch (e) { /* old browsers */ } }
  }
  function showTip() {
    if (!cur) return;
    cur.tipOn = true; render();
    var el = target(cur.tasks[cur.idx]);
    if (el && el.scrollIntoView) { var r = el.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight - panel.offsetHeight) el.scrollIntoView({ block: 'center' }); }
  }
  async function solve() {
    var lab = cur; if (!lab || lab.busy || lab.ok) return;
    var t = lab.tasks[lab.idx], idx = lab.idx;
    lab.busy = true; lab.note = ''; render();
    try { await t.solve(); } catch (e) { lab.note = 'Auto-solve stopped: ' + (e && e.message ? e.message : e); }
    if (cur !== lab || lab.idx !== idx) return;
    var ok = await until(function () { return lab.ok || t.done(); }, 6000);
    if (cur !== lab || lab.idx !== idx) return;
    lab.busy = false;
    if (ok) { if (!lab.ok) complete(); }
    else { if (!lab.note) lab.note = 'Auto-solve could not finish this task here. Use Show tip and do it by hand, or Restart tasks.'; render(); }
  }
  function next() {
    if (!cur || !cur.ok) return;
    cur.idx++; enter(cur);
    if (cur.idx < cur.tasks.length) { var el = target(cur.tasks[cur.idx]); if (el && el.scrollIntoView) { var r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) el.scrollIntoView({ block: 'center' }); } }
  }
  function start(lab, restart) {
    if (!panel) build();
    if (cur && cur !== lab && cur.btn) cur.btn.setAttribute('aria-pressed', 'false');
    cur = lab;
    if (lab.reset) { try { lab.reset(); } catch (e) { /* the device keeps its state */ } }
    lab.idx = 0;
    panel.hidden = false; setMin(false);
    if (lab.btn) lab.btn.setAttribute('aria-pressed', 'true');
    document.documentElement.classList.add('gt-on');
    enter(lab);
    clearInterval(timer); timer = setInterval(poll, POLL);
    void restart;
  }
  function close() {
    if (!panel) return;
    panel.hidden = true; clearInterval(timer); timer = 0; clearTarget();
    document.documentElement.classList.remove('gt-on');
    if (cur && cur.btn) cur.btn.setAttribute('aria-pressed', 'false');
    if (cur) cur.busy = false;
  }
  function toggle(lab) {
    if (panel && !panel.hidden && cur === lab) { close(); return; }
    if (cur === lab && lab.idx != null && panel) {    // reopen where it was left
      panel.hidden = false; setMin(false); lab.btn.setAttribute('aria-pressed', 'true');
      document.documentElement.classList.add('gt-on');
      render(); clearInterval(timer); timer = setInterval(poll, POLL);
      return;
    }
    start(lab);
  }

  function mount(lab) {
    var old = lab.replace ? document.querySelector(lab.replace) : null;
    var b = h('button', 'btn-tut gt-launch');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-controls', 'gt-panel');
    b.innerHTML = '<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2.5 3.5h2v2h-2zM6.5 4h7M2.5 7h2v2h-2zM6.5 8h7M2.5 10.5h2v2h-2zM6.5 11.5h7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>Guided tasks <span class="gt-n">' + lab.tasks.length + '</span>';
    b.title = 'Step-by-step tasks with live checking, tips and auto-solve';
    if (old) { old.hidden = true; old.style.display = 'none'; old.setAttribute('aria-hidden', 'true'); old.classList.add('gt-replaced'); old.parentNode.insertBefore(b, old); }
    else {
      var host = lab.mount ? document.querySelector(lab.mount) : null;
      if (!host) return;
      if (lab.mountAfter) { var wa = h('div', 'gt-mount'); wa.appendChild(b); host.parentNode.insertBefore(wa, host.nextSibling); lab.btn = b; b.addEventListener('click', function () { toggle(lab); }); return; }
      if (lab.mountWrap) { var w = h('div', lab.mountWrap); w.appendChild(b); host.appendChild(w); } else host.appendChild(b);
    }
    lab.btn = b;
    b.addEventListener('click', function () { toggle(lab); });
  }

  function register(cfg) {
    cfg.idx = null;
    labs.push(cfg);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount(cfg); });
    else mount(cfg);
  }
  window.addEventListener('hashchange', function () { if (cur && panel && !panel.hidden && !viewOn(cur)) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel && !panel.hidden && !e.target.closest('input, select, textarea')) close(); });

  window.GuidedTasks = {
    register: register, num: num, type: type, val: val, near: near, until: until, sleep: sleep,
    // for tests and the device pages
    state: function () { return cur ? { view: cur.view, idx: cur.idx, n: cur.tasks.length, ok: !!cur.ok, busy: !!cur.busy, open: !!(panel && !panel.hidden) } : null; },
    open: function (view) { var l = labs.filter(function (x) { return !view || x.view === view; })[0]; if (l) start(l); },
    close: close
  };
})();
