"""A bounded daily allocation across courses; durations are explicit estimates."""
def allocate_day(plans, minutes):
    active = sorted((p for p in plans if not p['exam_passed']), key=lambda p: (p['exam_date'], p['subject_id']))
    remaining = minutes
    tasks = []
    # Reserve at most one fifth for due questions, then distribute lesson blocks.
    review_slots = min(30, minutes // 10, sum(p['due_questions'] for p in active))
    for plan in active:
        count = min(plan['due_questions'], review_slots)
        if count:
            tasks.append(dict(kind='review', subject_id=plan['subject_id'], subject_name=plan['subject_name'],
                              question_count=count, minutes=count * 2))
            remaining -= count * 2
            review_slots -= count
    index = 0
    while remaining >= 20:
        added = False
        for plan in active:
            if index < len(plan['schedule']) and remaining >= 20:
                lesson = plan['schedule'][index]
                tasks.append(dict(kind='lesson', subject_id=plan['subject_id'], subject_name=plan['subject_name'],
                                  unit_id=lesson['unit_id'], title=lesson['title'], minutes=20))
                remaining -= 20
                added = True
        if not added:
            break
        index += 1
    return dict(budget_minutes=minutes, allocated_minutes=minutes - remaining, unused_minutes=remaining, tasks=tasks,
                expired_plans=sum(p['exam_passed'] for p in plans),
                remaining_lessons=sum(p['remaining_lessons'] for p in active),
                note='Today only: due review uses 2 minutes per question and lessons use 20 minutes. Courses rotate in exam-date order. Estimates do not guarantee finishing by every exam; missing syllabus topics are excluded.')
