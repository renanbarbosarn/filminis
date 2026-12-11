import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import MovieCard from "../components/MovieCard"
import { useCatalog } from "../hooks/useCatalog"
import { categoriesOf, normalize, peopleOf, personLabel } from "../service/format"
import { getIdMovie, loadMovieOptions } from "../service/http"

function hasPerson(people, option) {
  if (!option) return true
  const label = normalize(personLabel(option))
  return peopleOf(people).some((name) => {
    const current = normalize(name)
    return current === label || current.includes(label)
  })
}

export default function Search() {
  const { movies, status } = useCatalog()
  const [params] = useSearchParams()
  const titulo = params.get("titulo") ?? ""
  const [genero, setGenero] = useState("")
  const [ano, setAno] = useState("")
  const [diretorId, setDiretorId] = useState("")
  const [atorId, setAtorId] = useState("")
  const [options, setOptions] = useState({ diretores: [], atores: [] })
  const [details, setDetails] = useState(null)
  const [loadedKey, setLoadedKey] = useState("")

  useEffect(() => {
    loadMovieOptions().then(setOptions).catch(() => {})
  }, [])

  const needsPeople = Boolean(diretorId || atorId)

  const peopleKey = `${diretorId}:${atorId}:${movies.map((movie) => movie.id).join(",")}`

  useEffect(() => {
    if (!needsPeople) return undefined
    let active = true
    Promise.all(movies.map(async (movie) => {
      try {
        return [movie.id, await getIdMovie(movie.id)]
      } catch {
        return [movie.id, null]
      }
    })).then((pairs) => {
      if (!active) return
      setDetails(Object.fromEntries(pairs))
      setLoadedKey(peopleKey)
    })
    return () => {
      active = false
    }
  }, [needsPeople, movies, peopleKey])

  const genres = useMemo(() => {
    const set = new Set()
    movies.forEach((movie) => categoriesOf(movie).forEach((genre) => set.add(genre)))
    return [...set].sort((a, b) => a.localeCompare(b, "pt-BR"))
  }, [movies])

  const years = useMemo(() => {
    const set = new Set(movies.map((movie) => movie.ano).filter(Boolean))
    return [...set].sort((a, b) => b - a)
  }, [movies])

  const diretor = options.diretores.find((item) => String(item.id) === diretorId)
  const ator = options.atores.find((item) => String(item.id) === atorId)
  const term = normalize(titulo)
  const loadingPeople = needsPeople && loadedKey !== peopleKey

  const results = movies.filter((movie) => {
    const titleMatch = !term || normalize(movie.titulo).includes(term)
    const genreMatch = !genero || categoriesOf(movie).some((genre) => normalize(genre) === normalize(genero))
    const yearMatch = !ano || String(movie.ano) === ano
    if (!titleMatch || !genreMatch || !yearMatch) return false
    if (!needsPeople) return true
    const detail = details?.[movie.id]
    if (!detail) return false
    return hasPerson(detail.diretores, diretor) && hasPerson(detail.atores, ator)
  })

  return (
    <section className="section search-page">
      <h1>Explorar</h1>
      {titulo && <p className="muted">Título: {titulo}</p>}

      <div className="filters">
        <label>
          Gênero
          <select value={genero} onChange={(event) => setGenero(event.target.value)}>
            <option value="">Todos</option>
            {genres.map((genre) => <option key={genre} value={genre}>{genre}</option>)}
          </select>
        </label>
        <label>
          Ano
          <select value={ano} onChange={(event) => setAno(event.target.value)}>
            <option value="">Todos</option>
            {years.map((year) => <option key={year} value={year}>{year}</option>)}
          </select>
        </label>
        <label>
          Diretor
          <select value={diretorId} onChange={(event) => setDiretorId(event.target.value)}>
            <option value="">Todos</option>
            {options.diretores.map((person) => (
              <option key={person.id} value={person.id}>{personLabel(person)}</option>
            ))}
          </select>
        </label>
        <label>
          Ator
          <select value={atorId} onChange={(event) => setAtorId(event.target.value)}>
            <option value="">Todos</option>
            {options.atores.map((person) => (
              <option key={person.id} value={person.id}>{personLabel(person)}</option>
            ))}
          </select>
        </label>
      </div>

      {status === "loading" && <p className="status">Carregando catálogo…</p>}
      {status === "error" && <p className="status">Não foi possível carregar os filmes.</p>}
      {loadingPeople && <p className="muted">Cruzando elenco e direção…</p>}

      {status === "ready" && results.length === 0 && (
        <p className="muted">Nenhum filme encontrado.</p>
      )}

      <div className="movie-grid">
        {results.map((movie) => <MovieCard key={movie.id} movie={movie} showMeta />)}
      </div>
    </section>
  )
}
