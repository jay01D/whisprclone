// POST /dictate
// Receives an audio file from the frontend, runs the full pipeline:
//   audio → Whisper (transcribe) → GPT (cleanup) → Mongo (save) → JSON response

import { Router } from "express";
import multer from "multer";

import { transcribeAudio } from "../services/transcribeAudio.js";
import { cleanupText } from "../services/cleanupText.js";
import { Session } from "../db/Session.js";

export const dictateRouter = Router();

// multer is the middleware that parses "multipart/form-data" requests
// (the format browsers use to upload files).
// memoryStorage keeps the file in RAM as a Buffer — no disk write.
// The 25 MB limit matches Whisper's max file size.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

// `upload.single("audio")` tells multer to expect ONE file in the form field named "audio".
// After it runs, the file is at req.file.
dictateRouter.post("/", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "no audio file uploaded" });
    }

    // The frontend sends a webm blob (Chrome/Edge) or mp4 (Safari).
    // We pass the original filename so Whisper knows the format.
    const audioBuffer = req.file.buffer;
    const filename = req.file.originalname || "audio.webm";

    // Optional: the frontend can send the recording duration in the form data.
    const durationMs = Number(req.body.durationMs) || 0;

    console.log(
      `received audio: ${audioBuffer.length} bytes, file=${filename}`,
    );

    // Step 1: Whisper transcribes the audio.
    const rawText = await transcribeAudio(audioBuffer, filename);
    console.log(`raw transcript: "${rawText}"`);

    // Step 2: GPT cleans it up.
    const polishedText = await cleanupText(rawText);
    console.log(`polished: "${polishedText}"`);

    // Step 3: Save to mongo so we have a history.
    const saved = await Session.create({
      rawText,
      polishedText,
      durationMs,
    });

    // Step 4: Send everything back to the frontend.
    return res.json({
      sessionId: saved._id,
      rawText,
      polishedText,
    });
  } catch (error) {
    // Log the real error to the server console for debugging,
    // but send a generic message to the client (don't leak internals).
    console.error("dictate error:", error);
    return res
      .status(500)
      .json({ error: "something went wrong, check server logs" });
  }
});
