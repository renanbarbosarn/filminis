import { useEffect, useState } from "react"
import { useMovieOverlay } from "../hooks/useMovieOverlay"
import { useCatalog } from "../hooks/useCatalog"
import { posterOf } from "../service/format"
import { approveMovie, getPendingMovies, updateMovie } from "../service/http"
import { getEditRequests, setRequestStatus } from "../service/requests"

export default function Moderation() {
  const { reload } = useCatalog()
  const { openMovie } = useMovieOverlay()
  const [pending, setPending] = useState([])
  const [requests, setRequests] = useState(getEditRequests)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  function refreshRequests() {
    setRequests(getEditRequests())
  }

  useEffect(() => {
    getPendingMovies()
      .then((list) => setPending(Array.isArray(list) ? list : []))
      .catch((err) => setError(err.message || "Não foi possível carregar a fila."))
      .finally(() => setLoading(false))
  }, [])

  async function approve(id) {
    setError("")
    try {
      await approveMovie(id)
      setPending((current) => current.filter((movie) => movie.id !== id))
      await reload()
    } catch (err) {
      setError(err.message || "Não foi possível aprovar.")
    }
  }

  async function accept(request) {
    setError("")
    try {
      await updateMovie(request.id_filme, request.alteracoes)
      setRequestStatus(request.id, "aceito")
      refreshRequests()
      await reload()
    } catch (err) {
      setError(err.message || "Não foi possível aplicar a edição.")
    }
  }

  function reject(request) {
    setRequestStatus(request.id, "recusado")
    refreshRequests()
  }

  return (
    <section className="section moderation">
      <h1>Solicitações</h1>
      <p className="muted">Aprove filmes novos e edições pedidas por quem cadastrou o título.</p>
      {error && <p className="form-error">{error}</p>}
      {loading && <p className="status">Carregando fila…</p>}

      <h2>Filmes pendentes</h2>
      {!loading && pending.length === 0 && <p className="muted">Nenhum filme aguardando aprovação.</p>}
      <div className="queue">
        {pending.map((movie) => {
          const poster = posterOf(movie)
          return (
            <article className="queue-card" key={movie.id}>
              {poster ? <img src={poster} alt="" /> : <div className="poster-fallback">{movie.titulo}</div>}
              <div>
                <h3>{movie.titulo}</h3>
                <p className="muted">{movie.ano || "Sem ano"}</p>
                <p>{movie.sinopse || "Sem sinopse."}</p>
                <button type="button" className="btn-outline" onClick={() => approve(movie.id)}>Aprovar</button>
              </div>
            </article>
          )
        })}
      </div>

      <h2>Edições pedidas</h2>
      <p className="muted">Pedidos feitos neste navegador. Ao aceitar, a alteração vai para a API.</p>
      {requests.length === 0 && <p className="muted">Nenhuma edição pendente.</p>}
      <div className="queue">
        {requests.map((request) => (
          <article className="queue-card" key={request.id}>
            {request.poster ? <img src={request.poster} alt="" /> : <div className="poster-fallback">{request.titulo}</div>}
            <div>
              <h3>{request.titulo}</h3>
              <button type="button" className="text-button" onClick={() => openMovie(request.id_filme)}>Ver filme</button>
              <div className="diff">
                {(request.resumo || []).map((row) => (
                  <div key={row.campo}>
                    <p className="eyebrow">{row.campo}</p>
                    <p><strong>Antes:</strong> {row.antes}</p>
                    <p><strong>Depois:</strong> {row.depois}</p>
                  </div>
                ))}
              </div>
              <div className="queue-actions">
                <button type="button" className="btn-outline" onClick={() => accept(request)}>Aceitar</button>
                <button type="button" className="btn-outline" onClick={() => reject(request)}>Recusar</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
