const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'questionsDatabase.json');

// Load the database
let database = null;

function loadDatabase() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      throw new Error('Questions database not found. Please run generateQuestions.js first.');
    }
    const data = fs.readFileSync(DB_PATH, 'utf8');
    database = JSON.parse(data);
    console.log(`✅ Loaded question database: ${database.totalQuestions} questions across ${Object.keys(database.categories).length} categories`);
  } catch (error) {
    console.error('❌ Failed to load question database:', error.message);
    throw error;
  }
}

// Save the database
function saveDatabase() {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(database, null, 2));
  } catch (error) {
    console.error('Failed to save database:', error);
  }
}

/**
 * Get an unused question from a specific category
 * @param {string} category - The category value
 * @returns {Object|null} Question object or null if no unused questions
 */
function getUnusedQuestion(category) {
  if (!database) {
    loadDatabase();
  }

  const categoryData = database.categories[category];
  if (!categoryData) {
    throw new Error(`Category not found: ${category}`);
  }

  // Find all unused questions
  const unusedQuestions = categoryData.questions.filter(q => !q.used);

  if (unusedQuestions.length === 0) {
    // Reset all questions for this category if we've used them all
    categoryData.questions.forEach(q => q.used = false);
    saveDatabase();
    // Get first question after reset
    const question = categoryData.questions[0];
    return {
      question: question.question,
      options: question.options,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      id: question.id
    };
  }

  // Pick a random unused question
  const randomIndex = Math.floor(Math.random() * unusedQuestions.length);
  const selectedQuestion = unusedQuestions[randomIndex];

  return {
    question: selectedQuestion.question,
    options: selectedQuestion.options,
    correctAnswer: selectedQuestion.correctAnswer,
    explanation: selectedQuestion.explanation,
    id: selectedQuestion.id
  };
}

/**
 * Mark a question as used
 * @param {string} questionId - The question ID
 */
function markQuestionAsUsed(questionId) {
  if (!database) {
    loadDatabase();
  }

  // Find and mark the question as used
  for (const category of Object.values(database.categories)) {
    const question = category.questions.find(q => q.id === questionId);
    if (question) {
      question.used = true;
      saveDatabase();
      return;
    }
  }
}

/**
 * Get stats about question usage
 */
function getStats() {
  if (!database) {
    loadDatabase();
  }

  const stats = {};
  for (const [key, category] of Object.entries(database.categories)) {
    const total = category.questions.length;
    const used = category.questions.filter(q => q.used).length;
    stats[key] = {
      label: category.label,
      total,
      used,
      remaining: total - used
    };
  }
  return stats;
}

/**
 * Reset all questions (mark all as unused)
 */
function resetAllQuestions() {
  if (!database) {
    loadDatabase();
  }

  for (const category of Object.values(database.categories)) {
    category.questions.forEach(q => q.used = false);
  }
  saveDatabase();
}

module.exports = {
  loadDatabase,
  getUnusedQuestion,
  markQuestionAsUsed,
  getStats,
  resetAllQuestions
};
