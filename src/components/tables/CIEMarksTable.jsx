import { useState, useMemo, useEffect, useCallback } from 'react';
import useCourseStore from '../../store/useCourseStore';
import Toast from '../Toast';
import infoIcon from '../../assets/icons8-info-24.png';

// ─── Pure stats computation (runs outside React render cycle) ────────────────

/**
 * Given a flat marks object { 's{si}_co{ci}': valueString },
 * compute row totals, column averages, and threshold flags.
 */
function computeStats(marksObj, nStudents, nCOs, maxMarks, threshold) {
  const getNum = (si, ci) => {
    const v = marksObj[`s${si}_co${ci}`];
    return v === '' || v === undefined ? 0 : parseFloat(v) || 0;
  };

  // Row totals: sum across all COs per student
  const rowTotals = Array.from({ length: nStudents }, (_, si) => {
    let sum = 0;
    for (let ci = 0; ci < nCOs; ci++) sum += getNum(si, ci);
    return sum;
  });

  // Column averages: mean across all students per CO
  const colAverages = Array.from({ length: nCOs }, (_, ci) => {
    if (nStudents === 0) return 0;
    let sum = 0;
    for (let si = 0; si < nStudents; si++) sum += getNum(si, ci);
    return sum / nStudents;
  });

  // Flag each column: is its average-as-percentage >= threshold?
  const colAbove = colAverages.map(
    (avg) => maxMarks > 0 ? (avg / maxMarks) * 100 >= threshold : false
  );

  return {
    rowTotals,
    colAverages,
    colAbove,
    aboveCount: colAbove.filter(Boolean).length,
  };
}

// ─── Single editable marks cell ───────────────────────────────────────────────

function MarkCell({ value, maxMarks, onValidChange, onError }) {
  // Tracks raw string while typing; only commits on valid input
  const [draft, setDraft] = useState(value ?? '');

  // Sync if parent resets the value externally
  useEffect(() => { setDraft(value ?? ''); }, [value]);

  const validate = (raw) => {
    if (raw === '') return { ok: true, coerced: '' };
    const num = Number(raw);
    if (!Number.isInteger(num) || num < 0) {
      return { ok: false, msg: `Enter a whole number between 0 and ${maxMarks}.` };
    }
    if (num > maxMarks) {
      return { ok: false, msg: `Maximum allowed is ${maxMarks}.`, coerced: String(maxMarks) };
    }
    return { ok: true, coerced: raw };
  };

  const handleChange = (e) => {
    const raw = e.target.value;
    setDraft(raw);
    const result = validate(raw);
    if (!result.ok) {
      onError(result.msg);
      if (result.coerced !== undefined) {
        setDraft(result.coerced);
        onValidChange(result.coerced);
      }
    } else {
      onValidChange(result.coerced);
    }
  };

  const isInvalid =
    draft !== '' &&
    (!Number.isInteger(Number(draft)) ||
      Number(draft) < 0 ||
      Number(draft) > maxMarks);

  return (
    <input
      type="number"
      min={0}
      max={maxMarks}
      step={1}
      value={draft}
      onChange={handleChange}
      className={`
        w-16 text-center text-sm px-1 py-1.5 rounded-lg border transition
        focus:outline-none focus:ring-2
        [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none
        [&::-webkit-inner-spin-button]:appearance-none
        ${isInvalid
          ? 'border-red-400 bg-red-50 text-red-700 focus:ring-red-300'
          : 'border-gray-200 bg-white text-gray-800 hover:border-blue-300 focus:ring-blue-900/25 focus:border-blue-900'}
      `}
    />
  );
}

// ─── Single table (Table 1 or Table 2) ───────────────────────────────────────

