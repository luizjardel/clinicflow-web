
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

export async function listarAgendamentosDeHoje(): Promise<Appointment[]> {
  const response = await api.get<Appointment[]>('/agendamentos/hoje')

  return response.data
}

export async function listarProximosAgendamentos(): Promise<Appointment[]> {
  const response = await api.get<Appointment[]>('/agendamentos/proximos')

  return response.data
}
