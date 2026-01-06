import React from 'react';
import './TextAnswerInput.css';

function TextAnswerInput({
  artistGuess,
  titleGuess,
  onArtistChange,
  onTitleChange,
  onSubmit,
  disabled = false
}) {
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !disabled && (artistGuess || titleGuess)) {
      onSubmit();
    }
  };

  const canSubmit = !disabled && (artistGuess.trim() || titleGuess.trim());

  return (
    <div className="text-answer-input">
      <div className="input-group">
        <label htmlFor="artist-input" className="input-label">
          Artist / Band
        </label>
        <input
          id="artist-input"
          type="text"
          className="answer-input"
          placeholder="Type artist or band name..."
          value={artistGuess}
          onChange={(e) => onArtistChange(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={disabled}
          maxLength={100}
          autoComplete="off"
        />
      </div>

      <div className="input-group">
        <label htmlFor="title-input" className="input-label">
          Song Title
        </label>
        <input
          id="title-input"
          type="text"
          className="answer-input"
          placeholder="Type song title..."
          value={titleGuess}
          onChange={(e) => onTitleChange(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={disabled}
          maxLength={100}
          autoComplete="off"
        />
      </div>

      <button
        className="submit-button"
        onClick={onSubmit}
        disabled={!canSubmit}
      >
        Submit Answer
      </button>
    </div>
  );
}

export default TextAnswerInput;
