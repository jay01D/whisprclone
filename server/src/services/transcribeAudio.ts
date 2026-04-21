// Sends an audio buffer to OpenAI's Whisper model and returns the raw transcript text.
// "whisper-1" is the model name. It accepts most common audio formats (webm, mp3, mp4, wav).

import OpenAI from "openai";
import { toFile } from "openai/uploads";

// Create one shared OpenAI client. It picks up OPENAI_API_KEY from process.env automatically.
const openai = new OpenAI();

export async function transcribeAudio(
  audioBuffer: Buffer,
  filename: string, // e.g. "audio.webm" — the extension matters, Whisper uses it to detect format
): Promise<string> {
  // Whisper's SDK wants a File-like object. `toFile` wraps our in-memory buffer
  // so we don't have to write it to disk first.
  const file = await toFile(audioBuffer, filename);

  const response = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
    // language: "en",  // optional — leave it off to auto-detect
  });

  // The SDK returns { text: "..." } when response_format is the default ("json")
  return response.text;
}
