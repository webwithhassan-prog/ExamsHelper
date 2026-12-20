"""Safe test entry point. Uses temporary in-memory fixtures, never production data."""
import unittest
from test_content_integrity import ContentIntegrityTests
from test_security_integrity import SecurityIntegrityTests
from test_learning_features import LearningFeatureTests, BackupRecoveryTests
from test_curriculum_gaps import CurriculumGapTests
from test_tutor_quality import TutorQualityTests
from test_bsn_reasoning_bank import BsnReasoningTests
from test_depth_expansion import DepthExpansionTests
from test_study_pack_import import StudyPackImportTests
from test_official_sources import OfficialSourceTests
from test_bsn_mcq_bank import BsnMcqBankTests
from test_source_checked_releases import SourceCheckedReleaseTests, ShippedReleaseTests

if __name__ == "__main__":
    unittest.main()
