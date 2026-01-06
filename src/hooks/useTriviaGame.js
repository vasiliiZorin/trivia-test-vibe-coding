import { useState, useCallback, useEffect } from 'react';
import { fetchTriviaQuestion } from '../services/triviaService';
import { CATEGORIES } from '../constants/categories';

/**
 * Custom hook for managing trivia game state
 * @returns {Object} Game state and control functions
 */
export function useTriviaGame() {
  const [category, setCategory] = useState('general');
  const [question, setQuestion] = useState(null);
  const [preloadedQuestions, setPreloadedQuestions] = useState({});
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  /**
   * Preload next question in background for a specific category
   */
  const preloadNextQuestion = useCallback(async (categoryToPreload) => {
    try {
      const nextQuestion = await fetchTriviaQuestion(categoryToPreload);
      setPreloadedQuestions(prev => ({
        ...prev,
        [categoryToPreload]: nextQuestion
      }));
    } catch (err) {
      console.error('Failed to preload question:', err);
    }
  }, []);

  /**
   * Select a category and fetch a question
   */
  const selectCategory = useCallback(async (newCategory) => {
    setCategory(newCategory);
    setError(null);
    setSelectedAnswer(null);
    setShowFeedback(false);

    // Check if we have a preloaded question for this category
    if (preloadedQuestions[newCategory]) {
      setQuestion(preloadedQuestions[newCategory]);
      // Remove the used question and preload a new one
      setPreloadedQuestions(prev => {
        const updated = { ...prev };
        delete updated[newCategory];
        return updated;
      });
      setLoading(false);
      // Immediately preload the next question for this category
      preloadNextQuestion(newCategory);
    } else {
      setLoading(true);
      setQuestion(null);
      try {
        const triviaQuestion = await fetchTriviaQuestion(newCategory);
        setQuestion(triviaQuestion);
        // Preload next question
        preloadNextQuestion(newCategory);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
  }, [preloadedQuestions, preloadNextQuestion]);

  /**
   * Select an answer
   */
  const selectAnswer = useCallback((answer) => {
    setSelectedAnswer(answer);
  }, []);

  /**
   * Show the feedback for the selected answer
   */
  const revealAnswer = useCallback(() => {
    setShowFeedback(true);
  }, []);

  /**
   * Fetch the next question in the same category
   */
  const nextQuestion = useCallback(async () => {
    if (!category) return;

    setError(null);
    setSelectedAnswer(null);
    setShowFeedback(false);

    // Use preloaded question if available for current category
    if (preloadedQuestions[category]) {
      setQuestion(preloadedQuestions[category]);
      // Remove the used question and preload a new one
      setPreloadedQuestions(prev => {
        const updated = { ...prev };
        delete updated[category];
        return updated;
      });
      setLoading(false);
      // Immediately preload the next question
      preloadNextQuestion(category);
    } else {
      setLoading(true);
      setQuestion(null);
      try {
        const triviaQuestion = await fetchTriviaQuestion(category);
        setQuestion(triviaQuestion);
        // Preload next question
        preloadNextQuestion(category);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
  }, [category, preloadedQuestions, preloadNextQuestion]);

  /**
   * Change to a different category
   */
  const changeCategory = useCallback(() => {
    setShowSettings(false);
    setQuestion(null);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setError(null);
  }, []);

  /**
   * Toggle settings panel
   */
  const toggleSettings = useCallback(() => {
    setShowSettings(prev => !prev);
  }, []);

  /**
   * Load initial question and preload questions for all categories
   */
  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Load the first question for General Knowledge
        const initialQuestion = await fetchTriviaQuestion('general');
        setQuestion(initialQuestion);

        // Preload one question for each category in the background
        CATEGORIES.forEach(cat => {
          preloadNextQuestion(cat.value);
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [preloadNextQuestion]);

  return {
    category,
    question,
    selectedAnswer,
    showFeedback,
    loading,
    error,
    showSettings,
    selectCategory,
    selectAnswer,
    revealAnswer,
    nextQuestion,
    changeCategory,
    toggleSettings
  };
}
