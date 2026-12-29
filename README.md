This README is AI-generated.

Live site: https://Ancient7999.github.io/Finals/

# Finals — Question Banks · Final Exam

GitHub Pages study app for **Finals** (Final Exam). Everything listed here sits under **Week 16-18**.

| Material | Status |
| --- | --- |
| Study Skills | Lectures 1-14 plus Mixed 5-10. |
| Medical Physics | Chapters 1–8, Mixed cards for Chapters 1–3, 4–6 and 7–8, and Diagrams. Exam on 27 December: 90 minutes, Block 1 25 MCQs (22.5 marks, 37.5 min), Block 2 25 MCQs (22.5 marks, 37.5 min), Block 3 5 SAQs (5 marks, 15 min). |
| Medical Terminology | Lectures 1-28, Mixed cards for all lectures, Cell Specifications and picture study. |
| Anatomy | Bone identification, relative positions and Picture Study. |
| English | English for Medicine Units 1, 3, 5 and 6 · Grammar Units 1-5, 7-9 and 13 · Writing Skills. |
| ITHS | Lectures 1-14. |
| Medical Physics Practical | Device identification, Practicals 1–12, formulas and virtual devices. |
| Medical Physics Practical (Computer-Based) | Practicals 1–12, questions and formulas. |
| Speaking Test | Medical Definitions, plus Part B Picture Description study. |
| ITHS Practical | Not available. |

A `draft` flag in `data/catalog.json` is what puts the Draft badge on a material card or on one of its sets; `locked` hides it behind "Not available yet".

## Files

- `index.html` — main menu (Quiz / Study / Info)
- `quiz.html` — question banks
- `content/medphys/finals/chapter-1.md` … `chapter-8.md` — Medical Physics study notes (Study Interface), fetched fresh per chapter
- `content/speaking/finals/page-*.md` — Speaking Test Part B Picture Description study notes, fetched fresh per page
- `data/catalog.json` — the list of materials and the bank file of each set
- `data/finals-exams.json` — exam dates and times (Saudi time, `Asia/Riyadh`)
- `banks/…/*.json` — one file per question bank, fetched only when its material is opened (always fresh, `cache: 'no-store'`), so an edited bank shows on a normal refresh

Question ids all start with `FN-` (old PT1/PT2 ids are listed in `docs/question-id-map.json`). Progress is saved only in your browser, under keys that do not overlap with the Periodic Test 2 site.
