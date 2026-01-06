import React from 'react';
import './TriviaQuestion.css';

function TriviaQuestion({ question, selectedAnswer, onSelectAnswer, onRevealAnswer }) {
  const handleAnswerClick = (option) => {
    onSelectAnswer(option);
    // Immediately reveal the answer
    setTimeout(() => onRevealAnswer(), 100);
  };

  return (
    <div className="trivia-question">
      <div className="question-header">
        <h2 className="question-text">{question.question}</h2>
      </div>

      <div className="options-container">
        {question.options.map((option, index) => (
          <button
            key={index}
            className={`option-button ${selectedAnswer === option ? 'selected' : ''}`}
            onClick={() => handleAnswerClick(option)}
            disabled={selectedAnswer !== null}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export default TriviaQuestion;
