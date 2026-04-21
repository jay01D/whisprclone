// This is the entry point of the backend server.
// It loads environment variables, sets up Express, connects to MongoDB,
// mounts our routes, and starts listening on a port.

import "dotenv/config"; // loads .env file into process.env (must be the first line)
import express from "express";
import cors from "cors"; // lets the frontend (running on a different port) talk to this server

import { connectToDatabase } from "./db/connect.js";
import { dictateRouter } from "./routes/dictate.js";

// Create the express app instance.
const app = express();

// CORS: in dev, the frontend runs on http://localhost:5173 (Vite default)
// and this backend runs on http://localhost:4000. Browsers block cross-origin
// requests by default — `cors()` adds the headers that allow it.
app.use(cors());

// Tiny health check so we can curl the server and confirm it's alive.
app.get("/health", (_req, res) => {
  res.json({ ok: true, message: "server is alive" });
});

// Mount the main route. Everything in dictateRouter handles the /dictate path.
app.use("/dictate", dictateRouter);

// Bootstrap: connect to mongo first, then start the server.
// We do this in an async IIFE because top-level await isn't enabled here.
(async () => {
  await connectToDatabase();

  const port = Number(process.env.PORT) || 4000;
  app.listen(port, () => {
    console.log(`server listening on http://localhost:${port}`);
  });
})();
