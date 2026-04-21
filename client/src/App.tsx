// The main page. Wires together:
//   - the audio recorder hook
//   - the mic button
//   - the transcript display
//   - the API call to our backend

import { useState } from "react";
import { useAudioRecorder } from "./hooks/useAudioRecorder.js";
import { MicButton } from "./components/MicButton.js";
import { TranscriptDisplay } from "./components/TranscriptDisplay.js";

// Backend URL — in dev, our Express server runs on port 4000.
const API_URL = "http://localhost:4000";

export default function App() {
  const { isRecording, startRecording, stopRecording } = useAudioRecorder();

  const [isBusy, setIsBusy] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function handlePressStart() {
    if (isBusy) return;
    setErrorMessage("");
    try {
      await startRecording();
    } catch (err) {
      // Most common reason: user denied mic permission.
      setErrorMessage("Could not access microphone. Did you allow permission?");
      console.error(err);
    }
  }

  async function handlePressEnd() {
    if (!isRecording) return;

    const result = await stopRecording();
    if (!result) return;

    const { blob, durationMs, mimeType } = result;

    // If the user barely held the button, skip the API call.
    if (durationMs < 300) {
      setErrorMessage("Hold the button longer to record.");
      return;
    }

    setIsBusy(true);
    try {
      // multipart/form-data is the format browsers use to upload files.
      // FormData builds it for us.
      const formData = new FormData();
      const extension = mimeType.includes("mp4") ? "mp4" : "webm";
      formData.append("audio", blob, `audio.${extension}`);
      formData.append("durationMs", String(durationMs));

      const response = await fetch(`${API_URL}/dictate`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || `request failed: ${response.status}`);
      }

      const data = await response.json();
      setTranscript(data.polishedText);
    } catch (err) {
      console.error(err);
      setErrorMessage(
        err instanceof Error ? err.message : "something went wrong",
      );
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 gap-8">
      <header className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">WhisprClone</h1>
        <p className="text-gray-600 mt-1">
          Hold the mic, speak, release. That's it.
        </p>
      </header>

      <MicButton
        isRecording={isRecording}
        isBusy={isBusy}
        onPressStart={handlePressStart}
        onPressEnd={handlePressEnd}
      />

      {errorMessage && <p className="text-red-600 text-sm">{errorMessage}</p>}

      <TranscriptDisplay text={transcript} />
    </div>
  );
}
