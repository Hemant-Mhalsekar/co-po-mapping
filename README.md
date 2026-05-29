# CO-PO Mapper: Academic Outcome Attainment Tool

A browser-based tool for computing and reporting Course Outcome (CO) and Program Outcome (PO) attainment in engineering education. Built for faculty who need to produce NBA-compliant attainment reports without relying on spreadsheets or proprietary software.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Getting Started](#getting-started)
5. [How To Use](#how-to-use)
6. [Project Structure](#project-structure)
7. [Known Limitations](#known-limitations)
8. [Author](#author)

---

## Project Overview

Engineering colleges accredited under the National Board of Accreditation (NBA) framework are required to measure how well students achieve defined course and program outcomes. Most faculty do this in Excel, which means formula errors, inconsistent formats, and a fresh spreadsheet every semester.

CO-PO Mapper is a single-page application that handles the full attainment workflow in one place. A faculty member enters course details, defines outcomes, uploads a student roster from Excel, records CIE and SEE marks, captures feedback scores, and receives a computed attainment report. The final report can be printed to PDF in one click. All data lives in memory for the duration of the session. Nothing is sent to a server.

The tool is intended for individual faculty use at the end of a semester. It does not require an account, a database, or any network connection after the initial page load.

---

## Features

**Course Details Entry**

The tool starts with a structured form covering sixteen fields: programme name, department, course teacher, course code, semester, course title, academic year, number of students, class, division, CO threshold percentage, institute target percentage, and the counts of COs, POs, PSOs, and maximum SEE marks. Validation runs on blur for each field. The academic year field enforces the YYYY-YYYY format. All number fields reject non-integer values. On submission, the form collapses into a read-only summary card that shows all sixteen values in a grid. An Edit button reopens the form with the original values intact.

**Outcome Definition**

After the course details are submitted, three input panels appear for Course Outcomes, Program Outcomes, and Program Specific Outcomes. The number of inputs in each panel is driven by the counts entered in the form. Each input accepts a short description of the outcome. A single Confirm button locks all three panels at once and shows a read-only summary below each panel.

**Student Roster Upload**

The tool accepts a single-sheet Excel file (.xlsx) containing three columns with the exact headers: Sr. No, Roll No, and Name of the student. The file is parsed entirely in the browser using SheetJS. If the file has more than one sheet, or if the column headers do not match exactly, an error toast appears and no data is stored. On a successful parse, the first five rows are shown as a preview table. The full student list is held in the Zustand store for the rest of the session.

**CIE Marks Entry**

Two separate CIE tables appear side by side after the student roster is loaded. Table 1 covers the first internal test and Table 2 covers the second. Each table has one column per CO and one row per student. Marks are entered as numbers with a maximum equal to the SEE Marks value set in the course details. The table calculates each student's total and percentage in real time. Column averages appear in a footer row. Any column whose average meets or exceeds the CO threshold is highlighted.

**SEE Marks Entry**

The Semester End Examination table follows the same structure as the CIE tables. One column per CO, one row per student, live totals and percentages, and a highlighted footer for columns above the threshold.

**Student Feedback**

A feedback table collects one text comment and one numeric score (0 to 10) per student. Scores are averaged and displayed at the bottom. Cells are colour-coded by score range: green for high, amber for mid-range, and red for low.

**Attainment Calculation**

Three summary tables are computed automatically from the marks data already entered.

Table 5 shows the combined average per CO across CIE Test 1, CIE Test 2, and SEE. The combined percentage is compared against the threshold.

Table 6 determines the Level of Attainment for each CO based on the percentage of students whose combined average meets or exceeds the threshold. Level 1 means fewer than 40 percent of students cleared the threshold. Level 2 means 40 to 60 percent did. Level 3 means more than 60 percent did.

Table 8 is the CO-PO correlation matrix. Faculty enter a correlation strength of 1, 2, or 3 for each CO-PO and CO-PSO pair. PO and PSO attainment is then computed as a weighted average of CO attainment levels using the entered correlations. All three tables update immediately whenever marks or correlations change.

**Print Report**

A print button appears at the bottom of the page once the Excel file is loaded. Clicking it opens the browser's native print dialog. The print target is the full visible page content: logo, title, course summary, all outcome descriptions, all six tables, and the feedback section. Buttons and input borders are suppressed in the printed output via CSS media rules. The page is set to A4 landscape with 10mm margins. Background colours are preserved so table headers and attainment badges remain legible in the printed copy.

---

## Tech Stack

**React 19 with Vite**

React handles the component tree and local state. Vite is the build tool and development server. Vite's module graph makes hot-reloading fast during development, and the production build output is small enough to serve from any static host.

**Zustand**

All shared application state lives in a single Zustand store. This includes course details, outcome arrays, student data, marks entries, feedback rows, CO-PO mapping matrices, and the two global flags (isFormSubmitted, isExcelLoaded). Zustand was chosen because it has no boilerplate, no context wrapping, and no reducers. Each component reads exactly the slices it needs.

**Tailwind CSS v3**

Tailwind provides all styling via utility classes. Custom CSS is limited to toast animations and the print media block. Tailwind's JIT compiler keeps the output stylesheet small.

**react-hook-form**

The course details form uses react-hook-form for registration, validation, and error state. This avoids controlled inputs across sixteen fields and keeps the form's re-render surface small. Validation runs on blur using the library's built-in mode setting.

**SheetJS (xlsx)**

The Excel parser runs entirely in the browser. SheetJS reads the uploaded file as an ArrayBuffer, converts it to a 2D array, and the component validates headers before mapping rows to student objects. No server upload is involved.

**react-to-print v3**

Print is triggered by passing a ref to the visible page content div into useReactToPrint. The library creates a hidden iframe, copies the ref's innerHTML and the page's stylesheets into it, and calls window.print() on the iframe. The PAGE_STYLE string injected via the pageStyle prop handles layout, colour accuracy, and the suppression of interactive elements in the print output.

---

## Getting Started

**Prerequisites**

Node.js 18 or later is required. The project uses npm as the package manager.

**Installation**

Clone the repository and install dependencies.

```bash
git clone https://github.com/hemantmhalsekar/co-po-mapper.git
cd co-po-mapper
npm install
```

**Running Locally**

```bash
npm run dev
```

The development server starts at http://localhost:5173. The app runs entirely in the browser. No environment variables or backend services are needed.

**Building for Production**

```bash
npm run build
```

The output is written to the dist/ directory and can be served from any static file host.

---

## How To Use

The app is designed to be completed in one sitting, top to bottom. Each section only appears after the preceding step is finished.

**Step 1: Course Details**

Fill in all sixteen fields in the Course Details form. Pay attention to the Academic Year field, which requires the format YYYY-YYYY (for example, 2024-2025). Submit the form using the Save and Continue button. The form collapses to a summary card.

**Step 2: Outcomes**

Enter descriptions for each Course Outcome, Program Outcome, and Program Specific Outcome. The number of input fields matches the counts entered in Step 1. Click Confirm to lock the values. A read-only summary of each outcome appears below its panel.

**Step 3: Student Roster**

Prepare an Excel file (.xlsx) with exactly one sheet. The first row must contain these three column headers in this exact order: Sr. No, Roll No, Name of the student. Click the upload area to browse for the file, then click Load Excel. If validation passes, a preview of the first five rows appears. If it fails, an error message describes what was wrong.

**Step 4: Marks Entry**

Enter marks in the two CIE tables and the SEE table. Each cell accepts a number up to the maximum marks value set in Step 1. Totals, percentages, and column averages update as you type. Columns that meet the CO threshold are highlighted automatically.

**Step 5: Feedback**

Enter a short text comment and a score from 0 to 10 for each student in the Feedback table.

**Step 6: Attainment**

Scroll to the Attainment section. Tables 5 and 6 are computed automatically. In Table 8, select a correlation strength of 1, 2, or 3 for each CO-PO and CO-PSO pair. PO and PSO attainment values update as you make selections.

**Step 7: Print**

Click the Print Full Report button at the bottom of the page. The browser's print dialog opens. The page is pre-configured for A4 landscape. Send to a printer or save as PDF.

---

## Project Structure

```
co-po-mapper/
├── index.html                  Entry HTML file, mounts the React app
├── vite.config.js              Vite configuration with React plugin
├── tailwind.config.js          Tailwind content paths
├── postcss.config.js           PostCSS config for Tailwind processing
├── package.json                Dependencies and npm scripts
│
└── src/
    ├── main.jsx                React root render, mounts App into #root
    ├── App.jsx                 Top-level layout, global Toast, printRef, beforeunload guard
    ├── index.css               Tailwind imports, toast animations, print media block
    │
    ├── assets/
    │   ├── LogoHeader.png      Institution logo displayed at the top of the page
    │   ├── DMClogoicon.ico     Browser tab favicon
    │   └── icons8-info-24.png  Info icon used in section card headers
    │
    ├── store/
    │   └── useCourseStore.js   Single Zustand store: all app state and actions
    │
    └── components/
        ├── CourseDetailsForm.jsx   Step 1 form with 16 fields, validation, summary card
        ├── OutcomesPanel.jsx       Wrapper that renders POInputs, COInputs, PSOInputs together
        ├── POInputs.jsx            Dynamic PO description inputs, syncs to store
        ├── COInputs.jsx            Dynamic CO description inputs, syncs to store
        ├── PSOInputs.jsx           Dynamic PSO description inputs, syncs to store
        ├── ExcelUpload.jsx         File input, SheetJS parse, header validation, preview
        ├── PrintButton.jsx         Print trigger using react-to-print v3 contentRef API
        ├── PrintableReport.jsx     Read-only static report layout (reserved for future use)
        ├── Toast.jsx               Fixed top-right error toast with fade animation and auto-dismiss
        │
        └── tables/
            ├── CIEMarksTable.jsx   Dual CIE entry tables with live totals and threshold highlights
            ├── SEEMarksTable.jsx   SEE marks table with same calculation and highlight logic
            ├── FeedbackTable.jsx   Text and score inputs per student, averaged score footer
            └── AttainmentTable.jsx Tables 5, 6, and 8: attainment calculation and CO-PO matrix
```

---

## Known Limitations

The application holds all data in memory. Refreshing or closing the browser tab discards everything. There is no save, export, or resume feature. A beforeunload warning is shown when you attempt to leave the page, but it does not prevent data loss if dismissed.

The Excel upload expects headers that match exactly, including capitalisation and spacing. Files exported from Google Sheets sometimes add trailing whitespace or change quote styles. These files will fail validation until the headers are corrected manually.

The print output depends on the browser's print engine. Background colours may not print in some browsers unless the user enables "Background graphics" or the equivalent setting in the print dialog. The PAGE_STYLE block sets print-color-adjust: exact, but some browsers override this preference.

The CO-PO mapping matrix in Table 8 is local component state and is not persisted to the Zustand store in a way that survives page navigation within a single-page app context. Attainment values in Table 8 are correct for the current session but would not survive a component unmount.

The tool does not validate that the number of students in the Excel file matches the Number of Students field in the course details form. It uses the actual number of rows parsed from the file.

---

## Author

**Hemant Mhalsekar**

Live: https://co-po-pos-mapping.netlify.app/

GitHub: https://github.com/Hemant-Mhalsekar

LinkedIn: https://www.linkedin.com/in/hemant-mhalsekar-464a50244/

Portfolio: https://hemant-mhalsekar.netlify.app/
