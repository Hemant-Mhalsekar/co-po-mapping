import { useState, useMemo, useEffect } from 'react';
import useCourseStore from '../../store/useCourseStore';
import infoIcon from '../../assets/icons8-info-24.png';

// ─── Pure computation helpers ─────────────────────────────────────────────────

/** Get a numeric value from a flat marks object keyed `s{si}_co{ci}` */
function getNum(marksObj, si, ci) {
  if (!marksObj) return 0;
  const v = marksObj[`s${si}_co${ci}`];
  return v === '' || v === undefined ? 0 : parseFloat(v) || 0;
}

/** Arithmetic mean of one CO column across all students */
function getColAvg(marksObj, nStudents, ci) {
  if (!marksObj || nStudents === 0) return 0;
  let sum = 0;
  for (let si = 0; si < nStudents; si++) sum += getNum(marksObj, si, ci);
  return sum / nStudents;
}

/**
 * Level of attainment based on the percentage of students who cleared threshold.
 * L1: < 40%, L2: 40–60%, L3: > 60%
 */
function getLevel(pctAbove) {
  if (pctAbove > 60) return 3;
  if (pctAbove >= 40) return 2;
  return 1;
}

// ─── Shared sub-components ────────────────────────────────────────────────────

/** Coloured circular badge for attainment levels 1, 2, 3 */
function LevelBadge({ level }) {
  const cls = {
    1: 'bg-red-100 text-red-700 ring-red-300',
    2: 'bg-amber-100 text-amber-700 ring-amber-300',
    3: 'bg-green-100 text-green-700 ring-green-400',
  }[level] ?? 'bg-gray-100 text-gray-400 ring-gray-200';

  return (
    <span
      className={`
        inline-flex items-center justify-center
        w-8 h-8 rounded-full ring-2 text-sm font-bold
        ${cls}
      `}
    >
      {level ?? '—'}
    </span>
  );
}

/** Attainment score display (coloured by value) */
function AttainScore({ value }) {
  if (!value) return <span className="text-gray-300 text-sm">—</span>;
  const cls =
    value >= 2.5 ? 'text-green-700' :
    value >= 1.5 ? 'text-amber-600' :
                   'text-red-600';
  return (
    <span className={`text-sm font-bold tabular-nums ${cls}`}>
      {value.toFixed(2)}
    </span>
  );
}

/** Dropdown cell for CO-PO mapping (values: '', '1', '2', '3') */
function MappingCell({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="
        w-14 text-center text-sm py-1.5 px-1 rounded-lg border border-gray-200
        bg-white text-gray-800 focus:outline-none
        focus:ring-2 focus:ring-blue-900/30 focus:border-blue-900
        hover:border-blue-400 transition cursor-pointer
        appearance-none
      "
    >
      <option value="">—</option>
      <option value="1">1</option>
      <option value="2">2</option>
      <option value="3">3</option>
    </select>
  );
}

