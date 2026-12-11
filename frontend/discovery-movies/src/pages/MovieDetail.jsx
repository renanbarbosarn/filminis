import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { IconBookmark, IconFilm, IconPencil, IconTrash } from "../components/Icons"
import { useAuth } from "../hooks/useAuth"
import { useCatalog } from "../hooks/useCatalog"
import { useFavorites } from "../hooks/useFavorites"
import {
  categoriesOf,
  formatDuration,
  formatMoney,
  namedList,
  peopleOf,
  posterOf,
} from "../service/format"
import { deleteMovie, getIdMovie } from "../service/http"
import { ownsMovie } from "../service/ownership"

export default function MovieDetail({ movieId, onClose }) {
  const params = useParams()
  const id = movieId ?? params.id
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const { isSaved, toggle } = useFavorites()
  const { reload } = useCatalog()
  const [movie, setMovie] = useState(null)
  const [status, setStatus] = useState("loading")
  const [error, setError] = useState("")
  const [loadedId, setLoadedId] = useState(id)

  if (id !== loadedId) {
    setLoadedId(id)
    setMovie(null)
    setStatus("loading")
    setError("")
  }

  useEffect(() => {
    let active = true
    getIdMovie(id)
      .then((data) => {
        if (!active) return
        setMovie(data)
        setStatus(data ? "ready" : "missing")
      })
      .catch(() => {
        if (active) setStatus("error")
      })
    return () => {
      active = false
    }
  }, [id])

  async function removeMovie() {
    if (!window.confirm(`Excluir "${movie.titulo}"? Essa ação não pode ser desfeita.`)) return
    setError("")
    try {
      await deleteMovie(movie.id)
      await reload()
      if (onClose) onClose("Filme excluído.")
      else navigate("/", { state: { notice: "Filme excluído." } })
    } catch (err) {
      setError(err.message || "Não foi possível excluir.")
    }
  }

  function editMovie() {
    navigate(`/filme/${id}/editar`)
  }

  if (status === "loading") return <p className="status">Carregando filme…</p>
  if (status === "error") return <p className="status">Não foi possível carregar este filme.</p>
  if (status === "missing" || !movie) return <p className="status">Filme não encontrado.</p>

  const poster = posterOf(movie)
  const genres = categoriesOf(movie)
  const saved = isSaved(movie.id)
  const canEdit = isAdmin || ownsMovie(user?.email, movie.id)

  return (
    <article className="detail-page">
      <p className="eyebrow">Detalhes</p>
      <div className="detail">
        <div className="detail-poster">
          {poster ? <img src={poster} alt={`Pôster de ${movie.titulo}`} /> : <span>{movie.titulo}</span>}
        </div>

        <div className="detail-copy">
          <h1>{movie.titulo}</h1>
          <div className="pills">
            <span className="pill film-pill" aria-hidden="true"><IconFilm /></span>
            {genres.map((genre) => <span className="pill" key={genre}>{genre}</span>)}
            {movie.ano && <span className="year">{movie.ano}</span>}
          </div>
          {movie.istatus && movie.istatus !== "aprovado" && (
            <p className="form-notice">Este filme ainda está {movie.istatus}.</p>
          )}
          <h2>Sinopse</h2>
          <p className="synopsis">{movie.sinopse || "Sem sinopse."}</p>

          <ul className="facts">
            <li><span>Direção</span>{peopleOf(movie.diretores).join(", ") || "—"}</li>
            <li><span>Elenco</span>{peopleOf(movie.atores).join(", ") || "—"}</li>
            <li><span>Produtora</span>{namedList(movie.produtoras).join(", ") || movie.produtora_principal || "—"}</li>
            <li><span>Idiomas</span>{namedList(movie.linguagens).join(", ") || "—"}</li>
            <li><span>Duração</span>{formatDuration(movie.duracao)}</li>
            <li><span>Orçamento</span>{formatMoney(movie.orcamento)}</li>
          </ul>
          {error && <p className="form-error">{error}</p>}
        </div>

        <aside className="actions">
          <h2>Suas ações</h2>
          <button
            type="button"
            className="icon-action"
            aria-pressed={saved}
            aria-label={saved ? "Remover dos salvos" : "Salvar filme"}
            onClick={() => toggle(movie.id)}
          >
            <IconBookmark filled={saved} />
            <span>{saved ? "Salvo" : "Salvar"}</span>
          </button>
          {canEdit && (
            <button type="button" className="icon-action" aria-label="Editar filme" onClick={editMovie}>
              <IconPencil />
              <span>Editar</span>
            </button>
          )}
          {isAdmin && (
            <button type="button" className="icon-action" aria-label="Excluir filme" onClick={removeMovie}>
              <IconTrash />
              <span>Excluir</span>
            </button>
          )}
          {onClose ? (
            <button type="button" className="text-button" onClick={() => onClose()}>Fechar</button>
          ) : (
            <Link className="text-button" to="/explorar">Explorar</Link>
          )}
        </aside>
      </div>
    </article>
  )
}
