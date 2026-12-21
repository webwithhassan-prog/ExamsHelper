import json
import uuid
import random
from typing import Optional, List
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query, HTTPException, status
from sqlalchemy import or_, func, case
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.entitlements import accessible_mcqs, require_pass
from app.services.verified_progress import award_correct_answer
from app.models import ExamAttempt
from app.schemas import ExamAttemptRequest
from app.models import (
    MCQQuestion, MistakeNotebookItem, User,
    ClassChallengeRoom, ClassChallengeParticipant, Subject, StudyUnit
)
from app.schemas import (
    MCQQuestionResponse, MCQExamQuestion, SimulatorSubmissionRequest,
    SimulatorResultResponse, SimulatorQuestionResult, MistakeItemResponse,
    MCQStatsResponse,
    ClassChallengeRoomCreateRequest, ClassChallengeRoomResponse,
    ClassChallengeSubmitRequest, ClassChallengeParticipantResponse,
    ClassChallengeLeaderboardResponse
)
from app.security import get_current_student

router = APIRouter(prefix="/mcq", tags=["Interactive MCQ & Exam Simulator"])


@router.get('/bsn-preparation')
def get_bsn_preparation(user: User = Depends(get_current_student), db: Session = Depends(get_db)):
    from app.services.bsn_preparation import bsn_preparation
    return bsn_preparation(db, user)

def _filter_mcq_query(
    query,
    subject_id: Optional[int] = None,
    unit_id: Optional[int] = None,
    difficulty: Optional[str] = None,
    question_type: Optional[str] = None,
    high_yield_only: bool = False,
    unseen_only: bool = False,
    user: Optional[User] = None,
    db: Optional[Session] = None
):
    if subject_id:
        query = query.filter(MCQQuestion.subject_id == subject_id)
    if unit_id:
        query = query.filter(MCQQuestion.unit_id == unit_id)
    if difficulty and difficulty.lower() != "all":
        query = query.filter(MCQQuestion.difficulty.ilike(difficulty))
    if high_yield_only:
        query = query.filter(MCQQuestion.is_high_yield == True)

    if question_type and question_type.lower() != "all":
        qt = question_type.lower()
        if qt == "past_paper":
            query = query.filter(
                or_(
                    MCQQuestion.past_paper_ref.ilike("%Past Paper%"),
                    MCQQuestion.past_paper_ref.ilike("%Annual%"),
                    MCQQuestion.past_paper_ref.ilike("%Supplementary%"),
                    MCQQuestion.past_paper_ref.ilike("%Board%")
                )
            )
        elif qt in ("clinical_code", "clinical", "code"):
            query = query.filter(
                or_(
                    MCQQuestion.past_paper_ref.ilike("%Clinical%"),
                    MCQQuestion.past_paper_ref.ilike("%Code Trace%")
                )
            )
        elif qt in ("calculation", "numerical"):
            query = query.filter(
                or_(
                    MCQQuestion.past_paper_ref.ilike("%Calculation%"),
                    MCQQuestion.past_paper_ref.ilike("%Numerical%")
                )
            )
        elif qt in ("trap", "examiner_trap"):
            query = query.filter(
                or_(
                    MCQQuestion.past_paper_ref.ilike("%Trap%"),
                    MCQQuestion.past_paper_ref.ilike("%Negative-Mark%")
                )
            )
        elif qt in ("ospe_lab", "ospe", "lab"):
            query = query.filter(
                or_(
                    MCQQuestion.past_paper_ref.ilike("%OSPE%"),
                    MCQQuestion.past_paper_ref.ilike("%Lab Viva%")
                )
            )

    if unseen_only and user and db:
        seen_ids = db.query(MistakeNotebookItem.mcq_id).filter(
            MistakeNotebookItem.user_id == user.id
        ).subquery()
        query = query.filter(MCQQuestion.id.not_in(seen_ids))

    return accessible_mcqs(query, db, user) if db and user else query

