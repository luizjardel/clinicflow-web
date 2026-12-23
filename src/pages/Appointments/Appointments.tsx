
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { isAxiosError } from 'axios'
import {
  Search,
  Plus,
  CalendarDays,
  Clock,
  Stethoscope,
  CheckCircle2,
  XCircle,
  Loader2,
  CalendarCheck,
  X,
} from 'lucide-react'

import {
  listarTodosAgendamentos,
  listarAgendamentosPorMedico,
  cadastrarAgendamento,
  confirmarAgendamento,
  cancelarAgendamento,
  concluirAgendamento,
  type Appointment,
  type AppointmentRegistration,
} from '../../services/appointmentService'

import {
  listarPacientes,
  type Patient,
} from '../../services/patientService'

import {
  listarMedicos,
  type Doctor,
} from '../../services/doctorService'

import {
  listarDisponibilidadesPorMedico,
  type DoctorAvailability,
} from '../../services/doctorAvailabilityService'

type AppointmentAction = 'confirmar' | 'cancelar' | 'concluir'

type StatusFilter =
  | 'ALL'
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED'

const diasSemana = [
  'SUNDAY',
  'MONDAY',
  'TUESDAY',
  'WEDNESDAY',
  'THURSDAY',
  'FRIDAY',
  'SATURDAY',
]

const statusFilters: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Todos' },
  { value: 'PENDING', label: 'Pendentes' },
  { value: 'CONFIRMED', label: 'Confirmados' },
  { value: 'COMPLETED', label: 'Concluídos' },
  { value: 'CANCELLED', label: 'Cancelados' },
  { value: 'EXPIRED', label: 'Expirados' },
]

