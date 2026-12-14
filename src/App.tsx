import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Home from "./pages/Home";
import MovieDetail from "./pages/MovieDetail";
import logo from "./assets/1.png";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="site-header">
          <div className="header-inner">
            <Link to="/" className="brand-logo" aria-label="PopcornPicks Home">
              <img src={logo} alt="PopcornPicks" className="brand-logo-img" />
            </Link>
            <nav className="site-nav" aria-label="Primary Navigation">
              <Link to="/">Home</Link>
            </nav>
          </div>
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