/**
 * PrintableReport — static, read-only version of the full CO-PO report.
 * Rendered off-screen; react-to-print copies it into an iframe for printing.
 */
import useCourseStore from '../store/useCourseStore';
import logoHeader    from '../assets/LogoHeader.png';

// ─── Computation helpers (identical to AttainmentTable) ───────────────────────

function getNum(obj, si, ci) {
  if (!obj) return 0;
  const v = obj[`s${si}_co${ci}`];
  return v === '' || v === undefined ? 0 : parseFloat(v) || 0;
}

function colAvg(obj, n, ci) {
  if (!obj || n === 0) return 0;
  let s = 0;
  for (let i = 0; i < n; i++) s += getNum(obj, i, ci);
  return s / n;
}

function getLevel(pct) {
  return pct > 60 ? 3 : pct >= 40 ? 2 : 1;
}

// ─── Micro sub-components (print-friendly, no Tailwind interactive states) ────

function PTable({ children, className = '' }) {
  return (
    <table className={`w-full border-collapse text-[9px] ${className}`}>
      {children}
    </table>
  );
}

function PTh({ children, className = '' }) {
  return (
    <th className={`border border-gray-400 bg-blue-900 text-white font-bold px-1.5 py-1 text-center ${className}`}>
      {children}
    </th>
  );
}

function PTd({ children, className = '' }) {
  return (
    <td className={`border border-gray-300 px-1.5 py-1 text-center text-[9px] ${className}`}>
      {children}
    </td>
  );
}

function SectionTitle({ number, title }) {
  return (
    <div className="flex items-center gap-2 mt-5 mb-2">
      <span className="w-5 h-5 rounded-full bg-blue-900 text-white text-[9px] font-bold flex items-center justify-center shrink-0">
        {number}
      </span>
      <h3 className="text-[11px] font-bold text-blue-900 uppercase tracking-wider">{title}</h3>
      <div className="flex-1 h-px bg-blue-200" />
    </div>
  );
}

