
import api from './api'

export interface Receptionist {
  id: string
  fullName: string
  phone: string
  email: string
}

export interface ReceptionistRegistration {
  fullName: string
  phone: string
  email: string
  password: string
}

export async function listarRecepcionistas(): Promise<Receptionist[]> {
  const response = await api.get<Receptionist[]>('/recepcionistas')

  return response.data
}

export async function cadastrarRecepcionista(
  dados: ReceptionistRegistration,
): Promise<void> {
  await api.post('/recepcionistas', dados)
}

export async function desativarRecepcionista(id: string): Promise<void> {
  await api.delete(`/recepcionistas/${id}`)
}

export async function reativarRecepcionista(id: string): Promise<void> {
  await api.patch(`/recepcionistas/${id}/reativar`)
}
