import useCourseStore from '../store/useCourseStore';
import infoIcon from '../assets/icons8-info-24.png';

export default function PSOInputs() {
  const { courseDetails, psoValues, setPSOValues, isFormSubmitted } =
    useCourseStore();

  if (!isFormSubmitted) return null;

  const count = Math.max(0, parseInt(courseDetails.numberOfPSOs, 10) || 0);

  const handleChange = (index, value) => {
    const updated = [...psoValues];
    updated[index] = value;
    setPSOValues(updated);
  };

  // PSOs are optional — if count is 0, render a subtle placeholder card
  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
      {/* Card Header */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
        <div className="w-1 h-5 rounded-full bg-violet-700 shrink-0" />
        <div className="flex-1">
          <h2 className="text-sm font-bold text-violet-700 uppercase tracking-widest">
            Program Specific Outcomes (PSOs)
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {count > 0
              ? 'Enter a short description for each PSO'
              : 'No PSOs configured for this course'}
          </p>
        </div>
        <img src={infoIcon} alt="info" className="w-4 h-4 opacity-40" />
      </div>

      {/* Inputs grid */}
      <div className="px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {count > 0 ? (
          Array.from({ length: count }, (_, i) => (
            <div key={i} className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                PSO{i + 1}
              </label>
              <div className="flex items-center gap-2">
                <span className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-violet-700 text-white text-xs font-bold">
                  {i + 1}
                </span>
                <input
                  id={`pso-input-${i + 1}`}
                  type="text"
                  placeholder={`PSO${i + 1} description…`}
                  value={psoValues[i] ?? ''}
                  onChange={(e) => handleChange(i, e.target.value)}
                  className="
                    w-full px-3 py-2 text-sm border border-gray-200 rounded-lg
                    bg-gray-50 text-gray-800 placeholder:text-gray-300
                    focus:outline-none focus:ring-2 focus:ring-violet-600/30
                    focus:border-violet-700 transition
                  "
                />
              </div>
            </div>
          ))
        ) : (
          <p className="col-span-full text-sm text-gray-400 italic py-2">
            Set Number of PSOs to &gt; 0 in Course Details to enable this section.
          </p>
        )}
      </div>
    </div>
  );
}
