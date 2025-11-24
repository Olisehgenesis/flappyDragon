'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { MEDAL_THRESHOLDS, type MedalType, type Difficulty } from '@/utils/gameConstants';
import { getStats } from '@/utils/scoreManager';
import ScoreDisplay from './ScoreDisplay';
import html2canvas from 'html2canvas';

interface ScoreScreenProps {
  score: number;
  highScore: number;
  onReplay: () => void;
  sounds: ReturnType<typeof import('@/hooks/useGameSounds').useGameSounds>;
  difficulty: Difficulty;
  userId?: number;
}

export default function ScoreScreen({ score, highScore, onReplay, sounds, difficulty, userId }: ScoreScreenProps) {
  const [replayClickable, setReplayClickable] = useState(false);
  const [shareClickable, setShareClickable] = useState(false);
  const [averageScore, setAverageScore] = useState<number | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const scoreboardRef = useRef<HTMLDivElement>(null);

  // Load statistics
  useEffect(() => {
    const loadStats = async () => {
      try {
        if (userId) {
          const stats = await getStats(userId, difficulty);
          const difficultyStats = stats.byDifficulty.find(s => s.difficulty === difficulty);
          if (difficultyStats) {
            setAverageScore(difficultyStats.average_score);
          } else if (stats.overall) {
            setAverageScore(stats.overall.average_score);
          }
        }
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoadingStats(false);
      }
    };
    loadStats();
  }, [userId, difficulty]);

  const handleReplay = useCallback(() => {
    if (!replayClickable) return;
    setReplayClickable(false);
    sounds.swoosh.play();
    setTimeout(() => {
      onReplay();
    }, 500);
  }, [replayClickable, sounds, onReplay]);

  useEffect(() => {
    sounds.swoosh.play();
    setTimeout(() => {
      setReplayClickable(true);
      setShareClickable(true);
    }, 600);
  }, [sounds]);

  // Keyboard support for replay
  useEffect(() => {
    if (!replayClickable) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.keyCode === 32 || e.key === ' ') {
        e.preventDefault();
        handleReplay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [replayClickable, handleReplay]);

  const getMedal = (): MedalType | null => {
    if (score >= MEDAL_THRESHOLDS.platinum) return 'platinum';
    if (score >= MEDAL_THRESHOLDS.gold) return 'gold';
    if (score >= MEDAL_THRESHOLDS.silver) return 'silver';
    if (score >= MEDAL_THRESHOLDS.bronze) return 'bronze';
    return null;
  };

  const handleShare = async () => {
    if (!shareClickable) return;
    sounds.swoosh.play();

    if (scoreboardRef.current) {
      try {
        const canvas = await html2canvas(scoreboardRef.current, {
          y: 0,
          logging: false,
          height: 255,
        });
        const date = Date.now().toString();
        const link = document.createElement('a');
        link.download = `FlappyDragon_${date}.png`;
        link.href = canvas.toDataURL();
        link.click();
      } catch (error) {
        console.error('Failed to generate screenshot:', error);
      }
    }
  };

  const handleSocialShare = (platform: string) => {
    sounds.swoosh.play();
    const homeUrl = 'https://iarunava.github.io/flappybird';
    const title = encodeURIComponent('Flappy Dragon %2d Game Of Thrones');
    const text = encodeURIComponent(
      `Had fun playing this flappy bird remake for Game of Thrones%2e Flew through ${score} castle towers%21 Can you beat me%3f`
    );

    let url = '';
    switch (platform) {
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${text}%20${homeUrl}`;
        break;
      case 'reddit':
        url = `https://www.reddit.com/r/test/submit?title=${title}&selftext=true&text=${text}%20${homeUrl}`;
        break;
      case 'facebook':
        url = `http://www.facebook.com/dialog/feed?app_id=1037875453755138&link=${homeUrl}&description=${text}&name=${title}`;
        break;
      case 'whatsapp':
        url = `whatsapp://send?text=${title}%0A${text}%20${homeUrl}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?mini=true&url=${homeUrl}&title=${title}&summary=${text}`;
        break;
    }

    if (url) {
      window.open(url, '_blank');
    }
  };

  const medal = getMedal();
  const highScoreDigits = highScore.toString().split('');

  return (
    <>
      <div id="sky" className="animated">
        <div id="flyarea">
          <div id="ceiling" className="animated"></div>
        </div>
      </div>
      <div id="land" className="animated"></div>
      <div
        id="scoreboard"
        ref={scoreboardRef}
        style={{ display: 'block', opacity: 1 }}
      >
        {medal && (
          <div id="medal" style={{ opacity: 1 }}>
            <img src={`/assets/fdmedal_${medal}.png`} alt={medal} />
          </div>
        )}
        <div id="currentscore">
          <ScoreDisplay score={score} size="small" />
        </div>
        <div id="highscore">
          {highScoreDigits.map((digit, i) => (
            <img
              key={i}
              src={`/assets/font_small_${digit}.png`}
              alt={digit}
              style={{ paddingLeft: '2px' }}
            />
          ))}
        </div>
        {averageScore !== null && (
          <div style={{
            position: 'absolute',
            top: '235px',
            left: '107px',
            width: '104px',
            height: '14px',
            textAlign: 'right',
            fontSize: '10px',
            color: '#fff',
            textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
          }}>
            Avg: {averageScore}
          </div>
        )}
        <div
          id="replay"
          onClick={handleReplay}
          style={{ opacity: 1, cursor: 'pointer' }}
        >
          <img src="/assets/fd_replay.png" alt="replay" />
        </div>
        <div
          id="share"
          onClick={handleShare}
          style={{ opacity: 1, cursor: 'pointer' }}
        >
          <img src="/assets/download.png" alt="share" />
        </div>
        <div
          id="twitter-share-btn"
          onClick={() => handleSocialShare('twitter')}
          style={{ opacity: 1, cursor: 'pointer' }}
        >
          <img src="/assets/twitter_share_btn.png" alt="twitter share" />
        </div>
        <div
          id="facebook-share-btn"
          onClick={() => handleSocialShare('facebook')}
          style={{ opacity: 1, cursor: 'pointer' }}
        >
          <img src="/assets/facebook_share_btn.png" alt="facebook share" />
        </div>
        <div
          id="reddit-share-btn"
          onClick={() => handleSocialShare('reddit')}
          style={{ opacity: 1, cursor: 'pointer' }}
        >
          <img src="/assets/reddit_share_btn.png" alt="reddit share" />
        </div>
        <div
          id="whatsapp-share-btn"
          onClick={() => handleSocialShare('whatsapp')}
          style={{ opacity: 1, cursor: 'pointer' }}
        >
          <img src="/assets/whatsapp_share_btn.png" alt="whatsapp share" />
        </div>
        <div
          id="linkedin-share-btn"
          onClick={() => handleSocialShare('linkedin')}
          style={{ opacity: 1, cursor: 'pointer' }}
        >
          <img src="/assets/linkedin_share_btn.png" alt="linkedin share" />
        </div>
      </div>
    </>
  );
}

