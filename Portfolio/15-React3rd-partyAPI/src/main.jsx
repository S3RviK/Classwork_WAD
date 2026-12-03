import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useParams } from "react-router-dom";
import { Button, Card, Col, Container, Form, Row } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles.css";

function MovieCard({ movie }) {
  const [hovered, setHovered] = useState(false);
  const [votes, setVotes] = useState({ likes: 0, dislikes: 0 });
  const affiliation = movie.best_character.affiliation;
  const logo = affiliation === "Jedi" ? "jedi.png"
    : affiliation === "Rebellion" ? "rebel.png"
    : affiliation === "Empire" ? "empire.png"
    : "sith.png";
  const evil = affiliation === "Sith" || affiliation === "Empire";

  const vote = async (type) => {
    const response = await fetch(`/api/movies/${movie.episode}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type })
    });
    setVotes(await response.json());
  };

  return (
    <Col sm={12} md={6} lg={4}>
      <Card
        className="h-100"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <Card.Img
          className={hovered ? (evil ? "evil-logo" : "good-logo") : ""}
          variant="top"
          src={hovered ? `/images/${logo}` : `/images/${movie.poster}`}
          alt={hovered ? affiliation : movie.title}
        />
        <Card.Body>
          <Card.Title>{movie.title}</Card.Title>
          <Card.Subtitle className="mb-3 text-muted">{movie.year}</Card.Subtitle>
          <Link className="btn btn-link px-0" to={`/movie/${movie.episode}`}>
            More...
          </Link>
          <div className="d-flex gap-2">
            <Button variant="outline-primary" size="sm" onClick={() => vote("like")}>
              Like ({votes.likes})
            </Button>
            <Button variant="outline-danger" size="sm" onClick={() => vote("dislike")}>
              Dislike ({votes.dislikes})
            </Button>
          </div>
        </Card.Body>
      </Card>
    </Col>
  );
}

function Home() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    fetch("/api/movies")
      .then((response) => response.json())
      .then(setMovies);
  }, []);

  return (
    <Container className="py-4">
      <h1 className="text-center mb-4">Star Wars Fandom</h1>
      <Row className="g-4">
        {movies.map((movie) => <MovieCard key={movie.episode} movie={movie} />)}
      </Row>
    </Container>
  );
}

function MovieDetail() {
  const { episode } = useParams();
  const [movie, setMovie] = useState(null);
  const [comments, setComments] = useState([]);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [votes, setVotes] = useState({ likes: 0, dislikes: 0 });

  useEffect(() => {
    fetch(`/api/movies/${episode}`).then((response) => response.json()).then(setMovie);
    fetch(`/api/movies/${episode}/comments`).then((response) => response.json()).then(setComments);
  }, [episode]);

  const vote = async (type) => {
    const response = await fetch(`/api/movies/${episode}/vote`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type })
    });
    setVotes(await response.json());
  };

  const addComment = async (event) => {
    event.preventDefault();
    if (!name.trim() || !comment.trim()) return;
    const response = await fetch(`/api/movies/${episode}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, comment })
    });
    if (response.ok) {
      const saved = await response.json();
      setComments((old) => [saved, ...old]);
      setName("");
      setComment("");
    }
  };

  if (!movie) return <Container className="py-4">Loading...</Container>;
  const character = movie.best_character;
  const evil = character.affiliation === "Sith" || character.affiliation === "Empire";

  return (
    <Container className="py-4">
      <Link className="btn btn-secondary mb-3" to="/">Back to movies</Link>
      <Card>
        <Row className="g-0">
          <Col md={4} className="text-center p-3">
            <img className="character-image" src={`/images/${character.image}`} alt={character.name} />
          </Col>
          <Col md={8}>
            <Card.Body>
              <Card.Title as="h1">{character.name}</Card.Title>
              <Card.Text className={evil ? "evil" : "good"}>{character.affiliation}</Card.Text>
              <Card.Text>{character.bio}</Card.Text>
              <div className="d-flex gap-2">
                <Button variant="outline-primary" onClick={() => vote("like")}>Like ({votes.likes})</Button>
                <Button variant="outline-danger" onClick={() => vote("dislike")}>Dislike ({votes.dislikes})</Button>
              </div>
            </Card.Body>
          </Col>
        </Row>
      </Card>

      <Card className="mt-4">
        <Card.Body>
          <Card.Title>Comments</Card.Title>
          {comments.map((item, index) => (
            <div className="comment" key={item._id || index}>
              <strong>{item.name}</strong>
              <p className="mb-0">{item.comment}</p>
            </div>
          ))}
          <Form onSubmit={addComment} className="mt-3">
            <Form.Control
              className="mb-2"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
            <Form.Control
              as="textarea"
              className="mb-2"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="Write a comment"
            />
            <Button type="submit">Add comment</Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movie/:episode" element={<MovieDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<App />);
