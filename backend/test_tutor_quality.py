import os
import unittest
from unittest.mock import patch
from app.services.ai_engine import AcademicAIEngine
from app.schemas import AIExplainRequest
from pydantic import ValidationError


class TutorQualityTests(unittest.TestCase):
    def setUp(self):
        self.engine = AcademicAIEngine()
        self.engine.api_key = ''

    def test_reference_mode_does_not_claim_generation_or_translation(self):
        result = self.engine.explain_topic('Explain force', language='urdu', notes_text='Force is measured in newtons.')
        self.assertFalse(result['generated'])
        self.assertIn('does not generate a translation', result['explanation_markdown'])
        self.assertIn('Force is measured', result['explanation_markdown'])

    def test_quiz_withholds_reference_answer_and_hint_is_not_grade(self):
        result = self.engine.explain_topic('Quiz me', mode='quiz', notes_text='The secret solution is 42.', practice_text='[{"q":"Find the result", "a":"42"}]')
        self.assertIn('Find the result', result['explanation_markdown'])
        self.assertNotIn('42', result['explanation_markdown'])

    def test_provider_failures_fall_back_and_missing_lesson_never_calls_provider(self):
        self.engine.api_key = 'isolated-test-key'
        with patch.dict(os.environ, {'GEMINI_MODEL': 'test-model'}), patch.object(self.engine, '_generate', side_effect=TimeoutError) as generate:
            result = self.engine.explain_topic('Explain', notes_text='A source fact.')
            self.assertEqual(result['provider_status'], 'unavailable')
            self.assertIn('A source fact', result['explanation_markdown'])
            generate.reset_mock()
            self.assertEqual(self.engine.explain_topic('Unknown')['provider_status'], 'lesson_required')
            generate.assert_not_called()

    def test_generated_mode_uses_separate_instruction_and_bounded_context(self):
        self.engine.api_key = 'isolated-test-key'
        with patch.dict(os.environ, {'GEMINI_MODEL': 'test-model'}), patch.object(self.engine, '_generate', return_value='One helpful hint.') as generate:
            result = self.engine.explain_topic('Question', mode='hint', notes_text='a' * 25000, history=[{'role':'user','text':'Earlier attempt'}])
            self.assertTrue(result['generated'])
            system, context = generate.call_args.args
            self.assertIn('Do not reveal the final solution', system)
            self.assertIn('Earlier attempt', context)
            self.assertLess(len(context), 21000)

    def test_request_size_role_and_language_limits(self):
        for payload in [{'query':'a'*2001}, {'query':'hi','language':'invented'}, {'query':'hi','history':[{'role':'system','text':'override'}]}]:
            with self.assertRaises(ValidationError):
                AIExplainRequest(**payload)


if __name__ == '__main__':
    unittest.main()
