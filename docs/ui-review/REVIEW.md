# PrepVault PK — core study loop UI review

Reviewed 2026-12-18/19 on branch `claude/gallant-bun-59a6a2`, rendered in Chrome at
1280 px and 360 px against the local backend (a scratch copy of `prepvault.db`) with a
local test student on the BSN track. Screenshots: `before/` and `after/`
(public pages as full pages, signed-in pages as the first screen, `*-top.png`;
the script also saves full pages, which were left out of the repo for size).
Regenerate with `node frontend/scripts/ui-shots.mjs <outDir> <tokenFile>`.

**What the product is for:** BSN (and BS CS) students in Pakistan finding a course,
reading a lesson, practising MCQs, reviewing mistakes and planning the next day.
**The one thing they must be able to do:** get from "I have 40 minutes" to the right
lesson or MCQ set in one or two taps.

**What already works:** the BSN hub's copy is careful and honest (policy source link,
"not an official-pattern mock", author-assigned difficulty labels); the MCQ simulator
labels every question "Original practice — not an official past paper"; the learning
plan has real loading, error and offline states.

Status legend: **Fixed** in this branch · **Open** = not changed, recommended next.

## Must fix

1. **Dashboard hero was unreadable (white text on near-white).** — **Fixed**
   About 250 class names in the codebase are Tailwind v4 names (`bg-linear-to-r`,
   `shadow-xs`, `shadow-2xs`, `backdrop-blur-xs`, `outline-hidden`, `border-3`,
   `py-0.2`) but the project builds with Tailwind 3, which drops unknown classes
   silently. The dashboard greeting and "Continue" button sat on a missing gradient
   (`before/dashboard-1280-top.png`). Fix: a small Tailwind 3 plugin in
   `tailwind.config.js` maps the v4 names to their v4 meaning, so every component gets
   its intended gradients and shadows without touching 250 call sites.