function SingleCIETable({
  label,
  tableId,
  marksObj,
  onMarkChange,
  onError,
  stats,
  nCOs,
  maxMarks,
  threshold,
  studentData,
}) {
  const { rowTotals, colAverages, colAbove, aboveCount } = stats;
  const maxTotal = maxMarks * nCOs;
  const coLabels = Array.from({ length: nCOs }, (_, i) => `CO${i + 1}`);

  return (
    <div className="rounded-xl border border-gray-100 overflow-hidden shadow-sm">

      {/* Table header bar */}
      <div className="flex items-center justify-between px-5 py-3 bg-blue-900">
        <h3 className="text-sm font-bold text-white tracking-wide">{label}</h3>
        <div className="flex items-center gap-2">
          <span
            className={`
              px-2.5 py-0.5 rounded-full text-xs font-bold
              ${aboveCount === nCOs
                ? 'bg-green-400 text-green-900'
                : aboveCount > 0
                  ? 'bg-amber-300 text-amber-900'
                  : 'bg-blue-700 text-blue-100'}
            `}
          >
            {aboveCount}/{nCOs} COs ≥ {threshold}%
          </span>
        </div>
      </div>

      {/* Scrollable table wrapper */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse min-w-max">

          {/* ── Column headers ── */}
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {/* Frozen info columns */}
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">
                Sr.
              </th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">
                Roll No
              </th>
              <th className="px-3 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[160px]">
                Name
              </th>

              {/* CO columns */}
              {coLabels.map((co, ci) => (
                <th
                  key={ci}
                  className={`
                    px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide whitespace-nowrap
                    ${colAbove[ci] ? 'text-green-800 bg-green-50' : 'text-gray-500'}
                  `}
                >
                  {co}
                  <span className="block text-[10px] font-normal text-gray-400 normal-case">
                    /{maxMarks}
                  </span>
                </th>
              ))}

              {/* Summary columns */}
              <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap border-l border-gray-200">
                Total
                <span className="block text-[10px] font-normal text-gray-400 normal-case">
                  /{maxTotal}
                </span>
              </th>
              <th className="px-3 py-2.5 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">
                %
              </th>
            </tr>
          </thead>

          {/* ── Student rows ── */}
          <tbody className="divide-y divide-gray-50">
            {studentData.map((student, si) => {
              const total  = rowTotals[si] ?? 0;
              const pct    = maxTotal > 0 ? (total / maxTotal) * 100 : 0;
              const hasAny = total > 0;

              return (
                <tr
                  key={si}
                  className={si % 2 === 0 ? 'bg-white' : 'bg-gray-50/40'}
                >
                  <td className="px-3 py-2 text-gray-400 text-xs tabular-nums">
                    {student.srNo}
                  </td>
                  <td className="px-3 py-2 font-mono text-xs text-gray-600 whitespace-nowrap">
                    {student.rollNo}
                  </td>
                  <td className="px-3 py-2 text-gray-800 font-medium whitespace-nowrap">
                    {student.name}
                  </td>

                  {/* CO mark inputs */}
                  {coLabels.map((_, ci) => (
                    <td
                      key={ci}
                      className={`px-2 py-1.5 text-center transition-colors ${
                        colAbove[ci] ? 'bg-green-50/60' : ''
                      }`}
                    >
                      <MarkCell
                        value={marksObj[`s${si}_co${ci}`] ?? ''}
                        maxMarks={maxMarks}
                        onValidChange={(v) => onMarkChange(si, ci, v)}
                        onError={onError}
                      />
                    </td>
                  ))}

                  {/* Row total */}
                  <td className="px-3 py-2 text-center font-semibold text-gray-700 tabular-nums border-l border-gray-100">
                    {hasAny ? total : '—'}
                  </td>

                  {/* Row percentage */}
                  <td className={`px-3 py-2 text-center font-semibold tabular-nums ${
                    hasAny
                      ? pct >= threshold
                        ? 'text-green-700'
                        : 'text-orange-500'
                      : 'text-gray-300'
                  }`}>
                    {hasAny ? `${pct.toFixed(1)}%` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>

          {/* ── Average footer row ── */}
          <tfoot>
            <tr className="bg-blue-950 border-t-2 border-blue-900">
              <td
                colSpan={3}
                className="px-3 py-3 text-xs font-bold text-blue-200 uppercase tracking-widest"
              >
                Column Average
              </td>

              {colAverages.map((avg, ci) => {
                const avgPct = maxMarks > 0 ? (avg / maxMarks) * 100 : 0;
                return (
                  <td
                    key={ci}
                    className={`
                      px-3 py-3 text-center font-bold tabular-nums
                      ${colAbove[ci]
                        ? 'text-green-300 bg-green-900/30'
                        : 'text-blue-200'}
                    `}
                  >
                    <div className="text-sm">{avg.toFixed(1)}</div>
                    <div className={`text-[11px] font-semibold mt-0.5 ${
                      colAbove[ci] ? 'text-green-400' : 'text-blue-400'
                    }`}>
                      {avgPct.toFixed(1)}%
                      {colAbove[ci] && <span className="ml-1">✓</span>}
                    </div>
                  </td>
                );
              })}

              {/* Empty cells for Total + % columns */}
              <td colSpan={2} className="border-l border-blue-900/50" />
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Legend strip */}
      <div className="px-5 py-2 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-green-100 border border-green-300 inline-block" />
          Column avg ≥ {threshold}% (attained)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-white border border-gray-200 inline-block" />
          Below threshold
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-red-50 border border-red-300 inline-block" />
          Invalid input
        </span>
        <span className="ml-auto text-gray-400">
          Max per cell: {maxMarks} · Max total: {maxTotal}
        </span>
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export default function CIEMarksTable() {
  const {
    courseDetails,
    studentData,
    isExcelLoaded,
    setMarksData,
  } = useCourseStore();

  // ── Local marks state: two flat objects keyed by `s{si}_co{ci}` ──────────
  const [marks, setMarks] = useState({ cie1: {}, cie2: {} });

  // ── Toast state ───────────────────────────────────────────────────────────
  const [toastMsg, setToastMsg] = useState('');
  const [toastKey, setToastKey] = useState(0);

  // ── Derived config from Zustand courseDetails ─────────────────────────────
  const nCOs      = Math.max(0, parseInt(courseDetails.numberOfCOs, 10) || 0);
  const maxMarks  = Math.max(1, parseInt(courseDetails.seeMarks,    10) || 100);
  const threshold = parseFloat(courseDetails.coThreshold) || 60;
  const nStudents = studentData.length;

  // ── Error handler ─────────────────────────────────────────────────────────
  const showError = useCallback((msg) => {
    setToastMsg(msg);
    setToastKey((k) => k + 1);
  }, []);

  // ── Mark change handler (stable reference per table) ─────────────────────
  const makeMarkHandler = useCallback(
    (tableKey) => (si, ci, value) => {
      setMarks((prev) => ({
        ...prev,
        [tableKey]: {
          ...prev[tableKey],
          [`s${si}_co${ci}`]: value,
        },
      }));
    },
    []
  );

  // ── Memoised stats — only recalculate when that table's marks change ──────
  const cie1Stats = useMemo(
    () => computeStats(marks.cie1, nStudents, nCOs, maxMarks, threshold),
    [marks.cie1, nStudents, nCOs, maxMarks, threshold]
  );

  const cie2Stats = useMemo(
    () => computeStats(marks.cie2, nStudents, nCOs, maxMarks, threshold),
    [marks.cie2, nStudents, nCOs, maxMarks, threshold]
  );

  // ── Sync summary metrics to Zustand whenever stats change ────────────────
  useEffect(() => {
    if (!isExcelLoaded) return;
    setMarksData({
      cie1Marks:            marks.cie1,
      cie2Marks:            marks.cie2,
      cie1ColAverages:      cie1Stats.colAverages,
      cie2ColAverages:      cie2Stats.colAverages,
      cie1AboveThreshold:   cie1Stats.aboveCount,
      cie2AboveThreshold:   cie2Stats.aboveCount,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExcelLoaded, cie1Stats, cie2Stats]);

  // ── All hooks done — safe to gate render ─────────────────────────────────
  if (!isExcelLoaded) return null;

  // Stable handlers (created once per table key)
  const handleCIE1 = makeMarkHandler('cie1');
  const handleCIE2 = makeMarkHandler('cie2');

  return (
    <>
      {/* Toast — remounts on each new error via key prop */}
      {toastMsg && (
        <Toast
          key={toastKey}
          message={toastMsg}
          onDismiss={() => setToastMsg('')}
        />
      )}

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">

        {/* Card header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="w-1 h-5 rounded-full bg-blue-900 shrink-0" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-blue-900 uppercase tracking-widest">
              CIE Marks Entry
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Enter marks per student per CO for both CIE tests.
              Columns whose average meets the attainment threshold are highlighted green.
            </p>
          </div>
          <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
        </div>

        {/* Stat chips */}
        <div className="px-6 py-3 flex flex-wrap gap-3 border-b border-gray-100 bg-white">
          {[
            { label: 'Students',  value: nStudents },
            { label: 'COs',       value: nCOs      },
            { label: 'Max / CO',  value: maxMarks   },
            { label: 'Threshold', value: `${threshold}%` },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-100"
            >
              <span className="text-xs text-gray-400">{label}</span>
              <span className="text-sm font-bold text-blue-900">{value}</span>
            </div>
          ))}
        </div>

        {/* Tables */}
        <div className="p-6 space-y-8">
          <SingleCIETable
            label="Table 1 — CIE Test 1"
            tableId="cie1"
            marksObj={marks.cie1}
            onMarkChange={handleCIE1}
            onError={showError}
            stats={cie1Stats}
            nCOs={nCOs}
            maxMarks={maxMarks}
            threshold={threshold}
            studentData={studentData}
          />

          <SingleCIETable
            label="Table 2 — CIE Test 2"
            tableId="cie2"
            marksObj={marks.cie2}
            onMarkChange={handleCIE2}
            onError={showError}
            stats={cie2Stats}
            nCOs={nCOs}
            maxMarks={maxMarks}
            threshold={threshold}
            studentData={studentData}
          />
        </div>
      </div>
    </>
  );
}
