import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Container,
  Nav,
  Navbar,
  Spinner,
} from "react-bootstrap";
import { Link, Route, Routes } from "react-router-dom";
import MovieDetail from "./MovieDetail.jsx";
import MovieCard from "./MovieCard.jsx";

export default function App() {
  const [movies, setMovies] = useState([]);
  const [votes, setVotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let pageIsOpen = true;

    async function loadMovies() {
      try {
        const response = await fetch("/api/movies");
        if (!response.ok) {
          throw new Error("Could not load the movies.");
        }

        const movieList = await response.json();
        if (pageIsOpen) {
          setMovies(movieList);
        }
      } catch (requestError) {
        if (pageIsOpen) {
          setError(requestError.message);
        }
      } finally {
        if (pageIsOpen) {
          setLoading(false);
        }
      }
    }

    loadMovies();
    return () => {
      pageIsOpen = false;
    };
  }, []);

  function changeVote(episode, voteType) {
    setVotes((currentVotes) => {
      const currentVote = currentVotes[episode] || {
        likes: 0,
        dislikes: 0,
        userVote: null,
      };
      const nextVote = { ...currentVote };

      if (nextVote.userVote) {
        const oldCount = nextVote.userVote === "like" ? "likes" : "dislikes";
        nextVote[oldCount] -= 1;
      }

      if (nextVote.userVote === voteType) {
        nextVote.userVote = null;
      } else {
        const newCount = voteType === "like" ? "likes" : "dislikes";
        nextVote[newCount] += 1;
        nextVote.userVote = voteType;
      }

      return { ...currentVotes, [episode]: nextVote };
    });
  }

  return (
    <Container className="page-shell">
      <Navbar className="mb-5 rounded-3 bg-dark" variant="dark">
        <Container>
          <Navbar.Brand as={Link} to="/">
            Star Wars Films
          </Navbar.Brand>
          <Nav>
            <Nav.Link as={Link} to="/">
              Movies
            </Nav.Link>
          </Nav>
        </Container>
      </Navbar>

      <header className="page-header">
        <p className="eyebrow">A journey through the galaxy</p>
        <h1>Star Wars Films</h1>
        <p className="intro">
          Explore the saga, meet its defining characters, and cast your vote for
          each film.
        </p>
      </header>

      {loading && (
        <p className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading movies...</span>
          </Spinner>
        </p>
      )}
      {error && <Alert variant="danger">{error}</Alert>}

      {!loading && !error && (
        <Routes>
          <Route
            path="/"
            element={
              <div className="movie-grid">
                {movies.map((movie) => (
                  <MovieCard
                    key={movie.episode}
                    movie={movie}
                    vote={votes[movie.episode]}
                    onVote={changeVote}
                  />
                ))}
              </div>
            }
          />
          <Route
            path="/movies/:episode"
            element={<MovieDetail movies={movies} />}
          />
          <Route
            path="*"
            element={
              <Alert variant="warning">
                <p>That page could not be found.</p>
                <Button as={Link} to="/" variant="outline-dark">
                  Back to movies
                </Button>
              </Alert>
            }
          />
        </Routes>
      )}

      <footer className="page-footer">
        Votes last for this visit. Comments are saved in MongoDB.
      </footer>
    </Container>
  );
}
