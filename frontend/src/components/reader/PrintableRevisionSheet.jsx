import React from 'react';

const PrintableRevisionSheet = ({ unit, effectiveId }) => {
  return (
    <div className="hidden print-only p-8 text-black bg-white space-y-6">
      {/* Header */}
      <div className="border-b-2 border-black pb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-serif tracking-tight">
            PrepVault PK • Official Student Revision Sheet
          </h1>
          <p className="text-xs text-gray-700 font-semibold">
            {unit.subject_name} ({unit.subject_code}) • Unit {unit.unit_number}: {unit.title}
          </p>
          {unit.reference_textbook && (
            <p className="text-[11px] text-gray-600 italic">
              Reference Textbook: {unit.reference_textbook}
            </p>
          )}
        </div>
        <div className="text-right text-xs">
          <p className="font-bold font-mono">Exam Blueprint Revision</p>
          <p className="text-gray-500">{new Date().toLocaleDateString('en-GB')}</p>
        </div>
      </div>

      {/* 5 Must-Know Key Points */}
      {unit.executive_summary?.key_points && (
        <div className="space-y-2 no-break">
          <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 font-serif">
            1. 5 Golden Exam Key Points
          </h2>
          <ol className="list-decimal list-inside text-xs space-y-1.5 text-gray-900 leading-relaxed">
            {unit.executive_summary.key_points.map((pt, idx) => (
              <li key={idx}><span className="font-semibold">{pt}</span></li>
            ))}
          </ol>
        </div>
      )}

      {/* Memory Mnemonic & Core Rule */}
      {(unit.executive_summary?.mnemonic || unit.executive_summary?.core_rule_formula) && (
        <div className="grid grid-cols-2 gap-4 no-break border border-gray-300 p-3 rounded-lg bg-gray-50">
          {unit.executive_summary?.mnemonic && (
            <div>
              <h3 className="text-[11px] font-bold uppercase text-gray-700">
                {unit.executive_summary.mnemonic_title || 'Memory Mnemonic'}
              </h3>
              <p className="text-xs font-bold font-mono text-gray-900 mt-0.5">
                {unit.executive_summary.mnemonic}
              </p>
              {unit.executive_summary.mnemonic_explanation && (
                <p className="text-[10px] text-gray-600 mt-1">
                  {unit.executive_summary.mnemonic_explanation}
                </p>
              )}
            </div>
          )}
          {unit.executive_summary?.core_rule_formula && (
            <div>
              <h3 className="text-[11px] font-bold uppercase text-gray-700">
                Core Formula / Clinical Rule
              </h3>
              <p className="text-xs font-mono font-bold text-gray-900 mt-0.5">
                {unit.executive_summary.core_rule_formula}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Step-by-Step Flow Pathway */}
      {unit.executive_summary?.pathway_flow && unit.executive_summary.pathway_flow.length > 0 && (
        <div className="space-y-1.5 no-break">
          <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 font-serif">
            2. Step-by-Step Mechanism Pathway
          </h2>
          <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
            {unit.executive_summary.pathway_flow.map((step, sIdx) => (
              <React.Fragment key={sIdx}>
                <span className="px-2 py-0.5 rounded border border-gray-400 bg-gray-100 font-semibold text-gray-900">
                  {step}
                </span>
                {sIdx < unit.executive_summary.pathway_flow.length - 1 && (
                  <span className="text-gray-500 font-bold">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Notes Summary */}
      <div className="space-y-2 no-break print-page-break">
        <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 font-serif">
          3. High-Yield Academic Summary
        </h2>
        <div className="text-xs text-gray-900 leading-relaxed space-y-2">
          {unit.notes_markdown?.split('\n\n').slice(0, 6).map((para, pIdx) => (
            <p key={pIdx}>{para.replace(/[#*`_]/g, '')}</p>
          ))}
        </div>
      </div>

      {/* Sticky Notes Recorded for this Unit */}
      {(() => {
        const notes = JSON.parse(localStorage.getItem(`prepvault_sticky_notes_${effectiveId}`) || '[]');
        if (notes.length === 0) return null;
        return (
          <div className="space-y-1.5 no-break">
            <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 font-serif">
              4. Student Sticky Notes ({notes.length})
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {notes.map((n) => (
                <div key={n.id} className="p-2 border border-gray-300 rounded bg-amber-50 text-gray-900">
                  <p className="font-semibold">{n.content}</p>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Verification Sign-Off */}
      <div className="pt-4 border-t border-gray-400 flex items-center justify-between text-[10px] text-gray-600">
        <span>PrepVault PK • Original supplementary study material</span>
        <span>Personal study copy</span>
      </div>
    </div>
  );
};

export default PrintableRevisionSheet;
