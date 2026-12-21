
import api from './api'

export interface Specialty {
  id: string
  name: string
  description: string
}

export async function listarEspecialidades(): Promise<Specialty[]> {
  const response = await api.get<Specialty[]>('/especialidades')

  return response.data
}
