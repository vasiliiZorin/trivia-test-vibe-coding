import React from 'react';
import './LoadingSpinner.css';

function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="loading-spinner-container">
      <div className="loading-spinner" aria-label="Loading"></div>
      <p className="loading-message">{message}</p>
    </div>
  );
}

export default LoadingSpinner;
