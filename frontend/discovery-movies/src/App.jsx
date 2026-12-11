import { BrowserRouter, Navigate, Route, Routes, useSearchParams } from "react-router-dom"
import Layout from "./components/Layout"
import LoginModal from "./components/LoginModal"
import RequireAuth from "./components/RequireAuth"
import { AuthProvider } from "./context/AuthContext"
import { CatalogProvider } from "./context/CatalogContext"
import { FavoritesProvider } from "./context/FavoritesContext"
import Home from "./pages/Home"
import Moderation from "./pages/Moderation"
import MovieDetail from "./pages/MovieDetail"
import MovieFormPage from "./pages/MovieFormPage"
import Profile from "./pages/Profile"
import Saved from "./pages/Saved"
import Search from "./pages/Search"

function RedirectExplore() {
  const [params] = useSearchParams()
  const query = params.toString()
  return <Navigate to={query ? `/explorar?${query}` : "/explorar"} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CatalogProvider>
          <FavoritesProvider>
            <LoginModal />
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/explorar" element={<Search />} />
                <Route path="/busca" element={<RedirectExplore />} />
                <Route path="/salvos" element={<Saved />} />
                <Route path="/filme/:id" element={<MovieDetail />} />
                <Route path="/adicionar" element={<RequireAuth><MovieFormPage /></RequireAuth>} />
                <Route path="/filme/:id/editar" element={<RequireAuth><MovieFormPage mode="edit" /></RequireAuth>} />
                <Route path="/perfil" element={<RequireAuth><Profile /></RequireAuth>} />
                <Route path="/moderacao" element={<RequireAuth admin><Moderation /></RequireAuth>} />
              </Route>
            </Routes>
          </FavoritesProvider>
        </CatalogProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
