import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import pool from '@/lib/db'
import { Role } from '@/types/auth'
import { getDbErrorMessage } from '@/lib/db-errors'
import dotenv from 'dotenv'
const result = dotenv.config();
console.log(result);
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, role } = body

    if (!email || !password || !role) {
      return NextResponse.json(
        { message: 'Email, password and role are required' },
        { status: 400 }
      )
    }

    if (role !== 'admin' && role !== 'user') {
      return NextResponse.json(
        { message: 'Role must be admin or user' },
        { status: 400 }
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    // const [existing] = await pool.query<RowDataPacket[]>(
    //   'SELECT id FROM users WHERE email = ?',
    //   [email]
    // )
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    )

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { message: 'Email is already registered' },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const name = email.split('@')[0]

    await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)',
      [name, email, hashedPassword, role as Role]
    )

    return NextResponse.json(
      { message: 'Registration successful. Please sign in.' },
      { status: 201 }
    )
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json(
      { message: getDbErrorMessage(error) },
      { status: 500 }
    )
  }
}
