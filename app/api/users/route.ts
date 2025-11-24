import { NextRequest, NextResponse } from 'next/server';
import pool, { ensureDatabaseInitialized } from '@/lib/db';

// Get or create user
export async function POST(request: NextRequest) {
  // Auto-initialize database if needed
  await ensureDatabaseInitialized();
  try {
    const { username } = await request.json();

    if (!username || username.trim().length === 0) {
      return NextResponse.json(
        { error: 'Username is required' },
        { status: 400 }
      );
    }

    // Try to get existing user
    let result = await pool.query(
      'SELECT * FROM users WHERE username = $1',
      [username.trim()]
    );

    let user;
    if (result.rows.length === 0) {
      // Create new user
      result = await pool.query(
        'INSERT INTO users (username) VALUES ($1) RETURNING *',
        [username.trim()]
      );
      user = result.rows[0];
    } else {
      user = result.rows[0];
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Error in POST /api/users:', error);
    return NextResponse.json(
      { error: 'Failed to create/get user' },
      { status: 500 }
    );
  }
}

// Get user by ID
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');
    const username = searchParams.get('username');

    if (userId) {
      const result = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
      if (result.rows.length === 0) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      return NextResponse.json({ user: result.rows[0] });
    }

    if (username) {
      const result = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
      if (result.rows.length === 0) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      return NextResponse.json({ user: result.rows[0] });
    }

    return NextResponse.json({ error: 'ID or username required' }, { status: 400 });
  } catch (error) {
    console.error('Error in GET /api/users:', error);
    return NextResponse.json(
      { error: 'Failed to get user' },
      { status: 500 }
    );
  }
}

