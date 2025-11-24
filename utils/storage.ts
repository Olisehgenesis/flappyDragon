export const getHighScore = (): number => {
  if (typeof window === 'undefined') return 0;
  const saved = localStorage.getItem('highscore');
  return saved ? parseInt(saved, 10) : 0;
};

export const setHighScore = (score: number): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('highscore', score.toString());
};

export const getDifficulty = (): string => {
  if (typeof window === 'undefined') return 'medium';
  return localStorage.getItem('difficulty') || 'medium';
};

export const setDifficulty = (difficulty: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('difficulty', difficulty);
};
