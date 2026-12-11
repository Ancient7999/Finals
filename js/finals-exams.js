/* Finals exam timetable: a date badge in the top-left corner of each subject card that has an exam,
 * a coloured frame on the running exam, on exams that start within a day and on the next exam,
 * a top-centre banner on the next exam ("Upcoming Exam"), on the running exam ("Exam Live") and on finished exams ("Done"),
 * and finished subjects greyed out. Times are Asia/Riyadh (+03:00); the cards update on their own.
 * Testing: quiz.html?examNow=2026-12-13T09:30:00%2B03:00 pretends it is that moment. */
(function () {
  const EXAMS = [
    { mat: 'speaking-test-finals', title: 'English Speaking Test', start: '2026-12-06T13:00:00+03:00', end: '2026-12-06T16:00:00+03:00' },
    { mat: 'medphys-practical-finals', title: 'Medical Physics Practical Exam', start: '2026-12-13T09:00:00+03:00', end: '2026-12-13T10:00:00+03:00', place: 'Lab No. 619' },
    { mat: 'medphys-practical-finals', title: 'Medical Physics (OSPE)', start: '2026-12-15T12:15:00+03:00', end: '2026-12-15T13:00:00+03:00', badge: 'OSPE' },
    { mat: 'english-finals', title: 'English 101', start: '2026-12-20T13:15:00+03:00', end: '2026-12-20T15:30:00+03:00', short: '4 blocks',
      notes: ['Blocks 1 and 2: Vocabulary and Grammar, 22 and 23 MCQs', 'Block 3: Reading, 16 CQs', 'Block 4: Writing Sentences, 5 SAQs'] },
    { mat: 'iths-finals', title: 'ITHS', start: '2026-12-22T13:15:00+03:00', end: '2026-12-22T14:30:00+03:00' },
    { mat: 'studyskills-finals', title: 'Study Skills', start: '2026-12-24T13:15:00+03:00', end: '2026-12-24T15:30:00+03:00' },
    { mat: 'medphys-finals', title: 'Medical Physics', start: '2026-12-27T13:15:00+03:00', end: '2026-12-27T15:00:00+03:00' },
    { mat: 'medterm-finals', title: 'Medical Terminology', start: '2026-12-30T13:15:00+03:00', end: '2026-12-30T15:30:00+03:00', short: 'SAQs: Lectures 18–28',
      notes: ['3 blocks: Blocks 1 and 2 are MCQs, with 16 picture-based MCQs in each', 'SAQs cover Lectures 18–28; MCQs cover all lectures'] }
  ].map(e => Object.assign({}, e, { t0: Date.parse(e.start), t1: Date.parse(e.end) })).sort((a, b) => a.t0 - b.t0);
  const SOON_MS = 24 * 3600 * 1000, TZ = 'Asia/Riyadh';
  let fixedNow = null;
  try { const p = new URLSearchParams(location.search).get('examNow'); if (p && !isNaN(Date.parse(p))) fixedNow = Date.parse(p); } catch (e) {}
  const now = () => (api.now != null ? +api.now : (fixedNow != null ? fixedNow : Date.now()));
  const fmt = (t, o) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ }, o)).format(new Date(t));
  const day = t => fmt(t, { weekday: 'short', day: 'numeric', month: 'short' });
  const time = t => fmt(t, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])m$/i, (m, x) => ' ' + x.toUpperCase() + 'M');
  const span = e => { const a = time(e.t0), b = time(e.t1); return (a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a) + '–' + b; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function full(e) { return e.title + ' · ' + day(e.t0) + ', ' + span(e) + (e.place ? ' · ' + e.place : '') + (e.notes ? ' · ' + e.notes.join(' · ') : ''); }

  /* → {exam, state: running|soon|next|upcoming|done, all} for one subject */
  function statusOf(mat, t) {
    t = t == null ? now() : t;
    const all = EXAMS.filter(e => e.mat === mat); if (!all.length) return null;
    const exam = all.find(e => e.t1 > t);
    if (!exam) return { exam: all[all.length - 1], state: 'done', all };
    const nextAll = EXAMS.find(e => e.t0 > t);
    let state = 'upcoming';
    if (exam.t0 <= t) state = 'running';
    else if (exam.t0 - t <= SOON_MS) state = 'soon';
    else if (nextAll === exam) state = 'next';
    return { exam, state, all };
  }
  /* state of one exam on its own (a card with several exams shows one badge per exam) */
  function examState(e, t) {
    if (e.t1 <= t) return 'done';
    if (e.t0 <= t) return 'running';
    if (e.t0 - t <= SOON_MS) return 'soon';
    return EXAMS.find(x => x.t0 > t) === e ? 'next' : 'upcoming';
  }
  function examBadgeText(e, st) {
    if (st === 'running') return 'Now · until ' + time(e.t1);
    if (st === 'soon') return day(e.t0) + ' · ' + time(e.t0);
    return day(e.t0);
  }
  const LABEL = { running: 'Now', soon: 'Soon', next: 'Next', done: 'Done' };
  function badgeText(s) {
    const e = s.exam;
    if (s.state === 'running') return 'Now · until ' + time(e.t1);
    if (s.state === 'soon') return day(e.t0) + ' · ' + time(e.t0);
    return day(e.t0);
  }
  function decorate(root) {
    root = root || document;
    root.querySelectorAll('.portal-card[data-mat]').forEach(card => {
      const s = statusOf(card.dataset.mat);
      card.classList.remove('exam-running', 'exam-soon', 'exam-next', 'exam-done', 'has-exam', 'has-exam-badges');
      card.querySelectorAll(':scope > .exam-badge, :scope > .exam-badges, :scope > .exam-line, :scope > .exam-banner').forEach(x => x.remove());
      if (!s) return;
      card.classList.add('has-exam', 'exam-' + s.state);
      const tip = s.all.map(full).join('\n');
      const t = now();
      if (s.all.length > 1) {
        const row = document.createElement('span'); row.className = 'exam-badges';
        s.all.forEach(e => {
          const st = examState(e, t), b = document.createElement('span');
          b.className = 'exam-badge exam-badge-' + st;
          b.textContent = (e.badge ? e.badge + ' · ' : '') + examBadgeText(e, st);
          b.title = full(e); b.setAttribute('data-tip', full(e));
          b.setAttribute('aria-label', (LABEL[st] ? LABEL[st] + ' exam: ' : 'Exam: ') + full(e));
          row.appendChild(b);
        });
        card.classList.add('has-exam-badges');
        card.prepend(row);
      } else {
        const b = document.createElement('span'); b.className = 'exam-badge exam-badge-' + s.state;
        b.textContent = badgeText(s); b.title = tip; b.setAttribute('data-tip', tip);
        b.setAttribute('aria-label', (LABEL[s.state] ? LABEL[s.state] + ' exam: ' : 'Exam: ') + full(s.exam));
        card.prepend(b);
      }
      /* banner on the top edge, middle centre: "Upcoming Exam" on the next exam still to start (green, or amber
         within a day), "Exam Live" on a subject whose exam is running now, "Done" on finished exams */
      const upcoming = EXAMS.find(e => e.t0 > now());
      let bannerText = null, bannerKind = null;
      if (s.state === 'running') { bannerText = 'Exam Live'; bannerKind = 'running'; }
      else if (s.state === 'done') { bannerText = 'Done'; bannerKind = 'done'; }
      else if ((s.state === 'next' || s.state === 'soon') && upcoming === s.exam) { bannerText = 'Upcoming Exam'; bannerKind = s.state; }
      if (bannerText) {
        const bn = document.createElement('span'); bn.className = 'exam-banner exam-banner-' + bannerKind;
        bn.textContent = bannerText; bn.setAttribute('aria-hidden', 'true');
        card.prepend(bn);
      }
      if (s.state !== 'done') {
        const e = s.exam, l = document.createElement('p'); l.className = 'exam-line';
        l.textContent = 'Exam ' + span(e) + (e.place ? ' · ' + e.place : '') + (e.short ? ' · ' + e.short : '');
        const go = card.querySelector(':scope > .go'); if (go) card.insertBefore(l, go); else card.appendChild(l);
      }
    });
  }
  /* the sets screen of a subject: its exam details under the title (one line per exam when a subject has several) */
  function setsNote(mat) {
    let el = document.getElementById('examSetsNote');
    const sub = document.getElementById('setsSub');
    if (!el && sub) { el = document.createElement('p'); el.id = 'examSetsNote'; el.className = 'exam-sets-note'; sub.after(el); }
    if (!el) return;
    const s = mat ? statusOf(mat) : null;
    el.dataset.mat = mat || '';
    if (!s || s.state === 'done') { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false; el.className = 'exam-sets-note exam-' + s.state;
    if (s.all.length > 1) {
      /* several exams: one line each; a finished exam's line stays, dimmed */
      const t = now();
      el.classList.add('exam-sets-note-multi');
      el.replaceChildren(...s.all.map(e => {
        const st = examState(e, t), line = document.createElement('span');
        line.className = 'exam-sets-line exam-' + st + (st === 'done' ? ' exam-sets-line-done' : '');
        line.textContent = full(e);
        return line;
      }));
    } else {
      el.classList.remove('exam-sets-note-multi');
      el.textContent = s.all.filter(e => e.t1 > now()).map(full).join('  |  ');
    }
  }
  function tick() { decorate(document); const el = document.getElementById('examSetsNote'); if (el && el.dataset.mat) setsNote(el.dataset.mat); }
  const api = { EXAMS, statusOf, decorate, setsNote, tick, now: null };
  window.FinalsExams = api;
  setInterval(tick, 30000);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick); else tick();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
})();
