import useCourseStore from '../store/useCourseStore';
import infoIcon from '../assets/icons8-info-24.png';

export default function COInputs() {
  const { courseDetails, coValues, setCOValues, isFormSubmitted } =
    useCourseStore();

  if (!isFormSubmitted) return null;

  const count = Math.max(0, parseInt(courseDetails.numberOfCOs, 10) || 0);

  const handleChange = (index, value) => {
    const updated = [...coValues];
    updated[index] = value;
    setCOValues(updated);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
      {/* Card Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
        <div className="w-1 h-5 rounded-full bg-emerald-700 shrink-0" />
        <div className="flex-1">
          <h2 className="text-sm font-bold text-emerald-700 uppercase tracking-widest">
            Course Outcomes (COs)
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Enter a short description for each CO
          </p>
        </div>
        <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
      </div>

      {/* Inputs grid */}
      <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
              CO{i + 1}
            </label>
            <div className="flex items-center gap-2">
              <span className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-700 text-white text-xs font-bold">
                {i + 1}
              </span>
              <input
                id={`co-input-${i + 1}`}
                type="text"
                placeholder={`CO${i + 1} description…`}
                value={coValues[i] ?? ''}
                onChange={(e) => handleChange(i, e.target.value)}
                className="
                  w-full px-3 py-2 text-sm border border-gray-200 rounded-lg
                  bg-gray-50 text-gray-800 placeholder:text-gray-300
                  focus:outline-none focus:ring-2 focus:ring-emerald-600/30
                  focus:border-emerald-700 transition
                "
              />
            </div>
          </div>
        ))}

        {count === 0 && (
          <p className="col-span-full text-sm text-gray-400 italic py-2">
            No COs configured — check Number of COs in Course Details.
          </p>
        )}
      </div>
    </div>
  );
}
