/**
 * Game Utilities - Pipe Generation and Physics Calculations
 * 
 * ANALYSIS:
 * =========
 * 
 * Player Physics:
 * - Initial Position: 180px from top
 * - Jump Velocity: -4.6 (negative = upward)
 * - Gravity: 0.25 (positive = downward)
 * 
 * Maximum Jump Height Calculation:
 * - At peak, velocity = 0
 * - Time to peak: t = jumpVelocity / gravity = 4.6 / 0.25 = 18.4 frames
 * - Max height from start: h = v₀t + ½at² = -4.6(18.4) + ½(0.25)(18.4)²
 * - h = -84.64 + 42.32 = -42.32px (42.32px above starting position)
 * - Maximum reachable: 180 - 42.32 ≈ 138px from top
 * 
 * Minimum Safe Height:
 * - Ceiling is at ~32px (ceiling height)
 * - Safe minimum: ~50px to avoid ceiling collision
 * 
 * Maximum Safe Height:
 * - Player can fall and still recover
 * - With multiple jumps, player can reach lower positions
 * - Safe maximum: ~280px (but should be closer to typical position)
 * 
 * Gap Positioning Strategy:
 * - Gap center should be within reachable range from player's typical position (180px)
 * - Easy: Bias toward 180px ± 60px (120px to 240px)
 * - Medium: More variation, but still reachable (100px to 260px)
 * - Hard: Center-biased but challenging (140px to 220px)
 */

import { GAME_CONFIG, DIFFICULTY_CONFIGS, type Difficulty } from './gameConstants';

export interface PipeGenerationResult {
  topHeight: number;
  bottomHeight: number;
  gapSize: number;
}

/**
 * Calculate the maximum height a player can reach from a given position
 */
export function calculateMaxReachableHeight(startPosition: number): number {
  const jumpVelocity = Math.abs(GAME_CONFIG.jump);
  const gravity = GAME_CONFIG.gravity;
  const timeToPeak = jumpVelocity / gravity;
  const maxHeightGain = (jumpVelocity * timeToPeak) - (0.5 * gravity * timeToPeak * timeToPeak);
  return startPosition - maxHeightGain;
}

/**
 * Calculate the minimum safe height (above ceiling)
 */
export function getMinSafeHeight(): number {
  return 50; // Above ceiling (32px) with buffer
}

/**
 * Calculate reachable range for gap centers based on player's typical position
 */
export function getReachableRange(flyAreaHeight: number, difficulty: Difficulty): {
  minGapCenter: number;
  maxGapCenter: number;
  preferredCenter: number;
} {
  const playerPosition = GAME_CONFIG.initialPosition; // ~180px
  const maxReachable = calculateMaxReachableHeight(playerPosition); // ~138px
  const minSafe = getMinSafeHeight(); // 50px
  
  // Player can also fall and recover, so lower positions are reachable
  // With multiple jumps, player can reach positions below starting point
  const maxFallRecovery = playerPosition + 100; // Can fall ~100px and recover
  
  // Difficulty-specific ranges
  switch (difficulty) {
    case 'easy':
      // Easy: Keep gaps close to player position, wide tolerance
      return {
        minGapCenter: Math.max(minSafe, playerPosition - 40), // 140px
        maxGapCenter: Math.min(flyAreaHeight - 100, playerPosition + 60), // 240px
        preferredCenter: playerPosition, // 180px
      };
    
    case 'medium':
      // Medium: More variation, but still reasonable
      return {
        minGapCenter: Math.max(minSafe, playerPosition - 80), // 100px
        maxGapCenter: Math.min(flyAreaHeight - 100, playerPosition + 80), // 260px
        preferredCenter: playerPosition, // 180px
      };
    
    case 'hard':
      // Hard: Center-biased, more challenging
      const center = (minSafe + Math.min(flyAreaHeight - 100, maxFallRecovery)) / 2;
      return {
        minGapCenter: Math.max(minSafe, center - 40), // ~140px
        maxGapCenter: Math.min(flyAreaHeight - 100, center + 40), // ~220px
        preferredCenter: center, // ~180px
      };
    
    default:
      return {
        minGapCenter: minSafe,
        maxGapCenter: Math.min(flyAreaHeight - 100, maxFallRecovery),
        preferredCenter: playerPosition,
      };
  }
}

/**
 * Generate a gap size based on difficulty
 */
export function generateGapSize(difficulty: Difficulty): number {
  const config = DIFFICULTY_CONFIGS[difficulty];
  return config.minGapSize + Math.random() * (config.maxGapSize - config.minGapSize);
}

