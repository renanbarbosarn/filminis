import { authFetch } from "./auth"
import { sameCatalogName, splitNames } from "./format"

const DATA_URL = import.meta.env.VITE_DATA_URL || "http://localhost:8000"

async function get(path) {
  const response = await fetch(`${DATA_URL}${path}`)
  if (!response.ok) throw new Error(`Erro ${response.status} em ${path}`)
  return response.json()
}

async function send(path, options, fallback) {
  const response = await authFetch(path, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || fallback)
  return data
}

const jsonBody = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
})

export const getMovies = () => get("/listagem")

export async function getIdMovie(id) {
  const movie = await get(`/filme?id=${id}`)
  if (!movie || movie.error) return null
  return movie
}

export const getActors = () => get("/atores")
export const getDirectors = () => get("/diretores")
export const getCategories = () => get("/categorias")
export const getProducers = () => get("/produtoras")
export const getLanguages = () => get("/linguagens")
export const getCountries = () => get("/paises")

export async function loadMovieOptions() {
  const [categorias, produtoras, diretores, atores, paises, linguagens] = await Promise.all([
    getCategories().catch(() => []),
    getProducers().catch(() => []),
    getDirectors().catch(() => []),
    getActors().catch(() => []),
    getCountries().catch(() => []),
    getLanguages().catch(() => []),
  ])

  return { categorias, produtoras, diretores, atores, paises, linguagens }
}

export const requestMovie = (dados) =>
  send("/cadastrani", jsonBody("POST", dados), "Erro ao enviar o filme")

export const getPendingMovies = () =>
  send("/filmesPendentes", { method: "GET" }, "Erro ao buscar filmes pendentes")

export const approveMovie = (id) =>
  send(`/aprovafilme?id=${id}`, { method: "PUT" }, "Erro ao aprovar o filme")

export const updateMovie = (id, alteracoes) =>
  send(`/filme?id=${id}`, jsonBody("PATCH", alteracoes), "Erro ao editar o filme")

export const deleteMovie = (id) =>
  send(`/filme?id=${id}`, { method: "DELETE" }, "Erro ao excluir o filme")

export const updateMe = (dados) =>
  send("/edit/me", jsonBody("PATCH", dados), "Erro ao atualizar o perfil")

const CATALOG_LIST = {
  Categorias: getCategories,
  Produtora: getProducers,
  "País de Origem": getCountries,
  Linguagem: getLanguages,
  Diretores: getDirectors,
  "Atores Principais": getActors,
}

async function addCatalogItem(cat, nome) {
  const body = new URLSearchParams({ cat, nome })
  if (cat === "Atores Principais" || cat === "Diretores") {
    body.set("genero", "3")
    body.set("foto", "imagem.jpg")
  }

  const response = await authFetch("/addCat", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || `Não foi possível cadastrar "${nome}".`)
  if (Array.isArray(data)) return data
  return CATALOG_LIST[cat]()
}

export async function resolveCatalogIds(cat, text, existing = []) {
  const pool = [...existing]
  const ids = []

  for (const name of splitNames(text)) {
    let found = pool.find((item) => sameCatalogName(name, item))
    if (!found) {
      const list = await addCatalogItem(cat, name)
      const source = Array.isArray(list) ? list : []
      found = [...source].reverse().find((item) => sameCatalogName(name, item))
      if (!found) throw new Error(`Não foi possível cadastrar "${name}".`)
      pool.push(found)
    }
    if (!ids.includes(found.id)) ids.push(found.id)
  }

  return ids
}