2. **Invented numbers presented as the student's data.** — **Fixed**
   - Dashboard subject cards showed a progress bar and percentage computed from the
     subject id (`(id * 17) % 70 + 25`) — every student saw "47%, 64%, 81%".
     Removed; there is no per-subject progress in the API yet.
   - MCQ counts fell back to `units × 15` or a flat `100` when a subject had none.
     Now shows the API's `mcq_count` (0 when 0).
   - "Ebbinghaus Memory Radar" padded itself with three made-up units and retention
     percentages. Now lists only units the student actually opened, labelled
     "Studied N h ago", with an empty state.
   - Daily "secrets" quoted made-up statistics and sources ("costs an average of 4
     marks in PU & FAST midterms", "UHS Board Viva Favorite"). Reworded as
     illustrative tips.

3. **Landing page made claims the project's own rules forbid.** — **Fixed**
   "Aligned with Official University Question Banks", "Repeated 6x in UHS Annuals"
   frequency badges, "Past 10 Years Real Entry Papers", strike-through "was" prices
   with "50–60% OFF", "MOST POPULAR" / "BEST VALUE", and "Instant account verification"
   (payments are checked by hand). The checkout modal repeated the fake discounts.
   All removed. The page now leads with the UHS 2026 MCQ change, the four-step loop,
   a plain "What is available today" card that says questions are original, not past
   papers and not an official UHS mock, and the same four prices without invented
   discounts.

4. **Login page showed demo credentials, including an admin password.** — **Fixed**
   Three "Instant Demo Accounts" with phone numbers and passwords (`admin123`) were on
   the public login form. Now rendered only in a Vite dev build
   (`import.meta.env.DEV`); production builds never include them.

5. **Pending-payment banner sent students' TIDs to a hard-coded WhatsApp number.** —
   **Fixed** The dashboard linked to `wa.me/923018765432` (not the configured merchant
   number the checkout modal uses). The banner now just says the payment is being
   checked by hand. The checkout modal's configured WhatsApp link is unchanged.

6. **The study loop was not the first thing on the dashboard.** — **Fixed**
   The dashboard opened with seven equal-weight quick-action buttons, then a hero
   with two competing buttons, then 86 course cards. Now: greeting + one primary
   "Continue lesson / Start first lesson" button, then a four-card loop row
   (BSN MCQ practice on the BSN track, Review mistakes, Today's plan, Find a lesson),
   then the course grid. Quick actions are not repeated on the dashboard.

7. **Logged-out header overflowed at 320 px.** — **Fixed** (found by the new test)
   Four icon buttons plus two auth links pushed the page 30 px sideways. The study
   report button now shows only to signed-in users (it needs an account anyway) and
   the calculator hides below 640 px when logged out.

## Should fix

8. **Quick-action bar ate the first phone screen.** — **Fixed**
   Seven two-line buttons (incl. Calculators and Study report, which are also header
   icons) took ~230 px on every inner page, so the MCQ question started below the
   fold (`before/mcq-360-top.png`). Now one horizontally scrollable row of five 44 px
   links with icons: Find a lesson, BSN MCQs, Revise mistakes, Plan & continue,
   Ask study assistant (`after/mcq-360-top.png`).

9. **BSN hub looked unfinished next to the rest of the app.** — **Fixed**
   Unstyled borders that vanished in dark mode, browser-default form controls, plain
   underlined links as the main actions, a plain-text loading state and a second
   `<main>` landmark nested inside the app's `<main>`. Restyled with the app's card,
   teal BSN accent and 44 px buttons; "Learn with MCQs" is the primary action;
   skeleton loading state; error state with a proper Retry button. Copy and links
   unchanged.

10. **Navigation didn't mention BSN MCQs or mistakes.** — **Fixed**
    Sidebar now starts with My Subjects → BSN MCQ practice → Practice MCQs → My Study
    Plan (distinct icons; "Practice MCQs" and "My Study Plan" previously shared one).
    Mobile bottom nav: "Blitz" (a 60-second arcade game) replaced by "Mistakes";
    labels 9 px → 10 px and 44 px tall.

11. **Generic AI-looking styling on the landing page.** — **Fixed**
    Gradient brand text, a pulsing "flame" pill, everything centred, identical
    icon-cards. Now left-aligned hero with a status card, numbered loop steps, and
    the brand colour used once for the main action.

12. **Floating widgets cover content.** — **Open** (part of the trim question below)
    "Focus & Chill" covers the sidebar's device-guard card at 1280 px and the third
    MCQ option at 360 px; the reader adds a "Super-Dock" pill and an "Ask about this
    lesson" button at the bottom as well — three floating controls on one screen.

13. **Explore opens on BS Computer Science for a BSN student.** — **Open**
    `/explore` showed "Active Study Area: BS Computer Science" and PU courses while the
    header pill and sidebar said BS Nursing (`before/explore-1280-top.png`). Its
    banner also says "59 Authentic Courses Available" — "authentic" should go.

14. **Dashboard shows all 86 courses at once.** — **Open**
    The page is 11,000 px tall at 1280 px. Default the semester filter to the
    student's own semester (the API returns it at registration) and keep "All".

15. **Learning plan shows "MDCAT 2026 mock-exam availability" to BSN students.** —
    **Open** Show it only on the MDCAT track.

16. **Header crowding.** — **Open** At 1280 px the header carries 4 track pills,
    search, theme, calculator, report, streak, XP + rank, profile and logout. Track
    pills duplicate the sidebar's programme card. On phones the header wraps to two
    rows.

## Nice to have

17. Small type: many labels are 10–11 px (`text-[10px]`, `text-[11px]`) and monospace
    uppercase; at 360 px they are hard to read. Move body-level labels to 12 px.
18. Copy: "Verifying Single-Device Token…", "Loading module…", "Sign In & Bind
    Device", "Hostel Survivor"/"Backbencher" rank titles — plainer wording would suit
    a study tool ("Checking your session…", "Loading…", "Log in").
19. Reader watermark grid is dense enough to reduce text contrast on the MCQ and
    reader pages. Lower its opacity or spacing.

## Bundle check (task 4)

`mermaid` is imported with `await import('mermaid')` inside `StudyMarkdown` only when a
` ```mermaid ` block renders, and `StudyMarkdown` itself is in the lazily loaded reader
chunk. In a production build served with mocked data, `/`, `/dashboard`, `/bsn-mcqs`,
`/simulator` and a reader page without diagrams requested no `mermaid`, `elk` or
`cytoscape` chunk. Nothing to change. Not checked: a reader page that does contain a
diagram (it should fetch Mermaid there, by design).

## Feature trim proposal — owner decision needed

Nothing below has been deleted. Two nav entries were changed in this branch (listed in
the last table). Recommendation per feature:

| Feature | Where | Recommend | Why |
|---|---|---|---|
| BossBattlePage (`/boss-battle`) | AI Lab, Skill Tree | **Remove** | RPG "defeat the examiner" game; duplicates MCQ practice with HP bars and sounds. |
| ExamBlitzPage (`/blitz`) | was bottom nav | **Hide behind AI Lab menu** | 60-s arcade quiz; could serve as a warm-up but competes with the real simulator. |
| UniversityWarsModal | header XP pill, dashboard | **Remove** | Inter-university leaderboard; no real cross-campus data yet, invites invented standings. |
| RankUpModal + XP/rank titles ("Backbencher", "Hostel Survivor") | header, dashboard | **Remove** or reduce to a quiet streak | XP for clicking a "daily drop" isn't learning; header space is better used for search. |
| Daily Drop / "secrets" (+50 XP) | dashboard tools | **Remove** | Four static tips rotated by date; rewards a click, not study. |
| TROPHIES / CAMPUS_PULSE constants | `Dashboard.jsx` | **Remove** (dead code) | Not rendered; contain fabricated students and pre-unlocked trophies. |
| FocusChillWidget (Pomodoro + ambient synth) | every page, floating | **Hide behind a menu** | Covers content on phones; a timer is useful, the synthesizer isn't core. |
| StickyNotesLayer | reader | **Keep** | Personal notes on a lesson support studying; check it doesn't float over text. |
| FingertipSuperDock ("Super-Dock") | reader, floating | **Hide behind the reader's Study Tools menu** | Third floating control on the reader. |
| AntiCopyGuard + watermark | reader, MCQs | **Keep, tone down** | Business need (paid content), but the watermark density hurts legibility. |
| CareerFypModal, HandoutConverterModal, ClinicalAndDbWorkbenchModal | dashboard tools | **Hide behind a menu** (already collapsed) | Off-loop; FYP/PPSC content is BS CS-only. |
| ExamPredictorModal | dashboard | **Remove** unless backed by data | "Predicting" exams with no past-paper provenance conflicts with the honesty rules. |
| VoiceVivaModal, AudioRevisionPlayer | reader | **Keep behind Study Tools** | Can help viva revision; not core. |
| Ebbinghaus radar | dashboard tools | **Keep (now honest)** | Fine as "recently studied", now with real data only. |

Nav entries changed in this branch: mobile bottom nav "Blitz" → "Mistakes"; quick-action
bar lost "Calculators" and "My study report" (both still in the header). Sidebar gained
"BSN MCQ practice"; nothing removed from it.
