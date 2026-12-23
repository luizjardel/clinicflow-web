
import { useEffect, useMemo, useState } from 'react'
import { isAxiosError } from 'axios'
import {
  Search,
  Plus,
  Trash2,
  UsersRound,
  X,
  Loader2,
  Phone,
  Mail,
} from 'lucide-react'

import {
  cadastrarRecepcionista,
  desativarRecepcionista,
  listarRecepcionistas,
  type Receptionist,
  type ReceptionistRegistration,
} from '../../services/receptionistService'

export default function Receptionists() {
  const [receptionists, setReceptionists] = useState<Receptionist[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState<ReceptionistRegistration>({
    fullName: '',
    phone: '',
    email: '',
    password: '',
  })

  async function carregarDados() {
    try {
      const dados = await listarRecepcionistas()
      setReceptionists(dados)
    } catch (err) {
      console.error(err)

      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            'Não foi possível carregar os dados das recepcionistas.',
        )
      } else {
        setError('Não foi possível carregar os dados das recepcionistas.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ativo = true

    async function carregarDadosIniciais() {
      try {
        const dados = await listarRecepcionistas()

        if (!ativo) return

        setReceptionists(dados)
      } catch (err) {
        console.error(err)

        if (ativo) {
          setError('Não foi possível carregar os dados das recepcionistas.')
        }
      } finally {
        if (ativo) {
          setLoading(false)
        }
      }
    }

    carregarDadosIniciais()

    return () => {
      ativo = false
    }
  }, [])

  const filteredReceptionists = useMemo(() => {
    const termo = search.toLowerCase()

    return receptionists.filter(
      (receptionist) =>
        receptionist.fullName.toLowerCase().includes(termo) ||
        receptionist.email.toLowerCase().includes(termo) ||
        receptionist.phone.toLowerCase().includes(termo),
    )
  }, [receptionists, search])

  function abrirModal() {
    setForm({
      fullName: '',
      phone: '',
      email: '',
      password: '',
    })

    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  function fecharModal() {
    if (saving) return

    setModalOpen(false)
    setError('')
  }

  function atualizarCampo(
    campo: keyof ReceptionistRegistration,
    valor: string,
  ) {
    setForm((atual) => ({
      ...atual,
      [campo]: valor,
    }))
  }

  async function handleCadastrar(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (form.password.length < 8) {
      setError('A senha deve possuir pelo menos 8 caracteres.')
      return
    }

    if (!/[a-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
      setError(
        'A senha deve conter pelo menos uma letra minúscula e um número.',
      )
      return
    }

    try {
      setSaving(true)

      await cadastrarRecepcionista(form)

      setSuccess('Recepcionista cadastrada com sucesso!')

      setModalOpen(false)

      setForm({
        fullName: '',
        phone: '',
        email: '',
        password: '',
      })

      await carregarDados()
    } catch (err) {
      console.error(err)

      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            'Não foi possível cadastrar a recepcionista. Verifique os dados informados.',
        )
      } else {
        setError('Ocorreu um erro inesperado ao cadastrar a recepcionista.')
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDesativar(receptionist: Receptionist) {
    const confirmar = window.confirm(
      `Tem certeza que deseja desativar a recepcionista ${receptionist.fullName}?`,
    )

    if (!confirmar) return

    try {
      setError('')
      setSuccess('')

      await desativarRecepcionista(receptionist.id)

      setSuccess('Recepcionista desativada com sucesso!')

      await carregarDados()
    } catch (err) {
      console.error(err)

      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            'Não foi possível desativar a recepcionista.',
        )
      } else {
        setError('Ocorreu um erro inesperado ao desativar a recepcionista.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Recepcionistas
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Gerencie os profissionais responsáveis pela recepção da clínica.
          </p>
        </div>

        <button
          onClick={abrirModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Nova recepcionista
        </button>
      </div>

      {error && !modalOpen && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-800">
              Lista de recepcionistas
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {receptionists.length} recepcionista(s) cadastrada(s)
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nome, telefone ou e-mail..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 size={20} className="animate-spin" />
            Carregando recepcionistas...
          </div>
        ) : filteredReceptionists.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <UsersRound size={36} className="mb-3 text-slate-300" />

            <p className="font-medium text-slate-700">
              Nenhuma recepcionista encontrada
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {search
                ? 'Tente pesquisar com outro nome, telefone ou e-mail.'
                : 'Cadastre a primeira recepcionista da clínica.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="px-4 py-3 font-medium">Recepcionista</th>
                  <th className="px-4 py-3 font-medium">Telefone</th>
                  <th className="px-4 py-3 font-medium">E-mail</th>
                  <th className="px-4 py-3 text-right font-medium">Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredReceptionists.map((receptionist) => (
                  <tr
                    key={receptionist.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                          <UsersRound size={19} />
                        </div>

                        <span className="font-medium text-slate-800">
                          {receptionist.fullName}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Phone size={15} className="text-slate-400" />
                        {receptionist.phone}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        <Mail size={15} className="text-slate-400" />
                        {receptionist.email}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleDesativar(receptionist)}
                          title="Desativar recepcionista"
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  Cadastrar recepcionista
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Preencha os dados da profissional.
                </p>
              </div>

              <button
                onClick={fecharModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCadastrar} className="space-y-4 p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nome completo
                </label>

                <input
                  required
                  maxLength={150}
                  value={form.fullName}
                  onChange={(event) =>
                    atualizarCampo('fullName', event.target.value)
                  }
                  placeholder="Nome da recepcionista"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Telefone
                </label>

                <input
                  required
                  maxLength={20}
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    atualizarCampo('phone', event.target.value)
                  }
                  placeholder="(85) 99999-9999"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  E-mail
                </label>

                <input
                  required
                  maxLength={255}
                  type="email"
                  value={form.email}
                  onChange={(event) =>
                    atualizarCampo('email', event.target.value)
                  }
                  placeholder="recepcao@clinicflow.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Senha
                </label>

                <input
                  required
                  type="password"
                  minLength={8}
                  maxLength={72}
                  value={form.password}
                  onChange={(event) =>
                    atualizarCampo('password', event.target.value)
                  }
                  placeholder="Mínimo de 8 caracteres"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Mínimo de 8 caracteres, com letra minúscula e número.
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={fecharModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {saving ? 'Cadastrando...' : 'Cadastrar recepcionista'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
