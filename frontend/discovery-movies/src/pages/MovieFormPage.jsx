import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import MovieForm from "../components/MovieForm"
import { useAuth } from "../hooks/useAuth"
import { useCatalog } from "../hooks/useCatalog"
import {
  categoriesOf,
  namedList,
  peopleOf,
  posterOf,
  toTimeValue,
} from "../service/format"
import { getIdMovie, loadMovieOptions, requestMovie, resolveCatalogIds, updateMovie } from "../service/http"
import { saveEditRequest } from "../service/requests"
import { ownsMovie, rememberOwnedMovie } from "../service/ownership"

function movieToForm(movie) {
  return {
    titulo: movie.titulo ?? "",
    ano: movie.ano ? String(movie.ano) : "",
    duracao: toTimeValue(movie.duracao),
    sinopse: movie.sinopse ?? "",
    orcamento: movie.orcamento ? String(Math.trunc(Number(movie.orcamento))) : "",
    imagem: posterOf(movie),
    categorias: categoriesOf(movie).join(", "),
    diretores: peopleOf(movie.diretores).join(", "),
    atores: peopleOf(movie.atores).join(", "),
    produtoras: namedList(movie.produtoras).join(", "),
    linguagens: namedList(movie.linguagens).join(", "),
    paises: "",
  }
}

const RELATIONS = [
  ["categorias", "Categorias", "categoria_id", "categorias"],
  ["diretores", "Diretores", "diretor_id", "diretores"],
  ["atores", "Atores Principais", "atores_ids", "atores"],
  ["produtoras", "Produtora", "produtora_id", "produtoras"],
  ["paises", "País de Origem", "pais_origem_id", "paises"],
  ["linguagens", "Linguagem", "linguagem_id", "linguagens"],
]

async function toApiPayload(payload, options, isEdit) {
  const body = {}
  for (const key of ["titulo", "ano", "sinopse", "duracao", "orcamento", "imagem"]) {
    if (key in payload) body[key] = key === "imagem" && !payload[key] ? null : payload[key]
  }

  for (const [field, cat, createKey, patchKey] of RELATIONS) {
    if (!(field in payload)) continue
    const ids = await resolveCatalogIds(cat, payload[field], options?.[field] || [])
    body[isEdit ? patchKey : createKey] = ids
    if (isEdit && field === "produtoras" && ids[0]) body.id_produtora_principal = ids[0]
  }

  return body
}

export default function MovieFormPage({ mode = "create" }) {
  const isEdit = mode === "edit"
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const { reload } = useCatalog()
  const [options, setOptions] = useState(null)
  const [initial, setInitial] = useState(null)
  const [movie, setMovie] = useState(null)
  const [status, setStatus] = useState("loading")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const nextOptions = await loadMovieOptions()
        if (!isEdit) {
          if (active) {
            setOptions(nextOptions)
            setStatus("ready")
          }
          return
        }

        const current = await getIdMovie(id)
        if (!active) return
        if (!current) {
          setStatus("missing")
          return
        }

        setMovie(current)
        setOptions(nextOptions)
        setInitial(movieToForm(current))
        setStatus("ready")
      } catch {
        if (active) setStatus("error")
      }
    }

    load()
    return () => {
      active = false
    }
  }, [id, isEdit])

  async function handleSubmit(payload, resumo) {
    setSubmitting(true)
    setError("")
    try {
      const apiBody = await toApiPayload(payload, options, isEdit)

      if (!isEdit) {
        const result = await requestMovie(apiBody)
        if (result?.id) rememberOwnedMovie(user?.email, result.id)
        await reload()
        navigate("/", {
          state: {
            notice: isAdmin
              ? "Filme publicado no catálogo."
              : "Filme enviado. Ele aparece no catálogo depois que um administrador aprovar.",
          },
        })
        return
      }

      if (isAdmin) {
        await updateMovie(id, apiBody)
        await reload()
        navigate(`/filme/${id}`, { state: { notice: "Filme atualizado." } })
        return
      }

      saveEditRequest({
        id_filme: Number(id),
        titulo: movie?.titulo || payload.titulo,
        poster: posterOf(movie),
        alteracoes: apiBody,
        resumo: resumo || [],
      })
      navigate(`/filme/${id}`, { state: { notice: "Edição enviada para aprovação." } })
    } catch (err) {
      setError(err.message || "Não foi possível salvar.")
    } finally {
      setSubmitting(false)
    }
  }

  if (status === "error") return <p className="status">Não foi possível carregar o formulário.</p>
  if (status === "missing") return <p className="status">Filme não encontrado.</p>
  if (status === "loading" || (isEdit && movie && String(movie.id) !== String(id))) {
    return <p className="status">Carregando formulário…</p>
  }
  if (isEdit && !isAdmin && !ownsMovie(user?.email, id)) {
    return <p className="status">Só quem adicionou este filme, ou um administrador, pode editá-lo.</p>
  }

  return (
    <section className="section form-page">
      <h1>{isEdit ? "Editar filme" : "Adicionar filme"}</h1>
      {isEdit && !isAdmin && (
        <p className="muted">
          Sua edição fica pendente até um administrador aceitar. O pedido fica salvo neste navegador.
        </p>
      )}
      {!isEdit && !isAdmin && (
        <p className="muted">O filme entra como pendente e só aparece no catálogo depois da aprovação.</p>
      )}
      {error && <p className="form-error">{error}</p>}
      <MovieForm
        key={isEdit ? id : "novo"}
        mode={mode}
        initial={initial}
        categories={options?.categorias || []}
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </section>
  )
}
