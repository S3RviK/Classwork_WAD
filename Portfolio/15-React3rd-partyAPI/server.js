import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const app = express();
app.use(express.json());

const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use("/images", express.static(path.join(__dirname, "public/images")));

const dataPath = path.join(__dirname, "public/data/data.js");
let movies = [];

if (fs.existsSync(dataPath)) {
  const module = await import(`file://${dataPath}`);
  movies = module.default;
}

const CommentSchema = new mongoose.Schema({
  movieEpisode: String,
  name: String,
  comment: String
});
const Comment = mongoose.models.Comment || mongoose.model("Comment", CommentSchema);

let memoryComments = {};
const memoryVotes = {};

const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/StarWars";
mongoose.connect(mongoUri)
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => {
    console.log("MongoDB could not be connected:", error.message);
  });

app.get("/api/movies", (request, response) => {
  response.json(movies);
});

app.get("/api/movies/:episode", (request, response) => {
  const movie = movies.find((item) => item.episode === request.params.episode);
  if (!movie) return response.status(404).json({ error: "Movie not found" });
  response.json(movie);
});

app.post("/api/movies/:episode/vote", (request, response) => {
  const episode = request.params.episode;
  const type = request.body.type;
  memoryVotes[episode] ||= { likes: 0, dislikes: 0 };
  if (type === "like") memoryVotes[episode].likes += 1;
  if (type === "dislike") memoryVotes[episode].dislikes += 1;
  response.json(memoryVotes[episode]);
});

app.get("/api/movies/:episode/comments", async (request, response) => {
  const episode = request.params.episode;
  if (mongoose.connection.readyState === 1) {
    const comments = await Comment.find({ movieEpisode: episode }).sort({ _id: -1 });
    return response.json(comments);
  }
  response.json(memoryComments[episode] || []);
});

app.post("/api/movies/:episode/comments", async (request, response) => {
  const episode = request.params.episode;
  const { name, comment } = request.body;
  if (!name?.trim() || !comment?.trim()) {
    return response.status(400).json({ error: "Name and comment are required" });
  }

  const entry = { name: name.trim(), comment: comment.trim(), movieEpisode: episode };
  if (mongoose.connection.readyState === 1) {
    const saved = await Comment.create(entry);
    return response.status(201).json(saved);
  }
  memoryComments[episode] ||= [];
  memoryComments[episode].push(entry);
  response.status(201).json(entry);
});

app.use(express.static(path.join(__dirname, "dist")));
app.get("*", (request, response) => {
  response.sendFile(path.join(__dirname, "dist/index.html"));
});

app.listen(3001, () => {
  console.log("Server running at http://localhost:3001");
});
