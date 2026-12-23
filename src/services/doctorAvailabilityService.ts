
import api from './api'

export interface DoctorAvailability {
  id: string
  doctorId: string
  doctorName: string
  dayOfWeek: string
  startTime: string
  endTime: string
  consultationDurationMinutes: number
}

export async function listarDisponibilidadesPorMedico(
  doctorId: string,
): Promise<DoctorAvailability[]> {
  const response = await api.get<DoctorAvailability[]>(
    `/medicos/${doctorId}/disponibilidades`,
  )

  return response.data
}
