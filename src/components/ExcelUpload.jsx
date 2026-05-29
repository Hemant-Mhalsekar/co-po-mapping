import { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import useCourseStore from '../store/useCourseStore';
import Toast from './Toast';
import infoIcon from '../assets/icons8-info-24.png';

// ─── Expected headers (exact match) ──────────────────────────────────────────
const EXPECTED_HEADERS = ['Sr. No', 'Roll No', 'Name of the student'];

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ExcelUpload() {
  const {
    isFormSubmitted,
    isExcelLoaded,
    studentData,
    setStudentData,
    setExcelLoaded,
  } = useCourseStore();

  // All hooks declared unconditionally at the top — Rules of Hooks compliant
  const fileInputRef = useRef(null);
  const [fileName, setFileName]   = useState('');
  const [toastMsg, setToastMsg]   = useState('');
  const [toastKey, setToastKey]   = useState(0); // re-mount toast on new error
  const [isParsing, setIsParsing] = useState(false);

  // Gate — only renders after Step 1 (form submitted); placed AFTER all hooks
  if (!isFormSubmitted) return null;

  // ── Plain helper functions (no hooks — safe to define after early return) ─
  function showError(msg) {
    setToastMsg(msg);
    setToastKey((k) => k + 1);   // re-mount Toast so timers reset
    setExcelLoaded(false);
    setStudentData([]);
  }

  function dismissToast() { setToastMsg(''); }

  // ── Parse the chosen file ───────────────────────────────────────────────
  const handleParse = () => {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      showError('No file selected. Please choose an .xlsx file first.');
      return;
    }

    setIsParsing(true);

    const reader = new FileReader();

    reader.onerror = () => {
      setIsParsing(false);
      showError('Failed to read the file. Please try again.');
    };

    reader.onload = (evt) => {
      try {
        const data     = new Uint8Array(evt.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        // ── Validate: exactly 1 sheet ──────────────────────────────────
        if (workbook.SheetNames.length !== 1) {
          showError(
            `The workbook has ${workbook.SheetNames.length} sheets. ` +
            'Please provide a file with exactly 1 sheet.'
          );
          setIsParsing(false);
          return;
        }

        const sheetName = workbook.SheetNames[0];
        const sheet     = workbook.Sheets[sheetName];

        // Parse as raw 2-D array to check column names ourselves
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

        if (!rows || rows.length < 2) {
          showError('The sheet appears to be empty or has no data rows.');
          setIsParsing(false);
          return;
        }

        // ── Validate: column headers ───────────────────────────────────
        const actualHeaders = (rows[0] || []).map((h) => String(h).trim());
        const headersValid  = EXPECTED_HEADERS.every(
          (expected, i) => actualHeaders[i] === expected
        );

        if (!headersValid) {
          showError(
            'Column headers do not match. Expected exactly:\n' +
            `"${EXPECTED_HEADERS.join('", "')}"` +
            `\nFound: "${actualHeaders.join('", "') || 'nothing'}"`
          );
          setIsParsing(false);
          return;
        }

        // ── Map data rows to student objects ───────────────────────────
        const students = rows
          .slice(1)
          .filter((row) => row.some((cell) => cell !== ''))  // skip blank rows
          .map((row) => ({
            srNo:   row[0] ?? '',
            rollNo: String(row[1] ?? '').trim(),
            name:   String(row[2] ?? '').trim(),
          }));

        if (students.length === 0) {
          showError('No student records found in the sheet after the header row.');
          setIsParsing(false);
          return;
        }

        // ── Persist to store ───────────────────────────────────────────
        setStudentData(students);
        setExcelLoaded(true);

      } catch (_err) {
        showError('Could not parse the file. Make sure it is a valid .xlsx workbook.');
      } finally {
        setIsParsing(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // ── Handle replacing a loaded file ─────────────────────────────────────
  const handleReset = () => {
    setStudentData([]);
    setExcelLoaded(false);
    setFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ─── Render ─────────────────────────────────────────────────────────────
  return (
    <>
      {/* Toast (unmount-remount pattern via key) */}
      {toastMsg && (
        <Toast key={toastKey} message={toastMsg} onDismiss={dismissToast} />
      )}

      <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        {/* Card Header */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
          <div className="w-1 h-5 rounded-full bg-blue-900 shrink-0" />
          <div className="flex-1">
            <h2 className="text-sm font-bold text-blue-900 uppercase tracking-widest">
              Student Data — Excel Upload
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Upload an .xlsx file with columns:{' '}
              <span className="font-medium text-gray-500">
                Sr. No · Roll No · Name of the student
              </span>
            </p>
          </div>
          <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
        </div>

        <div className="px-6 py-6 space-y-5">

          {/* ── Drop zone / file picker area ───────────────────────────── */}
          <div
            onClick={() => !isExcelLoaded && fileInputRef.current?.click()}
            className={`
              relative flex flex-col items-center justify-center gap-3
              border-2 border-dashed rounded-xl px-6 py-10 transition-colors
              ${isExcelLoaded
                ? 'border-green-300 bg-green-50 cursor-default'
                : 'border-gray-200 bg-gray-50 hover:border-blue-400 hover:bg-blue-50/40 cursor-pointer'}
            `}
          >
            {isExcelLoaded ? (
              /* ── Loaded state ── */
              <>
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-green-700">{fileName}</p>
                  <p className="text-xs text-green-600 mt-0.5">
                    {studentData.length} student{studentData.length !== 1 ? 's' : ''} loaded successfully
                  </p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleReset(); }}
                  className="text-xs text-gray-400 hover:text-red-500 underline transition"
                >
                  Remove &amp; re-upload
                </button>
              </>
            ) : (
              /* ── Empty state ── */
              <>
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-gray-700">
                    {fileName ? fileName : 'Click to browse or drag &amp; drop'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Only .xlsx files · Single sheet · Max 3 columns
                  </p>
                </div>
              </>
            )}

            {/* Hidden native input */}
            <input
              ref={fileInputRef}
              id="excel-file-input"
              type="file"
              accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setFileName(f.name);
                  // Reset previously loaded data when a new file is chosen
                  if (isExcelLoaded) {
                    setStudentData([]);
                    setExcelLoaded(false);
                  }
                }
              }}
            />
          </div>

          {/* ── Format reminder ────────────────────────────────────────── */}
          <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 flex items-start gap-3">
            <svg className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
            </svg>
            <div>
              <p className="text-xs font-semibold text-amber-700">Required format</p>
              <p className="text-xs text-amber-600 mt-0.5">
                Row 1 must be the header row with these exact column names (case-sensitive):
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {EXPECTED_HEADERS.map((h) => (
                  <span
                    key={h}
                    className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-mono font-semibold"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ── Action row ─────────────────────────────────────────────── */}
          {!isExcelLoaded && (
            <div className="flex justify-end">
              <button
                id="load-excel-btn"
                onClick={handleParse}
                disabled={!fileName || isParsing}
                className="
                  inline-flex items-center gap-2 px-7 py-2.5 rounded-xl
                  bg-blue-900 hover:bg-blue-800 active:bg-blue-950
                  text-white text-sm font-semibold tracking-wide
                  shadow-lg shadow-blue-900/30 transition-all duration-150
                  disabled:opacity-40 disabled:cursor-not-allowed
                "
              >
                {isParsing ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Parsing…
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round"
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Load Excel
                  </>
                )}
              </button>
            </div>
          )}

          {/* ── Preview table (first 5 rows) ────────────────────────────── */}
          {isExcelLoaded && studentData.length > 0 && (
            <div className="rounded-xl border border-gray-100 overflow-hidden">
              <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Preview — first {Math.min(5, studentData.length)} of {studentData.length} rows
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-blue-900 text-white text-xs">
                      <th className="px-4 py-2 text-left font-semibold">Sr. No</th>
                      <th className="px-4 py-2 text-left font-semibold">Roll No</th>
                      <th className="px-4 py-2 text-left font-semibold">Name of the Student</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {studentData.slice(0, 5).map((row, i) => (
                      <tr
                        key={i}
                        className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/60'}
                      >
                        <td className="px-4 py-2 text-gray-500 tabular-nums">{row.srNo}</td>
                        <td className="px-4 py-2 font-mono text-gray-700">{row.rollNo}</td>
                        <td className="px-4 py-2 text-gray-800">{row.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {studentData.length > 5 && (
                <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
                  <p className="text-xs text-gray-400">
                    … and {studentData.length - 5} more row{studentData.length - 5 !== 1 ? 's' : ''}
                  </p>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </>
  );
}
