// Takes a raw, messy transcript and asks GPT to clean it up:
// remove filler words (um, uh, like), fix grammar, add punctuation,
// but DON'T change the meaning or invent content.

import OpenAI from "openai";

const openai = new OpenAI();

// The system prompt is the instruction GPT follows.
// Keep it tight — long prompts cost more tokens and add latency.
const SYSTEM_PROMPT = `You are a transcription editor. Your job:
- Remove filler words like "um", "uh", "like", "you know"
- Fix grammar and add proper punctuation and capitalization
- Keep the speaker's meaning and tone exactly
- Do NOT add new ideas, facts, or sentences
- Do NOT explain what you changed — just return the cleaned text

Return only the cleaned text, nothing else.`;

export async function cleanupText(rawTranscript: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini", // cheap + fast, good enough for cleanup
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: rawTranscript },
    ],
    temperature: 0.2, // low temperature = less creative = more faithful to original
  });

  // The reply comes back at choices[0].message.content
  const cleaned = response.choices[0]?.message?.content?.trim();

  if (!cleaned) {
    // If GPT returned nothing, fall back to the raw transcript
    // so the user at least gets something useful.
    return rawTranscript;
  }

  return cleaned;
}
