/* Finals exam timetable: a date badge in the top-left corner of each subject card that has an exam,
 * a coloured frame on the running exam, on exams that start within a day and on the next exam,
 * a top-centre banner on the next exam ("Upcoming Exam") and on the running exam ("Exam Live").
 * Finished exams keep the Done banner and grey-out until 2027-01-14 00:00 +03:00; after that only their date badge stays. Times are Asia/Riyadh (+03:00); the cards update on their own.
 * The exam list is read fresh from data/finals-exams.json (edit the dates there).
 * Testing: quiz.html?now=2026-12-13T09:30:00%2B03:00 (or ?examNow=) pretends it is that moment. */
(function () {
  /* The exam list lives in data/finals-exams.json and is read fresh (no-store) on every load, so date changes show on a normal refresh. */
  const EXAMS = [];
  const prep = list => (Array.isArray(list) ? list : (list && Array.isArray(list.exams) ? list.exams : []))
    .filter(e => e && e.mat && !isNaN(Date.parse(e.start)) && !isNaN(Date.parse(e.end)))
    .map(e => { const t0 = Date.parse(e.start), t1 = Date.parse(e.end), t1s = e.doneAt && !isNaN(Date.parse(e.doneAt)) ? Math.min(t1, Date.parse(e.doneAt)) : t1; return Object.assign({}, e, { t0, t1, t1s }); }).sort((a, b) => a.t0 - b.t0);
  let ready;
  const SOON_MS = 24 * 3600 * 1000, TZ = 'Asia/Riyadh';
  /* Finished exams keep the Done banner and grey-out until the End of Semester Confetti window closes: 2027-01-14 00:00 +03:00. */
  const DONE_RETIRED_AT = Date.parse('2027-01-14T00:00:00+03:00');
  /* Anatomy has no timetable entry: it becomes Done with the Medical Terminology exam at 2026-12-30 14:31 +03:00. */
  const DONE_MOMENT = Date.parse('2026-12-30T14:31:00+03:00');
  const ALWAYS_DONE = ['anatomy-finals'];
  let fixedNow = null;
  try { const q = new URLSearchParams(location.search); const p = q.get('examNow') || q.get('now'); if (p && !isNaN(Date.parse(p))) fixedNow = Date.parse(p); } catch (e) {}
  const now = () => (api.now != null ? +api.now : (fixedNow != null ? fixedNow : Date.now()));
  const fmt = (t, o) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ }, o)).format(new Date(t));
  const day = t => fmt(t, { weekday: 'short', day: 'numeric', month: 'short' });
  const time = t => fmt(t, { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])m$/i, (m, x) => ' ' + x.toUpperCase() + 'M');
  const span = e => { const a = time(e.t0), b = time(e.t1); return (a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a) + '–' + b; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function full(e) { return e.title + ' · ' + day(e.t0) + (e.dateOnly ? '' : ', ' + span(e)) + (e.place ? ' · ' + e.place : '') + (e.notes ? ' · ' + e.notes.join(' · ') : ''); }

  /* → {exam, state: running|soon|next|upcoming|done, all} for one subject */
  function statusOf(mat, t) {
    t = t == null ? now() : t;
    const all = EXAMS.filter(e => e.mat === mat);
    if (!all.length) {
      if (ALWAYS_DONE.indexOf(mat) !== -1 && t >= DONE_MOMENT) return { exam: null, state: 'done', all: [], noExam: true };
      return null;
    }
    const exam = all.find(e => e.t1s > t);
    if (!exam) return { exam: all[all.length - 1], state: 'done', all };
    const nextAll = EXAMS.find(e => e.t0 > t);
    let state = 'upcoming';
    if (exam.t0 <= t) state = 'running';
    else if (exam.t0 - t <= SOON_MS) state = 'soon';
    else if (nextAll === exam) state = 'next';
    return { exam, state, all };
  }
  const LABEL = { running: 'Now', soon: 'Soon', next: 'Next', done: 'Done' };
  function badgeText(s) {
    const e = s.exam;
    if (s.state === 'running') return e.dateOnly ? 'Today' : 'Now · until ' + time(e.t1s);
    if (s.state === 'soon') return e.dateOnly ? day(e.t0) : day(e.t0) + ' · ' + time(e.t0);
    return day(e.t0);
  }
  function decorate(root) {
    root = root || document;
    root.querySelectorAll('.portal-card[data-mat]').forEach(card => {
      const s = statusOf(card.dataset.mat);
      card.classList.remove('exam-running', 'exam-soon', 'exam-next', 'exam-done', 'has-exam');
      card.querySelectorAll(':scope > .exam-badge, :scope > .exam-line, :scope > .exam-banner').forEach(x => x.remove());
      if (!s) return;
      /* Anatomy has no exam date: Done from 30 Dec 14:31 until the same retirement as the other exams. */
      const retired = s.state === 'done' && now() >= DONE_RETIRED_AT;
      if (s.state !== 'done' || !retired) card.classList.add('exam-' + s.state);
      const tip = s.all.map(full).join('\n') || 'No exam in the timetable';
      const bTxt = s.exam ? badgeText(s) : (retired ? null : 'Done');
      if (bTxt) {
        const b = document.createElement('span'); b.className = 'exam-badge' + (retired ? '' : ' exam-badge-' + s.state);
        b.textContent = bTxt; b.title = tip; b.setAttribute('data-tip', tip);
        b.setAttribute('aria-label', (LABEL[s.state] ? LABEL[s.state] + ' exam: ' : 'Exam: ') + (s.exam ? full(s.exam) : 'no exam in the timetable'));
        card.prepend(b);
      }
      /* banner on the top edge, middle centre: "Upcoming Exam" on the next exam still to start (green, or amber
         within a day), "Exam Live" on a subject whose exam is running now */
      const upcoming = EXAMS.find(e => e.t0 > now());
      let bannerText = null, bannerKind = null;
      if (s.state === 'running') { bannerText = 'Exam Live'; bannerKind = 'running'; }
      else if (s.state === 'done' && !retired) { bannerText = 'Done'; bannerKind = 'done'; }
      else if ((s.state === 'next' || s.state === 'soon') && upcoming === s.exam) { bannerText = 'Upcoming Exam'; bannerKind = s.state; }
      if (bTxt || bannerText) card.classList.add('has-exam');
      if (bannerText) {
        const bn = document.createElement('span'); bn.className = 'exam-banner exam-banner-' + bannerKind;
        bn.textContent = bannerText; bn.setAttribute('aria-hidden', 'true');
        card.prepend(bn);
      }
      if (s.state !== 'done' && !s.exam.dateOnly) {
        const e = s.exam, l = document.createElement('p'); l.className = 'exam-line';
        l.textContent = 'Exam ' + span(e) + (e.place ? ' · ' + e.place : '') + (e.short ? ' · ' + e.short : '');
        const go = card.querySelector(':scope > .go'); if (go) card.insertBefore(l, go); else card.appendChild(l);
      }
    });
  }
  /* the sets screen of a subject: its exam details under the title */
  function setsNote(mat) {
    let el = document.getElementById('examSetsNote');
    const sub = document.getElementById('setsSub');
    if (!el && sub) { el = document.createElement('p'); el.id = 'examSetsNote'; el.className = 'exam-sets-note'; sub.after(el); }
    if (!el) return;
    const s = mat ? statusOf(mat) : null;
    el.dataset.mat = mat || '';
    if (!s || s.state === 'done') { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false; el.className = 'exam-sets-note exam-' + s.state;
    el.textContent = s.all.filter(e => e.t1s > now()).map(full).join('  |  ');
  }
  function tick() { decorate(document); const el = document.getElementById('examSetsNote'); if (el && el.dataset.mat) setsNote(el.dataset.mat); }
  const api = { EXAMS, statusOf, decorate, setsNote, tick, now: null };
  window.FinalsExams = api;
  setInterval(tick, 30000);
  ready = fetch('data/finals-exams.json', { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('finals-exams ' + r.status); return r.json(); })
    .then(list => { EXAMS.splice(0, EXAMS.length, ...prep(list)); tick(); return EXAMS; })
    .catch(err => { console.warn('[finals-exams]', err); return EXAMS; });
  api.ready = ready;
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
})();
