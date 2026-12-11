export const normalize = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()

export const personLabel = (person) =>
  [person?.nome ?? person?.name, person?.sobrenome].filter(Boolean).join(" ")

export function splitNames(text) {
  return String(text ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}

export function sameCatalogName(typed, option) {
  const label = normalize(personLabel(option))
  const wanted = normalize(typed)
  if (!label || !wanted) return false
  if (label === wanted) return true
  const parts = wanted.split(/\s+/)
  const truncated = [parts[0], parts[1]].filter(Boolean).join(" ")
  return label === truncated
}

export function posterOf(movie) {
  return movie?.imagem || movie?.poster || ""
}

export function isApproved(movie) {
  return String(movie?.istatus ?? "").toLowerCase() === "aprovado"
}

export function categoriesOf(movie) {
  const value = movie?.categorias
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === "string" ? item : item?.nome))
      .map((item) => String(item ?? "").trim())
      .filter(Boolean)
  }
  if (!value) return []
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}

export function peopleOf(value) {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => {
      const raw = item?.nome || item?.valor || personLabel(item)
      return String(raw).split("—")[0].trim()
    })
    .filter(Boolean)
}

export function namedList(value) {
  if (Array.isArray(value)) return peopleOf(value)
  if (!value) return []
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
}

export function matchIds(names, options = []) {
  const wanted = names.map(normalize).filter(Boolean)
  return options
    .filter((option) => {
      const label = normalize(personLabel(option))
      return wanted.some((name) => name === label || name.includes(label) || label.includes(name))
    })
    .map((option) => option.id)
}

export function labelsFor(ids, options = []) {
  return ids
    .map((id) => options.find((option) => option.id === id))
    .map((option) => (option ? personLabel(option) : ""))
    .filter(Boolean)
    .join(", ")
}

export function formatMoney(value) {
  const number = Number(value)
  if (value === null || value === undefined || value === "" || Number.isNaN(number)) return "—"
  return number.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

export function formatDuration(value) {
  if (!value) return "—"
  const [hours = "0", minutes = "0"] = String(value).split(":")
  return `${Number(hours)}h ${String(minutes).padStart(2, "0")}min`
}

export function toTimeValue(value) {
  if (!value) return ""
  const [hours = "00", minutes = "00"] = String(value).split(":")
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`
}

export function toApiDuration(value) {
  const [hours = "00", minutes = "00"] = String(value).split(":")
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`
}

export function isHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}
