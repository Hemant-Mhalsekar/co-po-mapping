import { useState } from 'react';
import useCourseStore from '../store/useCourseStore';
import POInputs from './POInputs';
import COInputs from './COInputs';
import PSOInputs from './PSOInputs';

// ─── Outcome Group in the summary card ───────────────────────────────────────

function OutcomeGroup({ title, accent, badge, items }) {
  const colors = {
    blue:   { header: 'bg-blue-900',   pill: 'bg-blue-100 text-blue-900',   dot: 'bg-blue-900'   },
    green:  { header: 'bg-emerald-700',pill: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-700' },
    violet: { header: 'bg-violet-700', pill: 'bg-violet-100 text-violet-800',dot: 'bg-violet-700' },
  }[accent] ?? {};

  return (
    <div className="flex-1 min-w-[220px] rounded-xl border border-gray-100 overflow-hidden shadow-sm">
      {/* Group header */}
      <div className={`${colors.header} px-4 py-3 flex items-center gap-2`}>
        <span className="text-white text-xs font-bold uppercase tracking-widest">
          {title}
        </span>
        <span className="ml-auto text-white/60 text-xs font-semibold">
          {badge}
        </span>
      </div>

      {/* Items */}
      <div className="bg-white divide-y divide-gray-50">
        {items.length > 0 ? (
          items.map((text, i) => (
            <div key={i} className="flex items-start gap-3 px-4 py-2.5">
              <span
                className={`
                  shrink-0 mt-0.5 w-5 h-5 rounded-md flex items-center
                  justify-center text-[10px] font-bold text-white ${colors.dot}
                `}
              >
                {i + 1}
              </span>
              <p className="text-sm text-gray-700 leading-snug">
                {text || <span className="italic text-gray-300">—</span>}
              </p>
            </div>
          ))
        ) : (
          <p className="px-4 py-4 text-sm text-gray-400 italic">
            None configured.
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Summary card shown after Confirm ────────────────────────────────────────

function OutcomesSummary({ poValues, coValues, psoValues, onEdit }) {
  return (
    <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-blue-900 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-blue-300 text-xs uppercase tracking-widest font-semibold">
            Step 2 — Confirmed
          </p>
          <h2 className="text-white text-lg font-bold mt-0.5">
            Outcomes Summary
          </h2>
        </div>
        <button
          id="edit-outcomes-btn"
          onClick={onEdit}
          className="
            text-xs font-semibold text-blue-200 hover:text-white
            border border-blue-400 hover:border-white
            px-3 py-1.5 rounded-lg transition
          "
        >
          ✏ Edit
        </button>
      </div>

      {/* Three-column outcome groups */}
      <div className="p-6 flex flex-col lg:flex-row gap-4">
        <OutcomeGroup
          title="Program Outcomes"
          accent="blue"
          badge={`${poValues.length} PO${poValues.length !== 1 ? 's' : ''}`}
          items={poValues}
        />
        <OutcomeGroup
          title="Course Outcomes"
          accent="green"
          badge={`${coValues.length} CO${coValues.length !== 1 ? 's' : ''}`}
          items={coValues}
        />
        {psoValues.length > 0 && (
          <OutcomeGroup
            title="Program Specific Outcomes"
            accent="violet"
            badge={`${psoValues.length} PSO${psoValues.length !== 1 ? 's' : ''}`}
            items={psoValues}
          />
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-green-50 border-t border-green-100 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
        <p className="text-xs font-medium text-green-700">
          Outcomes confirmed. Proceed to upload student data.
        </p>
      </div>
    </div>
  );
}

// ─── Main Panel ───────────────────────────────────────────────────────────────

export default function OutcomesPanel() {
  const { isFormSubmitted, poValues, coValues, psoValues, courseDetails } =
    useCourseStore();

  const [isConfirmed, setIsConfirmed] = useState(false);

  // Gate: don't show until Step 1 is done
  if (!isFormSubmitted) return null;

  // ── Post-confirm: show summary ───────────────────────────────────────────
  if (isConfirmed) {
    return (
      <OutcomesSummary
        poValues={poValues}
        coValues={coValues}
        psoValues={psoValues}
        onEdit={() => setIsConfirmed(false)}
      />
    );
  }

  // Determine if all required fields are filled (POs + COs are mandatory)
  const nPOs  = Math.max(0, parseInt(courseDetails.numberOfPOs,  10) || 0);
  const nCOs  = Math.max(0, parseInt(courseDetails.numberOfCOs,  10) || 0);
  const nPSOs = Math.max(0, parseInt(courseDetails.numberOfPSOs, 10) || 0);

  const allPOsFilled  = poValues.slice(0, nPOs).every((v) => v?.trim());
  const allCOsFilled  = coValues.slice(0, nCOs).every((v) => v?.trim());
  const allPSOsFilled = nPSOs === 0 ||
    psoValues.slice(0, nPSOs).every((v) => v?.trim());

  const canConfirm = nPOs > 0 && nCOs > 0 && allPOsFilled && allCOsFilled && allPSOsFilled;

  // ── Input form ───────────────────────────────────────────────────────────
  return (
    <div className="space-y-5">
      {/* Step label */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-900 text-white text-xs font-bold shrink-0">
          2
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-800">Enter Outcomes</h2>
          <p className="text-xs text-gray-400">
            Fill in descriptions for all POs, COs
            {nPSOs > 0 ? ', and PSOs' : ''} before confirming.
          </p>
        </div>
      </div>

      {/* The three input sections */}
      <POInputs />
      <COInputs />
      <PSOInputs />

      {/* Confirm button row */}
      <div className="flex items-center justify-between pt-1">
        {/* Validation hint */}
        {!canConfirm && (
          <p className="text-xs text-amber-600 font-medium">
            ⚠ Fill in all outcome descriptions to continue.
          </p>
        )}
        <div className="ml-auto">
          <button
            id="confirm-outcomes-btn"
            disabled={!canConfirm}
            onClick={() => setIsConfirmed(true)}
            className="
              inline-flex items-center gap-2 px-8 py-3 rounded-xl
              bg-blue-900 hover:bg-blue-800 active:bg-blue-950
              text-white text-sm font-semibold tracking-wide
              shadow-lg shadow-blue-900/30 transition-all duration-150
              disabled:opacity-40 disabled:cursor-not-allowed
            "
          >
            Confirm Outcomes
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
