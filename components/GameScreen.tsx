'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { GAME_CONFIG, DIFFICULTY_CONFIGS, type Difficulty } from '@/utils/gameConstants';
import { generatePipe as generatePipeUtil } from '@/utils/gameUtils';
import Player, { type PlayerHandle } from './Player';
import Pipe from './Pipe';
import ScoreDisplay from './ScoreDisplay';

interface GameScreenProps {
  onGameOver: (score: number) => void;
  paused: boolean;
  sounds: ReturnType<typeof import('@/hooks/useGameSounds').useGameSounds>;
  difficulty: Difficulty;
}

interface PipeData {
  id: string;
  topHeight: number;
  bottomHeight: number;
  gapSize: number; // Store gap size for collision detection
  passed: boolean;
}

export default function GameScreen({ onGameOver, paused, sounds, difficulty }: GameScreenProps) {
  const [velocity, setVelocity] = useState<number>(0);
  const [position, setPosition] = useState<number>(GAME_CONFIG.initialPosition);
  const [score, setScore] = useState(0);
  const [pipes, setPipes] = useState<PipeData[]>([]);
  const [debugMode, setDebugMode] = useState(false);
  const [isDead, setIsDead] = useState(false);

  const flyAreaRef = useRef<HTMLDivElement>(null);
  const landRef = useRef<HTMLDivElement>(null);
  const ceilingRef = useRef<HTMLDivElement>(null);
  const playerHandleRef = useRef<PlayerHandle>(null);
  const gameLoopRef = useRef<number | null>(null);
  const pipeLoopRef = useRef<NodeJS.Timeout | null>(null);
  const pipeRefsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const flyAreaHeightRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const positionRef = useRef<number>(GAME_CONFIG.initialPosition);

  // Initialize
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('debug') === '') {
      setDebugMode(true);
    }

    if (flyAreaRef.current) {
      flyAreaHeightRef.current = flyAreaRef.current.offsetHeight;
    }

    // Reset state
    velocityRef.current = 0;
    positionRef.current = GAME_CONFIG.initialPosition;
    setVelocity(0);
    setPosition(GAME_CONFIG.initialPosition);
    setScore(0);
    setIsDead(false);
    setPipes([]);

    // Initial jump
    velocityRef.current = GAME_CONFIG.jump;
    setVelocity(GAME_CONFIG.jump);
    sounds.jump.play();
  }, [sounds]);

  const handleJump = useCallback(() => {
    if (isDead || paused) return;
    velocityRef.current = GAME_CONFIG.jump;
    setVelocity(GAME_CONFIG.jump);
    sounds.jump.play();
  }, [sounds, isDead, paused]);

  const handleDeath = useCallback(() => {
    if (isDead) return;
    setIsDead(true);
    
    sounds.hit.play();
    const dieAudio = new Audio('/assets/sounds/sfx_die.ogg');
    dieAudio.volume = GAME_CONFIG.volume;
    dieAudio.play();

    // Drop player to ground
    const playerEl = playerHandleRef.current?.getElement();
    if (playerEl && flyAreaRef.current) {
      const playerBottom = playerEl.getBoundingClientRect().bottom;
      const floor = flyAreaRef.current.getBoundingClientRect().bottom;
      const moveY = Math.max(0, floor - playerBottom);
      
      playerEl.style.transition = 'transform 1000ms cubic-bezier(0.4, 0, 0.2, 1)';
      playerEl.style.transform = `translateY(${moveY}px) rotate(90deg)`;
    }

    setTimeout(() => {
      onGameOver(score);
    }, 1500);
  }, [sounds, score, onGameOver, isDead]);

  const checkCollisions = useCallback(() => {
    const playerEl = playerHandleRef.current?.getElement();
    if (!playerEl || !landRef.current || !ceilingRef.current || isDead) return;

    const playerBox = playerEl.getBoundingClientRect();
    const landBox = landRef.current.getBoundingClientRect();
    const ceilingBox = ceilingRef.current.getBoundingClientRect();

    // Ground collision
    if (playerBox.bottom >= landBox.top + 60) {
      handleDeath();
      return;
    }

    // Ceiling collision
    const rotation = Math.min((velocityRef.current / 10) * 90, 90);
    const origWidth = 33.0;
    const origHeight = 27.0;
    const boxWidth = origWidth - (Math.sin(Math.abs(rotation) / 90) * 8);
    const boxHeight = (origHeight + playerBox.height) / 2;
    const boxTop = ((playerBox.height - boxHeight) / 2) + playerBox.top;
    const boxBottom = boxTop + boxHeight;
    const boxLeft = ((playerBox.width - boxWidth) / 2) + playerBox.left;
    const boxRight = ((playerBox.width - boxWidth) / 2) + playerBox.right;

    if (boxTop <= (ceilingBox.top + ceilingBox.height)) {
      const flyAreaTop = flyAreaRef.current?.getBoundingClientRect().top ?? 0;
      const ceilingBottom = ceilingBox.top + ceilingBox.height;
      const ceilingLimit = Math.max(0, ceilingBottom - flyAreaTop);
      positionRef.current = ceilingLimit;
      setPosition(ceilingLimit);
      if (velocityRef.current < 0) {
        velocityRef.current = 0;
        setVelocity(0);
      }
    }

    // Pipe collision - match original logic exactly
    if (pipes.length === 0) {
      return;
    }

    const nextPipe = pipes[0];
    const pipeEl = pipeRefsRef.current.get(nextPipe.id);
    if (!pipeEl) return;
    
    const pipeUpper = pipeEl.querySelector('.pipe_upper') as HTMLElement;
    if (!pipeUpper) return;

    // Get the position of the upper pipe element (like original: nextpipeupper.offset().top)
    const pipeUpperRect = pipeUpper.getBoundingClientRect();
    const pipetop = pipeUpperRect.top + pipeUpperRect.height; // Top of gap (bottom of upper pipe)
    const pipeleft = pipeUpperRect.left - 2; // Original comment: "for some reason it starts at the inner pipes offset"
    const piperight = pipeleft + GAME_CONFIG.pipeWidth;
    const pipebottom = pipetop + nextPipe.gapSize; // Bottom of gap (use stored gap size)

    // Have we gotten inside the pipe yet?
    if (boxRight > pipeleft) {
      // We're within the pipe, have we passed between upper and lower pipes?
      // +7 to add some wiggle room cause the dragon has some transparency in the background
      if (boxTop > pipetop - 7 && boxBottom < pipebottom + 7) {
        // Yeah! we're within bounds - do nothing, continue
      } else {
        // No! we touched the pipe
        handleDeath();
        return;
      }
    }

    // Have we passed the imminent danger?
    if (boxLeft > piperight) {
      // Yes, remove it from array (like original: pipes.splice(0, 1))
      setPipes(prev => prev.slice(1));
      
      // And score a point
      setScore(prev => prev + 1);
      sounds.score.play();
    }
  }, [pipes, isDead, sounds, handleDeath]);

  // Game loop
  useEffect(() => {
    if (paused || isDead) {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
        gameLoopRef.current = null;
      }
      return;
    }

    const gameLoop = () => {
      // Update physics (at ~60fps with requestAnimationFrame)
      velocityRef.current += GAME_CONFIG.gravity;
      positionRef.current += velocityRef.current;

      // Update state for rendering
      setVelocity(velocityRef.current);
      setPosition(positionRef.current);

      // Check collisions
      checkCollisions();

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [paused, isDead, checkCollisions]);

  const generatePipe = useCallback(() => {
    if (flyAreaHeightRef.current === 0) {
      // Fly area not initialized yet
      if (flyAreaRef.current) {
        flyAreaHeightRef.current = flyAreaRef.current.offsetHeight;
      } else {
        return;
      }
    }
    
    const flyArea = flyAreaHeightRef.current;
    const pipeData = generatePipeUtil(flyArea, difficulty);
    
    if (!pipeData) return;
    
    const id = `pipe-${Date.now()}-${Math.random()}`;

    setPipes(prev => [...prev, {
      id,
      topHeight: pipeData.topHeight,
      bottomHeight: pipeData.bottomHeight,
      gapSize: pipeData.gapSize,
      passed: false,
    }]);
  }, [difficulty]);

  // Pipe generation loop
  useEffect(() => {
    if (paused || isDead) {
      if (pipeLoopRef.current) {
        clearInterval(pipeLoopRef.current);
        pipeLoopRef.current = null;
      }
      return;
    }

    const config = DIFFICULTY_CONFIGS[difficulty];
    pipeLoopRef.current = setInterval(() => {
      generatePipe();
    }, config.pipeSpawnInterval);

    return () => {
      if (pipeLoopRef.current) {
        clearInterval(pipeLoopRef.current);
      }
    };
  }, [paused, isDead, generatePipe, difficulty]);

  // Cleanup pipes (like original: $(".pipe").filter(function() { return $(this).position().left <= -100; }).remove())
  useEffect(() => {
    const interval = setInterval(() => {
      setPipes(prev => {
        return prev.filter(pipe => {
          const pipeEl = pipeRefsRef.current.get(pipe.id);
          if (!pipeEl) return false;
          const rect = pipeEl.getBoundingClientRect();
          // Remove pipes that have moved off screen (left <= -100)
          if (rect.left <= -100) {
            pipeRefsRef.current.delete(pipe.id);
            return false;
          }
          return true;
        });
      });
    }, 100);

    return () => clearInterval(interval);
  }, []);

  // Handle clicks/touches
  const handleScreenClick = useCallback(() => {
    if (!paused && !isDead) {
      handleJump();
    }
  }, [paused, isDead, handleJump]);

  // Keyboard handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.keyCode === 32 || e.key === ' ') && !paused && !isDead) {
        e.preventDefault();
        handleJump();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paused, isDead, handleJump]);

  // Calculate rotation
  const rotation = Math.min((velocity / 10) * 90, 90);

  return (
    <>
      <div id="sky" className="animated" style={{ animationPlayState: paused ? 'paused' : 'running' }}>
        <div id="flyarea" ref={flyAreaRef}>
          <div id="ceiling" className="animated" ref={ceilingRef} style={{ animationPlayState: paused ? 'paused' : 'running' }}></div>
          <div
            onClick={handleScreenClick}
            onTouchStart={handleScreenClick}
            style={{ cursor: 'pointer', width: '100%', height: '100%', position: 'absolute', zIndex: 10 }}
          >
            <Player 
              ref={playerHandleRef}
              position={position} 
              rotation={rotation} 
              debug={debugMode} 
            />
          </div>
          <ScoreDisplay score={score} size="big" />
          {pipes.map(pipe => (
            <Pipe
              key={pipe.id}
              id={pipe.id}
              topHeight={pipe.topHeight}
              bottomHeight={pipe.bottomHeight}
              debug={debugMode}
              ref={(el) => {
                if (el) {
                  // Store ref in map (no state update, no infinite loop)
                  pipeRefsRef.current.set(pipe.id, el);
                } else {
                  pipeRefsRef.current.delete(pipe.id);
                }
              }}
            />
          ))}
        </div>
      </div>
      <div id="land" className="animated" ref={landRef} style={{ animationPlayState: paused ? 'paused' : 'running' }}></div>
    </>
  );
}
