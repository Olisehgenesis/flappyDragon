'use client';

interface ScoreDisplayProps {
  score: number;
  size?: 'big' | 'small';
}

export default function ScoreDisplay({ score, size = 'big' }: ScoreDisplayProps) {
  const digits = score.toString().split('');
  const prefix = size === 'big' ? 'font_big' : 'font_small';

  return (
    <div id={size === 'big' ? 'bigscore' : 'currentscore'}>
      {digits.map((digit, i) => (
        <img
          key={i}
          src={`/assets/${prefix}_${digit}.png`}
          alt={digit}
          style={{ display: 'inline-block', padding: size === 'big' ? '1px' : '0 2px 0 0' }}
        />
      ))}
    </div>
  );
}

