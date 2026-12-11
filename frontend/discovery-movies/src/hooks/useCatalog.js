import { useContext } from "react"
import { CatalogContext } from "../context/catalog-store"

export function useCatalog() {
  const context = useContext(CatalogContext)
  if (!context) throw new Error("useCatalog precisa estar dentro de CatalogProvider")
  return context
}
