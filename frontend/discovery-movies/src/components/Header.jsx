import { useState } from "react"
import { NavLink, useNavigate, useSearchParams } from "react-router-dom"
import logo from "../assets/Logo Discovery Movies.webp"
import { useAuth } from "../hooks/useAuth"
import { IconBookmark, IconClose, IconFilm, IconHome, IconSearch } from "./Icons"

export default function Header() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { user, isAdmin, openLogin, signOut } = useAuth()
  const paramTitle = params.get("titulo") ?? ""
  const [query, setQuery] = useState(paramTitle)
  const [syncedTitle, setSyncedTitle] = useState(paramTitle)

  if (paramTitle !== syncedTitle) {
    setSyncedTitle(paramTitle)
    setQuery(paramTitle)
  }

  function submitSearch(event) {
    event.preventDefault()
    const titulo = query.trim()
    navigate(titulo ? `/explorar?titulo=${encodeURIComponent(titulo)}` : "/explorar")
  }

  function clearSearch() {
    setQuery("")
    if (params.get("titulo")) navigate("/explorar")
  }

  return (
    <header className="header">
      <div className="header-brand">
        <NavLink to="/" className="logo-link" end>
          <img src={logo} alt="Discovery Movies" />
        </NavLink>
        <nav className="nav" aria-label="Principal">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            <IconHome />
            Início
          </NavLink>
          <NavLink to="/explorar" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            <IconSearch />
            Explorar
          </NavLink>
          <NavLink to="/salvos" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            <IconBookmark />
            Salvos
          </NavLink>
          <NavLink to="/adicionar" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            <IconFilm />
            Adicionar Filmes
          </NavLink>
        </nav>
      </div>

      <form className="header-tools" onSubmit={submitSearch}>
        <label className="search-input">
          <IconSearch />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Título do filme"
            aria-label="Título do filme"
          />
          <button type="button" className="icon-button" aria-label="Limpar busca" onClick={clearSearch}>
            <IconClose />
          </button>
        </label>
        {user && (
          <NavLink to="/perfil" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            Perfil
          </NavLink>
        )}
        {isAdmin && (
          <NavLink to="/moderacao" className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            Solicitações
          </NavLink>
        )}
        {user ? (
          <button type="button" className="btn-outline" onClick={signOut}>Sair</button>
        ) : (
          <button type="button" className="btn-outline" onClick={() => openLogin()}>Entrar</button>
        )}
      </form>
    </header>
  )
}
