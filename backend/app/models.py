from datetime import datetime, timezone
from sqlalchemy import (
    Column, Integer, Float, String, Text, Boolean, DateTime, ForeignKey, Index
)
from sqlalchemy.orm import relationship
from app.database import Base

def utcnow():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    phone_number = Column(String(20), unique=True, index=True, nullable=False)
    full_name = Column(String(100), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    track = Column(String(50), default="BSN", nullable=False) # e.g. 'BSN', 'BSCS', 'FSC', 'MDCAT'
    semester = Column(Integer, default=1, nullable=False)
    role = Column(String(20), default="student", nullable=False) # 'student' or 'admin'
    
    # Anti-Piracy Single-Device Guard
    active_session_token = Column(String(100), nullable=True)
    device_fingerprint = Column(String(255), nullable=True)
    device_switch_count = Column(Integer, default=0, nullable=False)
    
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    # Relationships
    payments = relationship("Payment", back_populates="user", cascade="all, delete-orphan")
    enrollments = relationship("Enrollment", back_populates="user", cascade="all, delete-orphan")
    progress_items = relationship("StudentProgress", back_populates="user", cascade="all, delete-orphan")
    bookmarks = relationship("BookmarkedItem", back_populates="user", cascade="all, delete-orphan")
    mistakes = relationship("MistakeNotebookItem", back_populates="user", cascade="all, delete-orphan")
    gamification = relationship("StudentGamificationProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")

class AcademicCategory(Base):
    __tablename__ = "academic_categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False) # Matric & FSc, Entry Tests, BS Nursing, BS CS & IT, etc.
    slug = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    icon = Column(String(50), default="GraduationCap")
    accent_color = Column(String(50), default="#4F46E5")
    display_order = Column(Integer, default=0)

    # Relationships
    tracks = relationship("ProgramTrack", back_populates="category", cascade="all, delete-orphan", order_by="ProgramTrack.id")

class ProgramTrack(Base):
    __tablename__ = "program_tracks"

    id = Column(Integer, primary_key=True, index=True)
    category_id = Column(Integer, ForeignKey("academic_categories.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(150), nullable=False) # BS Nursing (UHS/PNC), BS Computer Science, etc.
    slug = Column(String(100), index=True, nullable=False)
    total_levels = Column(Integer, default=8, nullable=False) # 8 for BS, 2 for FSc, 4 for Matric+FSc
    level_type = Column(String(50), default="Semester", nullable=False) # "Semester", "Class", "Stage"
    university_board_tags = Column(String(255), default="UHS, PU, FAST, NUST")
    description = Column(Text, nullable=True)
    badge = Column(String(50), nullable=True) # "Trending", "High-Yield", "Accredited"

    # Relationships
    category = relationship("AcademicCategory", back_populates="tracks")
    subjects = relationship("Subject", back_populates="track", cascade="all, delete-orphan", order_by="Subject.level_number")

REVIEW_LABELS = {"source_checked": "Checked against sources, not yet reviewed by a nursing educator"}


class ContentQuality:
    publication_status = Column(String(30), nullable=False, default="review_required", server_default="review_required")
    quality_note = Column(Text, nullable=True)
    source_url = Column(Text, nullable=True)
    review_status = Column(String(30), nullable=True)  # "source_checked": shown to students as a label
    release_key = Column(String(120), nullable=True, index=True)  # stable ID from a content release file

    @property
    def review_label(self):
        return REVIEW_LABELS.get(self.review_status)


class Subject(ContentQuality, Base):
    __tablename__ = "subjects"
    __table_args__ = (
        Index("ix_subject_track_level", "track_id", "level_number"),
    )

    id = Column(Integer, primary_key=True, index=True)
    curriculum_id = Column(String(100), nullable=True, index=True)
    canonical_key = Column(String(100), nullable=True)
    track_id = Column(Integer, ForeignKey("program_tracks.id", ondelete="CASCADE"), nullable=False)
    level_number = Column(Integer, default=1, nullable=False) # Semester 1-8 or Class 9-12
    code = Column(String(50), nullable=False)
    name = Column(String(150), nullable=False)
    credit_hours = Column(Float, default=3, nullable=False)
    total_units = Column(Integer, default=6, nullable=False)
    is_high_demand = Column(Boolean, default=False)
    description = Column(Text, nullable=True)
    icon = Column(String(50), default="BookOpen")
    paper_blueprint_json = Column(Text, nullable=True) # Official Board/Uni Exam Blueprint & weightages

    # Relationships
    track = relationship("ProgramTrack", back_populates="subjects")
    units = relationship("StudyUnit", back_populates="subject", cascade="all, delete-orphan", order_by="StudyUnit.unit_number")
    mcqs = relationship("MCQQuestion", back_populates="subject", cascade="all, delete-orphan")

class StudyUnit(ContentQuality, Base):
    __tablename__ = "study_units"
    __table_args__ = (
        Index("ix_unit_subject_num", "subject_id", "unit_number"),
    )

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    unit_number = Column(Integer, nullable=False)
    title = Column(String(200), nullable=False)
    estimated_read_time = Column(String(50), default="30 mins")
    exam_frequency_tag = Column(String(150), default="Repeated 5x in UHS / PU Exams")
    is_high_yield = Column(Boolean, default=True)
    is_free_preview = Column(Boolean, default=False)
    
    # 4-Tab Exhaustive Academic Material
    notes_markdown = Column(Text, nullable=False)        # Tab 1: Comprehensive textbook notes & tables
    past_papers_markdown = Column(Text, nullable=False)  # Tab 2: 5-year solved SEQs with marking schemes
    cheat_sheet_markdown = Column(Text, nullable=False)  # Tab 3: Formula & Lab Cheat Sheet
    viva_flashcards_json = Column(Text, nullable=False)  # Tab 4: JSON array of {q, a} flashcards

    # Relationships
    subject = relationship("Subject", back_populates="units")
    mcqs = relationship("MCQQuestion", back_populates="unit", cascade="all, delete-orphan")

class MCQQuestion(ContentQuality, Base):
    __tablename__ = "mcq_questions"
    __table_args__ = (
        Index("ix_mcq_subject_diff", "subject_id", "difficulty"),
        Index("ix_mcq_subject_unit", "subject_id", "unit_id"),
        Index("ix_mcq_sub_unit_diff", "subject_id", "unit_id", "difficulty"),
    )

    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    unit_id = Column(Integer, ForeignKey("study_units.id", ondelete="SET NULL"), nullable=True)
    
    stem = Column(Text, nullable=False) # Question text
    option_a = Column(Text, nullable=False)
    option_b = Column(Text, nullable=False)
    option_c = Column(Text, nullable=False)
    option_d = Column(Text, nullable=False)
    correct_option = Column(String(1), nullable=False) # 'A', 'B', 'C', 'D'
    explanation = Column(Text, nullable=False)
    past_paper_ref = Column(String(150), default="UHS / Board Past Paper")
    difficulty = Column(String(20), default="Medium") # 'Easy', 'Medium', 'Hard'
    is_high_yield = Column(Boolean, default=True)

    # Relationships
    subject = relationship("Subject", back_populates="mcqs")
    unit = relationship("StudyUnit", back_populates="mcqs")
    mistakes = relationship("MistakeNotebookItem", back_populates="mcq", cascade="all, delete-orphan")

class StudentProgress(Base):
    __tablename__ = "student_progress"
    __table_args__ = (
        Index("ix_progress_user_unit", "user_id", "unit_id"),
    )

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    unit_id = Column(Integer, ForeignKey("study_units.id", ondelete="CASCADE"), nullable=False)
    completed_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="progress_items")
    unit = relationship("StudyUnit")

class BookmarkedItem(Base):
    __tablename__ = "bookmarked_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    item_type = Column(String(20), nullable=False) # 'unit' or 'mcq'
    item_id = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="bookmarks")

class MistakeNotebookItem(Base):
    __tablename__ = "mistake_notebook_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    mcq_id = Column(Integer, ForeignKey("mcq_questions.id", ondelete="CASCADE"), nullable=False)
    selected_option = Column(String(10), nullable=True)
    times_wrong = Column(Integer, default=1, nullable=False)
    last_attempted_at = Column(DateTime, default=utcnow, nullable=False)

    user = relationship("User", back_populates="mistakes")
    mcq = relationship("MCQQuestion", back_populates="mistakes")

class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    scope_track_id = Column(Integer, nullable=True)
    scope_level = Column(Integer, nullable=True)
    track = Column(String(50), nullable=False) # 'MATRIC_FSC', 'BS_SEMESTER', 'ENTRY_TEST', 'PRO_ALL_ACCESS'
    amount_pkr = Column(Integer, nullable=False)
    payment_method = Column(String(50), nullable=False) # 'JazzCash', 'Easypaisa', 'Raast'
    sender_mobile = Column(String(20), nullable=False)
    transaction_tid = Column(String(100), unique=True, index=True, nullable=False)
    screenshot_url = Column(String(255), nullable=True)
    status = Column(String(20), default="pending", nullable=False) # 'pending', 'approved', 'rejected'
    submitted_at = Column(DateTime, default=utcnow, nullable=False)
    verified_at = Column(DateTime, nullable=True)
    admin_notes = Column(Text, nullable=True)

    # Relationships
    user = relationship("User", back_populates="payments")
    enrollment = relationship("Enrollment", back_populates="payment", uselist=False)

class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    scope_track_id = Column(Integer, nullable=True)
    scope_level = Column(Integer, nullable=True)
    track = Column(String(50), nullable=False) # 'MATRIC_FSC', 'BS_SEMESTER', 'ENTRY_TEST', 'PRO_ALL_ACCESS', 'ALL'
    starts_at = Column(DateTime, default=utcnow, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    payment_id = Column(Integer, ForeignKey("payments.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    user = relationship("User", back_populates="enrollments")
    payment = relationship("Payment", back_populates="enrollment")

class StudentGamificationProfile(Base):
    __tablename__ = "gamification_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    xp_points = Column(Integer, default=120, nullable=False)
    streak_days = Column(Integer, default=1, nullable=False)
    last_active_date = Column(String(20), nullable=True) # YYYY-MM-DD
    rank_title = Column(String(50), default="Hostel Survivor", nullable=False)
    university_name = Column(String(100), default="Punjab University", nullable=False)
    blitz_high_score = Column(Integer, default=0, nullable=False)
    pomodoro_sprints = Column(Integer, default=0, nullable=False)
    viva_sessions_completed = Column(Integer, default=0, nullable=False)
    updated_at = Column(DateTime, default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="gamification")

class ClassChallengeRoom(Base):
    __tablename__ = "class_challenge_rooms"

    id = Column(Integer, primary_key=True, index=True)
    room_code = Column(String(20), unique=True, index=True, nullable=False) # e.g. "UHS-3910", "PU-8421"
    creator_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False)
    unit_id = Column(Integer, ForeignKey("study_units.id", ondelete="SET NULL"), nullable=True)
    question_ids = Column(Text, nullable=False) # Comma-separated MCQ IDs
    created_at = Column(DateTime, default=utcnow, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    creator = relationship("User")
    subject = relationship("Subject")
    unit = relationship("StudyUnit")
    participants = relationship("ClassChallengeParticipant", back_populates="room", cascade="all, delete-orphan")

class ClassChallengeParticipant(Base):
    __tablename__ = "class_challenge_participants"

    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(Integer, ForeignKey("class_challenge_rooms.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    user_name = Column(String(100), nullable=False)
    score = Column(Integer, nullable=False)
    total = Column(Integer, default=10, nullable=False)
    time_taken_seconds = Column(Integer, default=60, nullable=False)
    completed_at = Column(DateTime, default=utcnow, nullable=False)

    room = relationship("ClassChallengeRoom", back_populates="participants")
    user = relationship("User")


class VerifiedXPEvent(Base):
    __tablename__ = "verified_xp_events"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    event_key = Column(String(150), nullable=False, unique=True)
    amount = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)


class ExamAttempt(Base):
    __tablename__ = "exam_attempts"
    __table_args__ = (Index("uq_attempt_user_room", "user_id", "room_id", unique=True),)
    id = Column(String(36), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    room_id = Column(Integer, ForeignKey("class_challenge_rooms.id"), nullable=True)
    question_ids = Column(Text, nullable=False)
    negative_marking = Column(Boolean, default=False, nullable=False)
    started_at = Column(DateTime, default=utcnow, nullable=False)
    completed_at = Column(DateTime, nullable=True)
    result_json = Column(Text, nullable=True)


class LearningPlan(Base):
    __tablename__ = "learning_plans"
    __table_args__ = (Index("uq_learning_plan_user_subject", "user_id", "subject_id", unique=True),)
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False)
    exam_date = Column(String(10), nullable=False)
    daily_minutes = Column(Integer, nullable=False, default=30)


class QuestionReview(Base):
    __tablename__ = "question_reviews"
    __table_args__ = (Index("uq_question_review_user_question", "user_id", "question_id", unique=True),)
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    question_id = Column(Integer, ForeignKey("mcq_questions.id"), nullable=False)
    consecutive_correct = Column(Integer, default=0, nullable=False)
    attempts = Column(Integer, default=0, nullable=False)
    correct_count = Column(Integer, default=0, nullable=False)
    last_correct = Column(Boolean, nullable=False)
    last_reviewed_at = Column(DateTime, nullable=False)
    due_at = Column(DateTime, nullable=False, index=True)


class OutcomeManifest(Base):
    __tablename__ = "outcome_manifests"
    subject_id = Column(Integer, ForeignKey("subjects.id"), primary_key=True)
    # Revisioned source transcription and mapping, never inferred from lesson counts.
    payload_json = Column(Text, nullable=False)
    revision = Column(Integer, nullable=False, default=1)
    updated_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    updated_at = Column(DateTime, default=utcnow, nullable=False)


class AcademicReview(Base):
    __tablename__ = "academic_reviews"
    id = Column(Integer, primary_key=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False, index=True)
    content_digest = Column(String(64), nullable=False)
    reviewer_name = Column(String(150), nullable=False)
    qualification = Column(String(300), nullable=False)
    evidence = Column(Text, nullable=False)
    decision = Column(String(30), nullable=False)
    recorded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=utcnow, nullable=False)


