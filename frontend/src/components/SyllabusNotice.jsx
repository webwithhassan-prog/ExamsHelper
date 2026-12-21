import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { catalogAPI } from '../api/client';
import { savedChoiceId } from '../utils/syllabusChoice';

/** Asks for the student's batch, or says plainly when their syllabus is not on the site. */
export default function SyllabusNotice({ trackId }) {
  const [choices, setChoices] = useState([]);
  useEffect(() => {
    let active = true;
    catalogAPI.getSyllabusChoices()
      .then(res => { if (active && Array.isArray(res?.data)) setChoices(res.data); })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (!choices.some(c => c.track_id === trackId)) return null;
  const choice = choices.find(c => c.id === savedChoiceId() && c.track_id === trackId);
  if (choice?.status === 'available') return null;

  return (
    <div role="note" className={`flex gap-3 rounded-2xl border p-4 text-sm ${choice
      ? 'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100'
      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'}`}>
      <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>
        {choice
          ? <><strong>Your syllabus is not on PrepVault yet.</strong> {choice.note} The lessons below follow a different syllabus, so check each topic with your own course outline. </>
          : <>Different batches can follow different syllabuses. </>}
        <Link to="/profile" className="font-semibold underline underline-offset-2">{choice ? 'Change my batch' : 'Choose your batch'}</Link>
      </p>
    </div>
  );
}
