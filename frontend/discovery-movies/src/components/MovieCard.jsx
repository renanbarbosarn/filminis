import { posterOf } from "../service/format"
import { useMovieOverlay } from "../hooks/useMovieOverlay"

export default function MovieCard({ movie, showMeta = false }) {
  const poster = posterOf(movie)
  const { openMovie } = useMovieOverlay()

  return (
    <button
      type="button"
      className={`movie-card${showMeta ? " with-meta" : ""}`}
      onClick={() => openMovie(movie.id)}
    >
      {poster ? (
        <img src={poster} alt={`Pôster de ${movie.titulo}`} />
      ) : (
        <span className="poster-fallback">{movie.titulo}</span>
      )}
      {showMeta && (
        <span className="movie-meta">
          <strong>{movie.titulo}</strong>
          <em>{movie.ano || "—"}</em>
        </span>
      )}
    </button>
  )
}
