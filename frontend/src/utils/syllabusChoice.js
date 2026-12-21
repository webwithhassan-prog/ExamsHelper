// The student's batch and syllabus. Only the choice ID is stored; its details always come from the API.
const CHOICE = 'prepvault_syllabus_choice';
const PRESET = 'prepvault_university_preset';
const SEMESTER = 'prepvault_active_semester';

const read = (key) => {
  try { return localStorage.getItem(key); } catch { return null; }
};

export const savedChoiceId = () => read(CHOICE);

/** Saved semester (or part) as a number, or null when the student has not chosen one. */
export const savedSemester = () => {
  const value = Number(read(SEMESTER));
  return savedChoiceId() && Number.isInteger(value) && value >= 1 && value <= 8 ? value : null;
};

export const saveChoice = (choice, semester) => {
  localStorage.setItem(CHOICE, choice.id);
  if (choice.curriculum_id) localStorage.setItem(PRESET, choice.curriculum_id);
  else localStorage.removeItem(PRESET);
  if (choice.levels) localStorage.setItem(SEMESTER, String(semester));
  else localStorage.removeItem(SEMESTER);
};
