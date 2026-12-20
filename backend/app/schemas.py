from pydantic import BaseModel, Field
from typing import Optional, List, Any, Literal
from datetime import datetime

# ----------------- Auth & User Schemas -----------------
class UserRegisterRequest(BaseModel):
    phone_number: str = Field(..., description="11-digit Pakistani phone number e.g. 03001234567")
    full_name: str
    password: str = Field(..., min_length=6)
    track: str = Field("BSN", description="'BSN', 'BSCS', 'FSC', 'MDCAT', etc.")
    semester: int = Field(1, ge=1, le=12)
    device_fingerprint: Optional[str] = None

class UserLoginRequest(BaseModel):
    phone_number: str
    password: str
    device_fingerprint: Optional[str] = None

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    full_name: str
    phone_number: str
    track: str
    semester: int
    role: str
    active_session_token: str

class UserProfileResponse(BaseModel):
    id: int
    phone_number: str
    full_name: str
    track: str
    semester: int
    role: str
    device_switch_count: int
    device_fingerprint: Optional[str] = None
    is_active: bool
    created_at: datetime
    has_active_subscription: bool = False
    subscription_plan: Optional[str] = None
    subscription_expires_at: Optional[datetime] = None
    completed_units_count: int = 0
    mistakes_count: int = 0
    bookmarks_count: int = 0

    class Config:
        from_attributes = True

# ----------------- Academic Hierarchy Schemas -----------------
class AcademicCategoryResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    icon: str
    accent_color: str
    display_order: int
    tracks_count: int = 0

    class Config:
        from_attributes = True

class ProgramTrackResponse(BaseModel):
    id: int
    category_id: int
    category_name: Optional[str] = None
    title: str
    slug: str
    total_levels: int
    level_type: str
    university_board_tags: str
    description: Optional[str] = None
    badge: Optional[str] = None
    subjects_count: int = 0

    class Config:
        from_attributes = True

class StudyUnitSummary(BaseModel):
    id: int
    subject_id: int
    unit_number: int
    title: str
    estimated_read_time: str
    exam_frequency_tag: str
    is_high_yield: bool
    is_free_preview: bool
    is_completed: bool = False
    is_bookmarked: bool = False

    class Config:
        from_attributes = True

class SubjectResponse(BaseModel):
    id: int
    track_id: int
    track_title: Optional[str] = None
    level_number: int
    code: str
    original_code: Optional[str] = None
    name: str
    credit_hours: float
    curriculum_id: Optional[str] = None
    curriculum_version: Optional[str] = None
    source_url: Optional[str] = None
    coverage_status: str = "not_reviewed"
    coverage_note: Optional[str] = None
    mcq_count: int = 0
    total_units: int
    is_high_demand: bool
    is_lab: bool = False
    course_type: str = "THEORY"
    description: Optional[str] = None
    icon: str
    paper_blueprint_json: Optional[str] = None
    reference_textbook: Optional[str] = None
    units: List[StudyUnitSummary] = []

    class Config:
        from_attributes = True

class FlashcardItem(BaseModel):
    q: str
    a: str

class MechanismStep(BaseModel):
    step_number: int
    title: str
    description: str
    key_takeaway: str

class ExternalVivaQnA(BaseModel):
    q_id: int
    question: str
    spoken_answer: str
    roman_urdu_hint: str
    examiner_trap: str

class InlineCheckItem(BaseModel):
    checkpoint_id: int
    section_title: str
    question: str
    options: List[str]
    correct_option: int
    explanation: str
    xp_reward: int = 15

class UnitExecutiveSummary(BaseModel):
    key_points: List[str]
    mnemonic: str
    mnemonic_title: str
    mnemonic_explanation: str
    core_rule: str
    core_rule_formula: str
    pathway_flow: List[str]

class CuratedVideoCard(BaseModel):
    title: str
    channel: str
    duration: str
    recommended_speed: str
    type: str # "Concept Deep-Dive" | "Full Subject Playlist" | "OSPE / Lab Practical" | "Past Paper Solver"
    youtube_search_url: str
    playlist_url: str
    embed_query: str

class SubjectMasteryGuide(BaseModel):
    study_roadmap: List[str]
    paper_presentation_rules: List[str]
    unit_priority_tier: str
    common_study_mistakes: List[str]

