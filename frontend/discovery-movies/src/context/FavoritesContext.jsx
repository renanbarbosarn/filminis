import { useCallback, useMemo, useState } from "react"
import { FavoritesContext } from "./favorites-store"

const KEY = "discovery_favorites"

function readFavorites() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function FavoritesProvider({ children }) {
  const [items, setItems] = useState(readFavorites)

  const toggle = useCallback((id) => {
    const movieId = Number(id)
    setItems((current) => {
      const exists = current.some((item) => item.id === movieId)
      const next = exists
        ? current.filter((item) => item.id !== movieId)
        : [{ id: movieId, savedAt: Date.now() }, ...current]
      localStorage.setItem(KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const isSaved = useCallback(
    (id) => items.some((item) => item.id === Number(id)),
    [items],
  )

  const value = useMemo(() => ({ items, toggle, isSaved }), [items, toggle, isSaved])

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
