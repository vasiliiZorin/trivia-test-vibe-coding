import React from 'react';
import './HintProgressIndicator.css';

const CLIP_DURATIONS = [2, 4, 8, 15, 30];

function HintProgressIndicator({ currentClipDuration, unlockedClips }) {
  return (
    <div className="hint-progress-indicator">
      <h3 className="hint-title">Clip Progress</h3>
      <div className="hint-dots">
        {CLIP_DURATIONS.map((duration) => {
          const isUnlocked = unlockedClips.includes(duration);
          const isCurrent = duration === currentClipDuration;

          return (
            <div key={duration} className="hint-item">
              <div
                className={`hint-dot ${isUnlocked ? 'unlocked' : 'locked'} ${
                  isCurrent ? 'current' : ''
                }`}
              >
                {isUnlocked && <span className="check">✓</span>}
              </div>
              <div className="hint-label">{duration}s</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default HintProgressIndicator;