class VideoAndStudyGuide(BaseModel):
    curated_videos: List[CuratedVideoCard]
    subject_mastery_guide: SubjectMasteryGuide

class StudyUnitDetailResponse(BaseModel):
    source_url: Optional[str] = None
    review_label: Optional[str] = None
    coverage_status: str = "partial"
    id: int
    subject_id: int
    subject_name: Optional[str] = None
    subject_code: Optional[str] = None
    track_id: Optional[int] = None
    track_title: Optional[str] = None
    level_number: Optional[int] = None
    unit_number: int
    title: str
    estimated_read_time: str
    exam_frequency_tag: str
    is_high_yield: bool
    is_free_preview: bool
    is_completed: bool = False
    is_bookmarked: bool = False
    notes_markdown: str
    past_papers_markdown: str
    cheat_sheet_markdown: str
    paper_blueprint_json: Optional[str] = None
    reference_textbook: Optional[str] = None
    executive_summary: Optional[UnitExecutiveSummary] = None
    video_and_study_guide: Optional[VideoAndStudyGuide] = None
    flashcards: List[FlashcardItem] = []
    mechanism_steps: List[MechanismStep] = []
    external_viva_qna: List[ExternalVivaQnA] = []
    inline_checks: List[InlineCheckItem] = []
    worked_numericals_and_cases: List[WorkedNumericalItem] = []
    subtopics_encyclopedia: List[SubtopicEncyclopediaItem] = []
    differential_matrices: List[DifferentialMatrixItem] = []
    visual_mental_models: Optional['VisualMentalModelsPayload'] = None
    cognitive_study_pack: Optional['CognitiveStudyPack'] = None
    visual_and_cognitive_suite: Optional['VisualAndCognitiveSuite'] = None

    class Config:
        from_attributes = True

# ----------------- Global Search Schema -----------------
class SearchResultItem(BaseModel):
    id: int
    type: str # 'subject', 'unit', 'track'
    title: str
    subtitle: str
    tag: str
    url: str

# ----------------- Progress & Bookmarks -----------------
class BookmarkToggleRequest(BaseModel):
    item_type: str = "unit" # 'unit' or 'mcq'
    item_id: int

class BookmarkToggleResponse(BaseModel):
    is_bookmarked: bool
    item_id: int
    item_type: str

class ProgressToggleRequest(BaseModel):
    unit_id: int
    completed: bool = True

class ProgressToggleResponse(BaseModel):
    unit_id: int
    is_completed: bool
    completed_at: Optional[datetime] = None

# ----------------- MCQ & Simulator Schemas -----------------
class MCQQuestionResponse(BaseModel):
    id: int
    subject_id: int
    unit_id: Optional[int] = None
    stem: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_option: str
    explanation: str
    past_paper_ref: str
    review_label: Optional[str] = None
    difficulty: str
    is_high_yield: bool

    class Config:
        from_attributes = True

class MCQExamQuestion(BaseModel):
    id: int
    subject_id: int
    unit_id: Optional[int] = None
    stem: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    past_paper_ref: str
    review_label: Optional[str] = None
    difficulty: str
    is_high_yield: bool

    class Config:
        from_attributes = True

class MCQStatsResponse(BaseModel):
    total_mcqs: int
    subject_id: Optional[int] = None
    unit_id: Optional[int] = None
    difficulty_counts: dict
    type_counts: dict

class SimulatorSubmissionAnswer(BaseModel):
    mcq_id: int
    selected_option: Optional[Literal["A", "B", "C", "D"]] = None

class SimulatorSubmissionRequest(BaseModel):
    attempt_id: Optional[str] = None
    subject_id: Optional[int] = None
    unit_id: Optional[int] = None
    has_negative_marking: bool = False # Custom practice +4/-1; not an official exam policy.
    time_taken_seconds: int = 0
    answers: List[SimulatorSubmissionAnswer] = Field(..., min_length=1, max_length=200)


class ExamAttemptRequest(BaseModel):
    question_ids: List[int] = Field(..., min_length=1, max_length=200)
    has_negative_marking: bool = False

