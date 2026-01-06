const express = require('express');
const { generateTriviaQuestion, VALID_CATEGORIES } = require('../services/claudeService');

const router = express.Router();

/**
 * POST /api/trivia/generate
 * Generates a trivia question for the specified category
 *
 * Request body:
 * {
 *   "category": "science" | "history" | "entertainment" | "sports" | "geography" | "general"
 * }
 *
 * Response:
 * {
 *   "question": "What is the speed of light?",
 *   "options": ["299,792 km/s", "300,000 km/s", "150,000 km/s", "450,000 km/s"],
 *   "correctAnswer": "299,792 km/s",
 *   "explanation": "The speed of light in vacuum is approximately 299,792 km/s."
 * }
 */
router.post('/generate', async (req, res, next) => {
  try {
    const { category } = req.body;

    // Validate request body
    if (!category) {
      return res.status(400).json({
        error: 'Category is required',
        validCategories: VALID_CATEGORIES
      });
    }

    // Validate category is one of the valid options
    if (!VALID_CATEGORIES.includes(category.toLowerCase())) {
      return res.status(400).json({
        error: 'Invalid category',
        validCategories: VALID_CATEGORIES,
        received: category
      });
    }

    // Generate the trivia question
    const triviaQuestion = await generateTriviaQuestion(category.toLowerCase());

    // Return the question
    res.json(triviaQuestion);
  } catch (error) {
    // Pass errors to the error handling middleware
    next(error);
  }
});

/**
 * GET /api/trivia/categories
 * Returns the list of valid categories
 */
router.get('/categories', (req, res) => {
  res.json({
    categories: VALID_CATEGORIES
  });
});

module.exports = router;
