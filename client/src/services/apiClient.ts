export const TOKEN_STORAGE_KEY = 'hireflow-auth-token'

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://localhost:5000/api'

export class ApiError extends Error {
  public readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

let unauthorizedHandler: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

interface ApiEnvelope<T> {
  success: boolean
  data?: T
  message?: string
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const json = (await response.json()) as ApiEnvelope<unknown>
    if (json && typeof json.message === 'string' && json.message) {
      return json.message
    }
  } catch {
    // Ignore JSON parse failures on non-JSON error responses
  }
  return `Request failed with status ${response.status}.`
}

function buildAuthHeaders(extra?: Record<string, string>): HeadersInit {
  const headers: Record<string, string> = { ...(extra ?? {}) }
  const token = getStoredToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const hasJsonBody = options.body !== undefined && !(options.body instanceof FormData)
  const headers = buildAuthHeaders({
    ...(hasJsonBody ? { 'Content-Type': 'application/json' } : {}),
    ...((options.headers as Record<string, string> | undefined) ?? {}),
  })

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    })
  } catch {
    throw new ApiError(0, 'Unable to reach the server. Please check that the backend is running.')
  }

  if (response.status === 401 && unauthorizedHandler && !path.startsWith('/auth/login')) {
    unauthorizedHandler()
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response)
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const envelope = (await response.json()) as ApiEnvelope<T>
  return envelope.data as T
}

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  return apiRequest<T>(path, {
    method: 'POST',
    body: formData,
  })
}

export async function apiDownloadFile(path: string, fallbackFilename: string): Promise<void> {
  const headers = buildAuthHeaders()
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { method: 'GET', headers })
  } catch {
    throw new ApiError(0, 'Unable to reach the server to download the resume.')
  }

  if (response.status === 401 && unauthorizedHandler) {
    unauthorizedHandler()
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response)
    throw new ApiError(response.status, message)
  }

  const blob = await response.blob()
  const disposition = response.headers.get('Content-Disposition') ?? ''
  const match = disposition.match(/filename="([^"]+)"/)
  const filename = match?.[1] ?? fallbackFilename

  const url = URL.createObjectURL(blob)
  try {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
