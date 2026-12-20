# Official-source refresh — December 2026

Checked 18–19 December 2026. Baseline: [CURRENT_STATE.md](CURRENT_STATE.md).
Evidence (URLs, locators, SHA-256, what each file does and does not confirm): [`docs/sources/2026-12/evidence-2026-12.json`](../sources/2026-12/evidence-2026-12.json).
Machine-readable findings: `backend/app/services/official_updates.py` (attached to every registry entry as `source_updates`; summary counts in `/university-presets`). Open flags are also listed at the end of `docs/ACADEMIC_REVIEW_QUEUE.md`.

Rules followed: only university/board/regulator documents count. News and coaching sites were used only as leads. Unknown values stay `None`. No curriculum version was overwritten, renamed or remapped, and no 2027 version was created.

## Summary

| Curriculum | Result | Product impact |
| --- | --- | --- |
| UHS BSN (COMPASS 2025) | **Still no official MCQ paper blueprint.** New: UHS semester exams for the 2024-25 batch match COMPASS semester 3. The older annual scheme is still examined. | Keep the "blueprint unverified" status. The annual-scheme cohort needs an owner decision. |
| PMDC MDCAT | **Changed:** MDCAT 2026 was held on 20 Sep 2026, not in August. **New:** the 2026 Admission Regulations (merit 50/40/10; HSSC ≥60%). Pass % for 2026-27 and MDCAT 2027 are unknown. | Show the actual 2026 date. Don't state a pass % for 2026-27. No 2027 version. |
| FBISE HSSC/SSC | **Changed:** 50% MCQ + 50% descriptive in 5 core subjects (phased 2026–2028); Scheme 2024 Revised Version-I; "Computer Science & Entrepreneurship" renamed "Computer Science"; SSC science papers bilingual from 2027; old 2006 scheme ends after 2nd Annual 2027. | Update the MCQ-practice framing. The rename needs an owner decision. Per-paper MCQ counts still need transcription. |
| UET ECAT (5 combos) | Unchanged. The pages confirm no negative marking and **no passing threshold**. No 2027 cycle has been published. | None now. Re-check when ECAT 2027 opens. |
| NUST NET Engineering | Weights unchanged (50/30/20). **New:** tentative NET-2027 series schedule; merit 75/10/15. Question count and duration are not on official pages. | Show the tentative series dates. Do not claim a "200 MCQ / 3 h" format. |
| PU BSCS | Unchanged (all page codes already in the registry). | None. |
| FAST BSCS | Unchanged (codes and 134 credit hours match). | None. Technopreneurship stream not modelled. |
| HEC UG policy | Still V1.1 (effective Fall 2023); Gen-Ed: 12 courses, 30 credit hours. | None. Not affected by this refresh. |

## UHS BS Nursing — `UHS_BSN_COMPASS_2025`

**Confirmed:**
- UHS runs **semester Final Term examinations** for BS Nursing (4-Year) 3rd Semester, Session 2024-25, from 7 to 16 Dec 2026. This follows the academic calendar approved at the 41st Academic Council meeting (22 Jan 2026). The nine theory papers are identical to the app's COMPASS semester-3 placements: Pathology/Pathophysiology I, ICT, Health Assessment I, Entrepreneurship, Adult Health Nursing I, Civics, Microbiology, Pharmacology I and EPC 1. — `uhs-bsn-sem3-2024-25-datesheet.pdf`, UHS/CE-26/DS-3151 dated 12-11-2026, p.1. This strengthens applicability of the COMPASS version to the 2024-25 intake. It does not establish applicability for other intakes.
- The **older professional (annual) 4-year scheme is still examined.** 2nd and 3rd Prof exams run for detained students, and Final Prof 2026 runs from 30 Apr to 12 Jul 2027. — `uhs-bsn-annual-exam-calendar-2026.pdf`, UHS/CE-26/3149 dated 11-11-2026. Those students' subjects (e.g. "Behavioural Psychology and Culture, Health & Society", "Introduction to Biostatistics and Epidemiology") are not COMPASS placements.

**Still unknown (the priority item):** no controlling notice with the BSN MCQ paper structure was found. The following are all unknown: question count, duration, negative marking, pass mark and which batches are covered. Searched: UHS newsletters from Dec 2025 to Oct 2026 (text search for MCQ and nursing), the nursing category of `datesheets.uhs.edu.pk`, and the UHS homepage and downloads. The November 2025 newsletter (p.10) is still the only official statement, and it is general policy only. News reports saying that "MCQ-only from 2026" applies to nursing are leads, not evidence. One date sheet (`/178/`, 30 pages, 3rd-semester practical schedule) is a scanned mixed-raster file whose text was not legible to this audit. It is listed but not transcribed.

