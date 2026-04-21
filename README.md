# WhisprClone

A simplified, browser-based clone of [Wispr Flow](https://wisprflow.ai/).
Hold a button, speak, release — get a clean, polished transcript.

Built as a learning project to practice the full stack:
React + Express + MongoDB + Docker + the OpenAI API.

---

## What it does

1. You **hold** the mic button in the browser.
2. The browser records audio from your microphone.
3. On release, the audio is sent to an Express backend.
4. The backend sends the audio to **OpenAI Whisper** for transcription.
5. The raw transcript is sent to **GPT-4o-mini** to clean up filler words and grammar.
6. The cleaned text is saved in **MongoDB** and returned to the frontend.
7. You see the polished text and can copy it with one click.

---

## Stack

### Frontend (`client/`)

| Library               | Why we use it                                                                      |
| --------------------- | ---------------------------------------------------------------------------------- |
| **React 18**          | Standard UI library. Components, hooks, state.                                     |
| **Vite**              | Dev server + bundler. Way faster than webpack — instant hot reload.                |
| **TypeScript**        | Catches type bugs at compile time. Worth the small extra effort.                   |
| **Tailwind CSS**      | Utility-first CSS. Style components with class names instead of writing CSS files. |
| **MediaRecorder API** | Built into the browser — no library needed. Records audio from the mic.            |

### Backend (`server/`)

| Library              | Why we use it                                                              |
| -------------------- | -------------------------------------------------------------------------- |
| **Express**          | Minimal web framework for Node. Handles routes and middleware.             |
| **TypeScript + tsx** | TS for safety. `tsx` runs TS files directly in dev — no build step.        |
| **Mongoose**         | ODM for MongoDB. Define a schema, get typed read/write methods.            |
| **multer**           | Express middleware that parses `multipart/form-data` (file uploads).       |
| **openai**           | Official OpenAI SDK. Used for both Whisper (audio) and GPT (text cleanup). |
| **cors**             | Adds headers so the frontend (port 5173) can call the backend (port 4000). |
| **dotenv**           | Loads `.env` file into `process.env`. Keeps secrets out of code.           |

### Infrastructure

| Tool                        | Why                                                                                                               |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Docker + docker-compose** | Runs MongoDB in a container so you don't have to install Mongo on your machine. One command up, one command down. |
| **MongoDB 7**               | Document database. Stores each dictation as one document.                                                         |

---

## Setup

### 1. Prerequisites

- Node.js 18+
- Docker Desktop (running)
- An OpenAI API key — get one at https://platform.openai.com/api-keys

### 2. Start MongoDB

```bash
cd ~/Desktop/whisprclone
docker compose up -d
```

This pulls the mongo image (first time only) and starts a container on `localhost:27017`.

### 3. Backend

```bash
cd server
cp .env.example .env
# Open .env and paste your OpenAI key into OPENAI_API_KEY
npm install
npm run dev
```

Backend will be at `http://localhost:4000`. You should see:

```
connected to mongodb
server listening on http://localhost:4000
```

### 4. Frontend

In a new terminal:

```bash
cd client
npm install
npm run dev
```

Frontend will be at `http://localhost:5173`. Open it in your browser.

### 5. Use it

- Click and **hold** the big mic button.
- Speak.
- Release.
- Wait ~2-3 seconds while it transcribes + cleans up.
- The polished text appears. Hit **Copy**.

---

## Project structure

```
whisprclone/
├── docker-compose.yml         # MongoDB container
├── README.md                  # this file
│
├── client/                    # React frontend
│   ├── src/
│   │   ├── App.tsx            # main page — wires everything together
│   │   ├── main.tsx           # React entry point
│   │   ├── index.css          # Tailwind imports
│   │   ├── components/
│   │   │   ├── MicButton.tsx           # hold-to-record button
│   │   │   └── TranscriptDisplay.tsx   # text area + copy button
│   │   └── hooks/
│   │       └── useAudioRecorder.ts     # wraps MediaRecorder API
│   └── (config files: vite, tailwind, tsconfig)
│
└── server/                    # Express backend
    ├── src/
    │   ├── index.ts           # server bootstrap
    │   ├── db/
    │   │   ├── connect.ts     # mongoose connection
    │   │   └── Session.ts     # mongo schema for one dictation
    │   ├── services/
    │   │   ├── transcribeAudio.ts   # Whisper API call
    │   │   └── cleanupText.ts       # GPT API call
    │   └── routes/
    │       └── dictate.ts     # POST /dictate handler
    └── (config files: tsconfig, .env.example)
```

---

## How the flow works (data path)

```
[Browser]                                  [Backend]                      [OpenAI]      [MongoDB]
   |                                          |                              |              |
   | hold button                              |                              |              |
   |--- MediaRecorder records audio ----      |                              |              |
   |                                          |                              |              |
   | release button                           |                              |              |
   |--- POST /dictate (audio blob) ---------->|                              |              |
   |                                          |--- Whisper.transcribe ------>|              |
   |                                          |<-- raw text ----------------|              |
   |                                          |--- GPT.clean ---------------->|              |
   |                                          |<-- polished text -----------|              |
   |                                          |--- save Session ----------------------------->|
   |                                          |<-- saved doc ---------------------------------|
   |<-- { rawText, polishedText, sessionId } -|                              |              |
   |                                          |                              |              |
   | display polished text                    |                              |              |
```

---

## Cost (running yourself)

- Whisper: $0.006 per minute of audio
- GPT-4o-mini: ~$0.0001 per cleanup
- Mongo: free (local Docker)

Heavy daily use (~30 dictations/day, 30 sec each) → **~$3/month**.

---

## What's NOT included (and what you'd add next)

| Feature                                  | Why skipped                     | How you'd add it                               |
| ---------------------------------------- | ------------------------------- | ---------------------------------------------- |
| Auth                                     | Single-user learning project    | Add JWT + a User model in Mongo                |
| History sidebar                          | Keep MVP UI simple              | Add `GET /sessions` route + list component     |
| Streaming partial transcripts            | Whisper doesn't stream natively | Switch to Deepgram or AssemblyAI for real-time |
| System-wide hotkey (real Wispr Flow)     | Browser is sandboxed            | Wrap in Electron or Tauri                      |
| Multiple polish modes (email/slack/code) | One mode covers most cases      | Add a dropdown + switch system prompt by mode  |

---

## Resume bullets (use these or rewrite in your own voice)

- Built a full-stack voice-to-text web app from scratch using React, Express, TypeScript, MongoDB, and Docker.
- Implemented browser audio capture using the native `MediaRecorder` API and uploaded `multipart/form-data` to a Node backend.
- Integrated OpenAI Whisper for speech-to-text and GPT-4o-mini for grammar/filler cleanup, chaining the two via async services.
- Containerized MongoDB with Docker Compose and persisted dictation history with Mongoose.

---

## Likely interview questions (and how to answer)

### "Walk me through the architecture."

Frontend records audio with the browser's MediaRecorder API. The blob gets uploaded as `multipart/form-data` to an Express endpoint. multer parses the file. The backend calls OpenAI Whisper to transcribe, then GPT-4o-mini to clean filler words and fix grammar, then saves the session in MongoDB via Mongoose. The polished text comes back to the frontend, which displays it with a copy button.

### "Why two API calls instead of one?"

Whisper only does transcription — it gives you what was said, including "ums" and grammar mistakes. GPT-4o-mini handles the editing layer. Splitting them keeps the responsibility clear: ASR vs. editing. You could do it in one call to a multimodal model, but Whisper is cheaper and more accurate at pure transcription.

### "Why MongoDB and not Postgres?"

For this project the data is just a list of independent documents (each dictation is self-contained, no joins needed). Mongo's flexibility is fine. For something with relationships (users → folders → sessions → tags), Postgres would be the better choice.

### "How does multer work?"

multer is Express middleware for `multipart/form-data`. It parses the request body, extracts files, and attaches them to `req.file` (or `req.files` for multiple). I used `memoryStorage` so the audio stays in RAM as a Buffer — no disk write needed since I immediately forward it to OpenAI.

### "Why memoryStorage and not diskStorage?"

The audio is only needed for the duration of the request — transcribe it, throw it away. Writing to disk would add I/O overhead and require cleanup. The 25 MB multer limit matches Whisper's max file size, so memory pressure isn't a concern.

### "How would you scale this to 10K users?"

A few changes: (1) put the API behind a load balancer, (2) use a queue (BullMQ + Redis) to process Whisper calls async since they take 1-3 seconds, (3) add rate limiting per user, (4) move MongoDB to a managed cluster (Atlas), (5) cache idempotent results. For real low-latency you'd switch from REST to WebSockets to stream chunks while the user speaks.

### "Why Docker for Mongo?"

So I don't have to install Mongo on my machine and pollute it with one more service. `docker compose up` starts it; `docker compose down` removes it. The data lives in a named volume so it survives restarts. Easy to delete and recreate.

### "What would you do differently next time?"

- Add streaming so the user sees text as they speak (Deepgram does this well).
- Use a WebSocket instead of HTTP POST so latency is lower.
- Fine-tune a smaller open-source model (whisper.cpp) for offline mode and privacy.

---

## License

Personal learning project. No license — do whatever you want with it.
