import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"

export default function RequireAuth({ admin = false, children }) {
  const { user, ready, openLogin } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (ready && !user) openLogin(location.pathname)
  }, [ready, user, openLogin, location.pathname])

  if (!ready) return <p className="status">Carregando…</p>
  if (!user) return <p className="status">Entre para continuar.</p>
  if (admin && user.role !== "admin") return <p className="status">Só administradores acessam esta página.</p>
  return children
}
