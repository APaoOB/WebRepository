import { useEffect, useState } from "react";
import { Alert, Button, Form, Spinner } from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import { getImagePath } from "./movieHelpers.js";

export default function MovieDetail({ movies }) {
  const { episode } = useParams();
  const movie = movies.find((item) => item.episode === episode);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");

  useEffect(() => {
    let pageIsOpen = true;

    async function loadComments() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/movies/${episode}/comments`);
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Could not load comments.");
        }
        if (pageIsOpen) {
          setComments(result);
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

    if (movie) {
      loadComments();
    }
    return () => {
      pageIsOpen = false;
    };
  }, [episode, movie]);

  async function addComment(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/movies/${episode}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, comment }),
      });
      const savedComment = await response.json();

      if (!response.ok) {
        throw new Error(savedComment.error || "Could not save your comment.");
      }

      setComments([...comments, savedComment]);
      setName("");
      setComment("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (!movie) {
    return (
      <Alert variant="warning">
        <p>Movie not found.</p>
        <Button as={Link} to="/" variant="outline-dark">
          Back to movies
        </Button>
      </Alert>
    );
  }

  const character = movie.best_character;

  return (
    <section className="detail-section" aria-labelledby="detail-title">
      <Button as={Link} to="/" variant="outline-light" className="mb-4">
        Back to movies
      </Button>
      <p className="detail-heading">Featured character · Episode {episode}</p>

      <div className="character">
        <div className="character-image-wrap">
          <img
            className="character-image"
            src={getImagePath(character.image)}
            alt={character.name}
          />
        </div>
        <div>
          <h2 className="character-name" id="detail-title">
            {character.name}
          </h2>
          <span className="character-affiliation">{character.affiliation}</span>
          <p className="character-bio">{character.bio}</p>
        </div>
      </div>

      <section className="comments" aria-labelledby="comments-title">
        <h3 id="comments-title">Comments</h3>
        {loading && <Spinner animation="border" role="status" />}
        {error && <Alert variant="danger">{error}</Alert>}
        {!loading && !comments.length && (
          <p className="empty-comments">
            No comments yet. Be the first to share your thoughts.
          </p>
        )}
        <div className="comment-list">
          {comments.map((entry) => (
            <article className="comment-entry" key={entry._id}>
              <h4 className="comment-name">{entry.name}</h4>
              <p className="comment-text">{entry.comment}</p>
            </article>
          ))}
        </div>

        <Form className="comment-form" onSubmit={addComment}>
          <h3>Leave a comment</h3>
          <Form.Group controlId="comment-name">
            <Form.Label>Your name</Form.Label>
            <Form.Control
              type="text"
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </Form.Group>
          <Form.Group controlId="comment-text">
            <Form.Label>Your comment</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              maxLength={1000}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              required
            />
          </Form.Group>
          <Button className="submit-button" type="submit" disabled={saving}>
            {saving ? "Saving..." : "Post comment"}
          </Button>
        </Form>
      </section>
    </section>
  );
}
