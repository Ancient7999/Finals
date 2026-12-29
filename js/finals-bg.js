/* Finals site-wide backgrounds (Settings → Backgrounds).
   Default = current look (mood colours + existing skin/effects).
   Unlocks add Bubbles, Orbit particles, and eight animated skin scenes
   (js/finals-bg-scenes.js). Every solved question counts, in any subject.
   Auto-enable on unlock applies across the whole site. */
(function (global) {
  'use strict';

  var KEY = 'finals_bg_v1';
  /* End of Semester Confetti opens at 14:31 on 30 Dec 2026 (Asia/Riyadh), stays in the list after 14 Jan 2027
     and is the default background for anyone visiting after the event. */
  var PARTY_START = Date.parse('2026-12-30T14:31:00+03:00');
  var PARTY_END = Date.parse('2027-01-14T00:00:00+03:00');
  var root = document.documentElement;

  /* Animated skin backgrounds (grid-haze stays with Default). */
  var SKIN_BGS = [
    { id: 'violet-mist', label: 'Violet Mist', hint: 'Drifting banks of lavender fog' },
    { id: 'teal-rift', label: 'Teal Rift', hint: 'Pulsing electric fissures' },
    { id: 'deep-ink', label: 'Deep Ink', hint: 'Slow midnight ink clouds' },
    { id: 'party-stripes', label: 'End of Semester Confetti', hint: 'A proper confetti shower in your accent colours', timedAt: PARTY_START }
  ];

  var FX_BGS = [
    { id: 'bubbles', label: 'Bubbles', hint: 'Soft drifting blobs', unlock: 'bg:bubbles' },
    { id: 'particles', label: 'Orbit', hint: 'Orbiting formula particles', unlock: 'bg:particles' }
  ];

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && typeof v.id === 'string') return v;
    } catch (e) {}
    return { id: 'default' };
  }

  function write(st) {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function unlocked() {
    try { return JSON.parse(localStorage.getItem('finals_emoji_unlocked_v1') || '{}') || {}; } catch (e) { return {}; }
  }

  function has(key) {
    if (!key) return true;
    if (global.FinalsUnlocks && typeof FinalsUnlocks.has === 'function') return !!FinalsUnlocks.has(key);
    return !!unlocked()[key];
  }

  function skinUnlockKey(skinId) { return 'bg:skin:' + skinId; }

  /* A timed background unlocks at a fixed moment (Asia/Riyadh) and then stays unlocked on this device. */
  function timeOpen(opt) {
    if (!opt) return true;
    if (opt.timedAt && Date.now() < opt.timedAt) return false;
    /* &now= testing: the confetti unlocks inside the window and for any simulated time before it; it never closes */
    if (opt.endsAt && Date.now() >= opt.endsAt) return false;
    return true;
  }
  function ended(opt) { return !!(opt && opt.endsAt && Date.now() >= opt.endsAt); }
  function isOpen(opt) {
    if (!opt) return false;
    if (!opt.unlock) return true;
    if (!timeOpen(opt)) return false;
    var got = unlocked();
    return !!got[opt.unlock] || !!(global.FinalsUnlocks && FinalsUnlocks.has(opt.unlock));
  }

  function options() {
    var list = [{ id: 'default', label: 'Default', hint: 'Current colours and effects', unlock: null }];
    FX_BGS.forEach(function (b) { list.push(b); });
    SKIN_BGS.forEach(function (b) {
      if (ended(b)) return;
      list.push({ id: b.id, label: b.label, hint: b.hint, unlock: skinUnlockKey(b.id), skin: true, timedAt: b.timedAt || 0, endsAt: b.endsAt || 0 });
    });
    return list;
  }

  function stopFx() {
    try { if (global.FinalsBgBubbles) FinalsBgBubbles.stop(); } catch (e) {}
    try { if (global.FinalsBgOrbit) FinalsBgOrbit.stop(); } catch (e) {}
    try { if (global.FinalsBgScenes) FinalsBgScenes.stop(); } catch (e) {}
  }

function apply(id, opts) {
  var quiet = opts && opts.quiet;
  var st = { id: id || 'default' };
  var got = unlocked();
  var opt = options().filter(function (o) { return o.id === st.id; })[0];
  if (!opt) st.id = 'default';
  else if (!isOpen(opt)) {
    st.id = 'default';
    opt = options()[0];
  }

    stopFx();
    root.removeAttribute('data-finals-bg');
    root.classList.remove('finals-bg-bubbles', 'finals-bg-particles', 'finals-bg-skin', 'finals-bg-scene');
    root.removeAttribute('data-skin');

if (st.id === 'default' || st.id === 'bubbles' || st.id === 'particles') {
  if (st.id === 'default') {
    root.classList.remove('finals-no-grid');
  } else {
    root.classList.add('finals-no-grid');
  }
} else {
  root.classList.remove('finals-no-grid');
}

    if (st.id === 'default') {
    root.setAttribute('data-finals-bg', 'default');
    if (typeof applySkin === 'function') try { applySkin(); } catch (e) {}
    else root.setAttribute('data-skin', 'grid-haze');
  } else {
    root.setAttribute('data-finals-bg', st.id);
    if (st.id === 'bubbles') {
      root.classList.add('finals-bg-bubbles');
      if (global.FinalsBgBubbles) FinalsBgBubbles.start();
    } else if (st.id === 'particles') {
      root.classList.add('finals-bg-particles');
      if (global.FinalsBgOrbit) FinalsBgOrbit.start();
    } else {
      root.classList.add('finals-bg-skin');
      root.setAttribute('data-skin', st.id);
      if (global.FinalsBgScenes && FinalsBgScenes.start(st.id)) root.classList.add('finals-bg-scene');
    }
  }

  write(st);
  paintPicker();
  if (!quiet) {
    try { document.dispatchEvent(new CustomEvent('finals-bg-changed', { detail: st.id })); } catch (e) {}
  }
  return st.id;
}

  function select(id) { return apply(id, { quiet: false }); }

  function current() { return read().id || 'default'; }

  /* Auto-enable a newly unlocked background site-wide. */
  function onUnlock(keys) {
    if (!keys || !keys.length) return;
    var map = {
      'bg:bubbles': 'bubbles',
      'bg:particles': 'particles'
    };
    SKIN_BGS.forEach(function (b) { map[skinUnlockKey(b.id)] = b.id; });
    /* Prefer the highest-tier unlock in this batch (last matching). */
    var pick = null;
    keys.forEach(function (k) {
      if (map[k]) pick = map[k];
      if (global.FinalsUnlocks && FinalsUnlocks.list) {
        FinalsUnlocks.list.forEach(function (u) {
          if ((u.emoji === k || u.key === k || u.bgKey === k) && u.bg) pick = u.bg;
        });
      }
    });
    if (pick) apply(pick, { quiet: false });
  }

  function paintPicker() {
    var host = document.getElementById('finalsBgList');
    if (!host) return;
    var cur = current();
    var got = unlocked();
    host.innerHTML = '';
    options().forEach(function (o) {
      var open = isOpen(o);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'finals-bg-opt' + (o.id === cur ? ' active' : '') + (open ? '' : ' locked');
      btn.dataset.bg = o.id;
      btn.disabled = !open;
      btn.setAttribute('aria-pressed', o.id === cur ? 'true' : 'false');
      btn.innerHTML = '<span class="finals-bg-opt-name">' + o.label + (open ? '' : ' 🔒') + '</span>'
        + '<span class="finals-bg-opt-hint">' + (open ? o.hint : (o.timedAt ? 'Unlocks near the end of the Medical Terminology exam' : 'Solve questions in any subject to unlock')) + '</span>';
      if (open) {
        btn.addEventListener('click', function () { select(o.id); });
      }
      host.appendChild(btn);
    });
  }

  function ensurePanel() {
    if (document.getElementById('settings-panel-backgrounds')) return;
    var nav = document.querySelector('.settings-nav');
    var panels = document.querySelector('.settings-panels');
    if (!nav || !panels) return;
    var btn = document.createElement('button');
    btn.className = 'settings-nav-btn';
    btn.setAttribute('data-panel', 'backgrounds');
    btn.setAttribute('onclick', "openSettingsPanel('backgrounds')");
    btn.textContent = 'Backgrounds';
    /* Insert after Theme */
    var themeBtn = nav.querySelector('[data-panel="general"]');
    if (themeBtn && themeBtn.nextSibling) nav.insertBefore(btn, themeBtn.nextSibling);
    else nav.appendChild(btn);

    var panel = document.createElement('div');
    panel.className = 'settings-panel';
    panel.id = 'settings-panel-backgrounds';
    panel.innerHTML = '<div class="settings-panel-title">Backgrounds</div>'
      + '<p class="setting-item-desc" style="margin:0 0 14px;">Default keeps your current look. Backgrounds unlock from questions solved in any subject.</p>'
      + '<div class="finals-bg-list" id="finalsBgList" role="listbox" aria-label="Backgrounds"></div>';
    panels.appendChild(panel);
  }

  function wire() {
    ensurePanel();
    apply(read().id || 'default', { quiet: true });
    paintPicker();
    document.addEventListener('finals-unlocked', function (e) {
      onUnlock(e.detail || []);
      paintPicker();
    });
    /* Timed backgrounds: unlock on their own once the moment has passed (also on a page left open). */
    function checkTimed() {
      var got0 = unlocked(), need = [];
      options().forEach(function (o) {
        if (o.timedAt && timeOpen(o) && !got0[o.unlock]) need.push(o);
      });
      if (need.length) {
        /* Let FinalsUnlocks record it so the achievement pop-up fires. */
        if (global.FinalsUnlocks && typeof FinalsUnlocks.check === 'function') {
          try { FinalsUnlocks.check(false); } catch (e) {}
        }
        var got = unlocked();
        /* Fallback when the unlocks module is missing or behind. */
        var keys = [];
        need.forEach(function (o) {
          if (got[o.unlock]) return;
          got[o.unlock] = Date.now(); keys.push(o.unlock);
        });
        if (keys.length) {
          try { localStorage.setItem('finals_emoji_unlocked_v1', JSON.stringify(got)); } catch (e) {}
          try { document.dispatchEvent(new CustomEvent('finals-unlocked', { detail: keys })); } catch (e) {}
        }
        paintPicker();
      }
      /* Auto-apply once per timed event (the flag includes the event start, so an earlier event/test never blocks
         a new one, and a page reload inside the window still switches to the event background if it was reset). */
      options().forEach(function (o) {
        if (!o.timedAt || !isOpen(o)) return;
        var flag = 'finals_bg_timed_' + o.id + '_' + o.timedAt + '_v1';
        if (lsGet(flag)) return;
        try { localStorage.setItem(flag, '1'); } catch (e) {}
        if (read().id !== o.id) apply(o.id, { quiet: false });
      });
    }
    checkTimed();
    setInterval(checkTimed, 30000);
    /* Event badge: the campus note on the main page only shows while the event runs.
       The confetti background itself never retires; it becomes the default for devices that never picked one. */
    function syncEvent() {
      var on = Date.now() >= PARTY_START && Date.now() < PARTY_END;
      try { root.classList.toggle('finals-party-on', on); } catch (e) {}
      if (Date.now() >= PARTY_END && read().id === 'default') {
        var conf = options().filter(function (o) { return o.id === 'party-stripes'; })[0];
        if (conf && isOpen(conf)) apply('party-stripes', { quiet: true });
      }
    }
    syncEvent();
    setInterval(syncEvent, 30000);
    /* Re-apply skin choice when mood changes if a skin bg is active */
    document.addEventListener('finals-basic', function () { apply(current(), { quiet: true }); });
  }

  /* Hook applySkin so a chosen skin background is not overwritten by the fixed grid-haze default. */
function patchApplySkin() {
  if (typeof global.applySkin !== 'function' || global.applySkin._finalsBg) return;
  var orig = global.applySkin;
  global.applySkin = function () {
    var id = current();
    if (id && id !== 'default') {
      return;
    }
    return orig.apply(this, arguments);
  };
  global.applySkin._finalsBg = true;
}

  global.FinalsBg = {
    select: select,
    apply: apply,
    current: current,
    options: options,
    skinUnlockKey: skinUnlockKey,
    skins: SKIN_BGS,
    paint: paintPicker,
    onUnlock: onUnlock
  };


  function boot() {
    patchApplySkin();
    wire();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof window !== 'undefined' ? window : globalThis);
