'use client';

import { useEffect, useState } from 'react';
import { DIFFICULTY_LEVELS, type Difficulty } from '@/utils/gameConstants';
import { getDifficulty, setDifficulty } from '@/utils/storage';

interface SplashScreenProps {
  onStart: (difficulty: Difficulty) => void;
  sounds: ReturnType<typeof import('@/hooks/useGameSounds').useGameSounds>;
}

export default function SplashScreen({ onStart, sounds }: SplashScreenProps) {
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium' as Difficulty);

  useEffect(() => {
    sounds.swoosh.play();
    // Load saved difficulty
    const saved = getDifficulty();
    if (saved === 'easy' || saved === 'medium' || saved === 'hard') {
      setSelectedDifficulty(saved);
    }
  }, [sounds]);

  const handleClick = () => {
    setDifficulty(selectedDifficulty);
    onStart(selectedDifficulty);
  };

  const handleDifficultyChange = (difficulty: Difficulty) => {
    setSelectedDifficulty(difficulty);
    sounds.swoosh.play();
  };

  return (
    <>
      <div id="sky" className="animated">
        <div id="flyarea">
          <div id="ceiling" className="animated"></div>
          <div id="splash" style={{ opacity: 1 }} onClick={handleClick}>
            <div style={{
              position: 'absolute',
              bottom: '100px',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              flexDirection: 'column',
              gap: '15px',
              alignItems: 'center',
              zIndex: 1000,
            }}>
              <div style={{
                color: '#fff',
                fontSize: '18px',
                fontWeight: 'bold',
                textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
                marginBottom: '10px',
              }}>
                Select Difficulty
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                {Object.entries(DIFFICULTY_LEVELS).map(([label, value]) => (
                  <button
                    key={value}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDifficultyChange(value);
                    }}
                    style={{
                      padding: '10px 20px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      backgroundColor: selectedDifficulty === value ? '#4a90e2' : 'rgba(255,255,255,0.2)',
                      color: '#fff',
                      border: `2px solid ${selectedDifficulty === value ? '#fff' : 'rgba(255,255,255,0.5)'}`,
                      borderRadius: '8px',
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                      transition: 'all 0.2s',
                      textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedDifficulty !== value) {
                        e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.3)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedDifficulty !== value) {
                        e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)';
                      }
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div style={{
                color: '#fff',
                fontSize: '12px',
                textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                marginTop: '5px',
                textAlign: 'center',
              }}>
                Click anywhere to start
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="land" className="animated"></div>
    </>
  );
}
