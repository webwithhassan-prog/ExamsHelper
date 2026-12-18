"""Export the authored bank for review without connecting to the app database."""
import json
from pathlib import Path
from app.seeds.bsn_reasoning_bank import BANK, SECTIONS, source_for, explanation


def export():
    folder=Path(__file__).resolve().parent.parent/'docs'
    lines=['# BSN reasoning workbook — 60 original questions','',
        'Original supplementary teaching questions. Not UHS past papers, an official mock or a complete syllabus. Clinical/professional cases remain review drafts. Difficulty is author-assigned.',
        '', 'Try each question before reading its discussion. Explain the rule, identify the misconception in each distractor and return to the named lesson when uncertain.','']
    rows=[]
    for section,(lesson,_,clinical) in SECTIONS.items():
        lines += ['# '+section,'','Lesson: '+lesson,'',
            'Status: '+('REVIEW DRAFT — not released to students' if clinical else 'Original supplement; independent academic review pending'),'']
        for row in [r for r in BANK if r['section']==section]:
            rows.append({**row,'lesson_title':lesson,'source_url':source_for(row),
                'publication_status':'review_required' if clinical else 'published',
                'independent_review_completed':False})
            lines += ['## '+row['id']+' — '+row['difficulty'],'','Learning target: '+row['objective'],'',row['stem'],'']
            lines += [f'{letter}. {option}' for letter,option in zip('ABCD',row['options'])]
            lines += ['','### Answer discussion','',explanation(row),'','[Supporting reference]('+source_for(row)+')','']
    (folder/'BSN_REASONING_WORKBOOK_2026-12-01.md').write_text('\n'.join(lines),encoding='utf-8')
    (folder/'BSN_REASONING_BANK_2026-12-01.json').write_text(json.dumps({
        'format':'prepvault-bsn-editorial-review-v1','curriculum_id':'UHS_BSN_COMPASS_2025',
        'official_exam_blueprint_verified':False,'items':rows},ensure_ascii=False,indent=2),encoding='utf-8')
    print(f'Exported {len(rows)} questions with four option explanations each.')


if __name__=='__main__': export()
