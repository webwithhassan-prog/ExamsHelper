"""
PrepVault PK Seeding Engine: Deep Units & 400+ Explained MCQs
Populates all 8 syllabus units for BSN Semester 1 "Anatomy & Physiology I" (ANAT-101)
and all 8 syllabus units for BS CS Semester 1 "Digital Logic Design" (CS-102),
plus MDCAT Biology.
"""

import json
from sqlalchemy.orm import Session
from app.models import Subject, StudyUnit, MCQQuestion

from app.seeds.anat_units_1_4 import ANAT_UNITS_1_4
from app.seeds.anat_units_5_8 import ANAT_UNITS_5_8
from app.seeds.dld_units_1_4 import DLD_UNITS_1_4
from app.seeds.dld_units_5_8 import DLD_UNITS_5_8

ALL_ANAT_UNITS = ANAT_UNITS_1_4 + ANAT_UNITS_5_8
ALL_DLD_UNITS = DLD_UNITS_1_4 + DLD_UNITS_5_8

def seed_deep_units_and_mcqs(db: Session):
    print("[Seed 5/5] Seeding Exhaustive Multi-Unit Chapters, 4-Tab Content, Flashcards & MCQs...")

    def get_sub(code):
        return db.query(Subject).filter(Subject.code == code).first()

    # -------------------------------------------------------------
    # 1. BSN: Anatomy & Physiology I (ANAT-101) - 8 Full Units + 200 MCQs
    # -------------------------------------------------------------
    anat_sub = get_sub("ANAT-101")
    if anat_sub:
        print(f"  -> Seeding {len(ALL_ANAT_UNITS)} units for Anatomy & Physiology I ({anat_sub.code})...")
        # Clear existing units and MCQs for ANAT-101 to ensure idempotent seeding
        db.query(MCQQuestion).filter(MCQQuestion.subject_id == anat_sub.id).delete()
        db.query(StudyUnit).filter(StudyUnit.subject_id == anat_sub.id).delete()
        db.flush()

        for u in ALL_ANAT_UNITS:
            unit_obj = StudyUnit(
                subject_id=anat_sub.id,
                unit_number=u["unit_number"],
                title=u["title"],
                estimated_read_time=u.get("estimated_read_time", "30 mins"),
                exam_frequency_tag=u.get("exam_frequency_tag", "Repeated in UHS & Dow Annuals"),
                is_high_yield=u.get("is_high_yield", True),
                is_free_preview=u.get("is_free_preview", False),
                notes_markdown=u["notes_markdown"],
                past_papers_markdown=u["past_papers_markdown"],
                cheat_sheet_markdown=u["cheat_sheet_markdown"],
                viva_flashcards_json=json.dumps(u["flashcards"])
            )
            db.add(unit_obj)
            db.flush()

            for mcq in u["mcqs"]:
                mcq_obj = MCQQuestion(
                    subject_id=anat_sub.id,
                    unit_id=unit_obj.id,
                    stem=mcq["stem"],
                    option_a=mcq["option_a"],
                    option_b=mcq["option_b"],
                    option_c=mcq["option_c"],
                    option_d=mcq["option_d"],
                    correct_option=mcq["correct_option"],
                    explanation=mcq["explanation"],
                    past_paper_ref=mcq.get("past_paper_ref", "UHS Past Exam"),
                    difficulty=mcq.get("difficulty", "Medium"),
                    is_high_yield=mcq.get("is_high_yield", True)
                )
                db.add(mcq_obj)
        db.flush()
        print(f"  [OK] Seeded {len(ALL_ANAT_UNITS)} units and {sum(len(u['mcqs']) for u in ALL_ANAT_UNITS)} MCQs for {anat_sub.code}")

    # -------------------------------------------------------------
    # 2. BS CS: Digital Logic Design (CS-102) - 8 Full Units + 200 MCQs
    # -------------------------------------------------------------
    dld_sub = get_sub("CS-102")
    if dld_sub:
        print(f"  -> Seeding {len(ALL_DLD_UNITS)} units for Digital Logic Design ({dld_sub.code})...")
        # Clear existing units and MCQs for CS-102 to ensure idempotent seeding
        db.query(MCQQuestion).filter(MCQQuestion.subject_id == dld_sub.id).delete()
        db.query(StudyUnit).filter(StudyUnit.subject_id == dld_sub.id).delete()
        db.flush()

        for u in ALL_DLD_UNITS:
            unit_obj = StudyUnit(
                subject_id=dld_sub.id,
                unit_number=u["unit_number"],
                title=u["title"],
                estimated_read_time=u.get("estimated_read_time", "30 mins"),
                exam_frequency_tag=u.get("exam_frequency_tag", "Repeated in PU, FAST & NUST Exams"),
                is_high_yield=u.get("is_high_yield", True),
                is_free_preview=u.get("is_free_preview", False),
                notes_markdown=u["notes_markdown"],
                past_papers_markdown=u["past_papers_markdown"],
                cheat_sheet_markdown=u["cheat_sheet_markdown"],
                viva_flashcards_json=json.dumps(u["flashcards"])
            )
            db.add(unit_obj)
            db.flush()

            for mcq in u["mcqs"]:
                mcq_obj = MCQQuestion(
                    subject_id=dld_sub.id,
                    unit_id=unit_obj.id,
                    stem=mcq["stem"],
                    option_a=mcq["option_a"],
                    option_b=mcq["option_b"],
                    option_c=mcq["option_c"],
                    option_d=mcq["option_d"],
                    correct_option=mcq["correct_option"],
                    explanation=mcq["explanation"],
                    past_paper_ref=mcq.get("past_paper_ref", "PU / FAST Exam"),
                    difficulty=mcq.get("difficulty", "Medium"),
                    is_high_yield=mcq.get("is_high_yield", True)
                )
                db.add(mcq_obj)
        db.flush()
        print(f"  [OK] Seeded {len(ALL_DLD_UNITS)} units and {sum(len(u['mcqs']) for u in ALL_DLD_UNITS)} MCQs for {dld_sub.code}")

    # -------------------------------------------------------------
    # 3. MDCAT Biology (MDCAT-BIO)
    # -------------------------------------------------------------
    mdcat_sub = get_sub("MDCAT-BIO")
    if mdcat_sub:
        mdcat_existing = db.query(StudyUnit).filter(StudyUnit.subject_id == mdcat_sub.id).first()
        if not mdcat_existing:
            mdcat_u1 = StudyUnit(
                subject_id=mdcat_sub.id,
                unit_number=1,
                title="Cell Biology, Organelles & Endomembrane System",
                estimated_read_time="35 mins",
                exam_frequency_tag="Repeated 8x in UHS & PMDC MDCAT",
                is_high_yield=True,
                is_free_preview=True,
                notes_markdown="""# MDCAT Biology Unit 1: Cell Structure & Functions

> **PMDC Examination Weightage**: Cell Biology contributes 10-14 direct MCQs in the National MDCAT annually.

---

### 1. Fluid Mosaic Model & Membrane Permeability
* Proposed by **Singer and Nicolson (1972)**.
* Polar hydrophilic heads face extracellular and cytosolic water; nonpolar hydrophobic fatty acid chains point inward.
* Fluidity is regulated by **Cholesterol** (acts as fluidity buffer).
* Small nonpolar molecules ($O_2, CO_2$) pass freely; large hydrophilic glucose and charged ions require carrier/channel proteins.

---

### 2. Organelles & Comparative Cytology
* **Ribosomes**: 70S in Prokaryotes ($50S + 30S$), 80S in Eukaryotes ($60S + 40S$). Assembled in the nucleolus.
* **Peroxisomes**: Contain Catalase enzyme; break down toxic $H_2O_2$ into $H_2O$ and $O_2$.
* **Glyoxysomes**: Found in plant seeds; convert stored fatty acids to carbohydrates via glyoxylate cycle.
""",
                past_papers_markdown="""# Solved MDCAT Past Questions (PMDC / UHS)

* **[UHS MDCAT 2023]**: The site of rRNA synthesis and ribosome subunit assembly is:
  - **Answer**: Nucleolus.
* **[SZABMU MDCAT 2022]**: Which organelle is responsible for detoxifying hydrogen peroxide in human hepatocytes?
  - **Answer**: Peroxisome.
* **[NUMS 2021]**: The carbohydrate moiety of glycolipids and glycoproteins is always oriented towards:
  - **Answer**: The extracellular surface (forms the glycocalyx).
""",
                cheat_sheet_markdown="""# MDCAT Cell Biology Cheat Sheet

* **Prokaryotic Ribosome**: 70S ($50S + 30S$).
* **Eukaryotic Ribosome**: 80S ($60S + 40S$).
* **Mitochondrial DNA**: Circular, double-stranded, maternally inherited, encodes 13 proteins.
* **Cristae**: Folds of mitochondrial inner membrane; site of ETC complexes I-IV.
* **Lysosomal pH**: ~4.8 to 5.0 (maintained by vacuolar $H^+$ ATPase pump).
""",
                viva_flashcards_json=json.dumps([
                    {"q": "What is the Svedberg unit (S) a measure of?", "a": "Sedimentation rate in an ultracentrifuge, dependent on molecular size, mass, and shape."},
                    {"q": "Which organelle synthesizes steroid hormones like testosterone and estrogen?", "a": "Smooth Endoplasmic Reticulum (SER)."},
                    {"q": "What is the function of the Glycocalyx?", "a": "Cell-cell recognition, adhesion, and immunological receptor marking on the outer plasma membrane."},
                    {"q": "What are Cristae in mitochondria?", "a": "Infoldings of the inner membrane that vastly increase surface area for ATP Synthase complexes."}
                ])
            )
            db.add(mdcat_u1)
            db.flush()

            mdcat_mcqs = [
                MCQQuestion(
                    subject_id=mdcat_sub.id,
                    unit_id=mdcat_u1.id,
                    stem="According to the Fluid Mosaic Model of cell membranes, cholesterol functions primarily as:",
                    option_a="An enzyme facilitating ATP hydrolysis",
                    option_b="A structural buffer regulating lipid bilayer fluidity at varying temperatures",
                    option_c="A carrier protein for hydrophilic cations",
                    option_d="A cell-surface carbohydrate receptor",
                    correct_option="B",
                    explanation="Cholesterol prevents membrane phospholipids from packing tightly at cold temperatures and restricts excessive lipid movement at high temperatures, serving as a bidirectional fluidity buffer.",
                    past_paper_ref="UHS MDCAT 2023",
                    difficulty="Medium",
                    is_high_yield=True
                ),
                MCQQuestion(
                    subject_id=mdcat_sub.id,
                    unit_id=mdcat_u1.id,
                    stem="Which eukaryotic organelle contains its own circular DNA and 70S ribosomes, supporting the endosymbiotic theory?",
                    option_a="Golgi apparatus",
                    option_b="Peroxisome",
                    option_c="Mitochondria",
                    option_d="Centrosome",
                    correct_option="C",
                    explanation="Mitochondria (and plant chloroplasts) possess circular double-stranded DNA, replicate independently by binary fission, and contain bacterial-sized 70S ribosomes.",
                    past_paper_ref="SZABMU MDCAT 2022",
                    difficulty="Easy",
                    is_high_yield=True
                )
            ]
            db.add_all(mdcat_mcqs)

    db.commit()
    print("[OK] Multi-Unit Study Material, Viva Flashcards & MCQs seeded successfully.")
