import { useEffect, useState } from "react"
import { register } from "../service/auth"
import { useAuth } from "../hooks/useAuth"

const EMPTY = { nome: "", email: "", senha: "" }

export default function LoginModal() {
  const { loginOpen, closeLogin, signIn } = useAuth()
  const [mode, setMode] = useState("login")
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [loading, setLoading] = useState(false)
  const [wasOpen, setWasOpen] = useState(loginOpen)

  if (loginOpen !== wasOpen) {
    setWasOpen(loginOpen)
    if (!loginOpen) {
      setMode("login")
      setForm(EMPTY)
      setError("")
      setNotice("")
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!loginOpen) return undefined
    const onKey = (event) => {
      if (event.key === "Escape") closeLogin()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [loginOpen, closeLogin])

  if (!loginOpen) return null

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError("")
  }

  async function submit(event) {
    event.preventDefault()
    setError("")

    if (!form.email.trim() || !form.senha) {
      setError("Preencha e-mail e senha.")
      return
    }

    if (mode === "register" && !form.nome.trim()) {
      setError("Informe seu nome.")
      return
    }

    setLoading(true)
    try {
      if (mode === "register") {
        await register({
          nome: form.nome.trim(),
          email: form.email.trim(),
          senha: form.senha,
        })
        setMode("login")
        setNotice("Conta criada. Entre com seu e-mail.")
        setForm((current) => ({ ...current, senha: "" }))
      } else {
        await signIn(form.email.trim(), form.senha)
      }
    } catch (err) {
      setError(err.message || "Não foi possível continuar.")
    } finally {
      setLoading(false)
    }
  }

  const isRegister = mode === "register"

  return (
    <div className="modal-backdrop" onClick={closeLogin} role="presentation">
      <form
        className="login-card"
        onClick={(event) => event.stopPropagation()}
        onSubmit={submit}
      >
        <h1>{isRegister ? "Criar conta" : "Login"}</h1>
        {notice && <p className="form-notice">{notice}</p>}

        {isRegister && (
          <label className="field">
            <span>Nome</span>
            <input name="nome" value={form.nome} onChange={update} autoComplete="name" />
          </label>
        )}

        <label className="field">
          <span>E-mail</span>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            placeholder="email@example.com.br"
            autoComplete="email"
          />
        </label>

        <label className="field">
          <span>Senha</span>
          <input
            name="senha"
            type="password"
            value={form.senha}
            onChange={update}
            placeholder="********"
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button className="btn-outline" type="submit" disabled={loading}>
          {loading ? "Aguarde" : isRegister ? "Cadastrar" : "Entrar"}
        </button>

        <button
          type="button"
          className="text-button"
          onClick={() => {
            setMode(isRegister ? "login" : "register")
            setError("")
            setNotice("")
          }}
        >
          {isRegister ? "Já tenho conta" : "Criar conta"}
        </button>
      </form>
    </div>
  )
}
