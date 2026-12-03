import { Button, Card } from "react-bootstrap";
import { Link } from "react-router-dom";
import { affiliationLogos, getImagePath } from "./movieHelpers.js";

export default function MovieCard({ movie, vote, onVote }) {
  const affiliation = movie.best_character.affiliation;
  const isGood = affiliation === "Jedi" || affiliation === "Rebellion";
  const affiliationClass = isGood ? "affiliation-good" : "affiliation-evil";
  const currentVote = vote || { likes: 0, dislikes: 0, userVote: null };

  return (
    <Card as="article" className={`movie-card ${affiliationClass}`}>
      <div className="movie-art">
        <Card.Img
          className="poster"
          src={getImagePath(movie.poster)}
          alt={`${movie.title} poster`}
        />
        <img
          className="affiliation-art"
          src={getImagePath(affiliationLogos[affiliation])}
          alt={`${affiliation} emblem`}
        />
        <p className="affiliation-label">{affiliation}</p>
      </div>

      <Card.Body className="card-content">
        <p className="episode">Episode {movie.episode}</p>
        <Card.Title as="h2" className="movie-title">
          {movie.title}
        </Card.Title>
        <p className="movie-year">{movie.year}</p>

        <div className="card-actions">
          <Button
            as={Link}
            to={`/movies/${movie.episode}`}
            className="more-button"
          >
            More...
          </Button>
          <div className="vote-actions">
            <Button
              className="vote-button like"
              aria-label={`Like ${movie.title}`}
              aria-pressed={currentVote.userVote === "like"}
              onClick={() => onVote(movie.episode, "like")}
            >
              Like {currentVote.likes}
            </Button>
            <Button
              className="vote-button dislike"
              aria-label={`Dislike ${movie.title}`}
              aria-pressed={currentVote.userVote === "dislike"}
              onClick={() => onVote(movie.episode, "dislike")}
            >
              Dislike {currentVote.dislikes}
            </Button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
