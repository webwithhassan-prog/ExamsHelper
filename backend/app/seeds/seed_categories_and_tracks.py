from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.models import AcademicCategory, ProgramTrack, User, Payment, Enrollment, StudentGamificationProfile
from app.security import get_password_hash

def seed_categories_and_tracks(db: Session):
    print("[Seed 1/5] Seeding Academic Categories & Tracks...")

    # 1. Categories
    cat_data = [
        {
            "id": 1,
            "name": "Matric & FSc",
            "slug": "matric-fsc",
            "description": "BISE Lahore, Federal Board (FBISE), Rawalpindi, Multan & Punjab Boards (Class 9, 10, 11, 12).",
            "icon": "School",
            "accent_color": "#059669",
            "display_order": 1
        },
        {
            "id": 2,
            "name": "Entry Tests (MDCAT/ECAT/NET)",
            "slug": "entry-tests",
            "description": "Medical & Engineering admission prep with timed negative marking and 20,000+ past question banks.",
            "icon": "Zap",
            "accent_color": "#DC2626",
            "display_order": 2
        },
        {
            "id": 3,
            "name": "BS Nursing (BSN)",
            "slug": "bs-nursing",
            "description": "Full 8-Semester Generic BSN Degree aligned with UHS Lahore, Dow DUHS, KMU, and PNC curriculum.",
            "icon": "HeartPulse",
            "accent_color": "#0D9488",
            "display_order": 3
        },
        {
            "id": 4,
            "name": "BS Computer Science & IT",
            "slug": "bs-cs-it",
            "description": "Full 8-Semester BS CS syllabus aligned with FAST-NUCES, NUST, Punjab University, COMSATS, and HEC.",
            "icon": "Cpu",
            "accent_color": "#2563EB",
            "display_order": 4
        },
        {
            "id": 5,
            "name": "O / A Levels",
            "slug": "cambridge-levels",
            "description": "Cambridge Assessment International Education (CAIE) IGCSE, O-Level & A-Level solved topical papers.",
            "icon": "BookOpen",
            "accent_color": "#7C3AED",
            "display_order": 5
        },
        {
            "id": 6,
            "name": "Competitive & Licensing Exams",
            "slug": "competitive-licensing",
            "description": "PNC Nursing Licensure Exam, PPSC Lecturer CS, FPSC Assistant Director, and CSS General Science.",
            "icon": "Award",
            "accent_color": "#D97706",
            "display_order": 6
        }
    ]

    for c in cat_data:
        existing = db.query(AcademicCategory).filter(AcademicCategory.id == c["id"]).first()
        if not existing:
            db.add(AcademicCategory(**c))
    db.flush()

    # 2. Tracks
    track_data = [
        # Category 1: Matric & FSc
        {
            "id": 1,
            "category_id": 1,
            "title": "FSc Pre-Medical (Part 1 & 2)",
            "slug": "fsc-pre-med",
            "total_levels": 2,
            "level_type": "Class",
            "university_board_tags": "BISE Lahore, FBISE, Rawalpindi, Gujranwala",
            "description": "Physics, Chemistry, and Biology solved 5-year past papers and chapterwise notes.",
            "badge": "Popular"
        },
        {
            "id": 2,
            "category_id": 1,
            "title": "FSc Pre-Engineering & ICS",
            "slug": "fsc-pre-eng-ics",
            "total_levels": 2,
            "level_type": "Class",
            "university_board_tags": "BISE Punjab Boards, FBISE",
            "description": "Calculus, Physics, and Computer Science board examination prep.",
            "badge": None
        },
        {
            "id": 3,
            "category_id": 1,
            "title": "Matric Science (9th & 10th)",
            "slug": "matric-science",
            "total_levels": 2,
            "level_type": "Class",
            "university_board_tags": "Punjab Boards, Federal Board",
            "description": "Complete Matriculation science notes, numericals, and solved past papers.",
            "badge": None
        },
        # Category 2: Entry Tests
        {
            "id": 4,
            "category_id": 2,
            "title": "MDCAT National Medical Entry Test",
            "slug": "mdcat-prep",
            "total_levels": 1,
            "level_type": "Stage",
            "university_board_tags": "PMDC, UHS Lahore, DUHS, KMU",
            "description": "High-yield PMDC syllabus with negative marking simulator and past year papers.",
            "badge": "High-Yield"
        },
        {
            "id": 5,
            "category_id": 2,
            "title": "ECAT & NUST NET Engineering Entry",
            "slug": "ecat-net-prep",
            "total_levels": 1,
            "level_type": "Stage",
            "university_board_tags": "UET Lahore, NUST Islamabad, FAST-NU",
            "description": "Engineering entry test shortcuts, fast math formulas, and physics past questions.",
            "badge": "Trending"
        },
        # Category 3: BS Nursing
        {
            "id": 6,
            "category_id": 3,
            "title": "BS Nursing Generic (4-Year / 8-Semester)",
            "slug": "bsn-generic",
            "total_levels": 8,
            "level_type": "Semester",
            "university_board_tags": "UHS Lahore, DUHS Karachi, KMU Peshawar, PNC",
            "description": "Comprehensive 8-semester curriculum with solved annual SEQs and clinical OSPE guides.",
            "badge": "Accredited"
        },
        # Category 4: BS CS & IT
        {
            "id": 7,
            "category_id": 4,
            "title": "BS Computer Science (4-Year / 8-Semester)",
            "slug": "bscs-program",
            "total_levels": 8,
            "level_type": "Semester",
            "university_board_tags": "FAST-NUCES, NUST, Punjab University, COMSATS, ITU",
            "description": "HEC accredited 8-semester computer science degree preparation with code labs and K-Maps.",
            "badge": "Top Rated"
        },
        # Category 6: Licensing & Competitive
        {
            "id": 8,
            "category_id": 6,
            "title": "PNC Nursing Licensure & PPSC CS Lecturer",
            "slug": "licensing-ppsc",
            "total_levels": 1,
            "level_type": "Stage",
            "university_board_tags": "Pakistan Nursing Council, PPSC, FPSC",
            "description": "Professional government job tests and licensure mock examination simulator.",
            "badge": "Licensing"
        }
    ]

    for t in track_data:
        existing = db.query(ProgramTrack).filter(ProgramTrack.id == t["id"]).first()
        if not existing:
            db.add(ProgramTrack(**t))
    db.flush()

    # Demo accounts must never be provisioned by a normal curriculum import.
    import os
    if os.getenv("SEED_DEMO_ACCOUNTS") != "true":
        db.commit()
        return

    # 3. Create Admin & Test Students
    admin_user = db.query(User).filter(User.phone_number == "03000000000").first()
    if not admin_user:
        admin_user = User(
            phone_number="03000000000",
            full_name="Prof. Dr. Tariq Mahmood (Academic Director)",
            hashed_password=get_password_hash("admin123"),
            track="BSCS",
            semester=1,
            role="admin",
            active_session_token=None,
            device_fingerprint=None,
            device_switch_count=0,
            is_active=True
        )
        db.add(admin_user)

    student_bsn = db.query(User).filter(User.phone_number == "03011112233").first()
    if not student_bsn:
        student_bsn = User(
            phone_number="03011112233",
            full_name="Ayesha Fatima (UHS Lahore BSN)",
            hashed_password=get_password_hash("student123"),
            track="BSN",
            semester=1,
            role="student",
            active_session_token=None,
            device_fingerprint="fp-device-ayesha-laptop",
            device_switch_count=1,
            is_active=True
        )
        db.add(student_bsn)
    else:
        student_bsn.device_switch_count = 1

    student_bscs = db.query(User).filter(User.phone_number == "03022223344").first()
    if not student_bscs:
        student_bscs = User(
            phone_number="03022223344",
            full_name="Hamza Ali Khan (FAST-NUCES CS)",
            hashed_password=get_password_hash("student123"),
            track="BSCS",
            semester=1,
            role="student",
            active_session_token=None,
            device_fingerprint="fp-device-hamza-macbook",
            device_switch_count=1,
            is_active=True
        )
        db.add(student_bscs)
    else:
        student_bscs.device_switch_count = 1

    student_unpaid = db.query(User).filter(User.phone_number == "03033334455").first()
    if not student_unpaid:
        student_unpaid = User(
            phone_number="03033334455",
            full_name="Zainab Bibi (Dow DUHS Nursing)",
            hashed_password=get_password_hash("student123"),
            track="BSN",
            semester=1,
            role="student",
            active_session_token=None,
            device_fingerprint="fp-device-zainab-phone",
            device_switch_count=0,
            is_active=True
        )
        db.add(student_unpaid)
    db.flush()

    # Seed Gamification Profiles with accurate university and ranks
    if student_bsn:
        prof_bsn = db.query(StudentGamificationProfile).filter(StudentGamificationProfile.user_id == student_bsn.id).first()
        if not prof_bsn:
            prof_bsn = StudentGamificationProfile(
                user_id=student_bsn.id,
                xp_points=1250,
                streak_days=3,
                rank_title="Hostel Survivor",
                university_name="UHS Lahore (Allied Health & Nursing)",
                blitz_high_score=450
            )
            db.add(prof_bsn)
        else:
            prof_bsn.university_name = "UHS Lahore (Allied Health & Nursing)"
            prof_bsn.xp_points = max(prof_bsn.xp_points, 1250)
            prof_bsn.rank_title = "Hostel Survivor"

    if student_bscs:
        prof_bscs = db.query(StudentGamificationProfile).filter(StudentGamificationProfile.user_id == student_bscs.id).first()
        if not prof_bscs:
            prof_bscs = StudentGamificationProfile(
                user_id=student_bscs.id,
                xp_points=1850,
                streak_days=5,
                rank_title="Class CR",
                university_name="FAST-NUCES (Lahore / ISB / KHI)",
                blitz_high_score=520
            )
            db.add(prof_bscs)
        else:
            prof_bscs.university_name = "FAST-NUCES (Lahore / ISB / KHI)"

    # Active enrollments
    now = datetime.now(timezone.utc)
    if student_bsn and not db.query(Enrollment).filter(Enrollment.user_id == student_bsn.id).first():
        db.add(Enrollment(
            user_id=student_bsn.id,
            track="BS_SEMESTER",
            starts_at=now,
            expires_at=now + timedelta(days=180),
            is_active=True
        ))

    if student_bscs and not db.query(Enrollment).filter(Enrollment.user_id == student_bscs.id).first():
        db.add(Enrollment(
            user_id=student_bscs.id,
            track="PRO_ALL_ACCESS",
            starts_at=now,
            expires_at=now + timedelta(days=365),
            is_active=True
        ))

    # Sample payments for admin table
    if student_bsn and not db.query(Payment).filter(Payment.user_id == student_bsn.id).first():
        db.add(Payment(
            user_id=student_bsn.id,
            track="BS_SEMESTER",
            amount_pkr=799,
            payment_method="JazzCash",
            sender_mobile="03011112233",
            transaction_tid="JC8892104938",
            status="approved",
            submitted_at=now - timedelta(days=2),
            verified_at=now - timedelta(days=2),
            admin_notes="Verified via JazzCash Portal."
        ))

    if student_unpaid and not db.query(Payment).filter(Payment.user_id == student_unpaid.id).first():
        db.add(Payment(
            user_id=student_unpaid.id,
            track="BS_SEMESTER",
            amount_pkr=799,
            payment_method="Easypaisa",
            sender_mobile="03033334455",
            transaction_tid="EP9921448201",
            status="pending",
            submitted_at=now - timedelta(hours=3),
            admin_notes=None
        ))

    db.commit()
    print("[OK] Categories, Tracks, and Test Users seeded successfully.")

