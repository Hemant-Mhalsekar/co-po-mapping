import { useState, useEffect } from 'react';

/**
 * Fixed top-right toast with fade-in-right / fade-out-right animation.
 * Auto-dismisses after 5 s. The `key` prop on the caller should be
 * incremented on each new error so the component remounts and restarts timers.
 *
 * @param {{ message: string, onDismiss: () => void }} props
 */
export default function Toast({ message, onDismiss }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => setExiting(true), 4700);
    const doneTimer = setTimeout(() => onDismiss(), 5000);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onDismiss]);

  const dismiss = () => {
    setExiting(true);
    setTimeout(onDismiss, 300);
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`
        fixed top-5 right-5 z-50
        flex items-start gap-3
        max-w-sm w-full
        bg-red-600 text-white
        rounded-xl shadow-2xl shadow-red-900/40
        px-4 py-3
        ${exiting ? 'toast-exit' : 'toast-enter'}
      `}
    >
      {/* Warning icon */}
      <svg
        className="w-5 h-5 shrink-0 mt-0.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
        />
      </svg>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-snug">Validation Error</p>
        <p className="text-xs text-red-100 mt-0.5 leading-relaxed whitespace-pre-line">
          {message}
        </p>
      </div>

      {/* Dismiss */}
      <button
        onClick={dismiss}
        className="shrink-0 text-red-200 hover:text-white transition mt-0.5"
        aria-label="Dismiss notification"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}
