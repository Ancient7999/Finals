This README is AI-generated.

Live site: https://Ancient7999.github.io/Finals/

# Finals — Question Banks · Final Exam

GitHub Pages app for **Finals** (Final Exam). English, Speaking Test, Medical Terminology, Anatomy, Medical Physics, Medical Physics Practical, Study Skills and ITHS are listed under **Week 16-18**.

Study Skills is live (Lectures 1-14 plus Mixed 5-10). Medical Physics is live for Chapters 1–6 (PT1 Chapters 1–2, PT2 Chapters 3–6 + Mixed + Diagrams) and generated formula practice for Chapters 1–6; Chapters 7–8, their Mixed set and their formulas are drafts. Medical Terminology is live for Lectures 1-17 (+ Mixed for all lectures as Short Answers and Linking cards, Cell Specifications, picture study); Lectures 18-28 are drafts, and their word parts are in the live Mixed cards. Anatomy (bone identification + picture study) is live. English has English for Medicine Units 3 and 5 (Unit 6 draft) and Grammar Units 3-5 + Writing Skills. ITHS has Lectures 1-4 live and Lectures 5-14 as drafts. Medical Physics Practical is its own live subject. Speaking Test (Medical Definitions) is its own subject, still a draft.

- `index.html` — main menu (Quiz / Info)
- `quiz.html` — question banks
- `content/medphys/finals/chapter-1.md` … `chapter-8.md` (+ `chapter-3-pt1.md`) — Medical Physics study notes (Study Interface), fetched fresh per chapter
- `data/catalog.json` — the list of materials and the bank file of each set
- `banks/…/*.json` — one file per question bank, fetched only when its material is opened (always fresh, `cache: 'no-store'`), so an edited bank shows on a normal refresh

Question ids all start with `FN-` (old PT1/PT2 ids are listed in `docs/question-id-map.json`). Progress is saved only in your browser, under keys that do not overlap with the Periodic Test 2 site.
