import React, { useState, useEffect, useRef, useCallback } from 'react';
import './MusicPlayer.css';

const NEXT_CLIP_MAP = {
  2: 4,
  4: 8,
  8: 15,
  15: 30,
  30: null
};

function MusicPlayer({
  spotifyPreviewUrl,
  currentClipDuration,
  unlockedClips,
  onUnlockNextClip,
  year,
  genre
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const audioRef = useRef(null);
  const timeoutRef = useRef(null);

  const nextClipDuration = NEXT_CLIP_MAP[currentClipDuration];
  const canUnlockMore = nextClipDuration !== null;

  // Function to play the clip for the current duration
  const playClip = useCallback(() => {
    if (!audioRef.current) return;

    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const audio = audioRef.current;
    audio.currentTime = 0;
    audio.play().catch(err => console.error('Play failed:', err));
    setIsPlaying(true);

    // Stop playback after current clip duration
    timeoutRef.current = setTimeout(() => {
      audio.pause();
      setIsPlaying(false);
    }, currentClipDuration * 1000);
  }, [currentClipDuration]);

  // Initialize audio and handle clip duration changes
  useEffect(() => {
    if (spotifyPreviewUrl) {
      // Create or reuse audio element
      if (!audioRef.current || audioRef.current.src !== spotifyPreviewUrl) {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        const audio = new Audio(spotifyPreviewUrl);
        audioRef.current = audio;

        audio.onended = () => {
          setIsPlaying(false);
        };

        // Auto-play on first load
        if (!hasPlayedOnce) {
          playClip();
          setHasPlayedOnce(true);
        }
      }

      return () => {
        if (audioRef.current) {
          audioRef.current.pause();
        }
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }
  }, [spotifyPreviewUrl, hasPlayedOnce, playClip]);

  const togglePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      // Pause
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      // Play/Replay the current clip
      playClip();
    }
  };

  const handleUnlockNext = () => {
    if (canUnlockMore && onUnlockNextClip) {
      onUnlockNextClip();
      // Auto-play the new clip
      setTimeout(() => {
        playClip();
      }, 100);
    }
  };

  // Show year hint at 8s, genre at 15s
  const showYearHint = currentClipDuration >= 8;
  const showGenreHint = currentClipDuration >= 15;

  return (
    <div className="music-player">
      <div className="player-header">
        <div className="player-icon">
          {isPlaying ? '🎵' : '🎼'}
        </div>
        <h3 className="player-title">Listen to the song</h3>
      </div>

      <div className="player-controls">
        <button
          className="play-button"
          onClick={togglePlayPause}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        <div className="hint-level-display">
          Playing {currentClipDuration} seconds
        </div>
      </div>

      {(showYearHint || showGenreHint) && (
        <div className="extra-hints">
          {showYearHint && (
            <div className="hint-badge">
              Year: {year}
            </div>
          )}
          {showGenreHint && (
            <div className="hint-badge">
              Genre: {genre}
            </div>
          )}
        </div>
      )}

      {canUnlockMore && (
        <button
          className="unlock-hint-button"
          onClick={handleUnlockNext}
        >
          Play {nextClipDuration} Seconds
        </button>
      )}
    </div>
  );
}

export default MusicPlayer;
