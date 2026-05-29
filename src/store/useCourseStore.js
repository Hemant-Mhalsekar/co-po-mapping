import { create } from 'zustand';

const useCourseStore = create((set) => ({
  // ─── State ───────────────────────────────────────────────────────────────

  /** All 16 course form fields */
  courseDetails: {
    institutionName: '',
    departmentName: '',
    programName: '',
    courseName: '',
    courseCode: '',
    courseType: '',
    semester: '',
    academicYear: '',
    facultyName: '',
    designation: '',
    totalStudents: '',
    cieTotalMarks: '',
    seeTotalMarks: '',
    cieWeightage: '',
    seeWeightage: '',
    attainmentThreshold: '',
  },

  /** Program Outcomes — array of strings, e.g. ['PO1', 'PO2', ...] */
  poValues: [],

  /** Course Outcomes — array of strings, e.g. ['CO1', 'CO2', ...] */
  coValues: [],

  /** Program Specific Outcomes — array of strings, e.g. ['PSO1', 'PSO2', ...] */
  psoValues: [],

  /** Rows parsed from the uploaded Excel file */
  studentData: [],

  /**
   * CIE / SEE marks per student per CO.
   * Shape: { [studentId_COLabel]: { cie: number, see: number } }
   */
  marksData: {},

  /** Feedback / attainment results array */
  feedbackData: [],

  /** True once the course-details form has been submitted */
  isFormSubmitted: false,

  /** True once an Excel file has been successfully loaded */
  isExcelLoaded: false,

  /** CO × PO correlation mapping matrix (synced from AttainmentTable) */
  coPoMappingData: {},

  /** CO × PSO correlation mapping matrix (synced from AttainmentTable) */
  coPsoMappingData: {},

  /** Message for the global app-level Toast (empty = no toast shown) */
  globalToastMsg: '',

  /** Incremented on each new toast to force Toast remount + timer reset */
  globalToastKey: 0,

  // ─── Actions ─────────────────────────────────────────────────────────────

  /**
   * Merge partial or full courseDetails updates.
   * @param {Partial<typeof courseDetails>} details
   */
  setCourseDetails: (details) =>
    set((state) => ({
      courseDetails: { ...state.courseDetails, ...details },
    })),

  /**
   * Replace the full PO values array.
   * @param {string[]} values
   */
  setPOValues: (values) => set({ poValues: values }),

  /**
   * Replace the full CO values array.
   * @param {string[]} values
   */
  setCOValues: (values) => set({ coValues: values }),

  /**
   * Replace the full PSO values array.
   * @param {string[]} values
   */
  setPSOValues: (values) => set({ psoValues: values }),

  /**
   * Replace student rows (from Excel parse).
   * @param {object[]} data
   */
  setStudentData: (data) => set({ studentData: data }),

  /**
   * Merge marks entries into marksData.
   * Pass a partial object to update specific keys without wiping others.
   * @param {object} data  e.g. { 'USN123_CO1': { cie: 18, see: 52 } }
   */
  setMarksData: (data) =>
    set((state) => ({
      marksData: { ...state.marksData, ...data },
    })),

  /**
   * Replace the feedback / attainment results array.
   * @param {object[]} data
   */
  setFeedbackData: (data) => set({ feedbackData: data }),

  /**
   * Set whether the course-details form has been submitted.
   * @param {boolean} value
   */
  setFormSubmitted: (value) => set({ isFormSubmitted: value }),

  /**
   * Set whether an Excel file has been successfully loaded.
   * @param {boolean} value
   */
  setExcelLoaded: (value) => set({ isExcelLoaded: value }),

  /**
   * Replace the CO × PO correlation mapping object.
   * @param {object} data  e.g. { '0_0': '3', '0_1': '2' }
   */
  setCoPoMappingData: (data) => set({ coPoMappingData: data }),

  /**
   * Replace the CO × PSO correlation mapping object.
   * @param {object} data
   */
  setCoPsoMappingData: (data) => set({ coPsoMappingData: data }),

  /**
   * Show a global toast message at the App level.
   * @param {string} msg
   */
  showGlobalToast: (msg) =>
    set((state) => ({
      globalToastMsg: msg,
      globalToastKey: state.globalToastKey + 1,
    })),

  /** Clear the global toast. */
  clearGlobalToast: () => set({ globalToastMsg: '' }),
}));

export default useCourseStore;
