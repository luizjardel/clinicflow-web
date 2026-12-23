
import api from './api'

export interface Appointment {
  id: string
  patientId: string
  patientName: string
  doctorId: string
  doctorName: string
  appointmentDate: string
  startTime: string
  endTime: string
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'EXPIRED'
  createdAt: string
  reservationExpiresAt: string
  confirmedAt: string | null
}

export interface AppointmentRegistration {
  patientId: string
  doctorId: string
  appointmentDate: string
  startTime: string
}

export async function listarTodosAgendamentos(): Promise<Appointment[]> {
  const response = await api.get<Appointment[]>('/agendamentos')
  return response.data
}

export async function listarAgendamentosDeHoje(): Promise<Appointment[]> {
  const response = await api.get<Appointment[]>('/agendamentos/hoje')
  return response.data
}

export async function listarProximosAgendamentos(): Promise<Appointment[]> {
  const response = await api.get<Appointment[]>('/agendamentos/proximos')
  return response.data
}

export async function listarAgendamentosPorMedico(
  doctorId: string,
): Promise<Appointment[]> {
  const response = await api.get<Appointment[]>(
    `/agendamentos/medico/${doctorId}`,
  )
  return response.data
}

export async function cadastrarAgendamento(
  dados: AppointmentRegistration,
): Promise<Appointment> {
  const response = await api.post<Appointment>('/agendamentos', dados)
  return response.data
}

export async function confirmarAgendamento(id: string): Promise<void> {
  await api.patch(`/agendamentos/${id}/confirmar`)
}

export async function cancelarAgendamento(id: string): Promise<void> {
  await api.patch(`/agendamentos/${id}/cancelar`)
}

export async function concluirAgendamento(id: string): Promise<void> {
  await api.patch(`/agendamentos/${id}/concluir`)
}
