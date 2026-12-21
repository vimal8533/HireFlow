import type { ApiUser } from '../types/api'
import { apiRequest } from './apiClient'

export interface AuthResponse {
  user: ApiUser
  token: string
}

export function registerCandidate(input: {
  name: string
  email: string
  password: string
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function loginWithCredentials(input: {
  email: string
  password: string
}): Promise<AuthResponse> {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function fetchCurrentUser(): Promise<{ user: ApiUser }> {
  return apiRequest<{ user: ApiUser }>('/auth/me')
}
