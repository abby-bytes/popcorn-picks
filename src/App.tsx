import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import MovieDetail from "./pages/MovieDetail";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="site-header">
          <Link to="/" className="brand-logo">
            PopcornPicks
          </Link>
          <nav className="site-nav">
            <Link to="/">Home</Link>
          </nav>
        </header>

        <main className="site-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/movies/:id" element={<MovieDetail />} />
          </Routes>
        </main>

        <footer className="site-footer">
          <p>PopcornPicks &copy; 2026</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}