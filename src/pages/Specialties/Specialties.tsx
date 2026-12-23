
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import axios from 'axios'
import {
  Plus,
  Search,
  ClipboardList,
  Trash2,
  X,
} from 'lucide-react'

import {
  listarEspecialidades,
  cadastrarEspecialidade,
  desativarEspecialidade,
  type Specialty,
} from '../../services/specialtyService'

interface ApiErrorResponse {
  message?: string
}

interface SpecialtyForm {
  name: string
  description: string
}

const initialForm: SpecialtyForm = {
  name: '',
  description: '',
}

function Specialties() {
  const [specialties, setSpecialties] = useState<Specialty[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<SpecialtyForm>(initialForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let active = true

    async function carregarEspecialidades() {
      try {
        const dados = await listarEspecialidades()

        if (active) {
          setSpecialties(dados)
        }
      } catch (err) {
        if (active) {
          if (axios.isAxiosError<ApiErrorResponse>(err)) {
            setError(
              err.response?.data?.message ||
                'Não foi possível carregar as especialidades.',
            )
          } else {
            setError('Ocorreu um erro ao carregar as especialidades.')
          }
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    carregarEspecialidades()

    return () => {
      active = false
    }
  }, [])

  const filteredSpecialties = useMemo(() => {
    const term = search.toLowerCase()

    return specialties.filter(
      (specialty) =>
        specialty.name.toLowerCase().includes(term) ||
        specialty.description.toLowerCase().includes(term),
    )
  }, [specialties, search])

  function abrirModal() {
    setForm(initialForm)
    setError('')
    setModalOpen(true)
  }

  function fecharModal() {
    if (saving) return

    setModalOpen(false)
    setForm(initialForm)
    setError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    const name = form.name.trim()
    const description = form.description.trim()

    if (!name || !description) {
      setError('Preencha o nome e a descrição da especialidade.')
      return
    }

    setSaving(true)

    try {
      await cadastrarEspecialidade({
        name,
        description,
      })

      const dados = await listarEspecialidades()

      setSpecialties(dados)
      setModalOpen(false)
      setForm(initialForm)
      setSuccess('Especialidade cadastrada com sucesso!')
    } catch (err) {
      if (axios.isAxiosError<ApiErrorResponse>(err)) {
        setError(
          err.response?.data?.message ||
            'Não foi possível cadastrar a especialidade.',
        )
      } else {
        setError('Ocorreu um erro inesperado. Tente novamente.')
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDeactivate(id: string, name: string) {
    const confirmed = window.confirm(
      `Tem certeza que deseja desativar a especialidade ${name}?`,
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await desativarEspecialidade(id)

      setSpecialties((current) =>
        current.filter((specialty) => specialty.id !== id),
      )

      setSuccess('Especialidade desativada com sucesso!')
    } catch (err) {
      if (axios.isAxiosError<ApiErrorResponse>(err)) {
        setError(
          err.response?.data?.message ||
            'Não foi possível desativar a especialidade.',
        )
      } else {
        setError('Ocorreu um erro ao desativar a especialidade.')
      }
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Especialidades
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Gerencie as especialidades disponíveis na clínica.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirModal}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Nova especialidade
        </button>
      </div>

      {success && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {success}
        </div>
      )}

      {error && !modalOpen && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-slate-800">
              Lista de especialidades
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {specialties.length}{' '}
              {specialties.length === 1
                ? 'especialidade cadastrada'
                : 'especialidades cadastradas'}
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
              placeholder="Buscar especialidade..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Carregando especialidades...
          </div>
        ) : filteredSpecialties.length === 0 ? (
          <div className="py-12 text-center">
            <ClipboardList
              size={36}
              className="mx-auto mb-3 text-slate-300"
            />

            <p className="font-medium text-slate-700">
              Nenhuma especialidade encontrada.
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Cadastre uma nova especialidade para começar.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs font-semibold uppercase text-slate-500">
                  <th className="px-3 py-4">Especialidade</th>
                  <th className="px-3 py-4">Descrição</th>
                  <th className="px-3 py-4 text-right">Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredSpecialties.map((specialty) => (
                  <tr
                    key={specialty.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                          <ClipboardList size={19} />
                        </div>

                        <span className="font-medium text-slate-800">
                          {specialty.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-sm text-slate-600">
                      {specialty.description}
                    </td>

                    <td className="px-3 py-4">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() =>
                            handleDeactivate(
                              specialty.id,
                              specialty.name,
                            )
                          }
                          title="Desativar especialidade"
                          aria-label={`Desativar ${specialty.name}`}
                          className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  Cadastrar especialidade
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Preencha os dados da especialidade.
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModal}
                disabled={saving}
                aria-label="Fechar formulário"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Nome da especialidade
                </label>

                <input
                  id="name"
                  type="text"
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Ex.: Pediatria"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Descrição
                </label>

                <textarea
                  id="description"
                  required
                  rows={4}
                  maxLength={500}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Descreva brevemente essa especialidade..."
                  className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={fecharModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Cadastrando...' : 'Cadastrar especialidade'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Specialties
