import { NextResponse } from 'next/server';
import {pool} from '@/lib/db';

export async function GET() {
  try {
    const connection = await pool.getConnection();
    const result = await connection.query('SELECT 1 as success');
    connection.release();
    
    return NextResponse.json(
      { message: 'Database connection successful!', data: result },
      { status: 200 }
    );
  } catch (error) {
    console.error('Database connection error:', error);
    return NextResponse.json(
      { error: 'Database connection failed', details: String(error) },
      { status: 500 }
    );
  }
}
