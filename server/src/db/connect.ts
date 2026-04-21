// Connects to MongoDB using mongoose.
// Mongoose is an ODM (Object-Document Mapper) — it lets us define schemas
// and call methods like Session.create() instead of writing raw mongo queries.

import mongoose from "mongoose";

export async function connectToDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    // If the env var is missing, fail loudly. Don't let the app run in a broken state.
    throw new Error("MONGODB_URI is not set in .env");
  }

  // mongoose.connect() returns a promise that resolves when the connection is established.
  await mongoose.connect(uri);
  console.log("connected to mongodb");
}
