import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import pool  from '@/lib/db'
import { generateToken } from '@/lib/auth'
import { getDbErrorMessage } from '@/lib/db-errors'
import dotenv from 'dotenv';
const result = dotenv.config();
console.log(result);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      )
    }

    const { rows } = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    )

    if (rows.length === 0) {
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    const user = rows[0]

    const isPasswordValid = await bcrypt.compare(password, user.password)
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // JWT includes role from DB — used for API RBAC
    const token = generateToken({
      id: user.id,
      email: user.email,
      role: user.role,
    })

    return NextResponse.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { message: getDbErrorMessage(error) },
      { status: 500 }
    )
  }
}
