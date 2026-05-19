import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import { verifyToken, getTokenFromHeader } from '@/lib/auth'   // ← ADD THIS

//  GET /api/leads — Admin and User both can access 
export async function GET(req: NextRequest) {   
  try {

    // ADD THIS AUTH BLOCK 
    const token = getTokenFromHeader(req)
    if (!token) {
      return NextResponse.json(
        { message: 'Unauthorized. Please login.' },
        { status: 401 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json(
        { message: 'Invalid or expired token.' },
        { status: 401 }
      )
    }
    // END AUTH BLOCK (no role check — both roles can view)

    const { rows } = await pool.query(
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

// POST /api/leads — Admin only
export async function POST(req: NextRequest) {
  try {

    // ADD THIS AUTH BLOCK 
    const token = getTokenFromHeader(req)
    if (!token) {
      return NextResponse.json(
        { message: 'Unauthorized. Please login.' },
        { status: 401 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json(
        { message: 'Invalid or expired token.' },
        { status: 401 }
      )
    }

    if (decoded.role !== 'admin') {
      return NextResponse.json(
        { message: 'Admin access required.' },
        { status: 403 }
      )
    }
    // END AUTH BLOCK 

    const body = await req.json()
    const { name, email, company } = body

    if (!name || !email || !company) {
      return NextResponse.json(
        { message: 'Name, email and company are required' },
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

    const { rows: insertRows } = await pool.query(
      'INSERT INTO leads (name, email, company) VALUES ($1, $2, $3) RETURNING id',
      [name, email, company]
    )

    return NextResponse.json(
      { message: 'Lead created successfully', id: insertRows[0]?.id },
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