/** Reusable section card wrapper */
function SectionCard({ title, subtitle, accent = 'blue', badge, children }) {
  const accentLine = {
    blue:   'bg-blue-900',
    violet: 'bg-violet-700',
    teal:   'bg-teal-700',
  }[accent] ?? 'bg-blue-900';

  const accentHeader = {
    blue:   'bg-blue-900',
    violet: 'bg-violet-700',
    teal:   'bg-teal-700',
  }[accent] ?? 'bg-blue-900';

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
      {/* Card header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
        <div className={`w-1 h-5 rounded-full ${accentLine} shrink-0`} />
        <div className="flex-1">
          <h2 className={`text-sm font-bold uppercase tracking-widest text-${accent === 'blue' ? 'blue' : accent}-700`}>
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {badge && (
          <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-1 rounded-lg">
            {badge}
          </span>
        )}
        <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
      </div>

      {/* Table sub-header */}
      <div className={`px-5 py-2.5 ${accentHeader} flex items-center`}>
        <span className="text-xs font-bold text-white uppercase tracking-widest">
          {title}
        </span>
      </div>

      {/* Content */}
      {children}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AttainmentTable() {
  const {
    courseDetails,
    studentData,
    isExcelLoaded,
    marksData,
    coValues,
    poValues,
    psoValues,
    setCoPoMappingData,
    setCoPsoMappingData,
  } = useCourseStore();

  // Editable CO×PO and CO×PSO correlation mapping matrices
  // Key: `${coIdx}_${poIdx}`, Value: '' | '1' | '2' | '3'
  const [coPoMap,  setCoPoMap]  = useState({});
  const [coPsoMap, setCoPsoMap] = useState({});

  // Sync mapping to Zustand so PrintableReport can access it
  useEffect(() => { setCoPoMappingData(coPoMap);  }, [coPoMap,  setCoPoMappingData]);
  useEffect(() => { setCoPsoMappingData(coPsoMap); }, [coPsoMap, setCoPsoMappingData]);

  // ── Config from store ───────────────────────────────────────────────────
  const nCOs      = Math.max(0, parseInt(courseDetails.numberOfCOs,  10) || 0);
  const nPOs      = Math.max(0, parseInt(courseDetails.numberOfPOs,  10) || 0);
  const nPSOs     = Math.max(0, parseInt(courseDetails.numberOfPSOs, 10) || 0);
  const maxMarks  = Math.max(1, parseInt(courseDetails.seeMarks,     10) || 100);
  const threshold = parseFloat(courseDetails.coThreshold) || 60;
  const nStudents = studentData.length;

  const coLabels  = Array.from({ length: nCOs  }, (_, i) => `CO${i  + 1}`);
  const poLabels  = Array.from({ length: nPOs  }, (_, i) => `PO${i  + 1}`);
  const psoLabels = Array.from({ length: nPSOs }, (_, i) => `PSO${i + 1}`);

  // ── All calculations in one memo — reruns when marks or mapping change ──
  const calc = useMemo(() => {
    const cie1 = marksData.cie1Marks || {};
    const cie2 = marksData.cie2Marks || {};
    const see  = marksData.seeMarks  || {};

    // ── Table 5: Per-CO combined average (marks & %) ─────────────────────
    const table5 = Array.from({ length: nCOs }, (_, ci) => {
      const cie1Avg = getColAvg(cie1, nStudents, ci);
      const cie2Avg = getColAvg(cie2, nStudents, ci);
      const seeAvg  = getColAvg(see,  nStudents, ci);

      // Simple mean of three assessments (all on same maxMarks scale)
      const combined = (cie1Avg + cie2Avg + seeAvg) / 3;
      const pct      = maxMarks > 0 ? (combined / maxMarks) * 100 : 0;

      return { cie1Avg, cie2Avg, seeAvg, combined, pct };
    });

    // ── Table 6: CO Attainment Levels ─────────────────────────────────────
    const table6 = Array.from({ length: nCOs }, (_, ci) => {
      let above = 0;

      for (let si = 0; si < nStudents; si++) {
        const c1  = getNum(cie1, si, ci);
        const c2  = getNum(cie2, si, ci);
        const s   = getNum(see,  si, ci);
        const avg = (c1 + c2 + s) / 3;
        const pct = maxMarks > 0 ? (avg / maxMarks) * 100 : 0;
        if (pct >= threshold) above++;
      }

      const pctAbove = nStudents > 0 ? (above / nStudents) * 100 : 0;
      const level    = getLevel(pctAbove);

      return { above, pctAbove, level };
    });

    const coLevels = table6.map((t) => t.level);

    // ── Table 8: PO attainment via weighted CO levels × correlation ───────
    const poAttainment = Array.from({ length: nPOs }, (_, pi) => {
      let wSum = 0, wTotal = 0;
      for (let ci = 0; ci < nCOs; ci++) {
        const w = parseInt(coPoMap[`${ci}_${pi}`]) || 0;
        if (w > 0) { wSum += coLevels[ci] * w; wTotal += w; }
      }
      return wTotal > 0 ? wSum / wTotal : 0;
    });

    // ── Table 8: PSO attainment ───────────────────────────────────────────
    const psoAttainment = Array.from({ length: nPSOs }, (_, pi) => {
      let wSum = 0, wTotal = 0;
      for (let ci = 0; ci < nCOs; ci++) {
        const w = parseInt(coPsoMap[`${ci}_${pi}`]) || 0;
        if (w > 0) { wSum += coLevels[ci] * w; wTotal += w; }
      }
      return wTotal > 0 ? wSum / wTotal : 0;
    });

    return { table5, table6, coLevels, poAttainment, psoAttainment };
  }, [marksData, nCOs, nPOs, nPSOs, nStudents, maxMarks, threshold, coPoMap, coPsoMap]);

  // ── Gate after all hooks ────────────────────────────────────────────────
  if (!isExcelLoaded) return null;

  const { table5, table6, coLevels, poAttainment, psoAttainment } = calc;

  // ── Table cell style helpers ────────────────────────────────────────────
  const thCls = 'px-3 py-2.5 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap';
  const tdCls = 'px-3 py-2.5 text-center text-sm tabular-nums';
  const rowAlt = (i) => i % 2 === 0 ? 'bg-white' : 'bg-gray-50/40';

  // ── Mapping cell updater ────────────────────────────────────────────────
  const setPOCell  = (ci, pi, v) => setCoPoMap(prev  => ({ ...prev,  [`${ci}_${pi}`]: v }));
  const setPSOCell = (ci, pi, v) => setCoPsoMap(prev => ({ ...prev, [`${ci}_${pi}`]: v }));

  // ───────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8">

      {/* ══════════════════════════════════════════════════════════════════
          TABLE 5 — Average CIE + SEE per CO
      ══════════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="w-1 h-5 rounded-full bg-blue-900 shrink-0" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-blue-900 uppercase tracking-widest">
              Table 5 — Combined CO Averages
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Simple mean of CIE Test 1, CIE Test 2, and SEE column averages per CO
            </p>
          </div>
          <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
        </div>

        <div className="px-5 py-2.5 bg-blue-900 flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-widest">
            Assessment-wise CO Performance
          </span>
          <span className="text-xs text-blue-300">
            Max per cell: {maxMarks} marks
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-max">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[180px]">
                  Assessment
                </th>
                {coLabels.map((co, ci) => (
                  <th key={ci} className={thCls}>{co}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {/* CIE Test 1 */}
              <tr className={rowAlt(0)}>
                <td className="px-4 py-2.5 text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
                    CIE Test 1 — Avg (/{maxMarks})
                  </span>
                </td>
                {table5.map((t, ci) => (
                  <td key={ci} className={tdCls + ' text-gray-700'}>
                    {t.cie1Avg.toFixed(2)}
                  </td>
                ))}
              </tr>

              {/* CIE Test 2 */}
              <tr className={rowAlt(1)}>
                <td className="px-4 py-2.5 text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
                    CIE Test 2 — Avg (/{maxMarks})
                  </span>
                </td>
                {table5.map((t, ci) => (
                  <td key={ci} className={tdCls + ' text-gray-700'}>
                    {t.cie2Avg.toFixed(2)}
                  </td>
                ))}
              </tr>

              {/* SEE */}
              <tr className={rowAlt(2)}>
                <td className="px-4 py-2.5 text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
                    SEE — Avg (/{maxMarks})
                  </span>
                </td>
                {table5.map((t, ci) => (
                  <td key={ci} className={tdCls + ' text-gray-700'}>
                    {t.seeAvg.toFixed(2)}
                  </td>
                ))}
              </tr>

              {/* Combined average (marks) */}
              <tr className="bg-blue-50 border-t border-blue-100">
                <td className="px-4 py-2.5 text-sm font-bold text-blue-900">
                  Combined Average (/{maxMarks})
                </td>
                {table5.map((t, ci) => (
                  <td key={ci} className={tdCls + ' font-bold text-blue-900'}>
                    {t.combined.toFixed(2)}
                  </td>
                ))}
              </tr>

              {/* Combined percentage */}
              <tr className="bg-blue-900">
                <td className="px-4 py-2.5 text-sm font-bold text-white">
                  Combined Average (%)
                </td>
                {table5.map((t, ci) => {
                  const good = t.pct >= threshold;
                  return (
                    <td key={ci} className={`${tdCls} font-bold ${good ? 'text-green-300' : 'text-amber-300'}`}>
                      {t.pct.toFixed(1)}%
                      {good && <span className="ml-1 text-green-400">✓</span>}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="px-5 py-2 bg-gray-50 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="text-green-500 font-bold">✓</span> Column avg ≥ {threshold}%
          </span>
          <span className="text-amber-500 font-semibold">%</span>
          <span>Below threshold</span>
        </div>
      </div>


      {/* ══════════════════════════════════════════════════════════════════
          TABLE 6 — Level of Attainment per CO
      ══════════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="w-1 h-5 rounded-full bg-violet-700 shrink-0" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-violet-700 uppercase tracking-widest">
              Table 6 — CO Level of Attainment
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Based on % of students scoring ≥ {threshold}% (combined across all assessments)
            </p>
          </div>
          <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
        </div>

        <div className="px-5 py-2.5 bg-violet-700 flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-widest">
            CO Attainment Levels
          </span>
          <span className="text-xs text-violet-300">
            Threshold: {threshold}% · Students: {nStudents}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-max">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide min-w-[200px]">
                  Metric
                </th>
                {coLabels.map((co, ci) => (
                  <th key={ci} className={thCls}>{co}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">

              {/* Students above threshold */}
              <tr className={rowAlt(0)}>
                <td className="px-4 py-2.5 text-sm text-gray-700 font-medium">
                  Students ≥ {threshold}% (count)
                </td>
                {table6.map((t, ci) => (
                  <td key={ci} className={tdCls + ' text-gray-700'}>
                    {t.above} / {nStudents}
                  </td>
                ))}
              </tr>

              {/* Percentage above */}
              <tr className={rowAlt(1)}>
                <td className="px-4 py-2.5 text-sm text-gray-700 font-medium">
                  % of Students Above Threshold
                </td>
                {table6.map((t, ci) => (
                  <td key={ci} className={`${tdCls} font-semibold ${
                    t.pctAbove > 60 ? 'text-green-700' :
                    t.pctAbove >= 40 ? 'text-amber-600' :
                    'text-red-600'
                  }`}>
                    {t.pctAbove.toFixed(1)}%
                  </td>
                ))}
              </tr>

              {/* Attainment level */}
              <tr className="bg-violet-900 border-t-2 border-violet-700">
                <td className="px-4 py-3 text-sm font-bold text-violet-200 uppercase tracking-wide">
                  CO Attainment Level
                </td>
                {table6.map((t, ci) => (
                  <td key={ci} className="px-3 py-2.5 text-center">
                    <LevelBadge level={t.level} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Level legend */}
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center gap-6 text-xs text-gray-600">
          <span className="font-semibold text-gray-500 mr-1">Levels:</span>
          <span className="flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-red-100 text-red-700 ring-2 ring-red-300 text-xs font-bold">1</span>
            &lt; 40% students above threshold
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-amber-100 text-amber-700 ring-2 ring-amber-300 text-xs font-bold">2</span>
            40–60% above threshold
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full flex items-center justify-center bg-green-100 text-green-700 ring-2 ring-green-400 text-xs font-bold">3</span>
            &gt; 60% above threshold
          </span>
        </div>
      </div>


      {/* ══════════════════════════════════════════════════════════════════
          TABLE 8 — CO-PO/PSO Mapping Matrix + Final Attainment
      ══════════════════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="w-1 h-5 rounded-full bg-teal-700 shrink-0" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-teal-700 uppercase tracking-widest">
              Table 8 — PO / PSO Attainment
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Edit correlation strength (1 = Weak, 2 = Medium, 3 = Strong) for each CO × PO/PSO pair.
              PO/PSO attainment = weighted average of CO levels.
            </p>
          </div>
          <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
        </div>

        <div className="px-5 py-2.5 bg-teal-700 flex items-center justify-between">
          <span className="text-xs font-bold text-white uppercase tracking-widest">
            CO–PO / PSO Correlation Matrix
          </span>
          <span className="text-xs text-teal-300">
            Enter correlation: 1 (weak) · 2 (medium) · 3 (strong)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-max">
            <thead>
              {/* Row 1: group headers */}
              <tr className="bg-gray-100 border-b border-gray-200">
                <th
                  rowSpan={2}
                  className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide border-r border-gray-200 min-w-[140px]"
                >
                  CO (Level)
                </th>
                {nPOs > 0 && (
                  <th
                    colSpan={nPOs}
                    className="px-3 py-2 text-center text-xs font-bold text-blue-900 uppercase tracking-widest border-r border-gray-200 bg-blue-50"
                  >
                    Program Outcomes (POs)
                  </th>
                )}
                {nPSOs > 0 && (
                  <th
                    colSpan={nPSOs}
                    className="px-3 py-2 text-center text-xs font-bold text-violet-700 uppercase tracking-widest bg-violet-50"
                  >
                    Program Specific Outcomes (PSOs)
                  </th>
                )}
              </tr>

              {/* Row 2: individual PO/PSO labels */}
              <tr className="bg-gray-50 border-b border-gray-200">
                {poLabels.map((po, pi) => (
                  <th
                    key={`po-${pi}`}
                    className={`${thCls} text-blue-900 ${pi === nPOs - 1 ? 'border-r border-gray-200' : ''}`}
                  >
                    {po}
                  </th>
                ))}
                {psoLabels.map((pso, pi) => (
                  <th key={`pso-${pi}`} className={`${thCls} text-violet-700`}>
                    {pso}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-50">
              {/* One row per CO */}
              {coLabels.map((co, ci) => (
                <tr key={ci} className={rowAlt(ci)}>
                  {/* CO label + level badge */}
                  <td className="px-4 py-2 border-r border-gray-100">
                    <div className="flex items-center gap-2">
                      <LevelBadge level={coLevels[ci]} />
                      <div>
                        <span className="text-sm font-bold text-gray-800">{co}</span>
                        {coValues[ci] && (
                          <p className="text-[10px] text-gray-400 mt-0.5 max-w-[100px] truncate" title={coValues[ci]}>
                            {coValues[ci]}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* PO mapping cells */}
                  {poLabels.map((_, pi) => (
                    <td
                      key={`po-${pi}`}
                      className={`px-2 py-1.5 text-center ${pi === nPOs - 1 ? 'border-r border-gray-100' : ''}`}
                    >
                      <MappingCell
                        value={coPoMap[`${ci}_${pi}`] || ''}
                        onChange={(v) => setPOCell(ci, pi, v)}
                      />
                    </td>
                  ))}

                  {/* PSO mapping cells */}
                  {psoLabels.map((_, pi) => (
                    <td key={`pso-${pi}`} className="px-2 py-1.5 text-center">
                      <MappingCell
                        value={coPsoMap[`${ci}_${pi}`] || ''}
                        onChange={(v) => setPSOCell(ci, pi, v)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>

            {/* Final attainment row */}
            <tfoot>
              <tr className="bg-teal-900 border-t-2 border-teal-700">
                <td className="px-4 py-3 text-xs font-bold text-teal-200 uppercase tracking-widest border-r border-teal-800">
                  PO / PSO Attainment
                </td>

                {/* PO attainment values */}
                {poAttainment.map((val, pi) => (
                  <td
                    key={`po-att-${pi}`}
                    className={`px-3 py-3 text-center ${pi === nPOs - 1 ? 'border-r border-teal-800' : ''}`}
                  >
                    <div>
                      <AttainScore value={val} />
                      {val > 0 && (
                        <div className="mt-1">
                          <LevelBadge level={Math.round(val)} />
                        </div>
                      )}
                    </div>
                  </td>
                ))}

                {/* PSO attainment values */}
                {psoAttainment.map((val, pi) => (
                  <td key={`pso-att-${pi}`} className="px-3 py-3 text-center">
                    <div>
                      <AttainScore value={val} />
                      {val > 0 && (
                        <div className="mt-1">
                          <LevelBadge level={Math.round(val)} />
                        </div>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Formula note */}
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex flex-wrap items-start gap-6 text-xs text-gray-500">
          <div>
            <p className="font-semibold text-gray-600 mb-1">Attainment Formula</p>
            <p className="font-mono bg-gray-100 px-2 py-1 rounded text-[11px]">
              PO_j = Σ(CO_i_level × mapping_ij) / Σ(mapping_ij)
            </p>
          </div>
          <div>
            <p className="font-semibold text-gray-600 mb-1">Correlation Scale</p>
            <div className="flex gap-3">
              <span><strong>1</strong> = Weak</span>
              <span><strong>2</strong> = Medium</span>
              <span><strong>3</strong> = Strong</span>
              <span><strong>—</strong> = No correlation</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
