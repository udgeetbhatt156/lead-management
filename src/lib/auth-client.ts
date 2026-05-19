import { User } from '@/types/auth'

export function readStoredUser(): User | null {
  if (typeof window === 'undefined') return null

  try {
    const stored = localStorage.getItem('user')
    if (!stored) return null
    return JSON.parse(stored) as User
  } catch {
    return null
  }
}

export function getToken(): string {
  if (typeof window === 'undefined') return ''
  const match = document.cookie.match(/token=([^;]+)/)
  return match ? match[1] : ''
}

export function clearAuth(): void {
  document.cookie = 'token=; path=/; max-age=0'
  localStorage.removeItem('user')
}

export function getRegisteredMessage(): string {
  if (typeof window === 'undefined') return ''
  const params = new URLSearchParams(window.location.search)
  return params.get('registered') === '1' ? 'Account created. Please sign in.' : ''
}
