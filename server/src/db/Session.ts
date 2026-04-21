// A "Session" is one dictation: the user spoke, we transcribed, we cleaned up.
// We save it so you can browse history later (and so you have a trail to debug).

import mongoose, { Schema, InferSchemaType } from "mongoose";

// Define the shape of a session document.
// Each field is a column in the mongo collection.
const sessionSchema = new Schema(
  {
    rawText: { type: String, required: true }, // what Whisper heard
    polishedText: { type: String, required: true }, // what GPT cleaned up
    durationMs: { type: Number, default: 0 }, // how long the audio was
  },
  {
    timestamps: true, // automatically adds createdAt + updatedAt fields
  },
);

// TypeScript trick: derive the TS type from the schema so we don't repeat ourselves.
export type SessionDoc = InferSchemaType<typeof sessionSchema>;

// The model is what we actually use to read/write documents.
// e.g. Session.create({...}), Session.find(), Session.findById(...)
export const Session = mongoose.model("Session", sessionSchema);
