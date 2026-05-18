import { NextRequest, NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { ResultSetHeader, RowDataPacket } from 'mysql2'


// GET /api/leads 
export async function GET() {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM leads ORDER BY created_at DESC'
    )

    return NextResponse.json(rows, { status: 200 })

  } catch (error) {
    console.error('GET /api/leads error:', error)
    return NextResponse.json(
      { message: 'Failed to fetch leads' },
      { status: 500 }
    )
  }
}

// POST /api/leads
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, company } = body

    // Validation
    if (!name || !email || !company) {
      return NextResponse.json(
        { message: 'Name, email and company are required' },
        { status: 400 }
      )
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: 'Invalid email format' },
        { status: 400 }
      )
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO leads (name, email, company) VALUES (?, ?, ?)',
      [name, email, company]
    )

    return NextResponse.json(
      { message: 'Lead created successfully', id: result.insertId },
      { status: 201 }
    )

  } catch (error) {
    console.error('POST /api/leads error:', error)
    return NextResponse.json(
      { message: 'Failed to create lead' },
      { status: 500 }
    )
  }
}