
import api from './api'

export interface Specialty {
  id: string
  name: string
  description: string
}

export interface SpecialtyRegistration {
  name: string
  description: string
}

export async function listarEspecialidades(): Promise<Specialty[]> {
  const response = await api.get<Specialty[]>('/especialidades')

  return response.data
}

export async function cadastrarEspecialidade(
  dados: SpecialtyRegistration,
): Promise<void> {
  await api.post('/especialidades', dados)
}

export async function desativarEspecialidade(id: string): Promise<void> {
  await api.delete(`/especialidades/${id}`)
}
