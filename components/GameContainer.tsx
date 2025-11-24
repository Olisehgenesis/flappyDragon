'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { GAME_STATES, GAME_CONFIG, type GameState, type Difficulty } from '@/utils/gameConstants';
import { getHighScore, setHighScore } from '@/utils/storage';
import { getOrCreateUser, getCurrentUser, type User } from '@/utils/userManager';
import { saveScore } from '@/utils/scoreManager';
import { useGameSounds } from '@/hooks/useGameSounds';
import GameScreen from './GameScreen';
import SplashScreen from './SplashScreen';
import ScoreScreen from './ScoreScreen';

export default function GameContainer() {
  const [gameState, setGameState] = useState<GameState>(GAME_STATES.SplashScreen);
  const [score, setScore] = useState(0);
  const [highScore, setHighScoreState] = useState(0);
  const [paused, setPaused] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [user, setUser] = useState<User | null>(null);
  const sounds = useGameSounds();

  // Initialize user
  useEffect(() => {
    const initUser = async () => {
      try {
        const currentUser = getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
        } else {
          const newUser = await getOrCreateUser();
          setUser(newUser);
        }
      } catch (error) {
        console.error('Error initializing user:', error);
      }
    };
    initUser();
    setHighScoreState(getHighScore());
  }, []);

  const handleStartGame = useCallback((selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
    setGameState(GAME_STATES.GameScreen);
    setScore(0);
    sounds.swoosh.play();
  }, [sounds]);

  const handleGameOver = useCallback(async (finalScore: number) => {
    setScore(finalScore);
    if (finalScore > highScore) {
      const newHighScore = finalScore;
      setHighScoreState(newHighScore);
      setHighScore(newHighScore);
    }
    
    // Save score to database
    if (user) {
      try {
        await saveScore(user.id, finalScore, difficulty);
      } catch (error) {
        console.error('Error saving score:', error);
      }
    }
    
    setGameState(GAME_STATES.ScoreScreen);
  }, [highScore, user, difficulty]);

  const handleReplay = useCallback(() => {
    sounds.swoosh.play();
    setGameState(GAME_STATES.SplashScreen);
    setScore(0);
  }, [sounds]);

  const handlePause = useCallback(() => {
    if (gameState === GAME_STATES.GameScreen) {
      setPaused(prev => !prev);
    }
  }, [gameState]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.keyCode === 32 || e.key === ' ') { // Spacebar
        e.preventDefault();
        if (gameState === GAME_STATES.ScoreScreen) {
          handleReplay();
        } else if (gameState === GAME_STATES.SplashScreen) {
          // Difficulty selection happens in SplashScreen, so this won't be called
          // But we need to handle it - use default medium
          handleStartGame('medium');
        }
      } else if (e.keyCode === 112 || e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        handlePause();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, handleStartGame, handlePause, handleReplay]);

  return (
    <div id="gamecontainer">
      <div id="gamescreen">
        {gameState === GAME_STATES.SplashScreen && (
          <SplashScreen onStart={handleStartGame} sounds={sounds} />
        )}
        {gameState === GAME_STATES.GameScreen && (
          <GameScreen
            onGameOver={handleGameOver}
            paused={paused}
            sounds={sounds}
            difficulty={difficulty}
          />
        )}
        {gameState === GAME_STATES.ScoreScreen && (
          <ScoreScreen
            score={score}
            highScore={highScore}
            onReplay={handleReplay}
            sounds={sounds}
            difficulty={difficulty}
            userId={user?.id}
          />
        )}
      </div>
      <div id="footer">
        <a href="https://github.com/iArunava/flappydragon#credits">Credits</a>
      </div>
    </div>
  );
}

