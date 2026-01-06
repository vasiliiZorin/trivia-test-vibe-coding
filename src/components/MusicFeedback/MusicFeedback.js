import React from 'react';
import './MusicFeedback.css';

function MusicFeedback({
  validationResult,
  onTryAgain,
  onNextSong,
  onUnlockNextClip,
  onGiveUp,
  canUnlockMore
}) {
  if (!validationResult) return null;

  const { result, artistCorrect, titleCorrect, correctArtist, correctTitle, message, nextClipDuration } = validationResult;

  const isBothCorrect = result === 'both_correct';
  const isGaveUp = result === 'gave_up';

  return (
    <div className={`music-feedback ${result}`}>
      <div className="feedback-answers">
        <div className={`answer-line ${artistCorrect ? 'correct' : 'incorrect'}`}>
          <span className="icon">{artistCorrect ? '✓' : '✗'}</span>
          <span className="label">Artist:</span>
          <span className="value">{correctArtist}</span>
        </div>
        <div className={`answer-line ${titleCorrect ? 'correct' : 'incorrect'}`}>
          <span className="icon">{titleCorrect ? '✓' : '✗'}</span>
          <span className="label">Title:</span>
          <span className="value">{correctTitle}</span>
        </div>
      </div>

      <div className={`feedback-message ${result}`}>
        <div className="message-text">{message}</div>
      </div>

      <div className="feedback-actions">
        {isBothCorrect || isGaveUp ? (
          <button className="next-song-button" onClick={onNextSong}>
            Next Song
          </button>
        ) : (
          <>
            <button className="try-again-button" onClick={onTryAgain}>
              Try Again
            </button>
            {canUnlockMore && nextClipDuration && (
              <button className="unlock-hint-button-feedback" onClick={onUnlockNextClip}>
                Play {nextClipDuration} Seconds
              </button>
            )}
            {!isGaveUp && (
              <button className="give-up-button" onClick={onGiveUp}>
                Give Up
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default MusicFeedback;
