# One-pass brief: write a unit straight from sources

Read `SOURCE_CHECK_BRIEF.md` first: its lesson rules (section 2) and source rules (section 3) apply in full.
This brief replaces its section 1. There is no `pack/`. You write the lesson and new questions together, from sources you opened first.

**Output:** `COURSE_FOLDER/release/unit-NN.json` only. Same shape as in `backend/scripts/bsn_mcq_bank/build_release.py`, with every question in `new_mcqs` and no `mcqs`.

## Order of work
1. Read your unit in `course_config.json` (`printed_topics` is the scope; cover all of it, and leave the other units' topics to them).
2. Open and save the sources. Read them before writing.
3. Write the lesson from them, then the questions from the lesson and sources.
4. Run the checker until it says `"ok": true` with nothing held.

## Questions
- Write **38**, so that at least 32 are left after review. IDs: `<PREFIX>-UNN-Q001` onward.
- Each: `id`, `stem`, `options` A-D, `correct_option`, `option_explanations` A-D (start the right one with "Correct."), `difficulty`, `checks`.
- About 30% Easy, 50% Medium, 20% Hard. At least 40% must make the student apply or compare, not only recall.
- Cover every printed topic at least twice. Do not ask the same fact twice in different words.
- One clearly best answer. Wrong options are believable mistakes and really wrong according to the source.
- Options are similar in length and form. The right answer is the longest in at most 30% of items. Spread the key: 8-11 each for A, B, C and D.
- Never "all of the above", "none of the above", "both A and B", or "which is NOT" unless there is no better way.
- Short, common words. Stems under 45 words. Explain why each wrong option is wrong, in one plain sentence.
- Use the exam term, with the easy meaning beside it when it is new.
- Never put a guess in `evidence`. Copy the exact words from the saved text.

## Safety
- No doses, flow rates, first aid or emergency treatment, in questions or lesson. Naming a structure or a disease is fine.
- If the filter holds a harmless item, write a different question. Do not set `risk_cleared`.

## If sources disagree
Textbooks differ on some numbers and names. Teach the version both sources share, or say plainly that books differ, and never test the disputed point. List every conflict in your report.

## Report (short)
Count, sources used with licence, printed topics that are thin, conflicts found, and any item you are unsure about.
