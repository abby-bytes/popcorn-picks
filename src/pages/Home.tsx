import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Movie, CriticReview } from "../types";

const API_BASE_URL = "https://localhost:7172";

function getAverageScore(movie: Movie): number | null {
  if (typeof movie.averageRating === "number") {
    return Number(movie.averageRating.toFixed(1));
  }
  if (typeof movie.averageScore === "number") {
    return Number(movie.averageScore.toFixed(1));
  }
  if (Array.isArray(movie.criticReviews) && movie.criticReviews.length > 0) {
    const published = movie.criticReviews.filter(
      (r: CriticReview) => r.isPublished !== false
    );
    const pool = published.length > 0 ? published : movie.criticReviews;
    const sum = pool.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return Number((sum / pool.length).toFixed(1));
  }
  return null;
}

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMovies() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/movies`);
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        const data: Movie[] = await response.json();
        setMovies(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load movies");
      } finally {
        setLoading(false);
      }
    }

    loadMovies();
  }, []);

  if (loading) {
    return (
      <div className="status-panel">
        <div className="spinner" aria-hidden="true" />
        <p>Loading movies from PopcornPicks...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="status-panel status-error">
        <h2>Couldn't load movies</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <section>
      <div className="hero-banner">
        <div>
          <span className="eyebrow">Public Screening Guide</span>
          <h1>Now Showing</h1>
          <p className="page-subtitle">
            Explore featured films, critic scores, and published reviews.
          </p>
        </div>
        <div className="hero-stat">
          <span className="hero-stat-number">{movies.length}</span>
          <span className="hero-stat-label">
            {movies.length === 1 ? "Title" : "Titles"}
          </span>
        </div>
      </div>

      {movies.length === 0 ? (
        <div className="status-panel">
          <p>No movies available right now.</p>
        </div>
      ) : (
        <ul className="movie-grid">
          {movies.map((movie) => {
            const avgScore = getAverageScore(movie);

            return (
              <li key={movie.id} className="movie-card">
                <Link to={`/movies/${movie.id}`} className="movie-card-link">
                  <div className="movie-poster-wrap">
                    {movie.imageUrl ? (
                      <img
                        src={movie.imageUrl}
                        alt={`${movie.title} poster`}
                        className="movie-poster"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="movie-poster-placeholder">No Poster</div>
                    )}

                    <div className="score-pill">
                      ★{" "}
                      {avgScore !== null
                        ? `${avgScore} / 5`
                        : "No ratings yet"}
                    </div>
                  </div>

                  <div className="movie-card-body">
                    <h2 className="movie-card-title">{movie.title}</h2>

                    <p className="movie-score-line">
                      {avgScore !== null
                        ? `Avg. Critic Score: ${avgScore} out of 5`
                        : "Avg. Critic Score: Not yet rated"}
                    </p>

                    <div className="movie-badges">
                      {movie.genre?.genreName && (
                        <span className="badge">{movie.genre.genreName}</span>
                      )}
                      {movie.audienceRating?.title && (
                        <span className="badge badge-neutral">
                          {movie.audienceRating.title}
                        </span>
                      )}
                      {movie.runtime ? (
                        <span className="badge badge-neutral">
                          {movie.runtime} min
                        </span>
                      ) : null}
                    </div>

                    {movie.director?.fullName && (
                      <p className="movie-director">
                        Directed by {movie.director.fullName}
                      </p>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}