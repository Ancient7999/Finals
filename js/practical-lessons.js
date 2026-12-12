/* Medical Physics Practical — one section per device/practical.
 * The bank lists "lessons" [{id, num, label?, title, badges?, formulas:[generator keys], devices:[{title, src, view}]}]
 * and cards grouped by lesson id ({group}). The sets screen shows a tile per practical; a tile opens
 * its section: 1 · Questions (bank cards), 2 · Formulas (typed formula answers + random calculations),
 * 3 · Practical (the virtual device from practicals/<device>/, opened in embed mode). */
(function () {
  let open = null, openMat = null, allLessons = [];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const matId = () => (window.__activeMaterial && window.__activeMaterial.id) || '';
  function heading(host, text) { const h = document.createElement('div'); h.className = 'section-h'; h.textContent = text; host.appendChild(h); }
  function grid(host) { const g = document.createElement('div'); g.className = 'grid'; host.appendChild(g); return g; }
  // a Medical Physics Practical card is one exam (material.practicalExam: "cb" or "ospe"); a lesson with "exams": [...] shows only in those exams, every other lesson is shared by both
  const examOf = () => (window.__activeMaterial && window.__activeMaterial.practicalExam) || '';
  const inExam = L => !Array.isArray(L.exams) || !L.exams.length || !examOf() || L.exams.indexOf(examOf()) >= 0;
  // the virtual devices belong to the hands-on practical exam only; the computer-based exam has none
  const devicesOf = L => examOf() === 'cb' ? [] : (L.devices || []);
  // the hands-on practical exam shows Device Identification and the virtual devices only; its Practicals 1–12 lessons (questions, formulas, calculations) belong to the computer-based exam
  const devicesOnly = () => examOf() === 'ospe';
  function lessonLabel(L) { return (L.label ? L.label + ' · ' : L.num ? 'Practical ' + L.num + ' · ' : '') + L.title; }
  // lesson "badges": [{text, tip, tone}] (e.g. OSPE) show on its tile and on its virtual device cards
  function badgesHTML(list) { if (examOf() === 'cb') return ''; const B = window.StudyBadges; if (!B || !Array.isArray(list) || !list.length) return ''; const h = list.map(b => B.html(b)).join(''); return h ? '<div class="card-badges">' + h + '</div>' : ''; }

  function render(host, ctx) {
    const lessons = (ctx.lessons || []).filter(inExam);
    if (openMat !== matId()) { open = null; openMat = matId(); }
    const cards = (ctx.cards || []).filter(c => !c.group || lessons.some(l => l.id === c.group)); // the cards of the lessons this exam shows
    headerExam = examOf() ? examPool(cards, ctx) : null; // both practical exams count only the questions they show
    refreshHeader();
    try { const n = lessons.length;
      const kk = document.getElementById('setsKicker'); if (kk) kk.textContent = devicesOnly() ? 'Practice · Device Identification and virtual devices' : 'Practice · ' + n + ' practical' + (n === 1 ? '' : 's'); } catch (e) {}
    if (devicesOnly()) return renderDevicesOnly(host, lessons, cards, ctx);
    const L = open && lessons.find(l => l.id === open);
    if (!L) return renderList(host, lessons, cards, ctx);
    const top = document.createElement('div'); top.className = 'lesson-top';
    const back = document.createElement('button'); back.type = 'button'; back.className = 'fs-btn lesson-back'; back.textContent = '← All practicals';
    back.addEventListener('click', () => { open = null; window.StudyQuiz.renderSets(); window.scrollTo(0, 0); });
    const h = document.createElement('h2'); h.className = 'lesson-title'; h.textContent = lessonLabel(L);
    top.append(back, h); host.appendChild(top);
    const own = cards.filter(c => c.group === L.id && c.pool && c.pool.length);
    const q = own.filter(c => !/-f$/.test(c.id)), f = own.filter(c => /-f$/.test(c.id));
    if (q.length) { heading(host, '1 · Questions'); const g = grid(host); q.forEach(c => ctx.appendPoolCard(g, c.label, c.pool, c)); }
    const keys = (L.formulas || []).filter(k => window.FinalsFormulaGen && FinalsFormulaGen.QUESTION_GENERATORS[k]);
    if (f.length || keys.length) {
      heading(host, (q.length ? '2' : '1') + ' · Formulas'); const g = grid(host);
      f.forEach(c => ctx.appendPoolCard(g, c.label, c.pool, c));
      if (keys.length && window.FormulaPractice) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'card formula-card'; b.dataset.card = 'calc-' + L.id;
        const names = keys.map(k => (FinalsFormulaGen.FORMULA_METADATA[k] || {}).name || k);
        b.innerHTML = '<div class="card-top"><span class="form-letter">Calculations</span></div><div class="card-sub">' + keys.length + ' formula' + (keys.length === 1 ? '' : 's') + ' · new numbers every time</div><div class="card-sub lesson-formulas">' + esc(names.join(' · ')) + '</div>';
        b.addEventListener('click', () => FormulaPractice.start(keys, null));
        g.appendChild(b);
      }
    }
    const devs = devicesOf(L);
    if (devs.length) {
      const n = (q.length ? 1 : 0) + ((f.length || keys.length) ? 1 : 0) + 1;
      heading(host, n + ' · Practical'); const g = grid(host);
      devs.forEach((d, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'card device-card'; b.dataset.card = 'device-' + L.id + '-' + i;
        b.innerHTML = '<div class="card-top"><span class="form-letter">' + esc(d.title) + '</span></div>' + badgesHTML(L.badges) + '<div class="card-sub">Virtual device · take the readings and fill the table</div>';
        b.addEventListener('click', () => openDevice(L, d));
        g.appendChild(b);
      });
    }
  }
  // header counts: each practical exam counts only the questions it shows (progress stays in the shared bank store)
  let headerExam = null;
  function examPool(cards, ctx) {
    const ids = new Set(); const pool = []; cards.forEach(c => (c.pool || []).forEach(q => { if (!ids.has(q.__id)) { ids.add(q.__id); pool.push(q); } }));
    return { pool, remainingOf: ctx.remainingOf };
  }
  function refreshHeader() {
    try { const bm = document.getElementById('bankMeta'); if (!bm || !headerExam || !examOf()) return;
      const pool = headerExam.pool; bm.textContent = pool.length + ' questions · ' + (pool.length - headerExam.remainingOf(pool).length) + ' solved'; } catch (e) {}
  }
  function renderDevicesOnly(host, lessons, cards, ctx) {
    open = null;
    const own = lessons.flatMap(L => cards.filter(c => c.group === L.id && c.pool && c.pool.length));
    if (own.length) { heading(host, 'Device Identification'); const g = grid(host); own.forEach(c => ctx.appendPoolCard(g, c.label, c.pool, c)); }
    const devs = allLessons.flatMap(L => (L.devices || []).map((d, i) => ({ L, d, i })));
    if (devs.length) {
      heading(host, 'Virtual Devices'); const g = grid(host);
      devs.forEach(({ L, d, i }) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'card device-card'; b.dataset.card = 'device-' + L.id + '-' + i;
        b.innerHTML = '<div class="card-top"><span class="form-letter">' + esc(d.title) + '</span></div>' + badgesHTML(L.badges) +
          '<div class="lesson-name">' + esc(lessonLabel(L)) + '</div><div class="card-sub">Virtual device · take the readings and fill the table</div>';
        b.addEventListener('click', () => openDevice(L, d));
        g.appendChild(b);
      });
    }
  }
  function renderList(host, lessons, cards, ctx) {
    heading(host, 'Practicals'); const g = grid(host);
    lessons.forEach(L => {
      const own = cards.filter(c => c.group === L.id);
      const ids = new Set(); const pool = []; own.forEach(c => (c.pool || []).forEach(q => { if (!ids.has(q.__id)) { ids.add(q.__id); pool.push(q); } }));
      const nf = own.filter(c => /-f$/.test(c.id)).reduce((a, c) => a + c.pool.length, 0);
      const parts = []; const pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); if (pool.length - nf) parts.push(pl(pool.length - nf, 'question')); if (nf) parts.push(pl(nf, 'formula answer'));
      if ((L.formulas || []).length) parts.push('calculations'); const dv = devicesOf(L); if (dv.length) parts.push((dv.length > 1 ? dv.length + ' devices' : 'virtual device'));
      let done = 0; try { done = pool.length - ctx.remainingOf(pool).length; } catch (e) {}
      const b = document.createElement('button'); b.type = 'button'; b.className = 'card lesson-card'; b.dataset.card = 'lesson:' + L.id;
      b.innerHTML = '<div class="card-top"><span class="form-letter">' + esc(L.label || (L.num ? 'Practical ' + L.num : 'General')) + '</span></div>' + badgesHTML(L.badges) +
        '<div class="lesson-name">' + esc(L.title) + '</div><div class="card-sub">' + esc(parts.join(' · ')) + '</div>' +
        (pool.length ? '<div class="card-stats"><div class="card-pct">' + (pool.length - done) + ' left</div><div class="card-meta">' + done + ' solved / ' + pool.length + '</div></div>' : '');
      b.addEventListener('click', () => { open = L.id; openMat = matId(); window.StudyQuiz.renderSets(); window.scrollTo(0, 0); });
      g.appendChild(b);
    });
  }
  function openDevice(L, d) {
    const fr = document.getElementById('practicalFrame');
    document.getElementById('practicalTitle').textContent = d.title;
    document.getElementById('practicalSub').textContent = lessonLabel(L) + ' · virtual practical';
    const src = d.src + '?embed=' + encodeURIComponent(d.view) + '&v=1';
    if (fr.getAttribute('src') !== src) fr.setAttribute('src', src);
    if (typeof showView === 'function') showView('practicalView');
    fitDock();
  }
  // keep the device clear of the fixed timer dock (it spans the bottom of the screen on phones)
  function fitDock() {
    const v = document.getElementById('practicalView'); if (!v || !v.classList.contains('active')) return;
    const dk = document.getElementById('timerDock'); let pad = 0;
    if (dk && getComputedStyle(dk).display !== 'none') {
      const r = dk.getBoundingClientRect(); const fr = document.querySelector('#practicalView .practical-frame-wrap').getBoundingClientRect();
      if (r.width && r.left < fr.right && r.right > fr.left && r.top < innerHeight) pad = Math.max(0, innerHeight - r.top + 6);
      if (innerWidth > 600) pad = 0; // on wide screens the dock sits in a corner; let the device use the full height
    }
    v.style.paddingBottom = pad ? pad + 'px' : '';
  }
  addEventListener('resize', fitDock);
  function closeDevice() {
    document.documentElement.classList.remove('finals-cursor-over-device');
    if (typeof showView === 'function') showView('setsView');
    if (window.StudyQuiz && StudyQuiz.renderSets) StudyQuiz.renderSets();
  }
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('practicalBackBtn'); if (b) b.addEventListener('click', closeDevice);
    const r = document.getElementById('practicalResetBtn'); if (r) r.addEventListener('click', () => { const fr = document.getElementById('practicalFrame'); const s = fr.getAttribute('src'); fr.setAttribute('src', 'about:blank'); setTimeout(() => fr.setAttribute('src', s), 30); });
  });
  /* the device frames (practicals/embed.js) pass their pointer up so the custom cursor follows it over the device */
  window.FinalsEmbedHost = {
    cursorOn() {
      const r = document.documentElement;
      if (r.classList.contains('finals-basic') || r.getAttribute('data-custom-cursor') === 'off') return false;
      return typeof finalsCursorOn === 'function' ? !!finalsCursorOn() : true;
    },
    touch() { if (typeof window.finalsSetPointerInput === 'function') window.finalsSetPointerInput('touch'); },
    pointer(type, x, y, frame) {
      const cur = document.querySelectorAll('#cursor');
      // over the (light) device the cursor drops its screen blend so it stays visible
      document.documentElement.classList.toggle('finals-cursor-over-device', type !== 'leave');
      if (type === 'leave') return;
      if (!frame) return;
      if (typeof window.finalsSetPointerInput === 'function') window.finalsSetPointerInput('fine');
      const b = frame.getBoundingClientRect(), X = b.left + frame.clientLeft + x, Y = b.top + frame.clientTop + y;
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: X, clientY: Y, bubbles: true }));
      if (type === 'down' && this.cursorOn()) cur.forEach(el => { if (!el.classList.contains('core')) el.classList.add('active'); });
      if (type === 'up') cur.forEach(el => el.classList.remove('active'));
    },
    key(k) { if (k === 'f' && typeof toggleFullscreen === 'function') toggleFullscreen(); }
  };
  window.PracticalLessons = { render(host, ctx) { allLessons = ctx.lessons || []; return render(host, ctx); }, refreshHeader, openDevice, get open() { return open; }, set open(v) { open = v; openMat = matId(); } };
})();