class SimulatorQuestionResult(BaseModel):
    mcq_id: int
    subject_id: Optional[int] = None
    unit_id: Optional[int] = None
    stem: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    selected_option: Optional[str] = None
    correct_option: str
    is_correct: bool
    marks_awarded: float
    explanation: str
    past_paper_ref: str
    review_label: Optional[str] = None

class SimulatorResultResponse(BaseModel):
    attempt_id: Optional[str] = None
    xp_awarded: int = 0
    total_questions: int
    correct_count: int
    incorrect_count: int
    unanswered_count: int
    total_score: float
    max_possible_score: float
    score_percentage: float
    has_negative_marking: bool
    time_taken_seconds: int
    results: List[SimulatorQuestionResult]

class MistakeItemResponse(BaseModel):
    id: int
    mcq_id: int
    stem: str
    selected_option: Optional[str]
    correct_option: str
    explanation: str
    past_paper_ref: str
    review_label: Optional[str] = None
    times_wrong: int
    last_attempted_at: datetime

    class Config:
        from_attributes = True

# ----------------- Payment & Enrollment Schemas -----------------
class PaymentSubmitRequest(BaseModel):
    scope_track_id: Optional[int] = None
    scope_level: Optional[int] = None
    track: str = Field(..., description="'MATRIC_FSC', 'BS_SEMESTER', 'ENTRY_TEST', 'PRO_ALL_ACCESS'")
    amount_pkr: int
    payment_method: str = Field(..., description="'JazzCash', 'Easypaisa', or 'Raast'")
    sender_mobile: str
    transaction_tid: str
    screenshot_url: Optional[str] = None

class EnrollmentScopeResolveRequest(BaseModel):
    track_id: int = Field(..., ge=6, le=7)
    level: int = Field(..., ge=1, le=8)
    evidence: str = Field(..., min_length=10, max_length=2000)

class PaymentResponse(BaseModel):
    scope_track_id: Optional[int] = None
    scope_level: Optional[int] = None
    id: int
    user_id: int
    user_name: Optional[str] = None
    user_phone: Optional[str] = None
    track: str
    amount_pkr: int
    payment_method: str
    sender_mobile: str
    transaction_tid: str
    screenshot_url: Optional[str] = None
    status: str
    submitted_at: datetime
    verified_at: Optional[datetime] = None
    admin_notes: Optional[str] = None

    class Config:
        from_attributes = True

class PaymentVerifyRequest(BaseModel):
    status: Literal["approved", "rejected"]
    admin_notes: Optional[str] = None
    scope_track_id: Optional[int] = None
    scope_level: Optional[int] = None

# ----------------- Admin Bulk Import Schemas -----------------
class BulkImportUnit(BaseModel):
    unit_number: int
    title: str
    estimated_read_time: str = "30 mins"
    exam_frequency_tag: str = "Repeated in Board/Uni"
    is_high_yield: bool = True
    is_free_preview: bool = False
    notes_markdown: str
    past_papers_markdown: str = ""
    cheat_sheet_markdown: str = ""
    flashcards: List[FlashcardItem] = []

class BulkImportMCQ(BaseModel):
    stem: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_option: str
    explanation: str
    past_paper_ref: str = "Annual Exam"
    difficulty: str = "Medium"
    is_high_yield: bool = True

class BulkImportSubject(BaseModel):
    track_id: int
    level_number: int
    code: str
    name: str
    credit_hours: int = 3
    total_units: int = 6
    is_high_demand: bool = False
    description: str = ""
    icon: str = "BookOpen"
    units: List[BulkImportUnit] = []
    mcqs: List[BulkImportMCQ] = []

class BulkImportRequest(BaseModel):
    subjects: List[BulkImportSubject] = []

# ----------------- Gamification & Leaderboard Schemas -----------------
class GamificationProfileResponse(BaseModel):
    id: int
    user_id: int
    xp_points: int
    streak_days: int
    rank_title: str
    university_name: str
    blitz_high_score: int
    pomodoro_sprints: int
    viva_sessions_completed: int
    next_rank_xp: int
    current_rank_min_xp: int
    progress_percent: float

    class Config:
        from_attributes = True

class AwardXPRequest(BaseModel):
    xp_amount: int = Field(..., ge=5, le=500)
    source: str = Field(..., description="'chapter_read', 'blitz_win', 'pomodoro_focus', 'viva_sim'")
    details: Optional[str] = None

