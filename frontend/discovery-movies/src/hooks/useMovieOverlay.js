import { useCallback } from "react"
import { useLocation, useNavigate, useSearchParams } from "react-router-dom"

export function useMovieOverlay() {
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const movieId = params.get("filme")

  const openMovie = useCallback((id) => {
    const next = new URLSearchParams(params)
    next.set("filme", String(id))
    navigate(
      { pathname: location.pathname, search: `?${next}` },
      { state: location.state },
    )
  }, [location.pathname, location.state, navigate, params])

  const closeMovie = useCallback((notice) => {
    const next = new URLSearchParams(params)
    next.delete("filme")
    const search = next.toString()
    navigate(
      { pathname: location.pathname, search: search ? `?${search}` : "" },
      { replace: true, state: typeof notice === "string" ? { notice } : null },
    )
  }, [location.pathname, navigate, params])

  return { movieId, openMovie, closeMovie }
}
