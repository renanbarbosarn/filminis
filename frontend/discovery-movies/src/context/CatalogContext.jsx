import { useCallback, useEffect, useMemo, useState } from "react"
import { isApproved } from "../service/format"
import { getMovies } from "../service/http"
import { CatalogContext } from "./catalog-store"

export function CatalogProvider({ children }) {
  const [movies, setMovies] = useState([])
  const [status, setStatus] = useState("loading")

  const reload = useCallback(() => (
    getMovies()
      .then((list) => {
        const approved = (Array.isArray(list) ? list : []).filter(isApproved)
        setMovies(approved)
        setStatus("ready")
      })
      .catch(() => {
        setMovies([])
        setStatus("error")
      })
  ), [])

  useEffect(() => {
    let active = true
    getMovies()
      .then((list) => {
        if (!active) return
        const approved = (Array.isArray(list) ? list : []).filter(isApproved)
        setMovies(approved)
        setStatus("ready")
      })
      .catch(() => {
        if (!active) return
        setMovies([])
        setStatus("error")
      })
    return () => {
      active = false
    }
  }, [])

  const value = useMemo(() => ({ movies, status, reload }), [movies, status, reload])

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}
