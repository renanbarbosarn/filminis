const KEY = "discovery_owned_movies"

function readAll() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY))
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

export function rememberOwnedMovie(email, movieId) {
  if (!email || movieId == null) return
  const all = readAll()
  const list = Array.isArray(all[email]) ? all[email] : []
  const id = Number(movieId)
  if (!list.includes(id)) list.push(id)
  all[email] = list
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function ownsMovie(email, movieId) {
  if (!email) return false
  const list = readAll()[email]
  return Array.isArray(list) && list.includes(Number(movieId))
}
