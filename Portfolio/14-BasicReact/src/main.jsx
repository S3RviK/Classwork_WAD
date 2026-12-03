import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles.css";

const logoFor = (affiliation) => {
  if (affiliation === "Jedi") return "jedi.png";
  if (affiliation === "Rebellion") return "rebel.png";
  if (affiliation === "Empire") return "empire.png";
  return "sith.png";
};

const evilAffiliations = ["Sith", "Empire"];

function App() {
  const [movies, setMovies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [votes, setVotes] = useState({});
  const [hovered, setHovered] = useState(null);
  const [comments, setComments] = useState({});
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");

  // Load the data.js file provided in the public folder
  useEffect(() => {
    const dataUrl = "/data/data.js";
    import(/* @vite-ignore */ dataUrl).then((module) => setMovies(module.default));
  }, []);

  const vote = (episode, type) => {
    setVotes((old) => ({
      ...old,
      [episode]: {
        likes: (old[episode]?.likes || 0) + (type === "like" ? 1 : 0),
        dislikes: (old[episode]?.dislikes || 0) + (type === "dislike" ? 1 : 0)
      }
    }));
  };

  const addComment = (event) => {
    event.preventDefault();
    if (!name.trim() || !comment.trim()) return;
    setComments((old) => ({
      ...old,
      [selected.episode]: [
        ...(old[selected.episode] || []),
        { name: name.trim(), comment: comment.trim() }
      ]
    }));
    setName("");
    setComment("");
  };

  return (
    <main className="container py-4">
      <h1 className="text-center mb-4">Star Wars Fandom</h1>
      <div className="row g-4">
        {movies.map((movie) => {
          const character = movie.best_character;
          const isHovered = hovered === movie.episode;
          const affiliationLogo = logoFor(character.affiliation);
          const color = evilAffiliations.includes(character.affiliation) ? "evil-logo" : "good-logo";
          return (
            <div className="col-12 col-md-6 col-lg-4" key={movie.episode}>
              <article
                className="card h-100"
                onMouseEnter={() => setHovered(movie.episode)}
                onMouseLeave={() => setHovered(null)}
              >
                <img
                  className={`card-img-top movie-image ${isHovered ? color : ""}`}
                  src={`/images/${isHovered ? affiliationLogo : movie.poster}`}
                  alt={isHovered ? character.affiliation : movie.title}
                />
                <div className="card-body">
                  <h2 className="h5">{movie.title}</h2>
                  <h3 className="h6 text-secondary">{movie.year}</h3>
                  <button className="btn btn-link px-0" onClick={() => setSelected(movie)}>
                    More...
                  </button>
                  <div className="d-flex gap-2 mt-2">
                    <button className="btn btn-outline-primary btn-sm" onClick={() => vote(movie.episode, "like")}>
                      Like ({votes[movie.episode]?.likes || 0})
                    </button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => vote(movie.episode, "dislike")}>
                      Dislike ({votes[movie.episode]?.dislikes || 0})
                    </button>
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>

      {selected && (
        <section className="detail card mt-5">
          <div className="row g-0">
            <div className="col-md-4 text-center p-3">
              <img
                className="character-image"
                src={`/images/${selected.best_character.image}`}
                alt={selected.best_character.name}
              />
            </div>
            <div className="col-md-8">
              <div className="card-body">
                <h2>{selected.best_character.name}</h2>
                <p className={evilAffiliations.includes(selected.best_character.affiliation) ? "evil" : "good"}>
                  {selected.best_character.affiliation}
                </p>
                <p>{selected.best_character.bio}</p>
              </div>
            </div>
          </div>

          <div className="card-body border-top">
            <h3 className="h5">Comments</h3>
            {(comments[selected.episode] || []).map((item, index) => (
              <div className="comment" key={index}>
                <strong>{item.name}</strong>
                <p className="mb-0">{item.comment}</p>
              </div>
            ))}
            <form onSubmit={addComment} className="mt-3">
              <input
                className="form-control mb-2"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
              <textarea
                className="form-control mb-2"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Write a comment"
              />
              <button className="btn btn-dark" type="submit">Add comment</button>
            </form>
          </div>
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