function LevelPill({ level }) {
  const cls = level === 3 ? 'bg-green-100 text-green-800' :
              level === 2 ? 'bg-amber-100 text-amber-800' :
                            'bg-red-100 text-red-800';
  return (
    <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold ${cls}`}>
      L{level}
    </span>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────

export default function PrintableReport() {
  const {
    courseDetails,
    studentData,
    marksData,
    feedbackData,
    coValues,
    poValues,
    psoValues,
    coPoMappingData,
    coPsoMappingData,
  } = useCourseStore();

  // ── Derived config ───────────────────────────────────────────────────────
  const nCOs     = Math.max(0, parseInt(courseDetails.numberOfCOs,  10) || 0);
  const nPOs     = Math.max(0, parseInt(courseDetails.numberOfPOs,  10) || 0);
  const nPSOs    = Math.max(0, parseInt(courseDetails.numberOfPSOs, 10) || 0);
  const maxMarks = Math.max(1, parseInt(courseDetails.seeMarks,     10) || 100);
  const threshold = parseFloat(courseDetails.coThreshold) || 60;
  const n        = studentData.length;

  const coLabels  = Array.from({ length: nCOs  }, (_, i) => `CO${i + 1}`);
  const poLabels  = Array.from({ length: nPOs  }, (_, i) => `PO${i + 1}`);
  const psoLabels = Array.from({ length: nPSOs }, (_, i) => `PSO${i + 1}`);

  const cie1 = marksData.cie1Marks || {};
  const cie2 = marksData.cie2Marks || {};
  const see  = marksData.seeMarks  || {};

  // ── Attainment calculations ──────────────────────────────────────────────
  const table5 = coLabels.map((_, ci) => {
    const a = colAvg(cie1, n, ci);
    const b = colAvg(cie2, n, ci);
    const c = colAvg(see,  n, ci);
    const combined = (a + b + c) / 3;
    return { a, b, c, combined, pct: maxMarks > 0 ? (combined / maxMarks) * 100 : 0 };
  });

  const table6 = coLabels.map((_, ci) => {
    let above = 0;
    for (let si = 0; si < n; si++) {
      const avg = (getNum(cie1, si, ci) + getNum(cie2, si, ci) + getNum(see, si, ci)) / 3;
      if (maxMarks > 0 && (avg / maxMarks) * 100 >= threshold) above++;
    }
    const pctAbove = n > 0 ? (above / n) * 100 : 0;
    return { above, pctAbove, level: getLevel(pctAbove) };
  });

  const coLevels = table6.map((t) => t.level);
  const coPoMap  = coPoMappingData  || {};
  const coPsoMap = coPsoMappingData || {};

  const poAttainment = poLabels.map((_, pi) => {
    let ws = 0, wt = 0;
    for (let ci = 0; ci < nCOs; ci++) {
      const w = parseInt(coPoMap[`${ci}_${pi}`]) || 0;
      if (w) { ws += coLevels[ci] * w; wt += w; }
    }
    return wt > 0 ? ws / wt : 0;
  });

  const psoAttainment = psoLabels.map((_, pi) => {
    let ws = 0, wt = 0;
    for (let ci = 0; ci < nCOs; ci++) {
      const w = parseInt(coPsoMap[`${ci}_${pi}`]) || 0;
      if (w) { ws += coLevels[ci] * w; wt += w; }
    }
    return wt > 0 ? ws / wt : 0;
  });

  // ── Marks table helper (shared by CIE1, CIE2, SEE) ──────────────────────
  const MarksSection = ({ label, marksObj }) => {
    const maxTotal = maxMarks * nCOs;
    return (
      <div className="overflow-x-auto">
        <PTable>
          <thead>
            <tr>
              <PTh className="text-left min-w-[16px]">Sr.</PTh>
              <PTh className="text-left min-w-[60px]">Roll No</PTh>
              <PTh className="text-left min-w-[100px]">Name</PTh>
              {coLabels.map((co) => <PTh key={co}>{co}<br/><span className="font-normal">/{maxMarks}</span></PTh>)}
              <PTh>Total<br/><span className="font-normal">/{maxTotal}</span></PTh>
              <PTh>%</PTh>
            </tr>
          </thead>
          <tbody>
            {studentData.map((st, si) => {
              let total = 0;
              const cells = coLabels.map((_, ci) => {
                const v = getNum(marksObj, si, ci);
                total += v;
                return v || '';
              });
              const pct = maxTotal > 0 ? (total / maxTotal) * 100 : 0;
              return (
                <tr key={si} className={si % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <PTd>{st.srNo}</PTd>
                  <PTd className="text-left font-mono">{st.rollNo}</PTd>
                  <PTd className="text-left">{st.name}</PTd>
                  {cells.map((v, ci) => <PTd key={ci}>{v !== '' ? v : '—'}</PTd>)}
                  <PTd className="font-semibold">{total || '—'}</PTd>
                  <PTd className={total ? (pct >= threshold ? 'text-green-700 font-semibold' : 'text-orange-600') : 'text-gray-300'}>
                    {total ? `${pct.toFixed(1)}%` : '—'}
                  </PTd>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-blue-950">
              <td colSpan={3} className="px-1.5 py-1 text-[9px] font-bold text-blue-200 border border-gray-400">
                Column Avg
              </td>
              {coLabels.map((_, ci) => {
                const avg    = colAvg(marksObj, n, ci);
                const avgPct = maxMarks > 0 ? (avg / maxMarks) * 100 : 0;
                return (
                  <td key={ci} className={`px-1.5 py-1 text-center border border-gray-400 text-[9px] font-bold ${
                    avgPct >= threshold ? 'text-green-300' : 'text-blue-200'
                  }`}>
                    {avg.toFixed(1)}<br/>{avgPct.toFixed(1)}%
                  </td>
                );
              })}
              <td colSpan={2} className="border border-gray-400" />
            </tr>
          </tfoot>
        </PTable>
      </div>
    );
  };

  // ───────────────────────────────────────────────────────────────────────────
  return (
    <div className="p-6 bg-white text-gray-900 font-sans text-[10px]">

      {/* ── Report Header ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-5 pb-4 border-b-2 border-blue-900 mb-4">
        <img src={logoHeader} alt="Institution Logo" className="h-14 object-contain" />
        <div className="flex-1">
          <h1 className="text-base font-bold text-blue-900 leading-tight">
            CO-PO Attainment Report
          </h1>
          <p className="text-[11px] font-semibold mt-0.5">
            {courseDetails.courseTitle || '—'} ({courseDetails.courseCode || '—'})
          </p>
          <p className="text-[10px] text-gray-600">
            {courseDetails.programmeName} &nbsp;|&nbsp; {courseDetails.department} &nbsp;|&nbsp;
            Sem {courseDetails.semester} &nbsp;|&nbsp; A.Y. {courseDetails.academicYear} &nbsp;|&nbsp;
            Faculty: {courseDetails.courseTeacher}
          </p>
        </div>
        <div className="text-right text-[9px] text-gray-500 shrink-0">
          <p>Students: <strong>{courseDetails.numberOfStudents}</strong></p>
          <p>Class: <strong>{courseDetails.class} – {courseDetails.division}</strong></p>
          <p>CO Threshold: <strong>{courseDetails.coThreshold}%</strong></p>
          <p>Institute Target: <strong>{courseDetails.instituteTarget}%</strong></p>
          <p>SEE Max Marks: <strong>{courseDetails.seeMarks}</strong></p>
        </div>
      </div>

      {/* ── Section 1: Course Outcomes ────────────────────────────────────── */}
      <SectionTitle number="1" title="Course Outcomes (COs)" />
      <PTable>
        <thead>
          <tr>
            <PTh className="w-12">CO</PTh>
            <PTh className="text-left">Description</PTh>
          </tr>
        </thead>
        <tbody>
          {coLabels.map((co, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <PTd className="font-bold">{co}</PTd>
              <PTd className="text-left">{coValues[i] || '—'}</PTd>
            </tr>
          ))}
        </tbody>
      </PTable>

      {/* ── Section 2: Program Outcomes & PSOs ───────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 mt-2">
        <div>
          <SectionTitle number="2" title={`Program Outcomes (POs)`} />
          <PTable>
            <thead>
              <tr><PTh className="w-12">PO</PTh><PTh className="text-left">Description</PTh></tr>
            </thead>
            <tbody>
              {poLabels.map((po, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <PTd className="font-bold">{po}</PTd>
                  <PTd className="text-left">{poValues[i] || '—'}</PTd>
                </tr>
              ))}
            </tbody>
          </PTable>
        </div>

        {nPSOs > 0 && (
          <div>
            <SectionTitle number="3" title={`Program Specific Outcomes (PSOs)`} />
            <PTable>
              <thead>
                <tr><PTh className="w-14">PSO</PTh><PTh className="text-left">Description</PTh></tr>
              </thead>
              <tbody>
                {psoLabels.map((pso, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <PTd className="font-bold">{pso}</PTd>
                    <PTd className="text-left">{psoValues[i] || '—'}</PTd>
                  </tr>
                ))}
              </tbody>
            </PTable>
          </div>
        )}
      </div>

      {/* ── Section 4: CIE Table 1 ────────────────────────────────────────── */}
      <SectionTitle number="4" title="Table 1 — CIE Test 1 Marks" />
      <MarksSection label="CIE Test 1" marksObj={cie1} />

      {/* ── Section 5: CIE Table 2 ────────────────────────────────────────── */}
      <SectionTitle number="5" title="Table 2 — CIE Test 2 Marks" />
      <MarksSection label="CIE Test 2" marksObj={cie2} />

      {/* ── Section 6: SEE Table ──────────────────────────────────────────── */}
      <SectionTitle number="6" title="Table 3 — Semester End Examination (SEE) Marks" />
      <MarksSection label="SEE" marksObj={see} />

      {/* ── Section 7: Feedback ───────────────────────────────────────────── */}
      {feedbackData.length > 0 && (
        <>
          <SectionTitle number="7" title="Table 4 — Student Feedback" />
          <PTable>
            <thead>
              <tr>
                <PTh className="w-8">Sr.</PTh>
                <PTh>Roll No</PTh>
                <PTh className="text-left min-w-[100px]">Name</PTh>
                <PTh className="text-left min-w-[200px]">Feedback</PTh>
                <PTh className="w-12">Score /10</PTh>
              </tr>
            </thead>
            <tbody>
              {feedbackData.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <PTd>{row.srNo}</PTd>
                  <PTd className="font-mono">{row.rollNo}</PTd>
                  <PTd className="text-left">{row.name}</PTd>
                  <PTd className="text-left">{row.feedback || '—'}</PTd>
                  <PTd className={
                    row.score === '' ? 'text-gray-300' :
                    Number(row.score) >= 8 ? 'text-green-700 font-bold' :
                    Number(row.score) >= 5 ? 'text-amber-700 font-semibold' :
                    'text-red-600 font-semibold'
                  }>
                    {row.score !== '' ? row.score : '—'}
                  </PTd>
                </tr>
              ))}
            </tbody>
          </PTable>
        </>
      )}

      {/* ── Section 8: Table 5 — Combined Averages ───────────────────────── */}
      <SectionTitle number="8" title="Table 5 — Combined CO Averages (CIE + SEE)" />
      <PTable>
        <thead>
          <tr>
            <PTh className="text-left min-w-[140px]">Assessment</PTh>
            {coLabels.map((co) => <PTh key={co}>{co}</PTh>)}
          </tr>
        </thead>
        <tbody>
          {[
            { label: 'CIE Test 1 Avg', vals: table5.map((t) => t.a.toFixed(2)) },
            { label: 'CIE Test 2 Avg', vals: table5.map((t) => t.b.toFixed(2)) },
            { label: 'SEE Avg',         vals: table5.map((t) => t.c.toFixed(2)) },
            { label: `Combined Avg (/${maxMarks})`, vals: table5.map((t) => t.combined.toFixed(2)), bold: true },
          ].map(({ label, vals, bold }, ri) => (
            <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <PTd className={`text-left ${bold ? 'font-bold' : ''}`}>{label}</PTd>
              {vals.map((v, ci) => <PTd key={ci} className={bold ? 'font-bold' : ''}>{v}</PTd>)}
            </tr>
          ))}
          <tr className="bg-blue-900">
            <td className="px-1.5 py-1 border border-gray-400 text-[9px] font-bold text-white text-left">Combined Avg (%)</td>
            {table5.map((t, ci) => (
              <td key={ci} className={`px-1.5 py-1 border border-gray-400 text-[9px] font-bold text-center ${
                t.pct >= threshold ? 'text-green-300' : 'text-amber-300'
              }`}>
                {t.pct.toFixed(1)}%
              </td>
            ))}
          </tr>
        </tbody>
      </PTable>

      {/* ── Section 9: Table 6 — CO Attainment Levels ───────────────────── */}
      <SectionTitle number="9" title="Table 6 — CO Level of Attainment" />
      <PTable>
        <thead>
          <tr>
            <PTh className="text-left min-w-[160px]">Metric</PTh>
            {coLabels.map((co) => <PTh key={co}>{co}</PTh>)}
          </tr>
        </thead>
        <tbody>
          <tr className="bg-white">
            <PTd className="text-left">Students ≥ {threshold}% (combined)</PTd>
            {table6.map((t, ci) => <PTd key={ci}>{t.above} / {n}</PTd>)}
          </tr>
          <tr className="bg-gray-50">
            <PTd className="text-left">% Above Threshold</PTd>
            {table6.map((t, ci) => (
              <PTd key={ci} className={
                t.pctAbove > 60 ? 'text-green-700 font-semibold' :
                t.pctAbove >= 40 ? 'text-amber-700 font-semibold' :
                'text-red-600 font-semibold'
              }>
                {t.pctAbove.toFixed(1)}%
              </PTd>
            ))}
          </tr>
          <tr className="bg-blue-900">
            <td className="px-1.5 py-1 border border-gray-400 text-[9px] font-bold text-white text-left">
              Attainment Level
            </td>
            {table6.map((t, ci) => (
              <td key={ci} className="px-1.5 py-1 border border-gray-400 text-center">
                <LevelPill level={t.level} />
              </td>
            ))}
          </tr>
        </tbody>
      </PTable>

      {/* Legend */}
      <div className="flex gap-4 mt-1 text-[8px] text-gray-500">
        <span className="bg-red-100 text-red-800 px-1 py-0.5 rounded font-bold">L1</span> &lt; 40% students above threshold &nbsp;
        <span className="bg-amber-100 text-amber-800 px-1 py-0.5 rounded font-bold">L2</span> 40–60% &nbsp;
        <span className="bg-green-100 text-green-800 px-1 py-0.5 rounded font-bold">L3</span> &gt; 60%
      </div>

      {/* ── Section 10: Table 8 — CO-PO/PSO Matrix ───────────────────────── */}
      <SectionTitle number="10" title="Table 8 — CO–PO / PSO Correlation & Attainment" />
      <PTable>
        <thead>
          <tr>
            <PTh className="text-left min-w-[80px]" rowSpan={2}>CO (Level)</PTh>
            {nPOs > 0 && <PTh colSpan={nPOs} className="border-b-0">Program Outcomes</PTh>}
            {nPSOs > 0 && <PTh colSpan={nPSOs} className="border-b-0">PSOs</PTh>}
          </tr>
          <tr>
            {poLabels.map((po) => <PTh key={po}>{po}</PTh>)}
            {psoLabels.map((pso) => <PTh key={pso}>{pso}</PTh>)}
          </tr>
        </thead>
        <tbody>
          {coLabels.map((co, ci) => (
            <tr key={ci} className={ci % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <PTd className="text-left font-bold">
                {co} <LevelPill level={coLevels[ci]} />
              </PTd>
              {poLabels.map((_, pi) => (
                <PTd key={pi}>{coPoMap[`${ci}_${pi}`] || '—'}</PTd>
              ))}
              {psoLabels.map((_, pi) => (
                <PTd key={pi}>{coPsoMap[`${ci}_${pi}`] || '—'}</PTd>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="bg-blue-900">
            <td className="px-1.5 py-1 border border-gray-400 text-[9px] font-bold text-white text-left">
              PO / PSO Attainment
            </td>
            {poAttainment.map((val, pi) => (
              <td key={pi} className={`px-1.5 py-1 border border-gray-400 text-[9px] font-bold text-center ${
                val === 0 ? 'text-gray-400' :
                val >= 2.5 ? 'text-green-300' :
                val >= 1.5 ? 'text-amber-300' :
                'text-red-300'
              }`}>
                {val > 0 ? val.toFixed(2) : '—'}
              </td>
            ))}
            {psoAttainment.map((val, pi) => (
              <td key={pi} className={`px-1.5 py-1 border border-gray-400 text-[9px] font-bold text-center ${
                val === 0 ? 'text-gray-400' :
                val >= 2.5 ? 'text-green-300' :
                val >= 1.5 ? 'text-amber-300' :
                'text-red-300'
              }`}>
                {val > 0 ? val.toFixed(2) : '—'}
              </td>
            ))}
          </tr>
        </tfoot>
      </PTable>

      {/* ── Signatures ────────────────────────────────────────────────────── */}
      <div className="mt-16 flex items-end justify-between px-8">
        <div className="text-center">
          <div className="w-48 border-t border-gray-700 pt-1">
            <p className="text-[10px] font-semibold text-gray-700">Faculty Signature</p>
            <p className="text-[9px] text-gray-500 mt-0.5">{courseDetails.courseTeacher || ''}</p>
          </div>
        </div>

        <div className="text-center text-[9px] text-gray-400">
          <p>CO-PO Attainment Report</p>
          <p>{courseDetails.academicYear} · Sem {courseDetails.semester}</p>
        </div>

        <div className="text-center">
          <div className="w-48 border-t border-gray-700 pt-1">
            <p className="text-[10px] font-semibold text-gray-700">Principal's Signature</p>
            <p className="text-[9px] text-gray-500 mt-0.5">&nbsp;</p>
          </div>
        </div>
      </div>

    </div>
  );
}
