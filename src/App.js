import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import { useTriviaGame } from './hooks/useTriviaGame';
import { useMusicGame } from './hooks/useMusicGame';
import CategorySelector from './components/CategorySelector/CategorySelector';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';
import TriviaQuestion from './components/TriviaQuestion/TriviaQuestion';
import AnswerFeedback from './components/AnswerFeedback/AnswerFeedback';
import MusicPlayer from './components/MusicPlayer/MusicPlayer';
import TextAnswerInput from './components/TextAnswerInput/TextAnswerInput';
import HintProgressIndicator from './components/HintProgressIndicator/HintProgressIndicator';
import MusicFeedback from './components/MusicFeedback/MusicFeedback';

function App() {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  const triviaGame = useTriviaGame();
  const musicGame = useMusicGame();

  const isMusicMode = selectedCategory === 'musicrecognition';

  const settingsRef = useRef(null);

  const handleCategorySelect = (newCategory) => {
    setSelectedCategory(newCategory);
    setShowSettings(false);

    if (newCategory === 'musicrecognition') {
      // Load a new music question
      musicGame.loadQuestion();
    } else {
      // Load trivia question for selected category
      triviaGame.selectCategory(newCategory);
    }
  };

  const handleChangeCategory = () => {
    setSelectedCategory(null);
    setShowSettings(false);
  };

  const toggleSettingsMenu = () => {
    setShowSettings(prev => !prev);
  };

  // Close settings when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        if (showSettings) {
          setShowSettings(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettings]);

  // Show category selector if no category selected
  if (!selectedCategory) {
    return (
      <div className="App">
        <main className="app-main">
          <h1>Choose a Game Mode</h1>
          <CategorySelector onSelectCategory={handleCategorySelect} />
        </main>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="settings-container" ref={settingsRef}>
        <button className="settings-button" onClick={toggleSettingsMenu} aria-label="Settings">
          Settings
        </button>

        {showSettings && (
          <div className="settings-dropdown">
            <div className="settings-header">Select Category</div>
            <CategorySelector onSelectCategory={handleCategorySelect} />
          </div>
        )}
      </div>

      <main className="app-main">
        {isMusicMode ? (
          // Music Recognition Game UI
          <>
            {musicGame.loading && (
              <LoadingSpinner message="Loading music question..." />
            )}

            {musicGame.error && (
              <div className="error-message">
                <p>{musicGame.error}</p>
                <button onClick={handleChangeCategory} className="error-retry-button">
                  Back to Categories
                </button>
              </div>
            )}

            {musicGame.currentQuestion && !musicGame.loading && (
              <>
                <HintProgressIndicator
                  currentClipDuration={musicGame.currentClipDuration}
                  unlockedClips={musicGame.unlockedClips}
                />

                <MusicPlayer
                  spotifyPreviewUrl={musicGame.currentQuestion.spotifyPreviewUrl}
                  currentClipDuration={musicGame.currentClipDuration}
                  unlockedClips={musicGame.unlockedClips}
                  onUnlockNextClip={musicGame.unlockNextClip}
                  year={musicGame.currentQuestion.year}
                  genre={musicGame.currentQuestion.genre}
                />

                {!musicGame.showFeedback && (
                  <TextAnswerInput
                    artistGuess={musicGame.artistGuess}
                    titleGuess={musicGame.titleGuess}
                    onArtistChange={musicGame.updateArtistGuess}
                    onTitleChange={musicGame.updateTitleGuess}
                    onSubmit={musicGame.submitAnswer}
                    disabled={musicGame.loading}
                  />
                )}

                {musicGame.showFeedback && (
                  <MusicFeedback
                    validationResult={musicGame.validationResult}
                    onTryAgain={musicGame.tryAgain}
                    onNextSong={musicGame.nextSong}
                    onUnlockNextClip={musicGame.unlockNextClip}
                    onGiveUp={musicGame.giveUpSong}
                    canUnlockMore={musicGame.currentClipDuration < 30}
                  />
                )}
              </>
            )}
          </>
        ) : (
          // Regular Trivia Game UI
          <>
            {triviaGame.error && (
              <div className="error-message">
                <p>{triviaGame.error}</p>
                <button onClick={handleChangeCategory} className="error-retry-button">
                  Try Again
                </button>
              </div>
            )}

            {triviaGame.loading && (
              <LoadingSpinner message="Generating your trivia question..." />
            )}

            {triviaGame.question && !triviaGame.showFeedback && !triviaGame.loading && (
              <TriviaQuestion
                question={triviaGame.question}
                selectedAnswer={triviaGame.selectedAnswer}
                onSelectAnswer={triviaGame.selectAnswer}
                onRevealAnswer={triviaGame.revealAnswer}
              />
            )}

            {triviaGame.question && triviaGame.showFeedback && !triviaGame.loading && (
              <AnswerFeedback
                question={triviaGame.question}
                selectedAnswer={triviaGame.selectedAnswer}
                onNextQuestion={triviaGame.nextQuestion}
                onChangeCategory={handleChangeCategory}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
