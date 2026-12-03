import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import movies from "./public/data/data.js";

const app = express();
const port = Number(process.env.PORT) || 3001;
const mongoUri =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/star-wars";
const distDirectory = fileURLToPath(new URL("./dist", import.meta.url));

app.use(express.json({ limit: "10kb" }));

const commentSchema = new mongoose.Schema(
  {
    episode: {
      type: String,
      required: true,
      enum: movies.map((movie) => movie.episode),
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true },
);

commentSchema.index({ episode: 1, createdAt: 1 });
const MovieComment = mongoose.model("MovieComment", commentSchema);

app.get("/api/movies", (request, response) => {
  response.json(movies);
});

app.get("/api/movies/:episode/comments", async (request, response) => {
  const movie = movies.find((item) => item.episode === request.params.episode);
  if (!movie) {
    return response.status(404).json({ error: "Movie not found." });
  }

  const comments = await MovieComment.find({ episode: movie.episode })
    .sort({ createdAt: 1 })
    .lean();
  response.json(comments);
});

app.post("/api/movies/:episode/comments", async (request, response) => {
  const movie = movies.find((item) => item.episode === request.params.episode);
  if (!movie) {
    return response.status(404).json({ error: "Movie not found." });
  }

  const name =
    typeof request.body?.name === "string" ? request.body.name.trim() : "";
  const comment =
    typeof request.body?.comment === "string"
      ? request.body.comment.trim()
      : "";

  if (!name || !comment || name.length > 60 || comment.length > 1000) {
    return response.status(400).json({
      error: "Enter a name (up to 60 characters) and comment (up to 1000 characters).",
    });
  }

  const savedComment = await MovieComment.create({
    episode: movie.episode,
    name,
    comment,
  });
  response.status(201).json(savedComment);
});

app.use("/api", (request, response) => {
  response.status(404).json({ error: "API endpoint not found." });
});

app.use(express.static(distDirectory));
app.use((request, response, next) => {
  if (request.method !== "GET" || !request.accepts("html")) {
    return next();
  }
  response.sendFile(path.join(distDirectory, "index.html"), (error) => {
    if (error) next(error);
  });
});

app.use((error, request, response, next) => {
  console.error(error);
  response.status(500).json({ error: "The server could not complete the request." });
});

mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("Connected to MongoDB.");
    app.listen(port, () => {
      console.log(`API server listening on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error.message);
    process.exitCode = 1;
  });
