export const GAME_STATES = {
  SplashScreen: 0,
  GameScreen: 1,
  ScoreScreen: 2,
} as const;

export type GameState = typeof GAME_STATES[keyof typeof GAME_STATES];

export const DIFFICULTY_LEVELS = {
  Easy: 'easy',
  Medium: 'medium',
  Hard: 'hard',
} as const;

export type Difficulty = typeof DIFFICULTY_LEVELS[keyof typeof DIFFICULTY_LEVELS];

export interface DifficultyConfig {
  minGapSize: number; // Minimum gap size (pipeHeight is fixed at 90, so this affects padding)
  maxGapSize: number; // Maximum gap size
  gapBias: 'bottom' | 'center' | 'random'; // Where to bias the gap position
  biasStrength: number; // How strong the bias (0-1, higher = stronger bias)
  pipeSpawnInterval: number; // How often pipes spawn (lower = faster)
}

export const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
  easy: {
    minGapSize: 165, // Large gaps (easier to pass) - increased by 10%
    maxGapSize: 242,
    gapBias: 'bottom', // Bias toward bottom (easier, player starts at ~180px)
    biasStrength: 0.7, // Strong bias toward bottom
    pipeSpawnInterval: 1800, // Slower spawn (more time between pipes)
  },
  medium: {
    minGapSize: 110, // Medium gaps - increased by 10%
    maxGapSize: 165,
    gapBias: 'random', // Random placement
    biasStrength: 0.3, // Light bias
    pipeSpawnInterval: 1600, // Normal spawn (original)
  },
  hard: {
    minGapSize: 99, // Small gaps - increased by 10%
    maxGapSize: 132,
    gapBias: 'center', // Bias toward center (harder positions)
    biasStrength: 0.6, // Strong bias toward center
    pipeSpawnInterval: 1400, // Faster spawn (less time between pipes)
  },
};

export const GAME_CONFIG = {
  gravity: 0.25,
  jump: -4.6,
  initialPosition: 180,
  pipeHeight: 90,
  pipeWidth: 52,
  pipeSpawnInterval: 1600, // Default, will be overridden by difficulty
  gameLoopInterval: 1000 / 60, // 60 FPS
  volume: 0.3,
} as const;

export const MEDAL_THRESHOLDS = {
  bronze: 10,
  silver: 20,
  gold: 30,
  platinum: 40,
} as const;

export type MedalType = keyof typeof MEDAL_THRESHOLDS;
