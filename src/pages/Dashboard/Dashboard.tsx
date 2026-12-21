
import { useEffect, useState } from 'react'

import {
  Users,
  Stethoscope,
  CalendarDays,
  ClipboardList,
  CalendarCheck,
  Clock,
} from 'lucide-react'

import { listarEspecialidades } from '../../services/specialtyService'
import { listarMedicos } from '../../services/doctorService'
import { listarPacientes } from '../../services/patientService'

import {
  listarAgendamentosDeHoje,
  listarProximosAgendamentos,
  type Appointment,
} from '../../services/appointmentService'

const statistics = [
  {
    title: 'Pacientes cadastrados',
    description: 'Total de pacientes ativos',
    icon: Users,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    title: 'Médicos ativos',
    description: 'Profissionais ativos',
    icon: Stethoscope,
    color: 'bg-teal-100 text-teal-600',
  },
  {
    title: 'Agendamentos hoje',
    description: 'Consultas do dia',
    icon: CalendarDays,
    color: 'bg-purple-100 text-purple-600',
  },
  {
    title: 'Especialidades',
    description: 'Especialidades cadastradas',
    icon: ClipboardList,
    color: 'bg-amber-100 text-amber-600',
  },
]

function formatarData(data: string) {
  const [ano, mes, dia] = data.split('-')

  return `${dia}/${mes}/${ano}`
}

function formatarHorario(horario: string) {
  return horario.substring(0, 5)
}

function obterStatus(status: Appointment['status']) {
  switch (status) {
    case 'CONFIRMED':
      return {
        label: 'Confirmado',
        color: 'bg-green-100 text-green-700',
      }

    case 'PENDING':
      return {
        label: 'Aguardando confirmação',
        color: 'bg-amber-100 text-amber-700',
      }

    default:
      return {
        label: status,
        color: 'bg-slate-100 text-slate-600',
      }
  }
}

function Dashboard() {
  const [patientCount, setPatientCount] = useState('—')
  const [doctorCount, setDoctorCount] = useState('—')
  const [appointmentCount, setAppointmentCount] = useState('—')
  const [specialtyCount, setSpecialtyCount] = useState('—')

  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([])
  const [loadingAppointments, setLoadingAppointments] = useState(true)
  const [appointmentError, setAppointmentError] = useState(false)

  useEffect(() => {
    async function carregarDados() {
      try {
        const pacientes = await listarPacientes()
        setPatientCount(String(pacientes.length))
      } catch (error) {
        console.error('Erro ao carregar pacientes:', error)
      }

      try {
        const medicos = await listarMedicos()
        setDoctorCount(String(medicos.length))
      } catch (error) {
        console.error('Erro ao carregar médicos:', error)
      }

      try {
        const agendamentos = await listarAgendamentosDeHoje()
        setAppointmentCount(String(agendamentos.length))
      } catch (error) {
        console.error('Erro ao carregar agendamentos:', error)
      }

      try {
        const especialidades = await listarEspecialidades()
        setSpecialtyCount(String(especialidades.length))
      } catch (error) {
        console.error('Erro ao carregar especialidades:', error)
      }

      try {
        const proximos = await listarProximosAgendamentos()
        setUpcomingAppointments(proximos)
      } catch (error) {
        console.error('Erro ao carregar próximos agendamentos:', error)
        setAppointmentError(true)
      } finally {
        setLoadingAppointments(false)
      }
    }

    carregarDados()
  }, [])

  return (
    <div className="space-y-8">

      {/* Título */}
      <section>
        <h1 className="text-2xl font-bold text-slate-800">
          Visão geral
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Acompanhe as principais informações da sua clínica.
        </p>
      </section>

      {/* Indicadores */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon

          const value =
            item.title === 'Pacientes cadastrados'
              ? patientCount
              : item.title === 'Médicos ativos'
                ? doctorCount
                : item.title === 'Agendamentos hoje'
                  ? appointmentCount
                  : specialtyCount

          return (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-slate-800">
                    {value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={25} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {item.description}
              </p>
            </div>
          )
        })}
      </section>

      {/* Próximos agendamentos */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800">
            Próximos agendamentos
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Acompanhe as consultas programadas da clínica.
          </p>
        </div>

        <div className="p-6">

          {/* Carregamento */}
          {loadingAppointments && (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500">
                Carregando agendamentos...
              </p>
            </div>
          )}

          {/* Erro */}
          {!loadingAppointments && appointmentError && (
            <div className="py-10 text-center">
              <p className="font-medium text-red-600">
                Não foi possível carregar os agendamentos.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Verifique sua conexão e tente novamente.
              </p>
            </div>
          )}

          {/* Lista vazia */}
          {!loadingAppointments &&
            !appointmentError &&
            upcomingAppointments.length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="rounded-full bg-blue-50 p-4">
                  <CalendarCheck
                    size={32}
                    className="text-blue-500"
                  />
                </div>

                <h3 className="mt-4 font-semibold text-slate-700">
                  Nenhum agendamento próximo
                </h3>

                <p className="mt-2 max-w-sm text-sm text-slate-500">
                  Quando houver consultas confirmadas ou reservas válidas,
                  elas aparecerão nesta área.
                </p>
              </div>
            )}

          {/* Agendamentos encontrados */}
          {!loadingAppointments &&
            !appointmentError &&
            upcomingAppointments.length > 0 && (
              <div className="space-y-4">

                {upcomingAppointments.map((appointment) => {
                  const status = obterStatus(appointment.status)

                  return (
                    <div
                      key={appointment.id}
                      className="flex flex-col gap-5 rounded-xl border border-slate-200 p-5 transition hover:border-blue-200 sm:flex-row sm:items-center sm:justify-between"
                    >

                      <div className="min-w-0 flex-1 space-y-4">

                        {/* Paciente */}
                        <div>
                          <h3 className="font-semibold text-slate-800">
                            {appointment.patientName}
                          </h3>
                        </div>

                        {/* Informações */}
                        <div className="grid grid-cols-1 gap-3 text-sm text-slate-500 sm:grid-cols-3">

                          <div className="flex items-center gap-2">
                            <Stethoscope
                              size={16}
                              className="shrink-0 text-slate-400"
                            />

                            <span>
                              {appointment.doctorName}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <CalendarDays
                              size={16}
                              className="shrink-0 text-slate-400"
                            />

                            <span>
                              {formatarData(appointment.appointmentDate)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Clock
                              size={16}
                              className="shrink-0 text-slate-400"
                            />

                            <span>
                              {formatarHorario(appointment.startTime)}
                              {' - '}
                              {formatarHorario(appointment.endTime)}
                            </span>
                          </div>

                        </div>

                      </div>

                      {/* Status */}
                      <div className="shrink-0">
                        <span
                          className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${status.color}`}
                        >
                          {status.label}
                        </span>
                      </div>

                    </div>
                  )
                })}

              </div>
            )}

        </div>
      </section>

    </div>
  )
}

export default Dashboard
