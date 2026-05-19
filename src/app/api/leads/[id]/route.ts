import { NextRequest, NextResponse } from 'next/server'
import  pool  from '@/lib/db'
import { verifyToken, getTokenFromHeader } from '@/lib/auth'   // ← ADD THIS

// PUT /api/leads/:id — Admin only 
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params
    const { name, email, company } = await req.json()

    if (!id) {
      return NextResponse.json(
        { message: 'Lead ID is required' },
        { status: 400 }
      )
    }

    if (!name || !email) {
      return NextResponse.json(
        { message: 'Name and Email are required' },
        { status: 400 }
      )
    }

    const result = await pool.query(
      `UPDATE leads 
       SET name = $1, email = $2, company = $3 
       WHERE id = $4`,
      [name, email, company || null, id]
    )

    if (result.rowCount === 0) {
      return NextResponse.json(
        { message: 'Lead not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Lead updated successfully',
      id: parseInt(id),
    })

  } catch (error) {
    console.error('PUT /api/leads/[id] error:', error)
    return NextResponse.json(
      { message: 'Failed to update lead' },
      { status: 500 }
    )
  }
}

// DELETE /api/leads/:id — Admin only 
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    //ADD THIS AUTH BLOCK 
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
        { message: 'Forbidden. Admin access required.' },
        { status: 403 }
      )
    }
    // END AUTH BLOCK

    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { message: 'Lead ID is required' },
        { status: 400 }
      )
    }

    const result = await pool.query(
      'DELETE FROM leads WHERE id = $1',
      [id]
    )

    if (result.rowCount === 0) {
      return NextResponse.json(
        { message: 'Lead not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { message: 'Lead deleted successfully' },
      { status: 200 }
    )

  } catch (error) {
    console.error('DELETE /api/leads/:id error:', error)
    return NextResponse.json(
      { message: 'Failed to delete lead' },
      { status: 500 }
    )
  }
}