class AwardXPResponse(BaseModel):
    xp_awarded: int
    total_xp: int
    streak_days: int
    rank_title: str
    level_up: bool
    message: str

class UpdateUniversityRequest(BaseModel):
    university_name: str = Field(..., min_length=2, max_length=100)

class SubmitBlitzScoreRequest(BaseModel):
    score: int = Field(..., ge=0)
    pairs_matched: int = Field(default=8)

class LeaderboardItem(BaseModel):
    id: int
    full_name: str
    university_name: str
    rank_title: str
    xp_points: int
    blitz_high_score: int
    is_current_user: bool = False

class UniversityWarsItem(BaseModel):
    rank: int
    university_name: str
    total_xp: int
    student_count: int
    badge: str
    top_contributor: str

class LeaderboardResponse(BaseModel):
    individual_leaderboard: List[LeaderboardItem]
    university_wars: List[UniversityWarsItem]
    current_user_rank: int
    current_user_xp: int

# ----------------- AI Study & Viva Engine Schemas -----------------
class AITutorTurn(BaseModel):
    role: Literal['user', 'assistant']
    text: str = Field(min_length=1, max_length=2000)


class AIExplainRequest(BaseModel):
    unit_id: Optional[int] = None
    subject_code: Optional[str] = None
    query: str = Field(min_length=1, max_length=2000)
    language: Literal['english', 'roman_urdu', 'urdu'] = 'english'
    comprehension_level: Literal['beginner', 'roman_urdu', 'exam_sheet'] = 'beginner'
    mode: Literal['explain', 'hint', 'quiz', 'feedback', 'summary'] = 'explain'
    history: List[AITutorTurn] = Field(default_factory=list, max_length=6)

class AIExplainResponse(BaseModel):
    query: str
    language: str
    topic: str
    explanation_markdown: str
    clinical_or_engineering_analogy: str
    exam_pitfall_warning: str
    source: str
    generated: bool = False
    mode: str = 'explain'
    sources: List[dict] = Field(default_factory=list)
    provider_status: str = 'not_configured'

class AIMnemonicRequest(BaseModel):
    unit_id: Optional[int] = None
    topic: str

class AIMnemonicResponse(BaseModel):
    topic: str
    mnemonic_acronym: str
    phrase: str
    breakdown: List[dict]
    visual_memory_hook: str
    desi_humor_note: str

class AIVivaRequest(BaseModel):
    subject_id: Optional[int] = None
    subject_code: Optional[str] = None
    question_index: int = Field(1, ge=1, le=5)
    student_answer: str
    previous_feedback: Optional[str] = None

class AIVivaResponse(BaseModel):
    question_index: int
    examiner_persona: str
    score_awarded: Optional[float] = None
    verdict: str
    examiner_critique: str
    missing_high_yield_keywords: List[str]
    spoken_model_answer: Optional[str] = None
    next_viva_question: Optional[str] = None
    is_final_question: bool = False
    final_viva_grade: Optional[str] = None
    xp_earned: int = 0

class AIGradeSeqRequest(BaseModel):
    unit_id: Optional[int] = None
    question_text: str
    student_answer: str
    marking_scheme_max: float = Field(5.0, ge=1.0, le=10.0)

class AIGradeSeqResponse(BaseModel):
    score_awarded: Optional[float] = None
    max_score: float
    percentage: Optional[float] = None
    rubric_breakdown: List[dict]
    strengths: List[str]
    missing_points: List[str]
    examiner_verdict: str

# ----------------- Class CR Challenge Room Schemas -----------------
class ClassChallengeRoomCreateRequest(BaseModel):
    subject_id: int
    unit_id: Optional[int] = None
    room_prefix: Optional[str] = "UHS" # 'UHS', 'PU', 'FAST', 'KMU', 'NUST', 'GIKI'

class ClassChallengeRoomResponse(BaseModel):
    attempt_id: Optional[str] = None
    room_code: str
    subject_id: int
    subject_name: str
    subject_code: str
    unit_id: Optional[int] = None
    unit_title: Optional[str] = None
    question_count: int
    questions: List[MCQExamQuestion]
    share_url: str

class ClassChallengeSubmitRequest(BaseModel):
    attempt_id: str

