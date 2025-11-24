import { NextRequest, NextResponse } from 'next/server';
import pool, { ensureDatabaseInitialized } from '@/lib/db';

// Get statistics (average scores, etc.)
export async function GET(request: NextRequest) {
  // Auto-initialize database if needed
  await ensureDatabaseInitialized();
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const difficulty = searchParams.get('difficulty');

    let query = `
      SELECT 
        AVG(score)::INTEGER as average_score,
        MAX(score) as max_score,
        MIN(score) as min_score,
        COUNT(*) as total_games,
        difficulty
      FROM scores
    `;
    const params: any[] = [];
    const conditions: string[] = [];

    if (userId) {
      params.push(userId);
      conditions.push(`user_id = $${params.length}`);
    }

    if (difficulty) {
      params.push(difficulty);
      conditions.push(`difficulty = $${params.length}`);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' GROUP BY difficulty ORDER BY difficulty';

    const result = await pool.query(query, params);

    // Also get overall stats
    let overallQuery = `
      SELECT 
        AVG(score)::INTEGER as average_score,
        MAX(score) as max_score,
        MIN(score) as min_score,
        COUNT(*) as total_games
      FROM scores
    `;
    const overallParams: any[] = [];
    const overallConditions: string[] = [];

    if (userId) {
      overallParams.push(userId);
      overallConditions.push(`user_id = $${overallParams.length}`);
    }

    if (overallConditions.length > 0) {
      overallQuery += ' WHERE ' + overallConditions.join(' AND ');
    }

    const overallResult = await pool.query(overallQuery, overallParams);

    return NextResponse.json({
      byDifficulty: result.rows,
      overall: overallResult.rows[0] || null,
    });
  } catch (error) {
    console.error('Error in GET /api/stats:', error);
    return NextResponse.json(
      { error: 'Failed to get statistics' },
      { status: 500 }
    );
  }
}

