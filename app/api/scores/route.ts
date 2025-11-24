import { NextRequest, NextResponse } from 'next/server';
import pool, { ensureDatabaseInitialized } from '@/lib/db';

// Save a score
export async function POST(request: NextRequest) {
  // Auto-initialize database if needed
  await ensureDatabaseInitialized();
  try {
    const { userId, score, difficulty } = await request.json();

    if (!userId || score === undefined || !difficulty) {
      return NextResponse.json(
        { error: 'userId, score, and difficulty are required' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      'INSERT INTO scores (user_id, score, difficulty) VALUES ($1, $2, $3) RETURNING *',
      [userId, score, difficulty]
    );

    return NextResponse.json({ score: result.rows[0] });
  } catch (error) {
    console.error('Error in POST /api/scores:', error);
    return NextResponse.json(
      { error: 'Failed to save score' },
      { status: 500 }
    );
  }
}

// Get scores
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const difficulty = searchParams.get('difficulty');
    const limit = parseInt(searchParams.get('limit') || '10');

    let query = `
      SELECT s.*, u.username 
      FROM scores s 
      JOIN users u ON s.user_id = u.id
    `;
    const params: any[] = [];
    const conditions: string[] = [];

    if (userId) {
      params.push(userId);
      conditions.push(`s.user_id = $${params.length}`);
    }

    if (difficulty) {
      params.push(difficulty);
      conditions.push(`s.difficulty = $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY s.score DESC, s.created_at DESC';
    params.push(limit);
    query += ` LIMIT $${params.length}`;

    const result = await pool.query(query, params);

    return NextResponse.json({ scores: result.rows });
  } catch (error) {
    console.error('Error in GET /api/scores:', error);
    return NextResponse.json(
      { error: 'Failed to get scores' },
      { status: 500 }
    );
  }
}

