
import { useEffect, useState } from 'react'

import {
  Users,
  Stethoscope,
  CalendarDays,
  ClipboardList,
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Hourglass,
  TrendingUp,
} from 'lucide-react'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts'

import { listarEspecialidades } from '../../services/specialtyService'
import { listarMedicos } from '../../services/doctorService'
import { listarPacientes } from '../../services/patientService'

import {
  listarAgendamentosDeHoje,
  listarProximosAgendamentos,
  listarTodosAgendamentos,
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

const statusColors = {
  PENDING: '#f59e0b',
  CONFIRMED: '#10b981',
  COMPLETED: '#3b82f6',
  CANCELLED: '#ef4444',
  EXPIRED: '#94a3b8',
}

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

    case 'COMPLETED':
      return {
        label: 'Concluído',
        color: 'bg-blue-100 text-blue-700',
      }

    case 'CANCELLED':
      return {
        label: 'Cancelado',
        color: 'bg-red-100 text-red-700',
      }

    case 'EXPIRED':
      return {
        label: 'Expirado',
        color: 'bg-slate-100 text-slate-600',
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

  const [allAppointments, setAllAppointments] = useState<Appointment[]>([])
  const [loadingStatistics, setLoadingStatistics] = useState(true)
  const [statisticsError, setStatisticsError] = useState(false)

  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([])
  const [loadingAppointments, setLoadingAppointments] = useState(true)
  const [appointmentError, setAppointmentError] = useState(false)

  const completedCount = allAppointments.filter(
    (appointment) => appointment.status === 'COMPLETED',
  ).length

  const cancelledCount = allAppointments.filter(
    (appointment) => appointment.status === 'CANCELLED',
  ).length

  const pendingCount = allAppointments.filter(
    (appointment) => appointment.status === 'PENDING',
  ).length

  const confirmedCount = allAppointments.filter(
    (appointment) => appointment.status === 'CONFIRMED',
  ).length

  const expiredCount = allAppointments.filter(
    (appointment) => appointment.status === 'EXPIRED',
  ).length

  const totalCount = allAppointments.length

  const completionRate =
    totalCount > 0
      ? ((completedCount / totalCount) * 100).toFixed(1)
      : '0.0'

  // Dados do gráfico de distribuição por status
  const statusDistribution = [
    { name: 'Pendentes', value: pendingCount, color: statusColors.PENDING },
    { name: 'Confirmados', value: confirmedCount, color: statusColors.CONFIRMED },
    { name: 'Concluídos', value: completedCount, color: statusColors.COMPLETED },
    { name: 'Cancelados', value: cancelledCount, color: statusColors.CANCELLED },
    { name: 'Expirados', value: expiredCount, color: statusColors.EXPIRED },
  ]

  // Dados do gráfico de evolução dos últimos seis meses
  const monthlyEvolution = (() => {
    const today = new Date()

    return Array.from({ length: 6 }, (_, index) => {
      const monthDate = new Date(
        today.getFullYear(),
        today.getMonth() - 5 + index,
        1,
      )

      const year = monthDate.getFullYear()
      const month = String(monthDate.getMonth() + 1).padStart(2, '0')
      const monthKey = `${year}-${month}`

      const monthLabel = new Intl.DateTimeFormat('pt-BR', {
        month: 'short',
      }).format(monthDate)

      const count = allAppointments.filter(
        (appointment) => appointment.appointmentDate.startsWith(monthKey),
      ).length

      return {
        month: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
        agendamentos: count,
      }
    })
  })()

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
        const todos = await listarTodosAgendamentos()
        setAllAppointments(todos)
      } catch (error) {
        console.error('Erro ao carregar indicadores de agendamentos:', error)
        setStatisticsError(true)
      } finally {
        setLoadingStatistics(false)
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

  const historicalStatistics = [
    {
      title: 'Total de agendamentos',
      value: totalCount,
      description: 'Todos os registros da clínica',
      icon: CalendarDays,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Concluídos',
      value: completedCount,
      description: 'Atendimentos realizados',
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Cancelados',
      value: cancelledCount,
      description: 'Consultas canceladas',
      icon: XCircle,
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Pendentes',
      value: pendingCount,
      description: 'Aguardando confirmação',
      icon: Hourglass,
      color: 'bg-amber-100 text-amber-600',
    },
    {
      title: 'Taxa de conclusão',
      value: `${completionRate}%`,
      description: 'Percentual de atendimentos concluídos',
      icon: TrendingUp,
      color: 'bg-purple-100 text-purple-600',
    },
  ]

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

      {/* Indicadores gerais */}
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

      {/* Indicadores de agendamentos */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Indicadores de atendimentos
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Acompanhe o desempenho dos agendamentos da clínica.
          </p>
        </div>

        {loadingStatistics && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm text-slate-500">
              Carregando indicadores...
            </p>
          </div>
        )}

        {!loadingStatistics && statisticsError && (
          <div className="rounded-xl border border-red-200 bg-white p-6 text-center">
            <p className="font-medium text-red-600">
              Não foi possível carregar os indicadores.
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Verifique sua conexão e tente novamente.
            </p>
          </div>
        )}

        {!loadingStatistics && !statisticsError && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
              {historicalStatistics.map((item) => {
                const Icon = item.icon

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

                        <h3 className="mt-3 text-3xl font-bold text-slate-800">
                          {item.value}
                        </h3>
                      </div>

                      <div className={`rounded-xl p-3 ${item.color}`}>
                        <Icon size={24} />
                      </div>
                    </div>

                    <p className="mt-4 text-xs text-slate-400">
                      {item.description}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Gráficos */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {/* Distribuição por status */}
              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h3 className="font-semibold text-slate-800">
                    Distribuição dos agendamentos
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Quantidade de registros por status.
                  </p>
                </div>

                {totalCount === 0 ? (
                  <div className="flex h-[300px] items-center justify-center text-center">
                    <p className="text-sm text-slate-400">
                      Ainda não existem agendamentos para exibir.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusDistribution}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="45%"
                          innerRadius={65}
                          outerRadius={105}
                          paddingAngle={3}
                        >
                          {statusDistribution.map((item) => (
                            <Cell
                              key={item.name}
                              fill={item.color}
                            />
                          ))}
                        </Pie>

                        <Tooltip
                          formatter={(value) => [
                            `${value} agendamento(s)`,
                            'Quantidade',
                          ]}
                        />

                        <Legend
                          verticalAlign="bottom"
                          iconType="circle"
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Evolução mensal */}
              <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div>
                  <h3 className="font-semibold text-slate-800">
                    Evolução dos agendamentos
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Volume de consultas nos últimos seis meses.
                  </p>
                </div>

                <div className="mt-4 h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={monthlyEvolution}
                      margin={{
                        top: 15,
                        right: 15,
                        left: -15,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e2e8f0"
                      />

                      <XAxis
                        dataKey="month"
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={{ stroke: '#cbd5e1' }}
                        tickLine={false}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: '#64748b', fontSize: 12 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        formatter={(value) => [
                          `${value} agendamento(s)`,
                          'Quantidade',
                        ]}
                      />

                      <Line
                        type="monotone"
                        dataKey="agendamentos"
                        name="Agendamentos"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={{
                          r: 5,
                          fill: '#3b82f6',
                          strokeWidth: 2,
                          stroke: '#ffffff',
                        }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}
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
