/**
 * Score Manager - Handles score saving and retrieval
 */

import type { Difficulty } from './gameConstants';

export interface Score {
  id: number;
  user_id: number;
  score: number;
  difficulty: string;
  created_at: string;
  username?: string;
}

export interface Stats {
  byDifficulty: Array<{
    average_score: number;
    max_score: number;
    min_score: number;
    total_games: number;
    difficulty: string;
  }>;
  overall: {
    average_score: number;
    max_score: number;
    min_score: number;
    total_games: number;
  } | null;
}

/**
 * Save a score to the database
 */
export async function saveScore(
  userId: number,
  score: number,
  difficulty: Difficulty
): Promise<Score> {
  const response = await fetch('/api/scores', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, score, difficulty }),
  });

  if (!response.ok) {
    throw new Error('Failed to save score');
  }

  const data = await response.json();
  return data.score;
}

/**
 * Get user's scores
 */
export async function getUserScores(
  userId: number,
  difficulty?: Difficulty,
  limit: number = 10
): Promise<Score[]> {
  const params = new URLSearchParams({
    userId: userId.toString(),
    limit: limit.toString(),
  });
  if (difficulty) {
    params.append('difficulty', difficulty);
  }

  const response = await fetch(`/api/scores?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Failed to get scores');
  }

  const data = await response.json();
  return data.scores;
}

/**
 * Get leaderboard
 */
export async function getLeaderboard(
  difficulty?: Difficulty,
  limit: number = 10
): Promise<Score[]> {
  const params = new URLSearchParams({
    limit: limit.toString(),
  });
  if (difficulty) {
    params.append('difficulty', difficulty);
  }

  const response = await fetch(`/api/scores?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Failed to get leaderboard');
  }

  const data = await response.json();
  return data.scores;
}

/**
 * Get statistics
 */
export async function getStats(userId?: number, difficulty?: Difficulty): Promise<Stats> {
  const params = new URLSearchParams();
  if (userId) {
    params.append('userId', userId.toString());
  }
  if (difficulty) {
    params.append('difficulty', difficulty);
  }

  const response = await fetch(`/api/stats?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Failed to get statistics');
  }

  const data = await response.json();
  return data;
}