**Product claims:** keep `bsn_paper_blueprint_verified=false` and the `null` paper parameters. Do not offer a "UHS-pattern" timed BSN mock. `bsn_preparation` now returns `rechecked_at` and the refresh findings.

**Owner decision:** should annual-scheme (professional) BSN students get a separate, source-linked version? Today they could only pick COMPASS, which is not their syllabus.

## PMDC MDCAT — `PMDC_MDCAT_2026` (default), `PMDC_MDCAT_2025`

**Confirmed changes:**
- **Test date:** MDCAT 2026 was held on **20 September 2026** at 34 cities plus Riyadh, with 138,160 registered. — `pmdc-press-mdcat-2026-16sep.pdf` (press release 16 Sep 2026, paras 2–3) and `pmdc-clarification-mdcat-2026.jpeg`. The 19 May notice and the registration notice gave 15/16 August 2026. The two scans disagree on 15 vs 16, and both were superseded.
- **PM&DC (Admissions, Curriculum and Conduct) Policy and Regulations 2026** apply to admissions for session 2026-27 onward and repeal the 2025 regulations. Eligibility requires passing the MDCAT, HSSC ≥60%, and Biology and Chemistry. Public-college merit is MDCAT 50%, HSSC 40%, SSC 10%. — Regs 1(3), 5, 6(3); 12 MB PDF, hash only.
- **Admission deadlines 2026-27:** public medical 31 Dec 2026; private medical 31 Jan 2027; public dental 15 Feb 2027; private dental 28 Feb 2027. — `pmdc-admission-deadlines-2026-27.pdf` (7 Dec 2026).

**Re-confirmed:** 180 MCQs, paper-based, English, no negative marking. Section counts 81/45/36/9/9; difficulty 15/70/15. The 2025 syllabus applies to 2026. Each province received at least two 180-question papers built from a PM&DC bank of about 8,000 questions.

**Unknown:**
- MDCAT passing percentage for session 2026-27. The 2026 regulations text found says "passed the MDCAT" with no figure. The 8 Apr 2026 notification set 52% MBBS / 47% BDS only for vacant 2025-26 seats.
- Paper duration.
- **MDCAT 2027** date, syllabus and pattern. Nothing is on pmdc.pk; announcements were last updated 07/12/2026.

**Product claims:** `mdcat_readiness` now reports `held_on: 2026-09-20` with `duration_minutes` and `pass_percentage` set to `None`. Do not display "55% to qualify" for 2026-27 without a PM&DC figure. Do not create or advertise MDCAT 2027 content as "2027 syllabus".

## FBISE — `FBISE_HSSC_MEDICAL_2024`, `FBISE_HSSC_ENGINEERING_2024`, `FBISE_HSSC_CS_2024`, `FBISE_SSC_SCIENCE_2024`

**Confirmed changes:**
1. **50% MCQ / 50% descriptive** in Mathematics, Biology, Chemistry, Physics and Computer Science at SSC and HSSC (BoG 124th meeting, 28 Jul 2026). — `fbise-50pc-mcq-pattern-2026.pdf`, No.1-10/FBISE/RES/242, 07 Aug 2026. Phase-in:
   - SSC-I and HSSC-I: 2nd Annual 2026 for fresh candidates, then all candidates from 1st Annual 2027.
   - SSC-II and HSSC-II: 1st Annual 2028, or 1st Annual 2027 for students who sat Part I under the new pattern in 2nd Annual 2026.

   FBISE says assessment frameworks, model papers and ToS for the new pattern are on `curriculum_model_paper.php`. **They are not yet transcribed or linked in `board_sources.py`.**
2. **Inclusive Scheme of Studies 2024 — Revised Version-I** (NCC letter of 12 Nov 2026; FBISE notice of 16 Nov 2026). Group subjects are unchanged: Pre-Medical P/C/B, Pre-Engineering P/C/M, General Science/CS with any three of Physics, Mathematics, Economics, Computer Science and Statistics. **"Computer Science & Entrepreneurship" is renamed "Computer Science"** (Grade 9–12; notes item viii, p.62). — `fbise-scheme-of-studies-2024-revised-v1.pdf`.
3. **SSC Mathematics, Physics, Chemistry and Biology/Computer Science papers are bilingual (Urdu + English)** from 1st Annual 2027. — `fbise-revised-scheme-notification-2026-11-16.pdf`, para 2.
4. **The old Curriculum/Scheme 2006 ends:** 2nd Annual 2027 is its last exam. — `fbise-old-curriculum-discontinued.pdf`.