class ClassChallengeParticipantResponse(BaseModel):
    id: int
    user_name: str
    score: int
    total: int
    percentage: float
    time_taken_seconds: int
    rank: int

class ClassChallengeLeaderboardResponse(BaseModel):
    room_code: str
    subject_name: str
    total_participants: int
    participants: List[ClassChallengeParticipantResponse]

# ----------------- Teacher Handout / Slide Converter Schemas -----------------
class HandoutConvertRequest(BaseModel):
    title: str = Field(..., description="Title or topic of the pasted handout/slide")
    raw_text: str = Field(..., description="Pasted lecture text, slides, or syllabus notes")
    domain: Optional[str] = Field("medical", description="'medical', 'nursing', 'cs', or 'engineering'")

class HandoutFlashcard(BaseModel):
    q: str
    a: str

class HandoutMCQ(BaseModel):
    stem: str
    options: List[str]
    correct_option: str
    explanation: str

class HandoutConvertResponse(BaseModel):
    title: str
    executive_takeaways: List[str]
    easy_english_summary: str
    roman_urdu_analogy: str
    exam_sheet_bullets: List[str]
    generated_flashcards: List[HandoutFlashcard]
    generated_mcqs: List[HandoutMCQ]

# ----------------- Phase 41: Encyclopedic Unit & Compendium Schemas -----------------
class WorkedNumericalItem(BaseModel):
    title: str
    exam_tag: str
    problem_statement: str
    given_data: List[str]
    formula_or_rule: str
    step_by_step_working: List[str]
    final_answer_boxed: str
    roman_urdu_tip: str
    marking_rubric: List[str]

class SubtopicEncyclopediaItem(BaseModel):
    code: str
    title: str
    textbook_citation: str
    deep_explanation: str
    key_pearl: str
    roman_urdu_digest: str

class DifferentialParameter(BaseModel):
    parameter: str
    entity_a: str
    entity_b: str
    significance: str

class DifferentialMatrixItem(BaseModel):
    title: str
    entity_a: str
    entity_b: str
    parameters: List[DifferentialParameter]

class GlossaryTermItem(BaseModel):
    term: str
    etymology_or_standard: str
    definition: str
    viva_one_liner: str

class MasterFormulaOrRangeItem(BaseModel):
    name: str
    category: str # 'Formula' | 'Normal Range' | 'Standard Constant'
    formula_or_range: str
    units_or_notation: str
    clinical_or_system_significance: str

class TextbookChapterMapping(BaseModel):
    unit_number: int
    unit_title: str
    prescribed_textbook: str
    chapter_and_pages: str
    reading_priority: str

class SubjectCompendiumResponse(BaseModel):
    subject_id: int
    subject_name: str
    subject_code: str
    track: str
    glossary_terms: List[GlossaryTermItem]
    master_formulas_and_ranges: List[MasterFormulaOrRangeItem]
    textbook_chapter_map: List[TextbookChapterMapping]


# ----------------- Phase 42: Visual Mental Models & Mind-Map Schemas -----------------
class MindMapBranchItem(BaseModel):
    branch_name: str
    category: str
    content: str
    badge: str
    color_theme: str # 'blue' | 'amber' | 'emerald' | 'purple' | 'rose'

class MindMapPayload(BaseModel):
    central_node: str
    branches: List[MindMapBranchItem]

class MentalMovieFrame(BaseModel):
    frame_number: int
    title: str
    visual_scene_description: str
    roman_urdu_caption: str
    icon_name: str

class VisualProportionBarItem(BaseModel):
    label: str
    left_item: str
    left_pct: int
    right_item: str
    right_pct: int
    visual_takeaway: str

class VisualMentalModelsPayload(BaseModel):
    mind_map: MindMapPayload
    mental_movie_storyboard: List[MentalMovieFrame]
    visual_proportion_bars: List[VisualProportionBarItem]


# ----------------- Phase 43: Cognitive Learning Science Schemas -----------------
class PretestPrimerQuestion(BaseModel):
    question: str
    options: List[str]
    correct_index: int
    aha_explanation: str
    section_to_watch: str

class ElaborativeWhyStep(BaseModel):
    step_number: int
    why_question: str
    mechanism_answer: str
    roman_urdu_link: str
    exam_keyword: str

