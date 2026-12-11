import { useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { useMovieOverlay } from "../hooks/useMovieOverlay"
import MovieDetail from "../pages/MovieDetail"
import Header from "./Header"

export default function Layout() {
  const location = useLocation()
  const notice = location.state?.notice
  const { movieId, closeMovie } = useMovieOverlay()
  const showMovie = Boolean(movieId) && !location.pathname.startsWith("/filme/")

  useEffect(() => {
    if (!showMovie) return undefined
    const onKey = (event) => {
      if (event.key === "Escape") closeMovie()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [showMovie, closeMovie])

  return (
    <div className="app-shell">
      <Header />
      {notice && <p className="banner" role="status">{notice}</p>}
      <main>
        <Outlet />
      </main>
      {showMovie && (
        <div className="movie-overlay" role="presentation" onClick={() => closeMovie()}>
          <div
            className="movie-overlay-card"
            role="dialog"
            aria-modal="true"
            aria-label="Detalhes do filme"
            onClick={(event) => event.stopPropagation()}
          >
            <button type="button" className="overlay-close" onClick={() => closeMovie()}>Fechar</button>
            <MovieDetail movieId={movieId} onClose={closeMovie} />
          </div>
        </div>
      )}
    </div>
  )
}
