import { useState, useCallback } from 'react';
import { fetchMusicQuestion, validateAnswer, giveUp } from '../services/musicService';

/**
 * Custom hook for managing music recognition game state
 * Continuous flow - no rounds or scoring
 * @returns {Object} Game state and control functions
 */
export function useMusicGame() {
  // Current question state
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentClipDuration, setCurrentClipDuration] = useState(2);
  const [unlockedClips, setUnlockedClips] = useState([2]);

  // Answer state
  const [artistGuess, setArtistGuess] = useState('');
  const [titleGuess, setTitleGuess] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Load a new question (continuous flow)
   */
  const loadQuestion = useCallback(async () => {
    setLoading(true);
    setError(null);
    setCurrentClipDuration(2);
    setUnlockedClips([2]);
    setArtistGuess('');
    setTitleGuess('');
    setValidationResult(null);
    setShowFeedback(false);

    try {
      const question = await fetchMusicQuestion();
      setCurrentQuestion(question);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Unlock the next clip duration
   */
  const unlockNextClip = useCallback(() => {
    const nextClips = {
      2: 4,
      4: 8,
      8: 15,
      15: 30
    };

    const nextClip = nextClips[currentClipDuration];
    if (nextClip && !unlockedClips.includes(nextClip)) {
      setCurrentClipDuration(nextClip);
      setUnlockedClips(prev => [...prev, nextClip]);
    }
  }, [currentClipDuration, unlockedClips]);

  /**
   * Submit answer for validation
   */
  const submitAnswer = useCallback(async () => {
    if (!currentQuestion) return;

    setLoading(true);
    setError(null);

    try {
      const result = await validateAnswer(
        currentQuestion.questionId,
        artistGuess,
        titleGuess,
        currentClipDuration
      );

      setValidationResult(result);
      setShowFeedback(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentQuestion, artistGuess, titleGuess, currentClipDuration]);

  /**
   * Give up on current song
   */
  const giveUpSong = useCallback(async () => {
    if (!currentQuestion) return;

    setLoading(true);
    setError(null);

    try {
      const result = await giveUp(currentQuestion.questionId);
      setValidationResult(result);
      setShowFeedback(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentQuestion]);

  /**
   * Try again with same hint level (clear inputs, replay audio)
   */
  const tryAgain = useCallback(() => {
    setArtistGuess('');
    setTitleGuess('');
    setValidationResult(null);
    setShowFeedback(false);
  }, []);

  /**
   * Move to next song (continuous flow)
   */
  const nextSong = useCallback(async () => {
    setLoading(true);
    setError(null);
    setCurrentClipDuration(2);
    setUnlockedClips([2]);
    setArtistGuess('');
    setTitleGuess('');
    setValidationResult(null);
    setShowFeedback(false);

    try {
      const question = await fetchMusicQuestion();
      setCurrentQuestion(question);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Update artist guess
   */
  const updateArtistGuess = useCallback((value) => {
    setArtistGuess(value);
  }, []);

  /**
   * Update title guess
   */
  const updateTitleGuess = useCallback((value) => {
    setTitleGuess(value);
  }, []);

  /**
   * Switch to a different unlocked clip duration
   */
  const switchClipDuration = useCallback((duration) => {
    if (unlockedClips.includes(duration)) {
      setCurrentClipDuration(duration);
    }
  }, [unlockedClips]);

  return {
    // Question state
    currentQuestion,
    currentClipDuration,
    unlockedClips,

    // Answer state
    artistGuess,
    titleGuess,
    validationResult,
    showFeedback,

    // UI state
    loading,
    error,

    // Actions
    loadQuestion,
    unlockNextClip,
    submitAnswer,
    giveUpSong,
    tryAgain,
    nextSong,
    updateArtistGuess,
    updateTitleGuess,
    switchClipDuration
  };
}
