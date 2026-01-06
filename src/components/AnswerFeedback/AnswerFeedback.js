import React from 'react';
import './AnswerFeedback.css';

function AnswerFeedback({ question, selectedAnswer, onNextQuestion, onChangeCategory }) {
  const isCorrect = selectedAnswer === question.correctAnswer;

  return (
    <div className="answer-feedback" onClick={onNextQuestion} style={{ cursor: 'pointer' }}>
      <div className="question-header">
        <h2 className="question-text">{question.question}</h2>
      </div>

      <div className="options-container">
        {question.options.map((option, index) => {
          const isSelectedOption = selectedAnswer === option;
          const isCorrectOption = option === question.correctAnswer;

          let className = 'option-button feedback';
          if (isCorrectOption) {
            className += ' correct';
          } else if (isSelectedOption && !isCorrect) {
            className += ' incorrect';
          }

          return (
            <div key={index} className={className}>
              {option}
              {isCorrectOption && <span className="checkmark"> ✓</span>}
              {isSelectedOption && !isCorrect && <span className="crossmark"> ✗</span>}
            </div>
          );
        })}
      </div>

      <div className={`feedback-message ${isCorrect ? 'correct' : 'incorrect'}`}>
        <div className="feedback-icon">
          {isCorrect ? '✓' : '✗'}
        </div>
        <div className="feedback-text">
          <h3>{isCorrect ? 'Correct!' : 'Not quite!'}</h3>
          <p className="explanation">{question.explanation}</p>
        </div>
      </div>

      <div className="action-buttons">
        <button className="next-button" onClick={onNextQuestion}>
          Next Question
        </button>
      </div>
    </div>
  );
}

export default AnswerFeedback;
