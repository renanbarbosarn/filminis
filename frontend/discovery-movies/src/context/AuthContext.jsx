import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getMe, isLoggedIn, login, logout } from "../service/auth"
import { AuthContext } from "./auth-store"

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const nextPath = useRef(null)
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(() => !isLoggedIn())
  const [loginOpen, setLoginOpen] = useState(false)

  useEffect(() => {
    if (!isLoggedIn()) return undefined

    let active = true

    getMe()
      .then((me) => {
        if (active) setUser(me)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setReady(true)
      })

    return () => {
      active = false
    }
  }, [])

  const openLogin = useCallback((path) => {
    nextPath.current = path || null
    setLoginOpen(true)
  }, [])

  const closeLogin = useCallback(() => {
    nextPath.current = null
    setLoginOpen(false)
  }, [])

  const signIn = useCallback(async (email, password) => {
    await login(email, password)
    const me = await getMe()
    setUser(me)
    setLoginOpen(false)
    if (nextPath.current) {
      const path = nextPath.current
      nextPath.current = null
      navigate(path)
    }
  }, [navigate])

  const signOut = useCallback(async () => {
    await logout()
    setUser(null)
    navigate("/")
  }, [navigate])

  const value = useMemo(() => ({
    user,
    ready,
    loginOpen,
    openLogin,
    closeLogin,
    signIn,
    signOut,
    isAdmin: user?.role === "admin",
  }), [user, ready, loginOpen, openLogin, closeLogin, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
