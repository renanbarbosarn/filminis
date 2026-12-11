import { useState } from "react"
import {
  isHttpUrl,
  normalize,
  personLabel,
  splitNames,
  toApiDuration,
} from "../service/format"

const EMPTY = {
  titulo: "",
  ano: "",
  duracao: "",
  sinopse: "",
  orcamento: "",
  imagem: "",
  categorias: "",
  diretores: "",
  atores: "",
  produtoras: "",
  linguagens: "",
  paises: "",
}

const FIELD_LABELS = {
  titulo: "Título",
  ano: "Ano",
  duracao: "Duração",
  sinopse: "Sinopse",
  orcamento: "Orçamento",
  imagem: "Pôster",
  categorias: "Gêneros",
  diretores: "Diretores",
  atores: "Atores",
  produtoras: "Produtoras",
  linguagens: "Idiomas",
  paises: "Países",
}

function validate(form) {
  const errors = {}
  if (!form.titulo.trim()) errors.titulo = "Informe o título."
  if (!/^\d{4}$/.test(form.ano) || Number(form.ano) < 1880 || Number(form.ano) > 2100) {
    errors.ano = "Informe um ano com 4 dígitos."
  }
  if (!form.sinopse.trim()) errors.sinopse = "Informe a sinopse."
  if (!/^\d{1,2}:\d{2}$/.test(form.duracao)) errors.duracao = "Use o formato HH:MM."
  if (splitNames(form.categorias).length === 0) errors.categorias = "Informe ao menos um gênero."
  if (form.imagem.trim() && !isHttpUrl(form.imagem.trim())) errors.imagem = "Informe uma URL http ou https."
  if (form.orcamento.trim() && Number.isNaN(Number(form.orcamento))) errors.orcamento = "Informe só números."
  return errors
}

function displayValue(key, form) {
  if (key === "duracao") return form.duracao ? toApiDuration(form.duracao) : ""
  if (key === "orcamento") return form.orcamento.trim() || "0"
  return String(form[key] ?? "").trim()
}

function GenreSelect({ options, value, onChange, error }) {
  const selected = new Set(splitNames(value).map((item) => normalize(item)))

  function toggle(label) {
    const current = splitNames(value)
    const next = current.some((item) => normalize(item) === normalize(label))
      ? current.filter((item) => normalize(item) !== normalize(label))
      : [...current, label]
    onChange("categorias", next.join(", "))
  }

  return (
    <fieldset className="checks">
      <legend>Gêneros</legend>
      <div className="checks-list">
        {options.length === 0 && <p className="muted">Nenhum gênero cadastrado.</p>}
        {options.map((item) => {
          const label = personLabel(item)
          return (
            <label key={item.id}>
              <input
                type="checkbox"
                checked={selected.has(normalize(label))}
                onChange={() => toggle(label)}
              />
              {label}
            </label>
          )
        })}
      </div>
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  )
}

function TextList({ name, label, value, onChange, error, placeholder }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(name, event.target.value)}
      />
      <p className="muted">Separe por vírgula. Um nome que ainda não existe é cadastrado ao enviar.</p>
      {error && <p className="field-error">{error}</p>}
    </label>
  )
}

export default function MovieForm({ mode = "create", initial, categories = [], submitting, onSubmit }) {
  const isEdit = mode === "edit"
  const [form, setForm] = useState(initial || EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState("")

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: "" }))
  }

  function submit(event) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setFormError("Revise os campos marcados.")
      return
    }

    const base = initial || EMPTY
    const payload = {
      titulo: form.titulo.trim(),
      ano: Number(form.ano),
      sinopse: form.sinopse.trim(),
      duracao: toApiDuration(form.duracao),
      imagem: form.imagem.trim(),
      orcamento: form.orcamento.trim() || "0",
      categorias: form.categorias.trim(),
      diretores: form.diretores.trim(),
      atores: form.atores.trim(),
      produtoras: form.produtoras.trim(),
      linguagens: form.linguagens.trim(),
      paises: form.paises.trim(),
    }

    if (!isEdit) {
      setFormError("")
      onSubmit(payload)
      return
    }

    const patch = {}
    const resumo = []
    Object.keys(payload).forEach((key) => {
      const before = displayValue(key, base)
      const after = key === "duracao" ? payload.duracao : key === "orcamento" ? payload.orcamento : String(payload[key] ?? "")
      const beforeText = key === "ano" ? String(base.ano ?? "") : before
      const afterText = key === "ano" ? String(form.ano ?? "") : after
      if (beforeText !== afterText) {
        patch[key] = payload[key]
        resumo.push({ campo: FIELD_LABELS[key], antes: beforeText || "—", depois: afterText || "—" })
      }
    })

    if (Object.keys(patch).length === 0) {
      setFormError("Nenhuma alteração para enviar.")
      return
    }

    setFormError("")
    onSubmit(patch, resumo)
  }

  return (
    <form className="movie-form" onSubmit={submit}>
      <label className="field">
        <span>Título</span>
        <input name="titulo" value={form.titulo} onChange={(event) => setField("titulo", event.target.value)} />
        {errors.titulo && <p className="field-error">{errors.titulo}</p>}
      </label>

      <div className="form-row">
        <label className="field">
          <span>Ano</span>
          <input name="ano" inputMode="numeric" value={form.ano} onChange={(event) => setField("ano", event.target.value)} />
          {errors.ano && <p className="field-error">{errors.ano}</p>}
        </label>
        <label className="field">
          <span>Duração</span>
          <input name="duracao" placeholder="02:15" value={form.duracao} onChange={(event) => setField("duracao", event.target.value)} />
          {errors.duracao && <p className="field-error">{errors.duracao}</p>}
        </label>
        <label className="field">
          <span>Orçamento</span>
          <input name="orcamento" inputMode="numeric" value={form.orcamento} onChange={(event) => setField("orcamento", event.target.value)} />
          {errors.orcamento && <p className="field-error">{errors.orcamento}</p>}
        </label>
      </div>

      <label className="field">
        <span>Sinopse</span>
        <textarea name="sinopse" rows="6" value={form.sinopse} onChange={(event) => setField("sinopse", event.target.value)} />
        {errors.sinopse && <p className="field-error">{errors.sinopse}</p>}
      </label>

      <label className="field">
        <span>URL do pôster</span>
        <input name="imagem" type="url" placeholder="https://" value={form.imagem} onChange={(event) => setField("imagem", event.target.value)} />
        {errors.imagem && <p className="field-error">{errors.imagem}</p>}
      </label>

      <GenreSelect options={categories} value={form.categorias} onChange={setField} error={errors.categorias} />
      <TextList name="diretores" label="Diretores" value={form.diretores} onChange={setField} placeholder="Nome Sobrenome" />
      <TextList name="atores" label="Atores" value={form.atores} onChange={setField} placeholder="Nome Sobrenome, Nome Sobrenome" />
      <TextList name="produtoras" label="Produtoras" value={form.produtoras} onChange={setField} placeholder="Nome da produtora" />
      <TextList name="paises" label="Países" value={form.paises} onChange={setField} placeholder="Brasil, Estados Unidos" />
      <TextList name="linguagens" label="Idiomas" value={form.linguagens} onChange={setField} placeholder="Português, Inglês" />

      {formError && <p className="form-error">{formError}</p>}

      <button className="btn-outline" type="submit" disabled={submitting}>
        {submitting ? "Enviando" : isEdit ? "Salvar edição" : "Enviar filme"}
      </button>
    </form>
  )
}
