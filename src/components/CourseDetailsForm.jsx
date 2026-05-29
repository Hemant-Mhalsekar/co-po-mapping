import { useForm } from 'react-hook-form';
import useCourseStore from '../store/useCourseStore';
import infoIcon from '../assets/icons8-info-24.png';

// ─── Constants ───────────────────────────────────────────────────────────────

const SEMESTERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const DIVISIONS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'Not Applicable'];

// ─── Helper sub-components ────────────────────────────────────────────────────

/** Section heading with blue accent bar and info icon */
function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-2 mb-4 mt-2">
      <div className="w-1 h-5 rounded-full bg-blue-900" />
      <h2 className="text-sm font-semibold text-blue-900 uppercase tracking-widest">
        {children}
      </h2>
      <img src={infoIcon} alt="info" className="w-4 h-4 opacity-50" />
    </div>
  );
}

/** Reusable label + input wrapper */
function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        {label}
        <span className="text-red-400 ml-0.5">*</span>
      </label>
      {children}
      {error && (
        <p className="text-xs text-red-500 mt-0.5">{error.message}</p>
      )}
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 text-gray-800 ' +
  'focus:outline-none focus:ring-2 focus:ring-blue-900/30 focus:border-blue-900 transition ' +
  'placeholder:text-gray-300 disabled:bg-gray-100 disabled:text-gray-400';

const errorInputCls =
  'w-full px-3 py-2 text-sm border border-red-400 rounded-lg bg-red-50 text-gray-800 ' +
  'focus:outline-none focus:ring-2 focus:ring-red-300 transition placeholder:text-gray-300';

// ─── Summary Card ─────────────────────────────────────────────────────────────

const SUMMARY_FIELDS = [
  { key: 'programmeName',         label: 'Programme Name' },
  { key: 'department',            label: 'Department' },
  { key: 'courseTeacher',         label: 'Course Teacher' },
  { key: 'courseCode',            label: 'Course Code' },
  { key: 'semester',              label: 'Semester' },
  { key: 'courseTitle',           label: 'Course Title' },
  { key: 'academicYear',          label: 'Academic Year' },
  { key: 'numberOfStudents',      label: 'No. of Students' },
  { key: 'class',                 label: 'Class' },
  { key: 'division',              label: 'Division' },
  { key: 'coThreshold',           label: 'CO Threshold %' },
  { key: 'instituteTarget',       label: 'Institute Target %' },
  { key: 'numberOfCOs',           label: 'Number of COs' },
  { key: 'numberOfPOs',           label: 'Number of POs' },
  { key: 'numberOfPSOs',          label: 'Number of PSOs' },
  { key: 'seeMarks',              label: 'SEE Marks' },
];

