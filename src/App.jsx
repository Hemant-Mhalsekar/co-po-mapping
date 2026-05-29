import { useEffect, useRef } from 'react';
import './index.css';

import useCourseStore    from './store/useCourseStore';
import logoHeader        from './assets/LogoHeader.png';
import Toast             from './components/Toast';
import CourseDetailsForm from './components/CourseDetailsForm';
import OutcomesPanel     from './components/OutcomesPanel';
import ExcelUpload       from './components/ExcelUpload';
import CIEMarksTable     from './components/tables/CIEMarksTable';
import SEEMarksTable     from './components/tables/SEEMarksTable';
import FeedbackTable     from './components/tables/FeedbackTable';
import AttainmentTable   from './components/tables/AttainmentTable';
import PrintButton       from './components/PrintButton';

function App() {
  const { globalToastMsg, globalToastKey, clearGlobalToast } = useCourseStore();

  // react-to-print target — wraps all printable page content
  const printRef = useRef(null);

  // ── Warn before accidental page unload / refresh ──────────────────────────
  useEffect(() => {
    function handleBeforeUnload(e) {
      e.preventDefault();
      e.returnValue = 'Are you sure you want to leave? All unsaved data will be lost.';
      return e.returnValue;
    }
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Global Toast — outside printRef so it never appears in print ── */}
      {globalToastMsg && (
        <Toast
          key={globalToastKey}
          message={globalToastMsg}
          onDismiss={clearGlobalToast}
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════════
          Printable content — react-to-print copies this element's content
          into the print iframe via contentRef={printRef} in PrintButton.
      ═══════════════════════════════════════════════════════════════════ */}
      <div ref={printRef}>

        {/* 1. Logo Header — centered, w-1/2 */}
        <div className="flex justify-center pt-8 pb-4 px-4">
          <img
            src={logoHeader}
            alt="Institution Logo"
            className="w-1/2 max-w-lg object-contain"
          />
        </div>

        {/* 2. Page Title */}
        <h1 className="
          text-center font-bold uppercase tracking-widest
          text-blue-900 text-lg sm:text-xl
          pb-6 px-4
        ">
          Attainment Of Course &amp; Program Outcome
        </h1>

        {/* 3–9. All sections in the required sequence */}
        <div className="max-w-5xl mx-auto px-4 pb-4 space-y-8">

          {/* 3. Course Details Form (always visible; collapses to summary after submit) */}
          <CourseDetailsForm />

          {/* 4. PO / CO / PSO Inputs (self-gates on isFormSubmitted) */}
          <OutcomesPanel />

          {/* 5. Excel Upload (self-gates on isFormSubmitted) */}
          <ExcelUpload />

          {/* 6. CIE Marks Table (self-gates on isExcelLoaded) */}
          <CIEMarksTable />

          {/* 7. SEE Marks Table (self-gates on isExcelLoaded) */}
          <SEEMarksTable />

          {/* 8. Feedback Table (self-gates on isExcelLoaded) */}
          <FeedbackTable />

          {/* 9. Attainment Table (self-gates on isExcelLoaded) */}
          <AttainmentTable />

        </div>
      </div>{/* /printRef */}

      {/* 10. Print Button — outside printRef (so the button isn't in the print
           output), but receives printRef to tell react-to-print what to print */}
      <PrintButton printRef={printRef} />

    </div>
  );
}

export default App;
