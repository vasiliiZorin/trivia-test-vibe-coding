import React from 'react';
import './RoundComplete.css';

function RoundComplete({ totalScore, songScores, onNewRound, onChangeCategory }) {
  const perfectScores = songScores.filter(s => s.points === 100).length;
  const songsCompleted = songScores.length;
  const maxPossibleScore = 1000;
  const percentage = Math.round((totalScore / maxPossibleScore) * 100);

  return (
    <div className="round-complete">
      <div className="completion-header">
        <h1 className="completion-title">Round Complete!</h1>
        <div className="trophy-icon">🏆</div>
      </div>

      <div className="score-summary">
        <div className="final-score">
          <div className="score-label">Final Score</div>
          <div className="score-value">{totalScore} / {maxPossibleScore}</div>
          <div className="score-percentage">({percentage}%)</div>
        </div>

        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-value">{songsCompleted}</div>
            <div className="stat-label">Songs Completed</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{perfectScores}</div>
            <div className="stat-label">Perfect Scores</div>
          </div>
        </div>
      </div>

      <div className="performance-message">
        {percentage >= 80 && "Outstanding! You're a music master!"}
        {percentage >= 60 && percentage < 80 && "Great job! You know your music!"}
        {percentage >= 40 && percentage < 60 && "Good effort! Keep practicing!"}
        {percentage < 40 && "Nice try! Play again to improve!"}
      </div>

      <div className="round-actions">
        <button className="new-round-button" onClick={onNewRound}>
          Play New Round
        </button>
        <button className="change-category-button" onClick={onChangeCategory}>
          Change Category
        </button>
      </div>
    </div>
  );
}

export default RoundComplete;
