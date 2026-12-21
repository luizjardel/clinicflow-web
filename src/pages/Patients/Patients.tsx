
import { useEffect, useMemo, useState } from 'react'
import { isAxiosError } from 'axios'

import {
  CalendarDays,
  LoaderCircle,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'

import {
  atualizarPaciente,
  cadastrarPaciente,
  desativarPaciente,
  listarPacientes,
  type Patient,
} from '../../services/patientService'

interface PatientForm {
  fullName: string
  email: string
  phone: string
  birthDate: string
  password: string
}

const initialForm: PatientForm = {
  fullName: '',
  email: '',
  phone: '',
  birthDate: '',
  password: '',
}

function formatarData(data: string) {
  if (!data) return '—'

  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

function Patients() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [form, setForm] = useState<PatientForm>(initialForm)

  // Carregamento inicial dos pacientes
  useEffect(() => {
    let ativo = true

    listarPacientes()
      .then((data) => {
        if (ativo) {
          setPatients(data)
        }
      })
      .catch((error: unknown) => {
        console.error('Erro ao carregar pacientes:', error)

        if (ativo) {
          setError('Não foi possível carregar os pacientes.')
        }
      })
      .finally(() => {
        if (ativo) {
          setLoading(false)
        }
      })

    return () => {
      ativo = false
    }
  }, [])

  // Atualização da lista após cadastro, edição ou desativação
  async function carregarPacientes() {
    setLoading(true)
    setError('')

    try {
      const data = await listarPacientes()
      setPatients(data)
    } catch (error: unknown) {
      console.error('Erro ao carregar pacientes:', error)
      setError('Não foi possível carregar os pacientes.')
    } finally {
      setLoading(false)
    }
  }

  // Pesquisa de pacientes
  const filteredPatients = useMemo(() => {
    const termo = search.trim().toLowerCase()

    if (!termo) return patients

    return patients.filter((patient) => {
      return (
        patient.fullName.toLowerCase().includes(termo) ||
        patient.phone.toLowerCase().includes(termo)
      )
    })
  }, [patients, search])

  // Abrir cadastro
  function abrirCadastro() {
    setSelectedPatient(null)
    setForm(initialForm)
    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  // Abrir edição
  function abrirEdicao(patient: Patient) {
    setSelectedPatient(patient)

    setForm({
      fullName: patient.fullName,
      email: '',
      phone: patient.phone,
      birthDate: patient.birthDate,
      password: '',
    })

    setError('')
    setSuccess('')
    setModalOpen(true)
  }

  // Fechar modal
  function fecharModal() {
    if (saving) return

    setModalOpen(false)
    setSelectedPatient(null)
    setForm(initialForm)
    setError('')
  }

  // Atualizar campos do formulário
  function atualizarCampo(
    campo: keyof PatientForm,
    valor: string,
  ) {
    setForm((atual) => ({
      ...atual,
      [campo]: valor,
    }))
  }

  // Cadastrar ou atualizar paciente
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!form.fullName.trim() || !form.phone.trim() || !form.birthDate) {
      setError('Preencha todos os campos obrigatórios.')
      return
    }

    if (!selectedPatient) {
      if (!form.email.trim() || !form.password) {
        setError('Informe o e-mail e a senha do paciente.')
        return
      }

      if (form.password.length < 8) {
        setError('A senha deve possuir pelo menos 8 caracteres.')
        return
      }

      if (!/[a-z]/.test(form.password) || !/[0-9]/.test(form.password)) {
        setError(
          'A senha deve possuir pelo menos uma letra minúscula e um número.',
        )
        return
      }
    }

    if (
      new Date(`${form.birthDate}T00:00:00`) >=
      new Date(new Date().toDateString())
    ) {
      setError('A data de nascimento deve ser anterior à data atual.')
      return
    }

    setSaving(true)

    try {
      if (selectedPatient) {
        await atualizarPaciente(selectedPatient.id, {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          birthDate: form.birthDate,
        })

        setSuccess('Paciente atualizado com sucesso!')
      } else {
        await cadastrarPaciente({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          birthDate: form.birthDate,
          password: form.password,
        })

        setSuccess('Paciente cadastrado com sucesso!')
      }

      setModalOpen(false)
      setSelectedPatient(null)
      setForm(initialForm)

      await carregarPacientes()
    } catch (error: unknown) {
      console.error('Erro ao salvar paciente:', error)

      const status = isAxiosError(error)
        ? error.response?.status
        : undefined

      if (status === 409) {
        setError(
          'Já existe um paciente cadastrado com esse e-mail ou telefone.',
        )
      } else if (status === 400) {
        setError('Os dados informados são inválidos. Confira os campos.')
      } else {
        setError('Não foi possível salvar o paciente. Tente novamente.')
      }
    } finally {
      setSaving(false)
    }
  }

  // Desativar paciente
  async function handleDesativar(patient: Patient) {
    const confirmado = window.confirm(
      `Deseja realmente desativar o paciente ${patient.fullName}?`,
    )

    if (!confirmado) return

    setError('')
    setSuccess('')

    try {
      await desativarPaciente(patient.id)

      setSuccess('Paciente desativado com sucesso!')

      await carregarPacientes()
    } catch (error: unknown) {
      console.error('Erro ao desativar paciente:', error)
      setError('Não foi possível desativar o paciente.')
    }
  }

  return (
    <div className="space-y-8">
      {/* Cabeçalho */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Pacientes
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Gerencie os pacientes cadastrados na clínica.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirCadastro}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Novo paciente
        </button>
      </section>

      {/* Mensagens */}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {error && !modalOpen && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Listagem */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-800">
              Pacientes cadastrados
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {patients.length} paciente(s) ativo(s)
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
              placeholder="Buscar por nome ou telefone..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <LoaderCircle size={20} className="animate-spin" />
            Carregando pacientes...
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="rounded-full bg-blue-50 p-4">
              <UserRound size={30} className="text-blue-500" />
            </div>

            <h3 className="mt-4 font-semibold text-slate-700">
              {search
                ? 'Nenhum paciente encontrado'
                : 'Nenhum paciente cadastrado'}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              {search
                ? 'Tente pesquisar usando outro nome ou telefone.'
                : 'Cadastre o primeiro paciente para começar a gerenciar os atendimentos.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Paciente
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Telefone
                  </th>

                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Data de nascimento
                  </th>

                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Ações
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredPatients.map((patient) => (
                  <tr
                    key={patient.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                          <UserRound size={19} />
                        </div>

                        <span className="font-medium text-slate-700">
                          {patient.fullName}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <Phone size={15} className="text-slate-400" />
                        {patient.phone}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      <div className="flex items-center gap-2">
                        <CalendarDays size={15} className="text-slate-400" />
                        {formatarData(patient.birthDate)}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => abrirEdicao(patient)}
                          title="Editar paciente"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDesativar(patient)}
                          title="Desativar paciente"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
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
      </section>

      {/* Modal de cadastro e edição */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  {selectedPatient ? 'Editar paciente' : 'Novo paciente'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedPatient
                    ? 'Atualize as informações do paciente.'
                    : 'Preencha os dados para cadastrar um paciente.'}
                </p>
              </div>

              <button
                type="button"
                onClick={fecharModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Nome completo
                </label>

                <input
                  type="text"
                  value={form.fullName}
                  onChange={(event) =>
                    atualizarCampo('fullName', event.target.value)
                  }
                  placeholder="Digite o nome completo"
                  required
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {!selectedPatient && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      E-mail
                    </label>

                    <input
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        atualizarCampo('email', event.target.value)
                      }
                      placeholder="paciente@email.com"
                      required
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Senha de acesso
                    </label>

                    <input
                      type="password"
                      value={form.password}
                      onChange={(event) =>
                        atualizarCampo('password', event.target.value)
                      }
                      placeholder="Mínimo de 8 caracteres"
                      required
                      minLength={8}
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Telefone
                </label>

                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) =>
                    atualizarCampo('phone', event.target.value)
                  }
                  placeholder="(85) 99999-9999"
                  required
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Data de nascimento
                </label>

                <input
                  type="date"
                  value={form.birthDate}
                  onChange={(event) =>
                    atualizarCampo('birthDate', event.target.value)
                  }
                  max={new Date().toISOString().split('T')[0]}
                  required
                  className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fecharModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={17} className="animate-spin" />
                  )}

                  {saving
                    ? 'Salvando...'
                    : selectedPatient
                      ? 'Salvar alterações'
                      : 'Cadastrar paciente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Patients
