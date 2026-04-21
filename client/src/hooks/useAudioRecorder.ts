// Custom React hook that wraps the browser's MediaRecorder API.
// MediaRecorder is built into the browser — no library needed.
//
// How it works:
//   1. We ask the browser for microphone permission via getUserMedia()
//   2. We create a MediaRecorder bound to the mic stream
//   3. As audio is captured, the recorder fires "dataavailable" events with chunks
//   4. When we stop recording, we glue the chunks into one Blob and return it

import { useRef, useState } from "react";

// Pick a format the browser supports. Chrome/Edge/Firefox give webm.
// Safari gives mp4. Whisper accepts both.
function pickAudioMimeType(): string {
  if (MediaRecorder.isTypeSupported("audio/webm")) return "audio/webm";
  if (MediaRecorder.isTypeSupported("audio/mp4")) return "audio/mp4";
  return ""; // browser default
}

type RecorderResult = {
  isRecording: boolean;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<{
    blob: Blob;
    durationMs: number;
    mimeType: string;
  } | null>;
};

export function useAudioRecorder(): RecorderResult {
  const [isRecording, setIsRecording] = useState(false);

  // useRef holds values that survive re-renders but DON'T trigger re-renders when changed.
  // Perfect for the recorder instance and the chunk buffer.
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number>(0);
  const mimeTypeRef = useRef<string>("");

  async function startRecording() {
    // Ask the browser for microphone access. The first time, the user gets a permission prompt.
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const mimeType = pickAudioMimeType();
    mimeTypeRef.current = mimeType;

    // Create the recorder. If mimeType is empty string, browser picks its own.
    const recorder = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : undefined,
    );

    // Reset chunks buffer for this new recording.
    chunksRef.current = [];

    // Every time the recorder has a chunk of audio data ready, push it to our buffer.
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.start();
    startedAtRef.current = Date.now();
    recorderRef.current = recorder;
    setIsRecording(true);
  }

  async function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder) return null;

    // recorder.stop() is async-ish — it triggers a final dataavailable event
    // and then a "stop" event. We wrap it in a Promise so we can await it.
    return new Promise<{
      blob: Blob;
      durationMs: number;
      mimeType: string;
    } | null>((resolve) => {
      recorder.onstop = () => {
        // Stop all the mic tracks too — otherwise the browser keeps the mic indicator on.
        recorder.stream.getTracks().forEach((track) => track.stop());

        const mimeType = mimeTypeRef.current || "audio/webm";
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const durationMs = Date.now() - startedAtRef.current;

        setIsRecording(false);
        recorderRef.current = null;
        chunksRef.current = [];

        resolve({ blob, durationMs, mimeType });
      };

      recorder.stop();
    });
  }

  return { isRecording, startRecording, stopRecording };
}
