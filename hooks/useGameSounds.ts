import { useSound } from './useSound';

export const useGameSounds = () => {
  const jumpSound = useSound('/assets/sounds/sfx_wing.ogg');
  const scoreSound = useSound('/assets/sounds/sfx_point.ogg');
  const hitSound = useSound('/assets/sounds/sfx_hit.ogg');
  const dieSound = useSound('/assets/sounds/sfx_die.ogg');
  const swooshSound = useSound('/assets/sounds/sfx_swooshing.ogg');

  return {
    jump: jumpSound,
    score: scoreSound,
    hit: hitSound,
    die: dieSound,
    swoosh: swooshSound,
  };
};