function SummaryCard({ data, onEdit }) {
  return (
    <div className="mt-8 bg-white rounded-2xl shadow-2xl border border-blue-100 overflow-hidden">
      {/* Card Header */}
      <div className="bg-blue-900 px-6 py-4 flex items-center justify-between">
        <div>
          <p className="text-blue-200 text-xs uppercase tracking-widest font-semibold">
            Course Details
          </p>
          <h3 className="text-white text-lg font-bold mt-0.5">
            {data.courseTitle || '—'}
          </h3>
        </div>
        <button
          onClick={onEdit}
          className="text-xs font-semibold text-blue-200 hover:text-white border border-blue-400 hover:border-white px-3 py-1.5 rounded-lg transition"
        >
          ✏ Edit
        </button>
      </div>

      {/* Grid of fields */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-px bg-gray-100">
        {SUMMARY_FIELDS.map(({ key, label }) => (
          <div key={key} className="bg-white px-4 py-3">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
              {label}
            </p>
            <p className="text-sm font-semibold text-gray-800">
              {data[key] !== undefined && data[key] !== '' ? String(data[key]) : '—'}
            </p>
          </div>
        ))}
      </div>

      {/* Footer badge */}
      <div className="px-6 py-3 bg-green-50 border-t border-green-100 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
        <p className="text-xs font-medium text-green-700">
          Course details saved. Proceed to enter COs, POs, and student data.
        </p>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CourseDetailsForm() {
  const { courseDetails, setCourseDetails, setFormSubmitted, isFormSubmitted } =
    useCourseStore();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: courseDetails,
    mode: 'onBlur',
  });

  // Persist to store and flip the flag
  const onSubmit = (data) => {
    setCourseDetails(data);
    setFormSubmitted(true);
  };

  // Allow editing — resets flag, form retains values via defaultValues
  const handleEdit = () => setFormSubmitted(false);

  // ── Render: post-submit summary ──────────────────────────────────────────
  if (isFormSubmitted) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <SummaryCard data={courseDetails} onEdit={handleEdit} />
      </div>
    );
  }

  // ── Render: form ─────────────────────────────────────────────────────────
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
      >
        {/* Form Header */}
        <div className="bg-blue-900 px-6 py-5">
          <p className="text-blue-300 text-xs uppercase tracking-widest font-semibold">
            Step 1
          </p>
          <h1 className="text-white text-xl font-bold mt-1">
            Course Details
          </h1>
          <p className="text-blue-200 text-xs mt-1">
            Fill in all fields accurately. All fields are mandatory.
          </p>
        </div>

        <div className="px-6 py-6 space-y-8">

          {/* ── Section 1: Programme Info ─────────────────────────────── */}
          <div>
            <SectionLabel>Programme Information</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* 1. Programme Name */}
              <Field label="Programme Name" error={errors.programmeName}>
                <input
                  type="text"
                  placeholder="e.g. B.E. Computer Engineering"
                  className={errors.programmeName ? errorInputCls : inputCls}
                  {...register('programmeName', {
                    required: 'Programme name is required',
                  })}
                />
              </Field>

              {/* 2. Department */}
              <Field label="Department" error={errors.department}>
                <input
                  type="text"
                  placeholder="e.g. Computer Science"
                  className={errors.department ? errorInputCls : inputCls}
                  {...register('department', {
                    required: 'Department is required',
                  })}
                />
              </Field>

              {/* 3. Course Teacher */}
              <Field label="Course Teacher" error={errors.courseTeacher}>
                <input
                  type="text"
                  placeholder="Faculty full name"
                  className={errors.courseTeacher ? errorInputCls : inputCls}
                  {...register('courseTeacher', {
                    required: 'Course teacher is required',
                  })}
                />
              </Field>

              {/* 4. Course Code */}
              <Field label="Course Code" error={errors.courseCode}>
                <input
                  type="text"
                  placeholder="e.g. CS501"
                  className={errors.courseCode ? errorInputCls : inputCls}
                  {...register('courseCode', {
                    required: 'Course code is required',
                  })}
                />
              </Field>

              {/* 5. Semester */}
              <Field label="Semester" error={errors.semester}>
                <select
                  className={errors.semester ? errorInputCls : inputCls}
                  {...register('semester', {
                    required: 'Semester is required',
                  })}
                >
                  <option value="">— Select Semester —</option>
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </Field>

              {/* 6. Course Title */}
              <Field label="Course Title" error={errors.courseTitle}>
                <input
                  type="text"
                  placeholder="e.g. Data Structures"
                  className={errors.courseTitle ? errorInputCls : inputCls}
                  {...register('courseTitle', {
                    required: 'Course title is required',
                  })}
                />
              </Field>

              {/* 7. Academic Year */}
              <Field label="Academic Year" error={errors.academicYear}>
                <input
                  type="text"
                  placeholder="e.g. 2024-2025"
                  className={errors.academicYear ? errorInputCls : inputCls}
                  {...register('academicYear', {
                    required: 'Academic year is required',
                    pattern: {
                      value: /^\d{4}-\d{4}$/,
                      message: 'Format must be YYYY-YYYY (e.g. 2024-2025)',
                    },
                    validate: (v) => {
                      const [start, end] = v.split('-').map(Number);
                      if (end !== start + 1)
                        return 'End year must be start year + 1';
                      return true;
                    },
                  })}
                />
              </Field>

              {/* 8. Number of Students */}
              <Field label="Number of Students" error={errors.numberOfStudents}>
                <input
                  type="number"
                  min={1}
                  placeholder="e.g. 60"
                  className={errors.numberOfStudents ? errorInputCls : inputCls}
                  {...register('numberOfStudents', {
                    required: 'Number of students is required',
                    valueAsNumber: true,
                    min: { value: 1, message: 'Must be at least 1' },
                    validate: (v) =>
                      Number.isInteger(v) || 'Must be a whole number',
                  })}
                />
              </Field>

              {/* 9. Class */}
              <Field label="Class" error={errors.class}>
                <input
                  type="text"
                  placeholder="e.g. SE / TE / BE"
                  className={errors.class ? errorInputCls : inputCls}
                  {...register('class', {
                    required: 'Class is required',
                  })}
                />
              </Field>

              {/* 10. Division */}
              <Field label="Division" error={errors.division}>
                <select
                  className={errors.division ? errorInputCls : inputCls}
                  {...register('division', {
                    required: 'Division is required',
                  })}
                >
                  <option value="">— Select Division —</option>
                  {DIVISIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </Field>

            </div>
          </div>

          {/* ── Section 2: Attainment Config ─────────────────────────── */}
          <div>
            <SectionLabel>Attainment Configuration</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

              {/* 11. CO Threshold % */}
              <Field label="CO Threshold %" error={errors.coThreshold}>
                <input
                  type="number"
                  min={1}
                  max={100}
                  placeholder="e.g. 60"
                  className={errors.coThreshold ? errorInputCls : inputCls}
                  {...register('coThreshold', {
                    required: 'CO threshold is required',
                    valueAsNumber: true,
                    min: { value: 1, message: 'Must be ≥ 1' },
                    max: { value: 100, message: 'Must be ≤ 100' },
                    validate: (v) =>
                      Number.isInteger(v) || 'Must be a whole number',
                  })}
                />
              </Field>

              {/* 12. Institute Target % */}
              <Field label="Institute Target %" error={errors.instituteTarget}>
                <input
                  type="number"
                  min={1}
                  max={100}
                  placeholder="e.g. 70"
                  className={errors.instituteTarget ? errorInputCls : inputCls}
                  {...register('instituteTarget', {
                    required: 'Institute target is required',
                    valueAsNumber: true,
                    min: { value: 1, message: 'Must be ≥ 1' },
                    max: { value: 100, message: 'Must be ≤ 100' },
                    validate: (v) =>
                      Number.isInteger(v) || 'Must be a whole number',
                  })}
                />
              </Field>

              {/* 16. SEE Marks */}
              <Field label="SEE Marks (Max)" error={errors.seeMarks}>
                <input
                  type="number"
                  min={1}
                  placeholder="e.g. 100"
                  className={errors.seeMarks ? errorInputCls : inputCls}
                  {...register('seeMarks', {
                    required: 'SEE marks is required',
                    valueAsNumber: true,
                    min: { value: 1, message: 'Must be at least 1' },
                    validate: (v) =>
                      Number.isInteger(v) || 'Must be a whole number',
                  })}
                />
              </Field>

            </div>
          </div>

          {/* ── Section 3: Outcome Counts ─────────────────────────────── */}
          <div>
            <SectionLabel>Outcome Counts</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

              {/* 13. Number of COs */}
              <Field label="Number of COs" error={errors.numberOfCOs}>
                <input
                  type="number"
                  min={1}
                  placeholder="e.g. 6"
                  className={errors.numberOfCOs ? errorInputCls : inputCls}
                  {...register('numberOfCOs', {
                    required: 'Number of COs is required',
                    valueAsNumber: true,
                    min: { value: 1, message: 'Must be at least 1' },
                    validate: (v) =>
                      Number.isInteger(v) || 'Must be a whole number',
                  })}
                />
              </Field>

              {/* 14. Number of POs */}
              <Field label="Number of POs" error={errors.numberOfPOs}>
                <input
                  type="number"
                  min={1}
                  placeholder="e.g. 12"
                  className={errors.numberOfPOs ? errorInputCls : inputCls}
                  {...register('numberOfPOs', {
                    required: 'Number of POs is required',
                    valueAsNumber: true,
                    min: { value: 1, message: 'Must be at least 1' },
                    validate: (v) =>
                      Number.isInteger(v) || 'Must be a whole number',
                  })}
                />
              </Field>

              {/* 15. Number of PSOs */}
              <Field label="Number of PSOs" error={errors.numberOfPSOs}>
                <input
                  type="number"
                  min={0}
                  placeholder="e.g. 2"
                  className={errors.numberOfPSOs ? errorInputCls : inputCls}
                  {...register('numberOfPSOs', {
                    required: 'Number of PSOs is required',
                    valueAsNumber: true,
                    min: { value: 0, message: 'Must be 0 or more' },
                    validate: (v) =>
                      Number.isInteger(v) || 'Must be a whole number',
                  })}
                />
              </Field>

            </div>
          </div>

          {/* ── Submit Button ─────────────────────────────────────────── */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="
                inline-flex items-center gap-2 px-8 py-3 rounded-xl
                bg-blue-900 hover:bg-blue-800 active:bg-blue-950
                text-white text-sm font-semibold tracking-wide
                shadow-lg shadow-blue-900/30
                transition-all duration-150
                disabled:opacity-60 disabled:cursor-not-allowed
              "
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Saving…
                </>
              ) : (
                <>
                  Save & Continue
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </>
              )}
            </button>
          </div>

        </div>{/* /px-6 py-6 */}
      </form>
    </div>
  );
}
