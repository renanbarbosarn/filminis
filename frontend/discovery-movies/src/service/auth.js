const DATA_URL = import.meta.env.VITE_DATA_URL || "http://localhost:8000"

const ACCESS_KEY = "access_token"
const REFRESH_KEY = "refresh_token"

export const getToken = () => localStorage.getItem(ACCESS_KEY)
export const getRefreshToken = () => localStorage.getItem(REFRESH_KEY)
export const isLoggedIn = () => Boolean(getRefreshToken())

function clearTokens() {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

export async function login(email, password) {
  const response = await fetch(`${DATA_URL}/send_loginho`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ email, password }),
  })

  const data = await response.json()
  if (!response.ok) throw new Error(data.error || "Falha no login")

  localStorage.setItem(ACCESS_KEY, data.access_token)
  localStorage.setItem(REFRESH_KEY, data.refresh_token)
  return data
}

export async function register(dados) {
  const response = await fetch(`${DATA_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  })

  const data = await response.json()
  if (!response.ok) throw new Error(data.error || "Erro ao cadastrar usuário")
  return data
}

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return false

  const response = await fetch(`${DATA_URL}/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  })

  if (!response.ok) return false

  const data = await response.json()
  localStorage.setItem(ACCESS_KEY, data.access_token)
  return true
}

export async function authFetch(path, options = {}) {
  const doFetch = () =>
    fetch(`${DATA_URL}${path}`, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${getToken()}`,
      },
    })

  let response = await doFetch()

  if (response.status === 401) {
    if (await refreshAccessToken()) {
      response = await doFetch()
    } else {
      clearTokens()
    }
  }

  return response
}

export async function getMe() {
  const response = await authFetch("/me")
  if (!response.ok) throw new Error("Não autenticado")
  return response.json()
}

export async function logout() {
  const refreshToken = getRefreshToken()

  try {
    if (refreshToken) {
      await fetch(`${DATA_URL}/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })
    }
  } catch (error) {
    console.error(error)
  } finally {
    clearTokens()
  }
}