function formatarData(data: string) {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

function formatarHorario(horario: string) {
  return horario.slice(0, 5)
}

function obterStatus(status: Appointment['status']) {
  const statusMap = {
    PENDING: {
      label: 'Pendente',
      style: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    CONFIRMED: {
      label: 'Confirmado',
      style: 'bg-green-50 text-green-700 border-green-200',
    },
    CANCELLED: {
      label: 'Cancelado',
      style: 'bg-red-50 text-red-700 border-red-200',
    },
    COMPLETED: {
      label: 'Concluído',
      style: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    EXPIRED: {
      label: 'Expirado',
      style: 'bg-slate-100 text-slate-600 border-slate-200',
    },
  }

  return statusMap[status]
}

function horarioEmMinutos(horario: string) {
  const [horas, minutos] = horario.split(':').map(Number)
  return horas * 60 + minutos
}

function minutosEmHorario(minutos: number) {
  const horas = Math.floor(minutos / 60)
  const restante = minutos % 60

  return `${String(horas).padStart(2, '0')}:${String(restante).padStart(2, '0')}`
}

function obterDataLocal() {
  const agora = new Date()
  const ano = agora.getFullYear()
  const mes = String(agora.getMonth() + 1).padStart(2, '0')
  const dia = String(agora.getDate()).padStart(2, '0')

  return `${ano}-${mes}-${dia}`
}

function obterHorariosDisponiveis(
  data: string,
  disponibilidades: DoctorAvailability[],
  agendamentos: Appointment[],
) {
  if (!data) return []

  const [ano, mes, dia] = data.split('-').map(Number)
  const dataSelecionada = new Date(ano, mes - 1, dia)
  const diaSemana = diasSemana[dataSelecionada.getDay()]

  const horarios = new Set<string>()

  disponibilidades
    .filter((item) => item.dayOfWeek.toUpperCase() === diaSemana)
    .forEach((disponibilidade) => {
      const inicio = horarioEmMinutos(disponibilidade.startTime)
      const fim = horarioEmMinutos(disponibilidade.endTime)
      const duracao = disponibilidade.consultationDurationMinutes

      if (duracao <= 0) return

      for (
        let horario = inicio;
        horario + duracao <= fim;
        horario += duracao
      ) {
        const inicioConsulta = horario
        const fimConsulta = horario + duracao

        const conflito = agendamentos.some((agendamento) => {
          if (agendamento.appointmentDate !== data) return false

          if (
            agendamento.status !== 'PENDING' &&
            agendamento.status !== 'CONFIRMED'
          ) {
            return false
          }

          if (
            agendamento.status === 'PENDING' &&
            agendamento.reservationExpiresAt &&
            new Date(agendamento.reservationExpiresAt).getTime() <= Date.now()
          ) {
            return false
          }

          const inicioOcupado = horarioEmMinutos(agendamento.startTime)
          const fimOcupado = horarioEmMinutos(agendamento.endTime)

          return (
            inicioConsulta < fimOcupado &&
            fimConsulta > inicioOcupado
          )
        })

        const agora = new Date()
        const horarioPassado =
          data === obterDataLocal() &&
          inicioConsulta <= agora.getHours() * 60 + agora.getMinutes()

        if (!conflito && !horarioPassado) {
          horarios.add(minutosEmHorario(horario))
        }
      }
    })

  return Array.from(horarios).sort()
}

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([])

  const [patients, setPatients] = useState<Patient[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [availabilities, setAvailabilities] = useState<DoctorAvailability[]>([])
  const [doctorAppointments, setDoctorAppointments] = useState<Appointment[]>([])

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')

  const [loading, setLoading] = useState(true)
  const [loadingFormData, setLoadingFormData] = useState(false)
  const [saving, setSaving] = useState(false)
  const [processingId, setProcessingId] = useState<string | null>(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [loadedDoctorId, setLoadedDoctorId] = useState('')

  const [form, setForm] = useState<AppointmentRegistration>({
    patientId: '',
    doctorId: '',
    appointmentDate: '',
    startTime: '',
  })

  const availabilityLoading = Boolean(
    modalOpen &&
    form.doctorId &&
    loadedDoctorId !== form.doctorId,
  )

  async function carregarAgendamentos() {
    try {
      setError('')

      const todos = await listarTodosAgendamentos()

      setAppointments(todos)
    } catch (err) {
      console.error(err)

      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            'Não foi possível carregar os agendamentos.',
        )
      } else {
        setError('Ocorreu um erro ao carregar os agendamentos.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let ativo = true

    async function carregarDadosIniciais() {
      try {
        const todos = await listarTodosAgendamentos()

        if (!ativo) return

        setAppointments(todos)
      } catch (err) {
        console.error(err)

        if (ativo) {
          setError('Não foi possível carregar os agendamentos.')
        }
      } finally {
        if (ativo) setLoading(false)
      }
    }

    carregarDadosIniciais()

    return () => {
      ativo = false
    }
  }, [])

  useEffect(() => {
    if (!modalOpen || !form.doctorId) return

    let ativo = true

    async function carregarDisponibilidade() {
      try {
        const [disponibilidades, agendamentos] = await Promise.all([
          listarDisponibilidadesPorMedico(form.doctorId),
          listarAgendamentosPorMedico(form.doctorId),
        ])

        if (!ativo) return

        setAvailabilities(disponibilidades)
        setDoctorAppointments(agendamentos)
        setLoadedDoctorId(form.doctorId)
      } catch (err) {
        console.error(err)

        if (ativo) {
          setError(
            'Não foi possível consultar a disponibilidade desse médico.',
          )
          setAvailabilities([])
          setDoctorAppointments([])
          setLoadedDoctorId(form.doctorId)
        }
      }
    }

    carregarDisponibilidade()

    return () => {
      ativo = false
    }
  }, [modalOpen, form.doctorId])

  const contagemPorStatus = useMemo(() => {
    return {
      ALL: appointments.length,
      PENDING: appointments.filter(
        (item) => item.status === 'PENDING',
      ).length,
      CONFIRMED: appointments.filter(
        (item) => item.status === 'CONFIRMED',
      ).length,
      COMPLETED: appointments.filter(
        (item) => item.status === 'COMPLETED',
      ).length,
      CANCELLED: appointments.filter(
        (item) => item.status === 'CANCELLED',
      ).length,
      EXPIRED: appointments.filter(
        (item) => item.status === 'EXPIRED',
      ).length,
    }
  }, [appointments])

  const filteredAppointments = useMemo(() => {
    const termo = search.toLowerCase().trim()

    return appointments.filter((appointment) => {
      const correspondeBusca =
        appointment.patientName.toLowerCase().includes(termo) ||
        appointment.doctorName.toLowerCase().includes(termo)

      const correspondeStatus =
        statusFilter === 'ALL' ||
        appointment.status === statusFilter

      return correspondeBusca && correspondeStatus
    })
  }, [appointments, search, statusFilter])

  const availableTimes = useMemo(
    () =>
      obterHorariosDisponiveis(
        form.appointmentDate,
        availabilities,
        doctorAppointments,
      ),
    [form.appointmentDate, availabilities, doctorAppointments],
  )

  function abrirModal() {
    setForm({
      patientId: '',
      doctorId: '',
      appointmentDate: '',
      startTime: '',
    })

    setAvailabilities([])
    setDoctorAppointments([])
    setLoadedDoctorId('')
    setError('')
    setSuccess('')
    setModalOpen(true)

    async function carregarFormulario() {
      try {
        setLoadingFormData(true)

        const [listaPacientes, listaMedicos] = await Promise.all([
          listarPacientes(),
          listarMedicos(),
        ])

        setPatients(listaPacientes)
        setDoctors(listaMedicos)
      } catch (err) {
        console.error(err)
        setError('Não foi possível carregar pacientes e médicos.')
      } finally {
        setLoadingFormData(false)
      }
    }

    carregarFormulario()
  }

  function fecharModal() {
    if (saving) return

    setModalOpen(false)
    setError('')
    setLoadedDoctorId('')
  }

  function atualizarCampo(
    campo: keyof AppointmentRegistration,
    valor: string,
  ) {
    setForm((atual) => ({
      ...atual,
      [campo]: valor,
      ...(campo === 'doctorId' || campo === 'appointmentDate'
        ? { startTime: '' }
        : {}),
    }))

    if (campo === 'doctorId') {
      setAvailabilities([])
      setDoctorAppointments([])
      setLoadedDoctorId('')
    }
  }

  async function handleCadastrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setSuccess('')

    if (!form.patientId || !form.doctorId) {
      setError('Selecione o paciente e o médico.')
      return
    }

    if (!form.appointmentDate || !form.startTime) {
      setError('Selecione a data e o horário da consulta.')
      return
    }

    try {
      setSaving(true)

      await cadastrarAgendamento(form)

      setModalOpen(false)
      setSuccess(
        'Reserva criada com sucesso! O agendamento ficará pendente até a confirmação.',
      )

      await carregarAgendamentos()
    } catch (err) {
      console.error(err)

      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            'Não foi possível criar o agendamento. Verifique os dados e a disponibilidade.',
        )
      } else {
        setError('Ocorreu um erro inesperado ao criar o agendamento.')
      }
    } finally {
      setSaving(false)
    }
  }

  async function executarAcao(
    appointment: Appointment,
    action: AppointmentAction,
  ) {
    const mensagens = {
      confirmar: {
        pergunta: `Deseja confirmar o agendamento de ${appointment.patientName}?`,
        sucesso: 'Agendamento confirmado com sucesso!',
      },
      cancelar: {
        pergunta: `Deseja cancelar o agendamento de ${appointment.patientName}?`,
        sucesso: 'Agendamento cancelado com sucesso!',
      },
      concluir: {
        pergunta: `Deseja concluir o atendimento de ${appointment.patientName}?`,
        sucesso: 'Atendimento concluído com sucesso!',
      },
    }

    if (!window.confirm(mensagens[action].pergunta)) return

    try {
      setProcessingId(appointment.id)
      setError('')
      setSuccess('')

      if (action === 'confirmar') {
        await confirmarAgendamento(appointment.id)
      }

      if (action === 'cancelar') {
        await cancelarAgendamento(appointment.id)
      }

      if (action === 'concluir') {
        await concluirAgendamento(appointment.id)
      }

      setSuccess(mensagens[action].sucesso)
      await carregarAgendamentos()
    } catch (err) {
      console.error(err)

      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            'Não foi possível executar essa ação.',
        )
      } else {
        setError('Ocorreu um erro inesperado.')
      }
    } finally {
      setProcessingId(null)
    }
  }

  function renderAppointment(appointment: Appointment) {
    const status = obterStatus(appointment.status)
    const processando = processingId === appointment.id

    return (
      <div
        key={appointment.id}
        className="flex flex-col gap-4 border-b border-slate-100 py-5 last:border-b-0 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarCheck size={22} />
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-slate-800">
              {appointment.patientName}
            </h3>

            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <Stethoscope size={15} />
                {appointment.doctorName}
              </span>

              <span className="flex items-center gap-1.5">
                <CalendarDays size={15} />
                {formatarData(appointment.appointmentDate)}
              </span>

              <span className="flex items-center gap-1.5">
                <Clock size={15} />
                {formatarHorario(appointment.startTime)}
                {' - '}
                {formatarHorario(appointment.endTime)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-medium ${status.style}`}
          >
            {status.label}
          </span>

          {appointment.status === 'PENDING' && (
            <button
              disabled={processando}
              onClick={() => executarAcao(appointment, 'confirmar')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-green-700 disabled:opacity-50"
            >
              {processando ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <CheckCircle2 size={14} />
              )}
              Confirmar
            </button>
          )}

          {appointment.status === 'CONFIRMED' && (
            <button
              disabled={processando}
              onClick={() => executarAcao(appointment, 'concluir')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {processando ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <CheckCircle2 size={14} />
              )}
              Concluir
            </button>
          )}

          {(appointment.status === 'PENDING' ||
            appointment.status === 'CONFIRMED') && (
            <button
              disabled={processando}
              onClick={() => executarAcao(appointment, 'cancelar')}
              title="Cancelar agendamento"
              className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle size={18} />
            </button>
          )}
        </div>
      </div>
    )
  }

  function renderEmptyState(mensagem: string) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CalendarDays size={34} className="mb-3 text-slate-300" />

        <p className="font-medium text-slate-700">
          Nenhum agendamento encontrado
        </p>

        <p className="mt-1 text-sm text-slate-500">{mensagem}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Agendamentos
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Acompanhe as consultas e o histórico da clínica.
          </p>
        </div>

        <button
          onClick={abrirModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus size={18} />
          Novo agendamento
        </button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {statusFilters.map((filter) => {
            const selecionado = statusFilter === filter.value

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  selecionado
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                {filter.label}
                <span className="ml-2 text-xs opacity-75">
                  {contagemPorStatus[filter.value]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar paciente ou médico..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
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

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          Carregando agendamentos...
        </div>
      ) : (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-2">
            <h2 className="font-semibold text-slate-800">
              Histórico de agendamentos
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredAppointments.length} de {appointments.length}{' '}
              agendamento(s) encontrado(s)
            </p>
          </div>

          {filteredAppointments.length === 0
            ? renderEmptyState(
                search
                  ? 'Tente pesquisar com outro nome.'
                  : statusFilter !== 'ALL'
                    ? 'Não há agendamentos com esse status.'
                    : 'Os agendamentos registrados aparecerão aqui.',
              )
            : filteredAppointments.map(renderAppointment)}
        </section>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-800">
                  Novo agendamento
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Selecione o paciente, médico e horário.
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

              {loadingFormData && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 size={16} className="animate-spin" />
                  Carregando pacientes e médicos...
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Paciente
                </label>

                <select
                  required
                  disabled={loadingFormData || saving}
                  value={form.patientId}
                  onChange={(event) =>
                    atualizarCampo('patientId', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                >
                  <option value="">Selecione um paciente</option>

                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Médico
                </label>

                <select
                  required
                  disabled={loadingFormData || saving}
                  value={form.doctorId}
                  onChange={(event) =>
                    atualizarCampo('doctorId', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                >
                  <option value="">Selecione um médico</option>

                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.fullName} — {doctor.specialtyName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Data da consulta
                </label>

                <input
                  required
                  type="date"
                  min={obterDataLocal()}
                  value={form.appointmentDate}
                  onChange={(event) =>
                    atualizarCampo('appointmentDate', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Horário disponível
                </label>

                <select
                  required
                  disabled={
                    !form.doctorId ||
                    !form.appointmentDate ||
                    loadingFormData ||
                    availabilityLoading ||
                    saving
                  }
                  value={form.startTime}
                  onChange={(event) =>
                    atualizarCampo('startTime', event.target.value)
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 disabled:text-slate-400"
                >
                  <option value="">
                    {!form.doctorId || !form.appointmentDate
                      ? 'Selecione médico e data primeiro'
                      : availabilityLoading
                        ? 'Consultando horários...'
                        : 'Selecione um horário'}
                  </option>

                  {availableTimes.map((horario) => (
                    <option key={horario} value={horario}>
                      {horario}
                    </option>
                  ))}
                </select>

                {form.doctorId &&
                  form.appointmentDate &&
                  availabilityLoading && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <Loader2 size={13} className="animate-spin" />
                      Consultando disponibilidade...
                    </p>
                  )}

                {form.doctorId &&
                  form.appointmentDate &&
                  !availabilityLoading &&
                  !loadingFormData &&
                  availableTimes.length === 0 && (
                    <p className="mt-1.5 text-xs text-amber-600">
                      Não há horários disponíveis para esse médico nessa data.
                    </p>
                  )}
              </div>

              <div className="rounded-lg bg-blue-50 p-3 text-xs leading-relaxed text-blue-700">
                Ao cadastrar, será criada uma reserva temporária. O backend
                verificará novamente a disponibilidade e os conflitos antes
                de confirmar a reserva.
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
                  disabled={
                    saving ||
                    loadingFormData ||
                    availabilityLoading ||
                    !form.patientId ||
                    !form.doctorId ||
                    !form.appointmentDate ||
                    !form.startTime
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && (
                    <Loader2 size={16} className="animate-spin" />
                  )}

                  {saving ? 'Criando reserva...' : 'Criar agendamento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
