import { NextRequest, NextResponse } from 'next/server'
import {pool} from '@/lib/db'
import { ResultSetHeader } from 'mysql2'

// Update Lead - PUT (Full Update)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { name, email, company } = await req.json();

    // Basic validation
    if (!id) {
      return NextResponse.json(
        { message: 'Lead ID is required' },
        { status: 400 }
      );
    }

    if (!name || !email) {
      return NextResponse.json(
        { message: 'Name and Email are required' },
        { status: 400 }
      );
    }

    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE leads 
       SET name = ?, email = ?, company = ? 
       WHERE id = ?`,
      [name, email, company || null, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { message: 'Lead not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: 'Lead updated successfully',
      id: parseInt(id)
    });

  } catch (error) {
    console.error('PUT /api/leads/[id] error:', error);
    return NextResponse.json(
      { message: 'Failed to update lead' },
      { status: 500 }
    );
  }
}

// DELETE /api/leads/:id
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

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

