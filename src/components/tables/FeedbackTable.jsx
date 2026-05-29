import { useState, useEffect, useCallback } from 'react';
import useCourseStore from '../../store/useCourseStore';
import Toast from '../Toast';
import infoIcon from '../../assets/icons8-info-24.png';

const SCORE_MAX = 10;

// ─── Main Export ──────────────────────────────────────────────────────────────

export default function FeedbackTable() {
  const { studentData, isExcelLoaded, feedbackData, setFeedbackData } =
    useCourseStore();

  // Local rows — one entry per student
  // Shape: [{ srNo, rollNo, name, feedback: string, score: string }]
  const [rows, setRows] = useState([]);

  const [toastMsg, setToastMsg] = useState('');
  const [toastKey, setToastKey] = useState(0);

  // Initialise rows whenever studentData changes (e.g. re-upload)
  useEffect(() => {
    if (!isExcelLoaded || studentData.length === 0) return;

    // Preserve existing values if feedbackData already has entries
    const existing = feedbackData.length === studentData.length ? feedbackData : [];
    setRows(
      studentData.map((s, i) => ({
        srNo:     s.srNo,
        rollNo:   s.rollNo,
        name:     s.name,
        feedback: existing[i]?.feedback ?? '',
        score:    existing[i]?.score    ?? '',
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExcelLoaded, studentData]);

  const showError = useCallback((msg) => {
    setToastMsg(msg);
    setToastKey((k) => k + 1);
  }, []);

  // Generic field updater — updates local state and syncs to Zustand
  const updateField = useCallback(
    (index, field, value) => {
      setRows((prev) => {
        const next = prev.map((row, i) =>
          i === index ? { ...row, [field]: value } : row
        );
        // Schedule Zustand sync outside the updater to avoid setState-in-render warning
        setTimeout(() => setFeedbackData(next), 0);
        return next;
      });
    },
    [setFeedbackData]
  );

  const handleFeedbackChange = (index, value) => {
    updateField(index, 'feedback', value);
  };

  const handleScoreChange = (index, raw) => {
    if (raw === '') { updateField(index, 'score', ''); return; }

    const num = Number(raw);
    if (!Number.isInteger(num) || num < 0) {
      showError(`Score must be a whole number between 0 and ${SCORE_MAX}.`);
      return;
    }
    if (num > SCORE_MAX) {
      showError(`Maximum score is ${SCORE_MAX}.`);
      updateField(index, 'score', String(SCORE_MAX));
      return;
    }
    updateField(index, 'score', raw);
  };

  // ── Stats ─────────────────────────────────────────────────────────────────
  const filledScores = rows.filter((r) => r.score !== '').map((r) => Number(r.score));
  const avgScore     = filledScores.length
    ? (filledScores.reduce((a, b) => a + b, 0) / filledScores.length).toFixed(2)
    : '—';
  const filledFeedback = rows.filter((r) => r.feedback.trim()).length;

  // Gate after all hooks
  if (!isExcelLoaded) return null;

  return (
    <>
      {toastMsg && (
        <Toast key={toastKey} message={toastMsg} onDismiss={() => setToastMsg('')} />
      )}

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">

        {/* ── Card header ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="w-1 h-5 rounded-full bg-teal-700 shrink-0" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-teal-700 uppercase tracking-widest">
              Student Feedback
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Record qualitative remarks and a numeric score (0–{SCORE_MAX}) for each student.
            </p>
          </div>
          <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
        </div>

        {/* ── Stat chips ──────────────────────────────────────────────── */}
        <div className="px-6 py-3 flex flex-wrap gap-3 border-b border-gray-100 bg-white">
          {[
            { label: 'Students',        value: rows.length       },
            { label: 'Feedback filled', value: filledFeedback    },
            { label: 'Scores entered',  value: filledScores.length },
            { label: 'Average score',   value: avgScore          },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-100"
            >
              <span className="text-xs text-gray-400">{label}</span>
              <span className="text-sm font-bold text-teal-700">{value}</span>
            </div>
          ))}
        </div>

        {/* ── Table ───────────────────────────────────────────────────── */}
        <div className="p-6">
          <div className="rounded-xl border border-gray-100 overflow-hidden shadow-sm">

            {/* Table sub-header */}
            <div className="flex items-center justify-between px-5 py-3 bg-teal-700">
              <h3 className="text-sm font-bold text-white tracking-wide">
                Feedback Entry — All Students
              </h3>
              <span className="text-xs text-teal-200 font-semibold">
                Score out of {SCORE_MAX}
              </span>
            </div>

            {/* Scrollable table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-max">

                {/* Column headers */}
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap w-12">
                      Sr.
                    </th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">
                      Roll No
                    </th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[160px]">
                      Name
                    </th>
                    <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[280px]">
                      Qualitative Feedback
                    </th>
                    <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap w-28">
                      Score
                      <span className="block text-[10px] font-normal text-gray-400 normal-case">
                        0 – {SCORE_MAX}
                      </span>
                    </th>
                  </tr>
                </thead>

                {/* Student rows */}
                <tbody className="divide-y divide-gray-50">
                  {rows.map((row, i) => {
                    const scoreNum    = row.score !== '' ? Number(row.score) : null;
                    const scoreInvalid =
                      row.score !== '' &&
                      (!Number.isInteger(Number(row.score)) ||
                        Number(row.score) < 0 ||
                        Number(row.score) > SCORE_MAX);

                    // Colour-code score badge
                    const scoreBadge =
                      scoreNum === null ? 'text-gray-300' :
                      scoreNum >= 8     ? 'text-green-700 font-bold' :
                      scoreNum >= 5     ? 'text-amber-600 font-semibold' :
                                          'text-red-500 font-semibold';

                    return (
                      <tr
                        key={i}
                        className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}
                      >
                        {/* Sr. No */}
                        <td className="px-3 py-2 text-gray-400 text-xs tabular-nums">
                          {row.srNo}
                        </td>

                        {/* Roll No */}
                        <td className="px-3 py-2 font-mono text-xs text-gray-600 whitespace-nowrap">
                          {row.rollNo}
                        </td>

                        {/* Name */}
                        <td className="px-3 py-2 text-gray-800 font-medium whitespace-nowrap">
                          {row.name}
                        </td>

                        {/* Qualitative feedback */}
                        <td className="px-2 py-1.5">
                          <input
                            id={`feedback-text-${i}`}
                            type="text"
                            placeholder="Enter remarks…"
                            value={row.feedback}
                            onChange={(e) => handleFeedbackChange(i, e.target.value)}
                            className="
                              w-full px-3 py-1.5 text-sm border border-gray-200 rounded-lg
                              bg-white text-gray-800 placeholder:text-gray-300
                              hover:border-teal-300
                              focus:outline-none focus:ring-2 focus:ring-teal-600/25
                              focus:border-teal-600 transition
                            "
                          />
                        </td>

                        {/* Numeric score */}
                        <td className="px-2 py-1.5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <input
                              id={`feedback-score-${i}`}
                              type="number"
                              min={0}
                              max={SCORE_MAX}
                              step={1}
                              placeholder="—"
                              value={row.score}
                              onChange={(e) => handleScoreChange(i, e.target.value)}
                              className={`
                                w-16 text-center text-sm px-1 py-1.5 rounded-lg border transition
                                focus:outline-none focus:ring-2
                                [appearance:textfield]
                                [&::-webkit-outer-spin-button]:appearance-none
                                [&::-webkit-inner-spin-button]:appearance-none
                                ${scoreInvalid
                                  ? 'border-red-400 bg-red-50 text-red-700 focus:ring-red-300'
                                  : 'border-gray-200 bg-white hover:border-teal-300 focus:ring-teal-600/25 focus:border-teal-600'}
                              `}
                            />
                            {/* Colour-coded score label */}
                            {scoreNum !== null && !scoreInvalid && (
                              <span className={`text-xs tabular-nums ${scoreBadge}`}>
                                /{SCORE_MAX}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                {/* Summary footer */}
                <tfoot>
                  <tr className="bg-teal-900 border-t-2 border-teal-700">
                    <td
                      colSpan={3}
                      className="px-3 py-3 text-xs font-bold text-teal-200 uppercase tracking-widest"
                    >
                      Summary
                    </td>
                    <td className="px-3 py-3 text-xs text-teal-300">
                      <span className="font-semibold text-white">{filledFeedback}</span>
                      {' '}of {rows.length} feedback entries filled
                    </td>
                    <td className="px-3 py-3 text-center">
                      <div className="text-sm font-bold text-white tabular-nums">
                        {avgScore}
                      </div>
                      <div className="text-[11px] text-teal-300 mt-0.5">avg score</div>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Legend / hint strip */}
            <div className="px-5 py-2 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center gap-4 text-xs text-gray-500">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                Score ≥ 8 — Excellent
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                Score 5–7 — Satisfactory
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
                Score &lt; 5 — Needs Improvement
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
