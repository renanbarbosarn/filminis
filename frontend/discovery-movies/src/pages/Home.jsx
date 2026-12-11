import { normalize } from "../service/format"
import MovieCard from "../components/MovieCard"
import { useCatalog } from "../hooks/useCatalog"
import { useFavorites } from "../hooks/useFavorites"
import { useMovieOverlay } from "../hooks/useMovieOverlay"

export default function Home() {
  const { movies, status } = useCatalog()
  const { items } = useFavorites()
  const { openMovie } = useMovieOverlay()

  const recent = [...movies].sort((a, b) => b.id - a.id)
  const hero = movies.find((movie) => normalize(movie.titulo).replace(/-/g, " ").includes("homem aranha")) || recent[0]
  const saved = items
    .map((item) => movies.find((movie) => movie.id === item.id))
    .filter(Boolean)

  return (
    <div className="home">

      {status === "loading" && <p className="status">Carregando catálogo…</p>}
      {status === "error" && <p className="status">Não foi possível carregar os filmes. Confira se a API está no ar.</p>}

      {hero && (
        <section
          className="hero"
          style={hero.imagem ? { backgroundImage: `url("${hero.imagem}")` } : undefined}
        >
          <div className="hero-content">
            <h1>{hero.titulo}</h1>
            {hero.sinopse && <p>{hero.sinopse}</p>}
            <button type="button" className="btn-outline" onClick={() => openMovie(hero.id)}>Ver detalhes</button>
          </div>
        </section>
      )}

      <section className="section">
        <h2>Filmes mais salvos</h2>
        {saved.length === 0 ? (
          <p className="muted">Nenhum filme salvo ainda.</p>
        ) : (
          <div className="movie-grid">
            {saved.map((movie) => <MovieCard key={movie.id} movie={movie} />)}
          </div>
        )}
      </section>

      <section className="section">
        <h2>Adicionados recente</h2>
        {recent.length === 0 && status === "ready" ? (
          <p className="muted">Nenhum filme aprovado no catálogo.</p>
        ) : (
          <div className="movie-grid">
            {recent.slice(0, 10).map((movie) => <MovieCard key={movie.id} movie={movie} />)}
          </div>
        )}
      </section>
    </div>
  )
}
