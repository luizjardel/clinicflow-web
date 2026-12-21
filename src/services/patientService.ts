import api from './api'

export interface Patient {
  id: string
  fullName: string
  phone: string
  birthDate: string
}

export interface PatientRegistration {
  fullName: string
  email: string
  phone: string
  birthDate: string
  password: string
}

export interface PatientUpdate {
  fullName: string
  phone: string
  birthDate: string
}

export async function listarPacientes(): Promise<Patient[]> {
  const response = await api.get<Patient[]>('/pacientes')
  return response.data
}

export async function cadastrarPaciente(
  dados: PatientRegistration,
): Promise<void> {
  await api.post('/pacientes', dados)
}

export async function atualizarPaciente(
  id: string,
  dados: PatientUpdate,
): Promise<Patient> {
  const response = await api.put<Patient>(`/pacientes/${id}`, dados)
  return response.data
}

export async function desativarPaciente(id: string): Promise<void> {
  await api.delete(`/pacientes/${id}`)
}