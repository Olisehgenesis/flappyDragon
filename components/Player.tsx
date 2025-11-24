'use client';

import { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';

interface PlayerProps {
  position: number;
  rotation: number;
  debug?: boolean;
}

export interface PlayerHandle {
  getElement: () => HTMLDivElement | null;
}

const Player = forwardRef<PlayerHandle, PlayerProps>(({ position, rotation, debug = false }, ref) => {
  const playerRef = useRef<HTMLDivElement>(null);
  const boundingBoxRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({
    getElement: () => playerRef.current,
  }));

  useEffect(() => {
    if (playerRef.current) {
      playerRef.current.style.top = `${position}px`;
      playerRef.current.style.transform = `rotate(${rotation}deg)`;
    }
  }, [position, rotation]);

  useEffect(() => {
    if (debug && playerRef.current && boundingBoxRef.current) {
      const box = playerRef.current.getBoundingClientRect();
      const origWidth = 33.0;
      const origHeight = 27.0;
      const boxWidth = origWidth - (Math.sin(Math.abs(rotation) / 90) * 8);
      const boxHeight = (origHeight + box.height) / 2;
      const boxLeft = ((box.width - boxWidth) / 2) + box.left;
      const boxTop = ((box.height - boxHeight) / 2) + box.top;

      boundingBoxRef.current.style.left = `${boxLeft}px`;
      boundingBoxRef.current.style.top = `${boxTop}px`;
      boundingBoxRef.current.style.height = `${boxHeight}px`;
      boundingBoxRef.current.style.width = `${boxWidth}px`;
      boundingBoxRef.current.style.display = 'block';
    } else if (boundingBoxRef.current) {
      boundingBoxRef.current.style.display = 'none';
    }
  }, [debug, rotation]);

  return (
    <>
      <div
        id="player"
        ref={playerRef}
        className="bird animated"
        style={{
          position: 'absolute',
          left: '60px',
          top: `${position}px`,
          transform: `rotate(${rotation}deg)`,
        }}
      />
      {debug && (
        <div
          className="boundingbox"
          id="playerbox"
          ref={boundingBoxRef}
        />
      )}
    </>
  );
});

Player.displayName = 'Player';

export default Player;
