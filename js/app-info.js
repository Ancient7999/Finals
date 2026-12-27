/* Finals version and changelog: the one file to edit for a new update.
   For each update: add a new block at the TOP of `releases` (newest first) with the new version, the date
   (dd/mm/yyyy) and a few short, plain lines for students. Nothing else needs changing: the What's New
   pop-up, Settings → Changelog and the "new update" notice all read from here.
   Keep each block's version and date in single quotes, the same way as below (the update check reads the first block). */
var APP_INFO = {
  releases: [
    {
      version: '0.98',
      date: '28/12/2026',
      changes: [
        'Medical Terminology: the testis question now has five fields (Test/o, Testicul/o, Orchi/o, Orch/o, Orchid/o) and every explanation lists all five.',
      ]
    },
    {
      version: '0.97',
      date: '22/12/2026',
      changes: [
        'Backgrounds were refined to look distinct.',
        'UI fixes.',
        'Underlined letters now display correctly.',
        'The Pomodoro timer no longer covers OSPE pages.'
      ]
    },
    {
      version: '0.962',
      date: '20/12/2026',
      changes: [
        'Grammar Unit 13 question with 2 correct choices fixed.'
      ]
    },
    {
      version: '0.961',
      date: '20/12/2026',
      changes: [
        'Fix to "Which negative sentence is correct?" showing two correct choices.'
      ]
    },
    {
      version: '0.96',
      date: '20/12/2026',
      changes: [
        'The remaining English ESE sections were updated, and their Draft badges were removed.',
        'The emoji burst now appears higher on the screen.',
        'The line-colour pencil stays locked until Drawing Lines is unlocked.'
      ]
    },
    {
      version: '0.95',
      date: '18/12/2026',
      changes: [
        'English for Medicine Unit 5 was updated, and its Draft badge was removed.',
        'Grammar Unit 7 was updated, and its Draft badge was removed.',
        'On a Select-all question, the highlight stays on the choice you just picked.',
        'The emoji burst now appears higher on the screen.'
      ]
    },
    {
      version: '0.94',
      date: '18/12/2026',
      changes: [
        'English for Medicine Unit 3 was updated, and its Draft badge was removed.',
        'Adjusted behavior of the Enter key for Select-all questions.'
      ]
    },
    {
      version: '0.93',
      date: '18/12/2026',
      changes: [
        'Grammar Units 3, 4 and 5 were updated, and their Draft badges were removed.',
        'More mood emojis to unlock, up to 8,000 questions solved. 😊'
      ]
    },
    {
      version: '0.92',
      date: '18/12/2026',
      changes: [
        'English for Medicine Unit 1: reworded questions whose length or wording gave the answer away. The Draft badge is removed.'
      ]
    },
    {
      version: '0.91',
      date: '17/12/2026',
      changes: [
        'Grammar Unit 2: fixed questions whose wording, length, or topic made the answer unclear. The Draft badge is removed.',
        'Moving to the next or previous question clears a highlighted selection, so it no longer stays blue on the next question.'
      ]
    },
    {
      version: '0.90',
      date: '17/12/2026',
      changes: [
        'Grammar Unit 1: removed questions with more than one correct answer, repeated questions, and questions that did not test grammar. 234 \u2192 191.',
        'Grammar Unit 1: fixed questions whose wording made the grammar unclear.',
        'The other English banks are marked Draft until they are checked.'
      ]
    },
    {
      version: '0.89',
      date: '17/12/2026',
      changes: [
        'English: removed questions that were in the wrong unit, and removed repeated questions.',
        'Quiz settings: the timer, quotes and emojis are shown again until you choose to hide them. Basic theme starts off.',
        'Backgrounds now unlock from questions in any subject, not only Medical Physics.',
        'Linking questions: click the pencil to choose the line colours. The emoji burst plays unless you hide it.',
        'Short answers: an eye icon on the question lists every accepted answer.'
      ]
    },
    {
      version: '0.88',
      date: '17/12/2026',
      changes: [
        'Updates to Theoretical Medical Physics content.',
        'Medical Terminology: the Endocrine Glands diagram was moved to its own section.'
      ]
    },
    {
      version: '0.87',
      date: '17/12/2026',
      changes: [
        'Medical Terminology: added digestive system diagram questions and refinements.',
        'Lectures 1-17: SAQs are now multiple choice, select-all or step-by-step.',
        'Fixed monorchism answer to refer to one testis, not a single undescended testis.'
      ]
    },
    {
      version: '0.86',
      date: '14/12/2026',
      changes: [
        'English section updates.',
        'Fixed Exam Live status for ITHS Practical.'
      ]
    },
    {
      version: '0.85',
      date: '12/12/2026',
      changes: [
        'Added graphs and diagrams to Medical Physics Practical Study Notes.'
      ]
    },
    {
      version: '0.84',
      date: '12/12/2026',
      changes: [
        'Added Medical Physics Practical Study Notes and solved lab workbook PDF.',
        "Added Hooke's Law formula and unit questions.",
        'Removed Surface Tension virtual device.'
      ]
    },
    {
      version: '0.83',
      date: '12/12/2026',
      changes: [
        'Included all practical questions, formulas, and virtual devices in Medical Physics Practical (13 Dec).',
        'Randomized calculation practice generators so numbers do not repeat.'
      ]
    },
    {
      version: '0.82',
      date: '12/12/2026',
      changes: [
        'Separated Medical Physics Practical into Device Identification and virtual devices only.'
      ]
    },
    {
      version: '0.81',
      date: '12/12/2026',
      changes: [
        'Balanced Medical Physics Practical question choices.',
        'Moved virtual device simulations to Medical Physics Practical.'
      ]
    },
    {
      version: '0.80',
      date: '11/12/2026',
      changes: [
        'Added a Quiz Settings toggle to hide the linking question emoji burst (on by default).'
      ]
    },
    {
      version: '0.79',
      date: '11/12/2026',
      changes: [
        'Fixed exam dates and scripts refreshing without a hard reload.',
        'Renamed Medical Physics Practical card.'
      ]
    },
    {
      version: '0.78',
      date: '11/12/2026',
      changes: [
        'Fixed Medical Physics Practical exam dates.'
      ]
    },
    {
      version: '0.77',
      date: '11/12/2026',
      changes: [
        'Recolored the main page.'
      ]
    },
    {
      version: '0.76',
      date: '11/12/2026',
      changes: [
        'Changed Medical Physics Practical formulas and calculation steps to stacked fractions.',
        'Added alternate scale names to the Vernier Caliper and Micrometer explanations.',
        'Added the 0.1 cm = 1 mm conversion note to the Vernier Caliper and Micrometer least count questions.'
      ]
    },
    {
      version: '0.75',
      date: '11/12/2026',
      changes: [
        'Added an ITHS Practical placeholder card saying content is not available and will not be added.',
        'Changed Medical Physics Practical into separate Computer-Based and OSPE cards, with shared content in both.',
        'Changed the welcome page to keep its effects running when Basic theme is on.'
      ]
    },
    {
      version: '0.74',
      date: '11/12/2026',
      changes: [
        'Added Upcoming Exam, Exam Live and Done banners to subject cards and sorted exams by date.',
        'Changed Medical Physics Practical to show both exam dates and added the OSPE badge to General.',
        'Changed OSPE Device Identification into stepped MCQs.',
        "Removed Boyle's Law from Medical Physics Practical.",
        'Replaced virtual device tutorials with interactive guided tasks, including Viscosity and Oscilloscope.',
        'Fixed the missing mouse cursor on virtual device pages.',
        'Combined Medical Physics Chapter 3 study notes and fixed subscripts and exponents across Medical Physics study notes and question banks.'
      ]
    },
    {
      version: '0.73',
      date: '11/12/2026',
      changes: [
        'Changed the Medical Terminology short answers card to mixed SAQs and MCQs.',
        'Added every combining form of a term to the same question.',
        'Added Lectures 18-28 pictures to Medical Terminology Picture Study.',
        'Added the synovial joint, urinary system and inside of the kidney pictures.',
        'Changed the ITHS card to show the theoretical exam date.'
      ]
    },
    {
      version: '0.72',
      date: '11/12/2026',
      changes: [
        'Added OSPE badges and a Device Identification picture quiz to Medical Physics Practical.',
        'Changed English to follow the study order, with locked placeholders for units not added yet.',
        'Changed English, Study Skills, Medical Terminology and ITHS to be grouped by PT1, PT2 and ESE.',
        'Changed underscore subscripts to real subscripts, such as ρₛ and Vₚₚ.',
        'Added keyboard answers for subscripts, such as rho_s and Vpp.'
      ]
    },
    {
      version: '0.71',
      date: '11/12/2026',
      changes: [
        'Changed the default theme to Basic theme with a sky blue accent.',
        'Changed Basic theme cards to be slightly transparent.',
        'Changed the Pomodoro timer, quotes, emojis and Timer box to be hidden by default.',
        'Added a Hide achievement notifications setting, on by default.',
        'Marked the English Speaking Test as finished.'
      ]
    },
    {
      version: '0.7',
      date: '11/12/2026',
      changes: [
        'Added exam dates and times to the subject cards.',
        'Added Medical Physics Practical 7A: Equipotential Lines questions.',
        'Added zero correction questions for the vernier caliper and micrometer.',
        'Added SI units alongside the lab book CGS units in Medical Physics Practical.',
        'Added x, * and · as multiplication signs in formula answers.',
        'Added the custom cursor inside the virtual devices.',
        'Removed Practical 7B: Absorption Coefficient.'
      ]
    },
    {
      version: '0.6',
      date: '23/11/2026',
      changes: [
        'Added Medical Physics Practical sections, each with questions, formula practice and a virtual device.',
        'Added formula practice for every Medical Physics chapter.',
        'Added study notes for Medical Physics Chapters 1, 2, 7 and 8.',
        'Added symbol buttons for formula answers.',
        'Added Medical Terminology content.',
        'Added ITHS content.',
        'Added English Units 5 and 6.',
        'Added English speaking practice with picture descriptions.',
        'Removed Pomodoro sounds and pop-ups.'
      ]
    },
    {
      version: '0.5',
      date: '23/11/2026',
      changes: [
        'Medical Physics is live: Chapters 1 and 2 from Periodic Test 1, Chapters 3 to 6, Mixed Chapters and Diagrams from Periodic Test 2.',
        'Chapter 5 has the lens, lens-combination and optical-fibre questions back, plus a few other questions that were trimmed from Periodic Test 2.',
        'Formula practice now covers Chapters 3 to 6 (Chapter 7 is still a draft).',
        'Study Interface: notes for Chapters 1, 2, 7 and 8 added, and the short Periodic Test 1 version of Chapter 3.',
        'Question ids are new, so progress here never mixes with the Periodic Test sites.'
      ]
    },
    {
      version: '0.4',
      date: '23/11/2026',
      changes: [
        'Medical Physics Study Interface: chapter notes for Chapters 3 to 6, opened from the main menu or the 📖 Study button on the Medical Physics card.'
      ]
    },
    {
      version: '0.3',
      date: '17/11/2026',
      changes: [
        'Question banks now load only when you open a subject, and always fresh: edits show on a normal refresh.',
        'Removed the bundled copy of all banks.'
      ]
    },
    {
      version: '0.2',
      date: '12/11/2026',
      changes: [
        'Study Skills is live: Lectures 1 to 14 and the Mixed Lectures 5 to 10 set.'
      ]
    },
    {
      version: '0.1',
      date: '11/11/2026',
      changes: [
        'Initial Finals skeleton, built from the Periodic Test 2 site.',
        'Medical Physics Chapter 7, Chapter 8 and Mixed Chapters banks are available as drafts under Week 16-18.',
        'Chapter 7 formula practice is included as a draft.',
        'Other subjects are listed but do not have question banks yet.'
      ]
    }
  ]
};
// the current version (the top block), in the shape the rest of the site uses
APP_INFO.version = APP_INFO.releases[0].version;
APP_INFO.revisionDate = APP_INFO.releases[0].date;
APP_INFO.changelog = APP_INFO.releases[0].changes;