**Unconfirmed:**
- Computer-based testing for the MCQ portion from 2027. FBISE has only run a lab-capacity survey. — `fbise-cbt-2027-letter.pdf`.
- Per-paper MCQ counts and timings under the new pattern (subject ToS not transcribed).

**Product claims:**
- FBISE MCQ practice should state that MCQs are 50% of theory marks for these five subjects, on the phase-in dates above. Don't present MCQ-only practice as the whole paper.
- Treat SSC science content as English-first. Papers are bilingual, but the app does not offer Urdu.
- Subject names: owner decision. The existing names still read "Computer Science & Entrepreneurship". They were not renamed because the seeder rewrites `Subject.name` on every run, which would change student-linked records.

## UET ECAT — five `UET_ECAT_*_2026` versions

**Re-confirmed** (`uet-about-ecat.html`): five combinations; 100 minutes; English 10 questions and 30 per subject; +4 per correct answer; **no negative marking and no passing threshold**; scores valid for Fall 2026. The admissions FAQ is still the Fall 2026 one: applications ran 8 Jun to 15 Jul 2026, and engineering needs at least 60% in intermediate.

**Unknown:** the ECAT 2027 schedule and any changes. UET has published only Spring 2027 non-ECAT admissions.

**Product claims:** no change. Re-check before labelling content "ECAT 2027".

## NUST NET Engineering — `NUST_NET_ENGINEERING_2026_11`

**Re-confirmed:** Mathematics 50%, Physics 30%, English 20%.

**New:**
- **NET-2027 schedule (tentative):** Series 1 registration ran 4 Oct to 19 Nov 2026. Series 2 registration runs 13 Dec 2026 to 17 Jan 2027, with CBNET in Islamabad from 23 Jan 2027 and PBNET in Karachi (13–16 Mar) and Quetta (20–22 Mar). Series 3: Feb–Mar registration, April test. Series 4: Apr–May registration, Jun–Jul tests.
- **Merit:** NET 75%, SSC 10%, HSSC-I 15%. Best score across series.

**Unknown:** total questions, duration and negative marking. These are not on the official pages checked. Coaching sites say "200 MCQs / 3 hours / no negative marking", which is unverified.

**Product claims:** do not show a NET question count or time limit until NUST publishes one.

## PU BSCS — `PU_BSCS_SNAPSHOT_2026_11`
No change: every course code on the scheme page is in the registry. The lab rows (CC-310L, DC-321L, DC-322L, EC-330L) are not separate codes on the HTML page; they came from the scheme PDF and were not re-verified. Batch applicability remains "confirm with your college".

## FAST BSCS — `FAST_BSCS_TENTATIVE_2026_11`
No change: all codes present, 134 credit hours, and the internship can be taken in any semester after the third. The page now describes a Technopreneurship specialization stream, which is not modelled (lead for a future version).

## HEC
The Undergraduate Education Policy is V1.1, effective Fall 2023. General education is 12 courses and 30 credit hours. No 2026 amendment was found on the policy page. An HEC news item about "mandatory professional certifications" was not found in the V1.1 document and is not applied.

## What was not done
- `CURRICULUM_AUDIT.json` and `docs/academic-review-pack.json` were **not regenerated**. Both scripts need the database: `migrate_curriculum.py` writes to it, and writing to the real DB is not allowed for this task. Course placements are also unchanged, so their course tables would be identical. `docs/ACADEMIC_REVIEW_QUEUE.md` was regenerated from the existing pack and now ends with the official-source flags.
- No FBISE ToS or model-paper transcription, and no new outcome transcriptions.

## Owner decisions needed
1. **FBISE rename** "Computer Science & Entrepreneurship" → "Computer Science": rename in place, or add a new version?
2. **UHS annual-scheme BSN students:** add a separate source-linked version, or show an explicit "not covered" notice?
3. **FBISE 50/50 pattern:** approve transcribing each subject's ToS so practice and mock settings can use the official MCQ counts.
4. **MDCAT 2026 pass percentage:** contact PM&DC or the admitting universities, or keep it unknown in the UI.
5. **Evidence storage:** two large PDFs are recorded by hash only and not committed (PM&DC Regulations 2026 at 12 MB; HEC UGEP at 6 MB). Should they be committed?
