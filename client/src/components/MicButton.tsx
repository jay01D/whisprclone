// The big round button. Hold to record, release to stop.
// Visual states: idle (blue), recording (pulsing red), disabled (grey while transcribing).

type MicButtonProps = {
  isRecording: boolean;
  isBusy: boolean; // true while we're uploading + waiting for the API
  onPressStart: () => void;
  onPressEnd: () => void;
};

export function MicButton({
  isRecording,
  isBusy,
  onPressStart,
  onPressEnd,
}: MicButtonProps) {
  // Decide the button color based on state.
  let stateClasses = "bg-blue-600 hover:bg-blue-700"; // idle
  if (isRecording) stateClasses = "bg-red-600 animate-pulse";
  if (isBusy) stateClasses = "bg-gray-400 cursor-not-allowed";

  let label = "Hold to record";
  if (isRecording) label = "Recording... release to stop";
  if (isBusy) label = "Transcribing...";

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        disabled={isBusy}
        // onMouseDown/Up handle mouse, onTouchStart/End handle mobile.
        onMouseDown={onPressStart}
        onMouseUp={onPressEnd}
        onMouseLeave={() => isRecording && onPressEnd()} // safety: if mouse leaves while pressed, stop
        onTouchStart={onPressStart}
        onTouchEnd={onPressEnd}
        className={`w-32 h-32 rounded-full text-white text-2xl font-bold shadow-lg transition-colors ${stateClasses}`}
      >
        {/* Mic emoji as a simple icon — no icon library needed. */}
        🎤
      </button>
      <p className="text-gray-700 text-sm">{label}</p>
    </div>
  );
}