@router.get("", response_model=List[MCQQuestionResponse])
@router.get("/", response_model=List[MCQQuestionResponse])
@router.get("/questions", response_model=List[MCQQuestionResponse])
def get_tutor_questions(
    subject_id: Optional[int] = Query(None),
    unit_id: Optional[int] = Query(None),
    difficulty: Optional[str] = Query(None),
    question_type: Optional[str] = Query("all"),
    unseen_only: bool = Query(False),
    high_yield_only: bool = Query(False),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    query = db.query(MCQQuestion)
    query = _filter_mcq_query(
        query=query,
        subject_id=subject_id,
        unit_id=unit_id,
        difficulty=difficulty,
        question_type=question_type,
        high_yield_only=high_yield_only,
        unseen_only=unseen_only,
        user=user,
        db=db
    )
    return query.offset(offset).limit(limit).all()

@router.get("/stats", response_model=MCQStatsResponse)
def get_mcq_stats(
    subject_id: Optional[int] = Query(None),
    unit_id: Optional[int] = Query(None),
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    query = db.query(
        func.count(MCQQuestion.id).label("total"),
        func.sum(case((MCQQuestion.difficulty == "Easy", 1), else_=0)).label("easy"),
        func.sum(case((MCQQuestion.difficulty == "Medium", 1), else_=0)).label("medium"),
        func.sum(case((MCQQuestion.difficulty == "Hard", 1), else_=0)).label("hard"),
        func.sum(case((MCQQuestion.past_paper_ref.ilike("%Past Paper%"), 1), else_=0)).label("past_paper"),
        func.sum(case((or_(MCQQuestion.past_paper_ref.ilike("%Clinical%"), MCQQuestion.past_paper_ref.ilike("%Code Trace%")), 1), else_=0)).label("clinical_code"),
        func.sum(case((or_(MCQQuestion.past_paper_ref.ilike("%Calculation%"), MCQQuestion.past_paper_ref.ilike("%Numerical%")), 1), else_=0)).label("calculation"),
        func.sum(case((or_(MCQQuestion.past_paper_ref.ilike("%Trap%"), MCQQuestion.past_paper_ref.ilike("%Negative-Mark%")), 1), else_=0)).label("trap"),
        func.sum(case((or_(MCQQuestion.past_paper_ref.ilike("%OSPE%"), MCQQuestion.past_paper_ref.ilike("%Lab Viva%")), 1), else_=0)).label("ospe_lab"),
    )

    if subject_id:
        query = query.filter(MCQQuestion.subject_id == subject_id)
    if unit_id:
        query = query.filter(MCQQuestion.unit_id == unit_id)

    row = accessible_mcqs(query, db, user).first()
    total = int(row.total or 0)
    easy = int(row.easy or 0)
    medium = int(row.medium or 0)
    hard = int(row.hard or 0)
    past_paper = int(row.past_paper or 0)
    clinical_code = int(row.clinical_code or 0)
    calculation = int(row.calculation or 0)
    trap = int(row.trap or 0)
    ospe_lab = int(row.ospe_lab or 0)

    return MCQStatsResponse(
        total_mcqs=total,
        subject_id=subject_id,
        unit_id=unit_id,
        difficulty_counts={
            "Easy": easy,
            "Medium": medium,
            "Hard": hard
        },
        type_counts={
            "past_paper": past_paper,
            "clinical_code": clinical_code,
            "calculation": calculation,
            "trap": trap,
            "ospe_lab": ospe_lab
        }
    )

@router.get("/exam-questions", response_model=List[MCQExamQuestion])
def get_exam_questions(
    subject_id: Optional[int] = Query(None),
    unit_id: Optional[int] = Query(None),
    difficulty: Optional[str] = Query(None),
    question_type: Optional[str] = Query("all"),
    limit: int = Query(20, ge=1, le=200),
    offset: int = Query(0, ge=0),
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    query = db.query(MCQQuestion)
    query = _filter_mcq_query(
        query=query,
        subject_id=subject_id,
        unit_id=unit_id,
        difficulty=difficulty,
        question_type=question_type,
        high_yield_only=False,
        unseen_only=False,
        user=user,
        db=db
    )
    return query.offset(offset).limit(limit).all()

@router.get("/practice-paper", response_model=List[MCQQuestionResponse])
def get_practice_paper(
    subject_id: int = Query(...),
    unit_ids: List[int] = Query(default=[]),
    count: int = Query(25, ge=5, le=50),
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    """A random printable paper with its answer key, from lessons this pass opens."""
    require_pass(db, user)
    query = accessible_mcqs(db.query(MCQQuestion), db, user).filter(MCQQuestion.subject_id == subject_id)
    if unit_ids:
        query = query.filter(MCQQuestion.unit_id.in_(unit_ids))
    questions = query.all()
    return random.sample(questions, min(count, len(questions)))


def _new_attempt(db, user, questions, negative=False, room=None):
    if room:
        existing = db.query(ExamAttempt).filter(ExamAttempt.user_id == user.id, ExamAttempt.room_id == room.id).first()
        if existing:
            return existing
    attempt = ExamAttempt(id=str(uuid.uuid4()), user_id=user.id, room_id=room.id if room else None,
        question_ids=",".join(str(q.id) for q in questions), negative_marking=negative)
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return attempt


@router.post("/attempts")
def start_exam_attempt(payload: ExamAttemptRequest, user: User = Depends(get_current_student),
                       db: Session = Depends(get_db)):
    ids = payload.question_ids
    if len(ids) != len(set(ids)):
        raise HTTPException(422, "Each question must appear only once.")
    questions = accessible_mcqs(db.query(MCQQuestion), db, user).filter(MCQQuestion.id.in_(ids)).all()
    if len(questions) != len(ids):
        raise HTTPException(403, "One or more questions are unavailable for this account.")
    attempt = _new_attempt(db, user, questions, payload.has_negative_marking)
    return {"attempt_id": attempt.id, "question_count": len(questions)}


@router.get('/attempts/{attempt_id}')
def resume_attempt(attempt_id: str, user=Depends(get_current_student), db: Session = Depends(get_db)):
    attempt = db.query(ExamAttempt).filter_by(id=attempt_id, user_id=user.id).first()
    if not attempt:
        raise HTTPException(404, 'Practice attempt not found.')
    ids = [int(x) for x in attempt.question_ids.split(',') if x]
    questions = accessible_mcqs(db.query(MCQQuestion), db, user).filter(MCQQuestion.id.in_(ids)).all()
    if len(questions) != len(ids):
        raise HTTPException(409, 'Some questions are no longer available. Start a new practice set.')
    if attempt.result_json:
        return {'completed': True, 'result': json.loads(attempt.result_json)}
    by_id = {q.id: q for q in questions}
    return {'completed': False, 'attempt_id': attempt.id, 'has_negative_marking': attempt.negative_marking,
            'questions': [MCQExamQuestion.model_validate(by_id[q]).model_dump() for q in ids]}


@router.post("/submit-simulator", response_model=SimulatorResultResponse)
def submit_exam_simulator(
    submission: SimulatorSubmissionRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    ids = [answer.mcq_id for answer in submission.answers]
    if len(ids) != len(set(ids)):
        raise HTTPException(status_code=422, detail="Each question may be answered only once per submission.")
    available = accessible_mcqs(db.query(MCQQuestion.id), db, user).filter(MCQQuestion.id.in_(ids)).all() if ids else []
    if len(available) != len(ids):
        raise HTTPException(status_code=409, detail="Some questions are no longer published. Reload the practice set before submitting.")
    attempt = None
    elapsed = max(0, submission.time_taken_seconds)
    if submission.attempt_id:
        attempt = db.query(ExamAttempt).filter(ExamAttempt.id == submission.attempt_id,
                                               ExamAttempt.user_id == user.id).first()
        if not attempt:
            raise HTTPException(404, "Exam attempt not found.")
        if attempt.result_json:
            return SimulatorResultResponse(**json.loads(attempt.result_json))
        if set(ids) != {int(value) for value in attempt.question_ids.split(",")}:
            raise HTTPException(422, "Submit exactly the questions in your issued attempt.")
        if attempt.negative_marking != submission.has_negative_marking:
            raise HTTPException(422, "The marking scheme cannot change after the attempt starts.")
        now_naive = datetime.utcnow()
        elapsed = max(1, int((now_naive - attempt.started_at).total_seconds()))
        changed = db.query(ExamAttempt).filter(ExamAttempt.id == attempt.id,
            ExamAttempt.completed_at.is_(None)).update({"completed_at": now_naive}, synchronize_session=False)
        if not changed:
            db.rollback()
            db.refresh(attempt)
            if attempt.result_json:
                return SimulatorResultResponse(**json.loads(attempt.result_json))
            raise HTTPException(409, "This attempt is already being submitted.")
    xp_awarded = 0
    results = []
    correct_count = 0
    incorrect_count = 0
    unanswered_count = 0
    total_score = 0.0

    now = datetime.now(timezone.utc)

    for item in submission.answers:
        mcq = db.query(MCQQuestion).filter(MCQQuestion.id == item.mcq_id).first()
        if not mcq:
            continue

        selected = item.selected_option.upper().strip() if item.selected_option else None
        is_correct = False
        marks = 0.0

        if selected is None:
            unanswered_count += 1
            marks = 0.0
        elif selected == mcq.correct_option:
            correct_count += 1
            if attempt:
                xp_awarded += award_correct_answer(db, user.id, mcq.id)
            is_correct = True
            marks = 4.0 if submission.has_negative_marking else 1.0
        else:
            incorrect_count += 1
            is_correct = False
            marks = -1.0 if submission.has_negative_marking else 0.0

            # AUTOMATIC MISTAKE NOTEBOOK ENTRY:
            existing_mistake = db.query(MistakeNotebookItem).filter(
                MistakeNotebookItem.user_id == user.id,
                MistakeNotebookItem.mcq_id == mcq.id
            ).first()

            if existing_mistake:
                existing_mistake.times_wrong += 1
                existing_mistake.selected_option = selected
                existing_mistake.last_attempted_at = now
            else:
                new_mistake = MistakeNotebookItem(
                    user_id=user.id,
                    mcq_id=mcq.id,
                    selected_option=selected,
                    times_wrong=1,
                    last_attempted_at=now
                )
                db.add(new_mistake)

        total_score += marks

        results.append(SimulatorQuestionResult(
            mcq_id=mcq.id,
            subject_id=mcq.subject_id,
            unit_id=mcq.unit_id,
            stem=mcq.stem,
            option_a=mcq.option_a,
            option_b=mcq.option_b,
            option_c=mcq.option_c,
            option_d=mcq.option_d,
            selected_option=selected,
            correct_option=mcq.correct_option,
            is_correct=is_correct,
            marks_awarded=marks,
            explanation=mcq.explanation,
            past_paper_ref=mcq.past_paper_ref,
            review_label=mcq.review_label
        ))

    total_q = len(results)
    max_possible = (total_q * 4.0) if submission.has_negative_marking else float(total_q)
    pct = (max(0.0, total_score) / max_possible * 100.0) if max_possible > 0 else 0.0

    response = SimulatorResultResponse(
        attempt_id=attempt.id if attempt else None,
        xp_awarded=xp_awarded,
        total_questions=total_q,
        correct_count=correct_count,
        incorrect_count=incorrect_count,
        unanswered_count=unanswered_count,
        total_score=round(total_score, 1),
        max_possible_score=max_possible,
        score_percentage=round(pct, 1),
        has_negative_marking=submission.has_negative_marking,
        time_taken_seconds=elapsed,
        results=results
    )

    if attempt:
        from app.services.learning_planner import record_review
        db.query(User.id).filter(User.id == user.id).with_for_update().first()
        for result in results:
            record_review(db, user.id, result.mcq_id, result.is_correct)
        attempt.result_json = response.model_dump_json()
    db.commit()
    return response

@router.get("/mistake-notebook", response_model=List[MistakeItemResponse])
def get_mistake_notebook(
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    items = db.query(MistakeNotebookItem).filter(
        MistakeNotebookItem.user_id == user.id
    ).order_by(MistakeNotebookItem.last_attempted_at.desc()).all()

    results = []
    for it in items:
        mcq = accessible_mcqs(db.query(MCQQuestion), db, user).filter(MCQQuestion.id == it.mcq_id).first()
        if mcq:
            results.append(MistakeItemResponse(
                id=it.id,
                mcq_id=mcq.id,
                stem=mcq.stem,
                selected_option=it.selected_option,
                correct_option=mcq.correct_option,
                explanation=mcq.explanation,
                past_paper_ref=mcq.past_paper_ref,
                review_label=mcq.review_label,
                times_wrong=it.times_wrong,
                last_attempted_at=it.last_attempted_at
            ))
    return results

@router.delete("/mistake-notebook/{mistake_id}")
def delete_mistake_entry(
    mistake_id: int,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    item = db.query(MistakeNotebookItem).filter(
        MistakeNotebookItem.id == mistake_id,
        MistakeNotebookItem.user_id == user.id
    ).first()
    if item:
        db.delete(item)
        db.commit()
    return {"message": "Mastered and removed from Mistake Notebook."}

# ----------------- Class CR Multiplayer Challenge Rooms -----------------
@router.post("/challenge-room/create", response_model=ClassChallengeRoomResponse)
def create_class_challenge_room(
    payload: ClassChallengeRoomCreateRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    require_pass(db, user)
    subject = db.query(Subject).filter(Subject.id == payload.subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    unit_title = None
    if payload.unit_id:
        unit = db.query(StudyUnit).filter(StudyUnit.id == payload.unit_id, StudyUnit.subject_id == payload.subject_id).first()
        if not unit:
            raise HTTPException(422, "The selected unit does not belong to this subject.")
        if unit:
            unit_title = unit.title

    # Query 10 high-yield MCQs for this subject/unit
    q_query = accessible_mcqs(db.query(MCQQuestion), db, user).filter(MCQQuestion.subject_id == payload.subject_id)
    if payload.unit_id:
        q_query = q_query.filter(MCQQuestion.unit_id == payload.unit_id)

    mcqs = q_query.order_by(MCQQuestion.id.asc()).limit(10).all()
    if not mcqs:
        raise HTTPException(status_code=400, detail="Not enough MCQs found to create challenge room")

    question_ids_str = ",".join(str(m.id) for m in mcqs)

    # Generate room code e.g. "UHS-4821" or "PU-7193"
    prefix = (payload.room_prefix or "UHS").upper().strip()
    room_code = f"{prefix}-{random.randint(1000, 9999)}"

    # Ensure unique
    existing = db.query(ClassChallengeRoom).filter(ClassChallengeRoom.room_code == room_code).first()
    if existing:
        room_code = f"{prefix}-{random.randint(10000, 99999)}"

    new_room = ClassChallengeRoom(
        room_code=room_code,
        creator_id=user.id,
        subject_id=subject.id,
        unit_id=payload.unit_id,
        question_ids=question_ids_str,
        is_active=True
    )
    db.add(new_room)
    db.commit()
    db.refresh(new_room)

    attempt = _new_attempt(db, user, mcqs, room=new_room)
    share_url = f"/simulator?room={room_code}&subjectId={subject.id}"

    return ClassChallengeRoomResponse(
        attempt_id=attempt.id,
        room_code=new_room.room_code,
        subject_id=subject.id,
        subject_name=subject.name,
        subject_code=subject.code,
        unit_id=payload.unit_id,
        unit_title=unit_title,
        question_count=len(mcqs),
        questions=[MCQExamQuestion.model_validate(m) for m in mcqs],
        share_url=share_url
    )

@router.get("/challenge-room/{room_code}", response_model=ClassChallengeRoomResponse)
def get_class_challenge_room(
    room_code: str,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    room = db.query(ClassChallengeRoom).filter(ClassChallengeRoom.room_code == room_code.upper()).first()
    if not room:
        raise HTTPException(status_code=404, detail="Challenge room not found or expired")

    subject = db.query(Subject).filter(Subject.id == room.subject_id).first()
    unit_title = None
    if room.unit_id:
        unit = db.query(StudyUnit).filter(StudyUnit.id == room.unit_id).first()
        if unit:
            unit_title = unit.title

    id_list = [int(i.strip()) for i in room.question_ids.split(",") if i.strip()]
    mcqs = accessible_mcqs(db.query(MCQQuestion), db, user).filter(MCQQuestion.id.in_(id_list)).all()
    if len(mcqs) != len(id_list):
        raise HTTPException(403, "This room includes questions unavailable for your account.")

    # Preserve order of question IDs
    id_map = {m.id: m for m in mcqs}
    ordered_mcqs = [id_map[i] for i in id_list if i in id_map]
    attempt = _new_attempt(db, user, ordered_mcqs, room=room)

    return ClassChallengeRoomResponse(
        attempt_id=attempt.id,
        room_code=room.room_code,
        subject_id=room.subject_id,
        subject_name=subject.name if subject else "Subject Challenge",
        subject_code=subject.code if subject else "EXAM",
        unit_id=room.unit_id,
        unit_title=unit_title,
        question_count=len(ordered_mcqs),
        questions=[MCQExamQuestion.model_validate(m) for m in ordered_mcqs],
        share_url=f"/simulator?room={room.room_code}&subjectId={room.subject_id}"
    )

@router.post("/challenge-room/{room_code}/submit", response_model=ClassChallengeLeaderboardResponse)
def submit_class_challenge_result(
    room_code: str,
    payload: ClassChallengeSubmitRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    room = db.query(ClassChallengeRoom).filter(ClassChallengeRoom.room_code == room_code.upper()).first()
    if not room:
        raise HTTPException(status_code=404, detail="Challenge room not found")

    attempt = db.query(ExamAttempt).filter(ExamAttempt.id == payload.attempt_id,
        ExamAttempt.user_id == user.id, ExamAttempt.room_id == room.id).first()
    if not attempt or not attempt.result_json:
        raise HTTPException(422, "Submit your issued room attempt for server grading first.")
    # Ranking reads the immutable graded receipt; posted score/time fields are never used.
    return get_class_challenge_leaderboard(room_code, user, db)

@router.get("/challenge-room/{room_code}/leaderboard", response_model=ClassChallengeLeaderboardResponse)
def get_class_challenge_leaderboard(
    room_code: str,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    room = db.query(ClassChallengeRoom).filter(ClassChallengeRoom.room_code == room_code.upper()).first()
    if not room:
        raise HTTPException(status_code=404, detail="Challenge room not found")

    # Old client-submitted rows remain in history, but never enter the verified leaderboard.
    attempts = db.query(ExamAttempt, User).join(User, User.id == ExamAttempt.user_id).filter(
        ExamAttempt.room_id == room.id, ExamAttempt.result_json.is_not(None)).all()
    graded = [(a, u, json.loads(a.result_json)) for a, u in attempts]
    graded.sort(key=lambda item: (-item[2]["correct_count"], item[2]["time_taken_seconds"], item[0].id))
    subject = db.query(Subject).filter(Subject.id == room.subject_id).first()
    leaderboard_items = [ClassChallengeParticipantResponse(id=u.id, user_name=u.full_name,
        score=result["correct_count"], total=result["total_questions"],
        percentage=round(result["correct_count"] / max(1, result["total_questions"]) * 100, 1),
        time_taken_seconds=result["time_taken_seconds"], rank=rank)
        for rank, (_, u, result) in enumerate(graded, 1)]
    return ClassChallengeLeaderboardResponse(
        room_code=room.room_code,
        subject_name=subject.name if subject else "Class Challenge",
        total_participants=len(leaderboard_items),
        participants=leaderboard_items
    )

