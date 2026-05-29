import { useReactToPrint } from 'react-to-print';
import useCourseStore from '../store/useCourseStore';

/**
 * CSS injected into the print iframe.
 * Hides interactive chrome (buttons, input borders) and forces colour printing.
 */
const PAGE_STYLE = `
  @page {
    size: A4 landscape;
    margin: 10mm 12mm;
  }
  * {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body {
    font-family: Arial, sans-serif;
  }
  button {
    display: none !important;
  }
  input, select, textarea {
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
    -webkit-appearance: none;
    appearance: none;
  }
  table {
    page-break-inside: auto;
  }
  tr {
    page-break-inside: avoid;
    page-break-after: auto;
  }
  h3 {
    page-break-after: avoid;
  }
`;

/**
 * PrintButton — receives the printRef that points to the main page content
 * in App.jsx and uses react-to-print v3 (contentRef API) to trigger print.
 *
 * @param {{ printRef: React.RefObject<HTMLDivElement> }} props
 */
export default function PrintButton({ printRef }) {
  const { isExcelLoaded } = useCourseStore();

  // react-to-print v3.x — contentRef points to the REAL visible DOM node
  const handlePrint = useReactToPrint({
    contentRef: printRef,          // the ref lives in App.jsx, passed as prop
    documentTitle: 'CO-PO Attainment Report',
    pageStyle: PAGE_STYLE,
  });

  // Gate: only show once all data is available
  if (!isExcelLoaded) return null;

  return (
    <div className="flex flex-col items-center gap-3 py-8 no-print">
      <button
        id="print-report-btn"
        onClick={handlePrint}
        className="
          inline-flex items-center gap-3
          px-12 py-4 rounded-2xl
          bg-blue-900 hover:bg-blue-800 active:bg-blue-950
          text-white font-bold text-base tracking-wide
          shadow-2xl shadow-blue-900/40
          transition-all duration-150 active:scale-95
          focus:outline-none focus:ring-4 focus:ring-blue-900/40
        "
      >
        {/* Printer icon */}
        <svg
          className="w-5 h-5 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096
               a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171
               c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0
               .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231
               c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0
               h1.091A2.25 2.25 0 0 0 21 15.75V9.456
               c0-1.081-.768-2.015-1.837-2.175
               a48.055 48.055 0 0 0-1.913-.247
               M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456
               c0-1.081.768-2.015 1.837-2.175
               a48.056 48.056 0 0 1 1.913-.247
               m10.5 0a48.536 48.536 0 0 0-10.5 0
               m10.5 0V3.375
               c0-.621-.504-1.125-1.125-1.125h-8.25
               c-.621 0-1.125.504-1.125 1.125v3.659
               M18 10.5h.008v.008H18V10.5Z"
          />
        </svg>
        Print Full Report
      </button>

      <p className="text-xs text-gray-400">
        Opens print dialog · A4 landscape · all tables included
      </p>
    </div>
  );
}
