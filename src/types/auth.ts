export type Role = 'admin' | 'user'

export interface User {
  id: number
  name: string
  email: string
  role: Role
}

export interface JwtPayload {
  id: number
  email: string
  role: Role
}

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  email: string
  password: string
  role: Role
}