/**
 * Generate pipe position using curve-based distribution
 * Ensures gaps are always reachable and creates variety
 */
export function generatePipePosition(
  flyAreaHeight: number,
  gapSize: number,
  difficulty: Difficulty
): PipeGenerationResult {
  const config = DIFFICULTY_CONFIGS[difficulty];
  const range = getReachableRange(flyAreaHeight, difficulty);
  
  // Calculate where gap center should be
  let gapCenter: number;
  
  if (config.gapBias === 'bottom') {
    // Easy: Strong bias toward player position (bottom of screen = higher Y value)
    // Use exponential curve favoring preferred center
    const random = Math.random();
    const curve = Math.pow(random, 2 - config.biasStrength); // Stronger bias = steeper curve
    
    // Map curve to range around preferred center
    const rangeSize = range.maxGapCenter - range.minGapCenter;
    const offset = (curve - 0.5) * rangeSize * 0.6; // Use 60% of range
    gapCenter = range.preferredCenter + offset;
    
    // Add some controlled randomness
    const variation = (Math.random() - 0.5) * 30 * (1 - config.biasStrength);
    gapCenter += variation;
    
  } else if (config.gapBias === 'center') {
    // Hard: Bias toward center of reachable range
    const random = Math.random();
    // Use sine curve for smooth distribution around center
    const curve = Math.sin(random * Math.PI);
    const rangeSize = range.maxGapCenter - range.minGapCenter;
    gapCenter = range.preferredCenter + (curve - 0.5) * rangeSize * 0.5;
    
    // Add variation
    const variation = (Math.random() - 0.5) * rangeSize * 0.2 * (1 - config.biasStrength);
    gapCenter += variation;
    
  } else {
    // Medium: Balanced distribution with slight curve
    const random1 = Math.random();
    const random2 = Math.random();
    
    // Mix uniform and curved distribution
    const curve = Math.pow(random1, 0.7); // Slight curve
    const uniform = random2;
    
    const rangeSize = range.maxGapCenter - range.minGapCenter;
    const curvedPos = range.minGapCenter + curve * rangeSize;
    const uniformPos = range.minGapCenter + uniform * rangeSize;
    
    // 50% curved, 50% uniform for good variety
    gapCenter = curvedPos * 0.5 + uniformPos * 0.5;
  }
  
  // Clamp gap center to reachable range
  gapCenter = Math.max(range.minGapCenter, Math.min(range.maxGapCenter, gapCenter));
  
  // Calculate top height (gap starts after top pipe)
  // gapCenter = topHeight + gapSize/2
  // topHeight = gapCenter - gapSize/2
  let topHeight = gapCenter - gapSize / 2;
  
  // Ensure topHeight is valid (not too close to ceiling or too low)
  const minTopHeight = 20; // Minimum padding from top
  const maxTopHeight = flyAreaHeight - gapSize - 20; // Maximum (leave room for bottom pipe)
  
  topHeight = Math.max(minTopHeight, Math.min(maxTopHeight, topHeight));
  topHeight = Math.floor(topHeight);
  
  // Calculate bottom height
  const bottomHeight = flyAreaHeight - topHeight - gapSize;
  
  return {
    topHeight,
    bottomHeight,
    gapSize: Math.floor(gapSize),
  };
}

/**
 * Main function to generate a complete pipe configuration
 */
export function generatePipe(
  flyAreaHeight: number,
  difficulty: Difficulty
): PipeGenerationResult | null {
  if (flyAreaHeight <= 0) return null;
  
  // Generate gap size
  const gapSize = generateGapSize(difficulty);
  
  // Check if gap is too large for the fly area
  if (gapSize >= flyAreaHeight - 40) {
    // If gap is too large, use a safe default
    const safeGapSize = Math.min(gapSize, flyAreaHeight - 100);
    const topHeight = 20;
    const bottomHeight = flyAreaHeight - topHeight - safeGapSize;
    
    return {
      topHeight,
      bottomHeight,
      gapSize: Math.floor(safeGapSize),
    };
  }
  
  // Generate pipe position
  return generatePipePosition(flyAreaHeight, gapSize, difficulty);
}

/**
 * Validate that a gap is reachable from player's typical position
 */
export function isGapReachable(
  gapCenter: number,
  playerPosition: number = GAME_CONFIG.initialPosition
): boolean {
  const maxReachable = calculateMaxReachableHeight(playerPosition);
  const minReachable = getMinSafeHeight();
  const maxFallRecovery = playerPosition + 100;
  
  return gapCenter >= minReachable && gapCenter <= maxFallRecovery;
}

