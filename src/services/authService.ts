
import api from './api'

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
}

export type UserRole = 'ADMIN' | 'RECEPTIONIST'

interface JwtPayload {
  sub?: string
  role?: string
  exp?: number
}

export async function login(
  credentials: LoginRequest
): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>(
    '/auth/login',
    credentials
  )

  return response.data
}

export function getUserRole(token: string): UserRole | null {
  try {
    const payload = token.split('.')[1]

    if (!payload) {
      return null
    }

    const base64 = payload
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const decoded = atob(
      base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    )

    const data: JwtPayload = JSON.parse(decoded)

    const role = data.role?.replace('ROLE_', '')

    if (role === 'ADMIN' || role === 'RECEPTIONIST') {
      return role
    }

    return null
  } catch {
    return null
  }
}
