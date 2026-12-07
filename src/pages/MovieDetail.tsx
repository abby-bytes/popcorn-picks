import { useParams, Link } from "react-router-dom";

export default function MovieDetail() {
  const { id } = useParams();

  return (
    <section className="page-section">
      <h1>Movie Details</h1>
      <p>Selected Movie ID: {id}</p>
      <Link to="/" className="back-link">
        ← Back to Movies
      </Link>
    </section>
  );
}