class MemoryPalaceAnchor(BaseModel):
    anchor_number: int
    visual_object_name: str
    linked_exam_fact: str
    vivid_association_story: str
    roman_urdu_hook: str
    x_pct: int
    y_pct: int

class MemoryPalaceRoom(BaseModel):
    room_title: str
    room_theme: str
    spatial_anchors: List[MemoryPalaceAnchor]

class SortingClue(BaseModel):
    clue_text: str
    correct_bucket: str # 'Concept A' | 'Concept B' | 'Both'
    discrimination_rule: str

class ConfusableTwinsChallenge(BaseModel):
    concept_a_name: str
    concept_b_name: str
    sorting_clues: List[SortingClue]

class CognitiveStudyPack(BaseModel):
    pretest_primer_questions: List[PretestPrimerQuestion]
    elaborative_why_ladder: List[ElaborativeWhyStep]
    memory_palace_room: MemoryPalaceRoom
    confusable_twins_challenge: ConfusableTwinsChallenge

# ----------------- Phase 42: Visual & Cognitive Learning Suite Schemas -----------------
class RedPenSentenceItem(BaseModel):
    line_number: int
    statement_text: str
    is_error: bool
    examiner_correction: str
    roman_urdu_reason: str

class RedPenErrorHunt(BaseModel):
    flawed_answer_title: str
    examiner_scenario_prompt: str
    target_error_count: int = 3
    sentences: List[RedPenSentenceItem]

class FourLensExplanations(BaseModel):
    desi_analogy: str
    icu_or_crash_story: str
    ultra_simple_eli10: str
    formal_exam_wording: str

class ProportionalityRuleItem(BaseModel):
    variable_changed: str
    direction: str # 'UP' | 'DOWN'
    resulting_effect: str
    direct_or_inverse: str # 'Directly Proportional' | 'Inversely Proportional' | 'Threshold / Non-Linear'
    exam_mcq_trick: str

class VisualAndCognitiveSuite(BaseModel):
    mind_map_branches: List[MindMapBranchItem]
    mental_movie_frames: List[MentalMovieFrame]
    elaborative_five_whys: List[ElaborativeWhyStep]
    red_pen_error_hunt: RedPenErrorHunt
    four_lens_explanations: FourLensExplanations
    proportionality_rules: List[ProportionalityRuleItem]




# ----------------- Exam Predictor & 5-Year Frequency Heatmap Schemas -----------------
class TopicPredictionItem(BaseModel):
    topic: str
    unit_title: str
    freq_history: List[bool]
    appearances_count: int
    probability_2026_pct: int
    archetype: str
    urgency_tag: str

class TopPredictedQuestion(BaseModel):
    question_number: int
    question_stem: str
    marks: int
    topic: str
    sub_parts: List[str]
    answer_guidelines: List[str]

class ExamPredictorResponse(BaseModel):
    subject_id: int
    subject_name: str
    subject_code: str
    track: str
    exam_board: str
    total_analyzed_years: List[int]
    predicted_topics: List[TopicPredictionItem]
    top_predicted_questions: List[TopPredictedQuestion]

# ----------------- 16-Week Outline & 14-Experiment Lab Manual Schemas -----------------
class MicroTopicItem(BaseModel):
    topic_title: str
    textbook_explanation: str
    worked_example: str
    roman_urdu_summary: str
    past_paper_question: str
    examiner_marking_key: str

class CourseWeekItem(BaseModel):
    week_number: int
    title: str
    term_phase: str # 'Mid-Term' | 'Final-Term'
    micro_topics: List[MicroTopicItem]

class VivaQuestionItem(BaseModel):
    question: str
    answer: str
    examiner_tip: str

class LabExperimentItem(BaseModel):
    lab_number: int
    title: str
    apparatus_or_environment: str
    theory_and_formula: str
    complete_worked_example: str
    sample_input_and_output: str
    dry_run_or_observation_table: str
    viva_questions: List[VivaQuestionItem]

class FullCourseOutlineResponse(BaseModel):
    subject_id: int
    subject_code: str
    subject_name: str
    is_lab: bool
    credit_hours: int
    reference_textbook: str
    weeks: List[CourseWeekItem]
    practical_lab_manual: List[LabExperimentItem]

# Rebuild forward ref for StudyUnitDetailResponse
StudyUnitDetailResponse.model_rebuild()





