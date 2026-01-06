const { getUnusedQuestion, markQuestionAsUsed } = require('./questionDatabase');

// Valid categories for trivia questions
const VALID_CATEGORIES = ['popmusic', 'general', 'gayhistory', 'geography', 'cooking', 'nature'];

/**
 * Generates a trivia question from the database
 * @param {string} category - The category for the trivia question
 * @returns {Promise<Object>} - The trivia question object
 */
async function generateTriviaQuestion(category) {
  // Validate category
  if (!VALID_CATEGORIES.includes(category.toLowerCase())) {
    throw new Error(`Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`);
  }

  try {
    // Get an unused question from the database
    const question = getUnusedQuestion(category.toLowerCase());

    if (!question) {
      throw new Error(`No questions available for category: ${category}`);
    }

    // Mark the question as used
    markQuestionAsUsed(question.id);

    // Return the question (without the id)
    return {
      question: question.question,
      options: question.options,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation
    };
  } catch (error) {
    console.error('Error getting trivia question:', error);
    throw new Error('Failed to generate trivia question. Please try again.');
  }
}

module.exports = {
  generateTriviaQuestion,
  VALID_CATEGORIES
};
