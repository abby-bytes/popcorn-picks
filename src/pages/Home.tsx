import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface Genre {
  id: number;
  genreName: string;
}

interface AudienceRating {
  id: number;
  title: string;
}

interface Director {
  id: number;
  fullName: string;
}

interface Movie {
  id: number;
  title: string;
  synopsis?: string;
  runtime?: number;
  imageUrl?: string;
  releaseDate?: string;
  genre?: Genre | null;
  audienceRating?: AudienceRating | null;
  director?: Director | null;
}

const API_BASE_URL = "https://localhost:7172";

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

  if (loading) return <p>Loading movies...</p>;
  if (error) return <p>Could not load movies: {error}</p>;

  return (
    <section>
      <div className="page-header">
        <h1>Now Showing</h1>
        <p className="page-subtitle">
          Browse curated films and click any title for details.
        </p>
      </div>

      {movies.length === 0 ? (
        <p>No movies found.</p>
      ) : (
        <ul className="movie-grid">
          {movies.map((movie, index) => (
            <li key={`${movie.id}-${index}`} className="movie-card">
              <Link to={`/movies/${movie.id}`} className="movie-card-link">
                <div className="movie-poster-wrap">
                  {movie.imageUrl ? (
                    <img
                      src={movie.imageUrl}
                      alt={movie.title}
                      className="movie-poster"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="movie-poster-placeholder">No Poster</div>
                  )}
                </div>

                <div className="movie-card-body">
                  <h2 className="movie-card-title">{movie.title}</h2>

                  <div className="movie-badges">
                    {movie.genre?.genreName && (
                      <span className="badge">{movie.genre.genreName}</span>
                    )}
                    {movie.audienceRating?.title && (
                      <span className="badge badge-neutral">
                        {movie.audienceRating.title}
                      </span>
                    )}
                    {movie.runtime && (
                      <span className="badge badge-neutral">
                        {movie.runtime} min
                      </span>
                    )}
                  </div>

                  {movie.director?.fullName && (
                    <p className="movie-director">
                      Dir. {movie.director.fullName}
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}