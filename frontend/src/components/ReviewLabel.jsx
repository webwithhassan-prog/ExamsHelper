import React from 'react';
import { Info } from 'lucide-react';

// Says how far a lesson or question has been checked. Renders nothing without a label.
const ReviewLabel = ({ label }) => (label ? (
  <p role="note" className="mt-2 flex items-start gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    <span>{label}</span>
  </p>
) : null);

export default ReviewLabel;
