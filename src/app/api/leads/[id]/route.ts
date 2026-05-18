import { NextRequest, NextResponse } from 'next/server'
import {pool} from '@/lib/db'
import { ResultSetHeader } from 'mysql2'

// DELETE /api/leads/:id
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id

    // Check if id exists
    if (!id) {
      return NextResponse.json(
        { message: 'Lead ID is required' },
        { status: 400 }
      )
    }

    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM leads WHERE id = ?',
      [id]
    )

    // Check if any row was actually deleted
    if (result.affectedRows === 0) {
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