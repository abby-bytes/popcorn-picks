import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CriticReview, Movie } from "../types";

const API_BASE_URL = "https://localhost:7172";

interface DisplayReview {
  id: number;
  criticName: string;
  rating: number | null;
  description: string;
  createdDate?: string;
}

function collectReviewsRecursively(
  node: unknown,
  targetMovieId: string,
  found: CriticReview[],
  visited: Set<unknown>
): void {
  if (!node || typeof node !== "object" || visited.has(node)) {
    return;
  }
  visited.add(node);

  if (Array.isArray(node)) {
    for (const item of node) {
      collectReviewsRecursively(item, targetMovieId, found, visited);
    }
    return;
  }

  const obj = node as Record<string, unknown>;

  for (const key of ["criticReviews", "publishedReviews"]) {
    const arr = obj[key];
    if (Array.isArray(arr)) {
      for (const item of arr) {
        if (!item || typeof item !== "object") continue;
        const rev = item as CriticReview;
        const belongsToMovie =
          rev.movieId === undefined ||
          rev.movieId === null ||
          String(rev.movieId) === targetMovieId ||
          (obj.id !== undefined && String(obj.id) === targetMovieId);

        if (belongsToMovie && rev.isPublished !== false) {
          found.push(rev);
        }
      }
    }
  }

  for (const val of Object.values(obj)) {
    if (val && typeof val === "object") {
      collectReviewsRecursively(val, targetMovieId, found, visited);
    }
  }
}

export default function MovieDetail() {
  const { id } = useParams();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [reviews, setReviews] = useState<DisplayReview[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const movieIdStr = String(id);

    async function loadMovieAndReviews() {
      setLoading(true);
      setError(null);

      try {
        const [movieRes, listRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/movies/${id}`),
          fetch(`${API_BASE_URL}/api/movies`),
        ]);

        if (!movieRes.ok) {
          throw new Error(`Could not load movie (HTTP ${movieRes.status})`);
        }

        const movieData: Movie = await movieRes.json();
        setMovie(movieData);

        const allMovies: Movie[] = listRes.ok ? await listRes.json() : [];
        const matchingListMovie = allMovies.find(
          (m: Movie) => String(m.id) === movieIdStr
        );

        const rawFound: CriticReview[] = [];
        const visited = new Set<unknown>();
        collectReviewsRecursively(movieData, movieIdStr, rawFound, visited);
        if (matchingListMovie) {
          collectReviewsRecursively(
            matchingListMovie,
            movieIdStr,
            rawFound,
            visited
          );
        }

        const byId = new Map<number, CriticReview>();
        for (const r of rawFound) {
          if (r.id === undefined || r.id === null) continue;
          const existing = byId.get(r.id);
          byId.set(r.id, {
            ...existing,
            ...r,
            description:
              r.description ||
              r.reviewText ||
              r.comment ||
              existing?.description ||
              existing?.reviewText ||
              existing?.comment ||
              "",
            rating:
              typeof r.rating === "number"
                ? r.rating
                : typeof existing?.rating === "number"
                ? existing.rating
                : null,
            criticName:
              r.criticName ||
              r.creatorName ||
              r.createdBy ||
              existing?.criticName ||
              existing?.creatorName ||
              existing?.createdBy ||
              "Anonymous",
          });
        }

        const formatted: DisplayReview[] = Array.from(byId.values()).map(
          (r: CriticReview) => ({
            id: r.id,
            criticName: r.criticName || "Anonymous",
            rating: typeof r.rating === "number" ? r.rating : null,
            description: r.description || r.reviewText || r.comment || "",
            createdDate: r.createdDate,
          })
        );

        setReviews(formatted);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load movie details"
        );
      } finally {
        setLoading(false);
      }
    }

    loadMovieAndReviews();
  }, [id]);

  const averageScore = useMemo<number | null>(() => {
    if (typeof movie?.averageRating === "number") {
      return Number(movie.averageRating.toFixed(1));
    }
    const rated = reviews.filter(
      (r: DisplayReview) => typeof r.rating === "number"
    );
    if (rated.length === 0) return null;
    const total = rated.reduce(
      (sum: number, r: DisplayReview) => sum + Number(r.rating),
      0
    );
    return Number((total / rated.length).toFixed(1));
  }, [movie, reviews]);

  if (loading) {
    return (
      <div className="status-panel">
        <div className="spinner" aria-hidden="true" />
        <p>Loading movie details...</p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="status-panel status-error">
        <h2>Movie Not Found</h2>
        <p>{error || "We couldn't find that movie."}</p>
        <Link to="/" className="back-link">
          ← Back to Movies
        </Link>
      </div>
    );
  }

  return (
    <section className="detail-page">
      <div className="detail-top-bar">
        <Link to="/" className="back-link-subtle">
          ← Back to Movies
        </Link>
      </div>

      <article className="detail-card">
        <div className="detail-layout">
          <div className="detail-poster-col">
            {movie.imageUrl ? (
              <img
                src={movie.imageUrl}
                alt={`${movie.title} poster`}
                className="detail-poster"
              />
            ) : (
              <div className="detail-poster-placeholder">No Poster Available</div>
            )}
          </div>

          <div className="detail-info-col">
            <div className="detail-header-row">
              <div>
                <span className="eyebrow">Feature Film</span>
                <h1 className="detail-title">{movie.title}</h1>
              </div>

              <div className="detail-score-box">
                <span className="detail-score-value">
                  {averageScore !== null ? `${averageScore} / 5` : "N/A"}
                </span>
                <span className="detail-score-caption">
                  {reviews.length}{" "}
                  {reviews.length === 1
                    ? "Published Review"
                    : "Published Reviews"}
                </span>
              </div>
            </div>

            <div className="movie-badges detail-badges">
              {movie.genre?.genreName && (
                <span className="badge">{movie.genre.genreName}</span>
              )}
              {movie.audienceRating?.title && (
                <span className="badge badge-neutral">
                  {movie.audienceRating.title}
                </span>
              )}
              {movie.runtime ? (
                <span className="badge badge-neutral">{movie.runtime} min</span>
              ) : null}
              {movie.releaseDate && (
                <span className="badge badge-neutral">
                  {new Date(movie.releaseDate).toLocaleDateString()}
                </span>
              )}
            </div>

            {movie.director?.fullName && (
              <p className="detail-meta">
                <strong>Director:</strong> {movie.director.fullName}
              </p>
            )}

            {movie.synopsis && (
              <div className="detail-synopsis">
                <h2>Synopsis</h2>
                <p>{movie.synopsis}</p>
              </div>
            )}
          </div>
        </div>
      </article>

      <section className="reviews-section">
        <div className="reviews-header">
          <h2>Published Critic Reviews</h2>
          <span className="reviews-count">{reviews.length}</span>
        </div>

        {reviews.length === 0 ? (
          <div className="empty-reviews-card">
            <p>No published critic reviews for this movie yet.</p>
          </div>
        ) : (
          <div className="reviews-list">
            {reviews.map((review: DisplayReview) => (
              <article key={review.id} className="review-card">
                <div className="review-card-top">
                  <div>
                    <h3 className="critic-name">{review.criticName}</h3>
                    {review.createdDate && (
                      <span className="review-date">
                        {new Date(review.createdDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {review.rating !== null && (
                    <span className="review-rating-badge">
                      ★ {Number(review.rating).toFixed(1)} / 5
                    </span>
                  )}
                </div>
                <p className="review-body">
                  {review.description || "Published review on file."}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}