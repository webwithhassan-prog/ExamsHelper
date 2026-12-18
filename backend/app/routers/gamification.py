from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.services.verified_progress import verified_xp, activity_streak
from app.security import get_current_student
from app.models import User, StudentGamificationProfile
from app.schemas import (
    GamificationProfileResponse,
    AwardXPRequest,
    AwardXPResponse,
    UpdateUniversityRequest,
    SubmitBlitzScoreRequest,
    LeaderboardResponse,
    LeaderboardItem,
    UniversityWarsItem
)

router = APIRouter(prefix="/gamification", tags=["Gamification & Leaderboard"])

RANK_THRESHOLDS = [
    (5000, "Gold Medalist", 10000),
    (3000, "Dean's List", 5000),
    (1500, "Class CR", 3000),
    (500, "Hostel Survivor", 1500),
    (0, "Backbencher", 500),
]

def calculate_rank(xp: int):
    for min_xp, title, next_xp in RANK_THRESHOLDS:
        if xp >= min_xp:
            return title, min_xp, next_xp
    return "Backbencher", 0, 500

def get_or_create_profile(user_id: int, db: Session) -> StudentGamificationProfile:
    profile = db.query(StudentGamificationProfile).filter(StudentGamificationProfile.user_id == user_id).first()
    if not profile:
        profile = StudentGamificationProfile(user_id=user_id, xp_points=0, streak_days=0,
            rank_title="Backbencher", university_name="Not selected", blitz_high_score=0)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.get("/profile", response_model=GamificationProfileResponse)
def get_student_gamification_profile(
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    profile = get_or_create_profile(user.id, db)
    xp = verified_xp(db, user.id)
    rank_title, min_xp, next_xp = calculate_rank(xp)
    
    # Calculate progress % towards next rank
    span = max(1, next_xp - min_xp)
    progress = min(100.0, round(((xp - min_xp) / span) * 100.0, 1))

    return GamificationProfileResponse(
        id=profile.id,
        user_id=profile.user_id,
        xp_points=xp,
        streak_days=activity_streak(db, user.id),
        rank_title=rank_title,
        university_name=profile.university_name,
        blitz_high_score=0,
        pomodoro_sprints=profile.pomodoro_sprints,
        viva_sessions_completed=profile.viva_sessions_completed,
        next_rank_xp=next_xp,
        current_rank_min_xp=min_xp,
        progress_percent=progress
    )

@router.put("/university")
def update_university_campus(
    payload: UpdateUniversityRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    profile = get_or_create_profile(user.id, db)
    profile.university_name = payload.university_name.strip()
    db.commit()
    return {
        "status": "success",
        "message": f"Campus successfully updated to {profile.university_name}",
        "university_name": profile.university_name
    }

@router.post("/award-xp", response_model=AwardXPResponse)
def award_student_xp(
    payload: AwardXPRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    # Legacy clients may still report local activity. They cannot mint competitive points.
    xp = verified_xp(db, user.id)
    return AwardXPResponse(xp_awarded=0, total_xp=xp, streak_days=activity_streak(db, user.id),
        rank_title=calculate_rank(xp)[0], level_up=False,
        message="XP is awarded automatically for server-graded answers, once per question.")

@router.post("/blitz-score")
def submit_blitz_score(
    payload: SubmitBlitzScoreRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    xp = verified_xp(db, user.id)
    return {"status": "practice_only", "ranked": False, "score": payload.score,
        "is_new_high_score": False, "blitz_high_score": 0, "xp_earned": 0,
        "total_xp": xp, "rank_title": calculate_rank(xp)[0],
        "message": "Blitz is local practice; client-reported scores do not affect rankings."}

@router.get("/leaderboard", response_model=LeaderboardResponse)
def get_gamification_leaderboard(
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    get_or_create_profile(user.id, db)
    # Historical client-submitted totals are retained in storage but excluded from ranking.
    rows = db.query(StudentGamificationProfile, User).join(User,
        StudentGamificationProfile.user_id == User.id).filter(User.is_active.is_(True), User.role == "student").all()
    ranked = sorted([(p, u, verified_xp(db, u.id)) for p, u in rows], key=lambda r: (-r[2], r[1].id))
    individual_list = [LeaderboardItem(id=u.id, full_name=u.full_name,
        university_name=p.university_name, rank_title=calculate_rank(xp)[0], xp_points=xp,
        blitz_high_score=0, is_current_user=u.id == user.id)
        for p, u, xp in ranked[:10]]
    current_xp = verified_xp(db, user.id)
    if not any(row.is_current_user for row in individual_list):
        profile = get_or_create_profile(user.id, db)
        individual_list.append(LeaderboardItem(id=user.id, full_name=user.full_name,
            university_name=profile.university_name, rank_title=calculate_rank(current_xp)[0],
            xp_points=current_xp, blitz_high_score=0, is_current_user=True))
    campuses = {}
    for p, u, xp in ranked:
        if p.university_name == "Not selected":
            continue
        campus = campuses.setdefault(p.university_name, {"xp": 0, "count": 0, "top": u.full_name})
        campus["xp"] += xp
        campus["count"] += 1
    wars = [UniversityWarsItem(rank=i + 1, university_name=name, total_xp=data["xp"],
        student_count=data["count"], badge="Verified practice XP", top_contributor=data["top"])
        for i, (name, data) in enumerate(sorted(campuses.items(), key=lambda item: (-item[1]["xp"], item[0])))]
    return LeaderboardResponse(individual_leaderboard=individual_list, university_wars=wars,
        current_user_rank=1 + sum(xp > current_xp for _, _, xp in ranked), current_user_xp=current_xp)
