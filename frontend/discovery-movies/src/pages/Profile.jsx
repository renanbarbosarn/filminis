import { useEffect, useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { getMe, login } from "../service/auth"
import { updateMe } from "../service/http"

const EMPTY = { nome: "", sobrenome: "", apelido: "", data_nascimento: "" }

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [password, setPassword] = useState({ atual: "", nova: "", confirmacao: "" })
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  useEffect(() => {
    let active = true
    getMe()
      .then((me) => {
        if (!active) return
        setForm({
          nome: me.nome ?? "",
          sobrenome: me.sobrenome ?? "",
          apelido: me.apelido ?? "",
          data_nascimento: me.data_nascimento ? String(me.data_nascimento).slice(0, 10) : "",
        })
      })
      .catch((err) => {
        if (active) setError(err.message || "Não foi possível carregar o perfil.")
      })
    return () => {
      active = false
    }
  }, [])

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (!form.nome.trim()) {
      setError("Informe o nome.")
      return
    }

    setLoading(true)
    setError("")
    setNotice("")
    try {
      const payload = {
        nome: form.nome.trim(),
        sobrenome: form.sobrenome.trim(),
        apelido: form.apelido.trim(),
      }
      if (form.data_nascimento) payload.data_nascimento = form.data_nascimento
      await updateMe(payload)
      setNotice("Perfil atualizado.")
    } catch (err) {
      setError(err.message || "Não foi possível atualizar.")
    } finally {
      setLoading(false)
    }
  }

  function updatePassword(event) {
    setPassword((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submitPassword(event) {
    event.preventDefault()
    setError("")
    setNotice("")

    if (!password.atual || !password.nova) {
      setError("Informe a senha atual e a nova senha.")
      return
    }
    if (password.nova.length < 6) {
      setError("A nova senha precisa ter ao menos 6 caracteres.")
      return
    }
    if (password.nova !== password.confirmacao) {
      setError("A confirmação não confere com a nova senha.")
      return
    }

    setPasswordLoading(true)
    try {
      await login(user.email, password.atual)
      await updateMe({ senha: password.nova })
      setPassword({ atual: "", nova: "", confirmacao: "" })
      setNotice("Senha alterada.")
    } catch (err) {
      setError(err.message || "Não foi possível alterar a senha.")
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <section className="section form-page">
      <h1>Perfil</h1>
      <p className="muted">{user?.email}</p>
      <p className="muted">{user?.role === "admin" ? "Administrador" : "Usuário"}</p>
      {error && <p className="form-error">{error}</p>}
      {notice && <p className="form-notice">{notice}</p>}
      <form className="movie-form" onSubmit={submit}>
        <label className="field">
          <span>Nome</span>
          <input name="nome" value={form.nome} onChange={update} />
        </label>
        <label className="field">
          <span>Sobrenome</span>
          <input name="sobrenome" value={form.sobrenome} onChange={update} />
        </label>
        <label className="field">
          <span>Apelido</span>
          <input name="apelido" value={form.apelido} onChange={update} />
        </label>
        <label className="field">
          <span>Data de nascimento</span>
          <input name="data_nascimento" type="date" value={form.data_nascimento} onChange={update} />
        </label>
        <button className="btn-outline" type="submit" disabled={loading}>
          {loading ? "Salvando" : "Salvar"}
        </button>
      </form>

      <form className="movie-form password-form" onSubmit={submitPassword}>
        <h2>Alterar senha</h2>
        <label className="field">
          <span>Senha atual</span>
          <input name="atual" type="password" autoComplete="current-password" value={password.atual} onChange={updatePassword} />
        </label>
        <label className="field">
          <span>Nova senha</span>
          <input name="nova" type="password" autoComplete="new-password" value={password.nova} onChange={updatePassword} />
        </label>
        <label className="field">
          <span>Confirmar nova senha</span>
          <input name="confirmacao" type="password" autoComplete="new-password" value={password.confirmacao} onChange={updatePassword} />
        </label>
        <button className="btn-outline" type="submit" disabled={passwordLoading}>
          {passwordLoading ? "Salvando" : "Alterar senha"}
        </button>
      </form>
    </section>
  )
}
