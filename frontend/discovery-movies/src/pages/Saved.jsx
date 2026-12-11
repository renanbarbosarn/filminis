import MovieCard from "../components/MovieCard"
import { useCatalog } from "../hooks/useCatalog"
import { useFavorites } from "../hooks/useFavorites"

export default function Saved() {
  const { movies, status } = useCatalog()
  const { items } = useFavorites()

  const saved = items
    .map((item) => movies.find((movie) => movie.id === item.id))
    .filter(Boolean)

  return (
    <section className="section">
      <h1>Salvos</h1>
      <p className="muted">Os favoritos ficam só neste navegador.</p>
      {status === "loading" && <p className="status">Carregando catálogo…</p>}
      {status === "ready" && saved.length === 0 && <p className="muted">Nenhum filme salvo ainda.</p>}
      <div className="movie-grid">
        {saved.map((movie) => <MovieCard key={movie.id} movie={movie} showMeta />)}
      </div>
    </section>
  )
}
