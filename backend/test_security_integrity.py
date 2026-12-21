"""Regression checks use only an isolated in-memory database, never prepvault.db."""
import unittest
from datetime import datetime, timedelta
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.database import Base, get_db
from app.models import (User, AcademicCategory, ProgramTrack, Subject, StudyUnit, MCQQuestion,
                        Payment, Enrollment, StudentGamificationProfile, VerifiedXPEvent)
from app.routers import payments, admin, mcq, gamification, study, auth, ai_tutor
from app.security import get_current_student, get_current_admin, get_password_hash, decode_access_token
from app.config import settings
import jwt


class SecurityIntegrityTests(unittest.TestCase):
    def setUp(self):
        self.original_merchant = (settings.JAZZCASH_TITLE, settings.JAZZCASH_NUMBER)
        settings.JAZZCASH_TITLE, settings.JAZZCASH_NUMBER = "Test merchant", "03001234567"
        self.engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
        Base.metadata.create_all(self.engine)
        self.Session = sessionmaker(bind=self.engine, expire_on_commit=False)
        self.app = FastAPI()
        for router in (payments, admin, mcq, gamification, study, auth, ai_tutor):
            self.app.include_router(router.router, prefix="/api")
        self.user_id = 1
        def database():
            with self.Session() as db:
                db.info["public_content"] = True
                yield db
        def student():
            with self.Session() as db:
                return db.get(User, self.user_id)
        def administrator():
            with self.Session() as db:
                return db.get(User, 2)
        self.app.dependency_overrides[get_db] = database
        self.app.dependency_overrides[get_current_student] = student
        self.app.dependency_overrides[get_current_admin] = administrator
        self.client = TestClient(self.app)
        with self.Session() as db:
            for uid, role in ((1, "student"), (2, "admin"), (3, "student")):
                db.add(User(id=uid, phone_number=f"0300000000{uid}", full_name=f"User {uid}",
                            hashed_password="unused", role=role, track="BSN", semester=1))
            db.add(AcademicCategory(id=3, name="Nursing", slug="nursing"))
            for tid in (6, 7):
                db.add(ProgramTrack(id=tid, category_id=3, title=f"Track {tid}", slug=f"track{tid}"))
            for sid, tid, level, free in ((1, 6, 1, False), (2, 6, 2, False), (3, 7, 1, False), (4, 7, 2, True)):
                db.add(Subject(id=sid, track_id=tid, level_number=level, name=f"Subject {sid}", code=f"S{sid}", publication_status="published"))
                db.add(StudyUnit(id=sid, subject_id=sid, unit_number=1, title=f"Unit {sid}",
                    notes_markdown="Authored lesson", past_papers_markdown="", cheat_sheet_markdown="",
                    viva_flashcards_json="[]", is_free_preview=free, publication_status="published"))
                db.add(MCQQuestion(id=sid, subject_id=sid, unit_id=sid, stem=f"Question {sid}?",
                    option_a="Correct", option_b="Wrong", option_c="Other", option_d="Neither",
                    correct_option="A", explanation="A follows from the evidence.", publication_status="published"))
            db.commit()

    def tearDown(self):
        settings.JAZZCASH_TITLE, settings.JAZZCASH_NUMBER = self.original_merchant
        self.client.close()
        self.engine.dispose()

    def purchase(self, tid="TID123456", **values):
        payload = {"track": "BS_SEMESTER", "scope_track_id": 6, "scope_level": 1,
            "amount_pkr": 799, "payment_method": "JazzCash", "sender_mobile": "03001234567",
            "transaction_tid": tid}
        payload.update(values)
        return self.client.post("/api/payments/submit-tid", json=payload)

    def approve(self, payment_id, **values):
        return self.client.post(f"/api/admin/payments/{payment_id}/verify", json={"status": "approved", **values})

    def test_premium_features_need_a_pass_and_free_ones_do_not(self):
        room, paper = {"subject_id": 4}, "/api/mcq/practice-paper?subject_id="
        self.assertEqual(self.client.post("/api/mcq/challenge-room/create", json=room).status_code, 403)
        self.assertEqual(self.client.get(paper + "4").status_code, 403)
        self.assertEqual(self.client.get("/api/mcq/exam-questions?subject_id=4").status_code, 200)
        self.assertEqual(self.client.get("/api/study/units/4").status_code, 200)
        self.assertEqual(self.client.get("/api/study/units/1").status_code, 403)
        self.assertEqual(self.approve(self.purchase().json()["id"]).status_code, 200)
        self.assertEqual(self.client.get("/api/study/units/1").status_code, 200)
        self.assertEqual([q["id"] for q in self.client.get(paper + "1&unit_ids=1").json()], [1])
        self.assertEqual(self.client.get(paper + "2").json(), [], "a semester pass must not open another semester")
        self.assertEqual(self.client.post("/api/mcq/challenge-room/create", json=room).status_code, 200)

    def test_ai_written_answers_need_a_pass(self):
        from unittest.mock import patch
        ask = {"unit_id": 4, "query": "Explain", "language": "english"}
        with patch.object(ai_tutor.ai_engine, "configured", return_value=True), \
             patch.object(ai_tutor.ai_engine, "_generate", return_value="Written answer") as generate:
            free = self.client.post("/api/ai/explain", json=ask).json()
            self.assertEqual((free["generated"], free["provider_status"]), (False, "pass_required"))
            generate.assert_not_called()
            self.approve(self.purchase().json()["id"])
            self.assertTrue(self.client.post("/api/ai/explain", json=ask).json()["generated"])

    def test_price_plan_method_and_scope_validation(self):
        for values in ({"amount_pkr": 1}, {"track": "FAKE"}, {"scope_level": 9},
                       {"scope_track_id": 4}, {"payment_method": "Fake"}):
            self.assertEqual(self.purchase(**values).status_code, 422)
        good = self.purchase()
        self.assertEqual(good.status_code, 200, good.text)
        self.assertEqual(good.json()["scope_level"], 1)
        self.assertEqual(self.purchase().status_code, 400)

    def test_exact_scope_controls_mcqs_and_cached_study_content(self):
        payment = self.purchase().json()
        self.assertEqual(self.approve(payment["id"]).status_code, 200)
        for _ in range(2):
            self.assertEqual(self.client.get("/api/study/units/1").status_code, 200)
            self.assertEqual(self.client.get("/api/study/units/2").status_code, 403)
            self.assertEqual(self.client.get("/api/study/units/3").status_code, 403)
        questions = self.client.get("/api/mcq/questions").json()
        self.assertEqual({q["id"] for q in questions}, {1, 4})
        with self.Session() as db:
            db.get(User, 1).semester = 2
            db.commit()
        self.assertEqual(self.client.get("/api/study/units/2").status_code, 403)
        self.user_id = 3
        self.assertEqual(self.client.get("/api/study/units/1").status_code, 403)

    def test_approval_idempotence_renewal_and_history(self):
        first = self.purchase().json()["id"]
        self.assertEqual(self.approve(first).status_code, 200)
        with self.Session() as db:
            original = db.query(Enrollment).one().expires_at
        self.assertEqual(self.approve(first).status_code, 200)
        conflict = self.client.post(f"/api/admin/payments/{first}/verify", json={"status": "rejected"})
        self.assertEqual(conflict.status_code, 409)
        second = self.purchase("TID234567").json()["id"]
        self.assertEqual(self.approve(second).status_code, 200)
        with self.Session() as db:
            rows = db.query(Enrollment).order_by(Enrollment.id).all()
            self.assertEqual(len(rows), 2)
            self.assertEqual(rows[0].expires_at, original)
            self.assertEqual(rows[1].starts_at, original)
            self.assertEqual(rows[1].expires_at, original + timedelta(days=180))
            self.assertEqual(db.query(Payment).count(), 2)

    def test_invalid_review_status_and_missing_legacy_scope(self):
        with self.Session() as db:
            db.add(Payment(id=99, user_id=1, track="BSN", amount_pkr=799, payment_method="JazzCash",
                sender_mobile="03001234567", transaction_tid="LEGACY123", status="pending"))
            db.commit()
        self.assertEqual(self.approve(99).status_code, 422)
        self.assertEqual(self.approve(99, scope_track_id=6, scope_level=3).status_code, 200)
        self.assertEqual(self.client.post("/api/admin/payments/99/verify", json={"status": "whatever"}).status_code, 422)

    def test_verified_grading_ownership_replay_and_xp(self):
        receipt = self.client.post("/api/mcq/attempts", json={"question_ids": [4]}).json()
        payload = {"attempt_id": receipt["attempt_id"], "answers": [{"mcq_id": 4, "selected_option": "A"}], "time_taken_seconds": -900}
        self.user_id = 3
        self.assertEqual(self.client.post("/api/mcq/submit-simulator", json=payload).status_code, 404)
        self.user_id = 1
        result = self.client.post("/api/mcq/submit-simulator", json=payload)
        self.assertEqual(result.status_code, 200, result.text)
        self.assertEqual(result.json()["correct_count"], 1)
        self.assertEqual(result.json()["xp_awarded"], 20)
        self.assertGreaterEqual(result.json()["time_taken_seconds"], 1)
        self.assertEqual(self.client.post("/api/mcq/submit-simulator", json=payload).json(), result.json())
        next_receipt = self.client.post("/api/mcq/attempts", json={"question_ids": [4]}).json()
        payload["attempt_id"] = next_receipt["attempt_id"]
        self.assertEqual(self.client.post("/api/mcq/submit-simulator", json=payload).json()["xp_awarded"], 0)
        with self.Session() as db:
            self.assertEqual(db.query(VerifiedXPEvent).count(), 1)

    def test_client_scores_cannot_mint_xp_and_no_fabricated_rankings(self):
        response = self.client.post("/api/gamification/award-xp", json={"xp_amount": 500, "source": "fake"})
        self.assertEqual(response.json()["xp_awarded"], 0)
        blitz = self.client.post("/api/gamification/blitz-score", json={"score": 100000000})
        self.assertEqual(blitz.json()["xp_earned"], 0)
        with self.Session() as db:
            db.add(StudentGamificationProfile(user_id=1, xp_points=99999999, university_name="Test Campus"))
            db.commit()
        board = self.client.get("/api/gamification/leaderboard").json()
        self.assertEqual(board["current_user_xp"], 0)
        self.assertEqual(board["university_wars"][0]["student_count"], 1)
        self.assertEqual(board["university_wars"][0]["total_xp"], 0)

    def test_room_hides_answers_and_uses_server_receipt(self):
        self.approve(self.purchase().json()["id"])
        room = self.client.post("/api/mcq/challenge-room/create", json={"subject_id": 4}).json()
        self.assertNotIn("correct_option", room["questions"][0])
        code = room["room_code"]
        forged = self.client.post(f"/api/mcq/challenge-room/{code}/submit", json={"score": 100, "total": 1, "time_taken_seconds": 0})
        self.assertEqual(forged.status_code, 422)
        payload = {"attempt_id": room["attempt_id"], "answers": [{"mcq_id": 4, "selected_option": "B"}]}
        self.assertEqual(self.client.post("/api/mcq/submit-simulator", json=payload).status_code, 200)
        board = self.client.post(f"/api/mcq/challenge-room/{code}/submit", json={"attempt_id": room["attempt_id"], "score": 1000}).json()
        self.assertEqual(board["participants"][0]["score"], 0)

    def test_empty_duplicate_or_inaccessible_submissions_rejected(self):
        for answers in ([], [{"mcq_id": 4}, {"mcq_id": 4}], [{"mcq_id": 1}], [{"mcq_id": 4, "selected_option": "Z"}]):
            self.assertIn(self.client.post("/api/mcq/submit-simulator", json={"answers": answers}).status_code, (409, 422))

    def test_jwt_requires_expiry_and_session_claims(self):
        token = jwt.encode({"sub": "03000000001"}, settings.SECRET_KEY, algorithm="HS256")
        self.assertIsNone(decode_access_token(token))

    def test_ai_context_and_progress_enforce_published_access(self):
        self.assertEqual(self.client.post('/api/ai/explain',json={'unit_id':1,'query':'Explain'}).status_code,403)
        self.assertEqual(self.client.post('/api/ai/explain',json={'unit_id':999,'query':'Explain'}).status_code,404)
        self.assertEqual(self.client.post('/api/study/progress',json={'unit_id':1,'completed':True}).status_code,403)
        self.assertEqual(self.client.post('/api/study/progress',json={'unit_id':999,'completed':True}).status_code,404)
        self.assertEqual(self.client.post('/api/study/bookmark',json={'item_type':'unit','item_id':999}).status_code,404)
        self.assertEqual(self.client.post('/api/study/progress',json={'unit_id':4,'completed':True}).status_code,200)

    def test_legacy_scope_reconciliation_preserves_dates_and_is_immutable(self):
        with self.Session() as db:
            payment=Payment(user_id=1,track='BSN',amount_pkr=799,payment_method='JazzCash',sender_mobile='03000000001',transaction_tid='legacy-review',status='approved')
            db.add(payment);db.flush()
            starts=datetime(2026,1,1);ends=datetime(2026,6,1)
            row=Enrollment(user_id=1,track='BSN',payment_id=payment.id,starts_at=starts,expires_at=ends)
            db.add(row);db.commit();eid=row.id;pid=payment.id
        payload={'track_id':6,'level':2,'evidence':'Original receipt confirms BSN semester 2.'}
        self.assertEqual(self.client.post(f'/api/admin/enrollments/{eid}/resolve-scope',json={**payload,'track_id':7}).status_code,422)
        self.assertEqual(self.client.post(f'/api/admin/enrollments/{eid}/resolve-scope',json=payload).status_code,200)
        self.assertEqual(self.client.post(f'/api/admin/enrollments/{eid}/resolve-scope',json=payload).json()['status'],'already_resolved')
        self.assertEqual(self.client.post(f'/api/admin/enrollments/{eid}/resolve-scope',json={**payload,'level':3}).status_code,409)
        with self.Session() as db:
            row=db.get(Enrollment,eid)
            self.assertEqual((row.starts_at,row.expires_at),(starts,ends))
            self.assertEqual((row.scope_track_id,row.scope_level),(6,2))
            self.assertIn('Original receipt',db.get(Payment,pid).admin_notes)


if __name__ == "__main__":
    unittest.main()
