
import api from './api'

export interface Doctor {
  id: string
  crm: string
  fullName: string
  email: string
  specialtyName: string
}

export async function listarMedicos(): Promise<Doctor[]> {
  const response = await api.get<Doctor[]>('/medicos')

  return response.data
}
