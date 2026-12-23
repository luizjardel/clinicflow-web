
import api from './api'

export interface Doctor {
  id: string
  crm: string
  fullName: string
  email: string
  specialtyName: string
}

export interface DoctorRegistration {
  crm: string
  fullName: string
  email: string
  password: string
  specialtyId: string
}

export async function listarMedicos(): Promise<Doctor[]> {
  const response = await api.get<Doctor[]>('/medicos')

  return response.data
}

export async function cadastrarMedico(
  dados: DoctorRegistration,
): Promise<void> {
  await api.post('/medicos', dados)
}

export async function desativarMedico(id: string): Promise<void> {
  await api.delete(`/medicos/${id}`)
}
