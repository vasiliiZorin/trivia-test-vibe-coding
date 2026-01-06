/**
 * Levenshtein Distance Algorithm for Fuzzy String Matching
 * Used to match user's typed answers with correct song/artist names,
 * allowing for typos and variations.
 */

/**
 * Calculate the Levenshtein distance between two strings
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {number} - The edit distance between the two strings
 */
function levenshteinDistance(str1, str2) {
  const m = str1.length;
  const n = str2.length;

  // Create a 2D array for dynamic programming
  const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

  // Initialize first column and row
  for (let i = 0; i <= m; i++) {
    dp[i][0] = i;
  }
  for (let j = 0; j <= n; j++) {
    dp[0][j] = j;
  }

  // Fill the dp table
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,     // deletion
          dp[i][j - 1] + 1,     // insertion
          dp[i - 1][j - 1] + 1  // substitution
        );
      }
    }
  }

  return dp[m][n];
}

/**
 * Calculate similarity score between two strings (0 to 1)
 * @param {string} str1 - First string
 * @param {string} str2 - Second string
 * @returns {number} - Similarity score (1 = identical, 0 = completely different)
 */
function calculateSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;

  const distance = levenshteinDistance(str1, str2);
  const maxLength = Math.max(str1.length, str2.length);

  if (maxLength === 0) return 1;

  return 1 - (distance / maxLength);
}

/**
 * Normalize a string for comparison
 * Removes punctuation, extra whitespace, and converts to lowercase
 * @param {string} str - String to normalize
 * @returns {string} - Normalized string
 */
function normalizeString(str) {
  if (!str) return '';

  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, '')           // Remove punctuation
    .replace(/\s+/g, ' ')              // Normalize whitespace
    .replace(/\bfeat\b|\bft\b/gi, '')  // Remove "feat" or "ft"
    .replace(/\band\b/g, '&')          // Normalize "and" to "&"
    .replace(/\bthe\b/g, '')           // Remove "the"
    .trim();
}

/**
 * Check if a guess matches the correct answer with fuzzy matching
 * @param {string} guess - User's guess
 * @param {string} correct - Correct answer
 * @param {number} threshold - Similarity threshold (default 0.7 = 70%)
 * @returns {boolean} - True if match is found
 */
function isMatch(guess, correct, threshold = 0.7) {
  if (!guess || !correct) return false;

  const normalizedGuess = normalizeString(guess);
  const normalizedCorrect = normalizeString(correct);

  // Check exact match after normalization
  if (normalizedGuess === normalizedCorrect) return true;

  // Check similarity
  const similarity = calculateSimilarity(normalizedGuess, normalizedCorrect);
  return similarity >= threshold;
}

/**
 * Check if a guess matches any of the provided variations
 * @param {string} guess - User's guess
 * @param {string[]} variations - Array of acceptable variations
 * @param {number} threshold - Similarity threshold (default 0.7)
 * @returns {Object} - { matched: boolean, similarity: number, matchedVariation: string }
 */
function matchVariations(guess, variations, threshold = 0.7) {
  if (!guess || !variations || variations.length === 0) {
    return { matched: false, similarity: 0, matchedVariation: null };
  }

  let bestSimilarity = 0;
  let bestMatch = null;

  for (const variation of variations) {
    if (isMatch(guess, variation, threshold)) {
      const normalizedGuess = normalizeString(guess);
      const normalizedVariation = normalizeString(variation);
      const similarity = calculateSimilarity(normalizedGuess, normalizedVariation);

      if (similarity > bestSimilarity) {
        bestSimilarity = similarity;
        bestMatch = variation;
      }
    }
  }

  return {
    matched: bestMatch !== null,
    similarity: bestSimilarity,
    matchedVariation: bestMatch
  };
}

module.exports = {
  levenshteinDistance,
  calculateSimilarity,
  normalizeString,
  isMatch,
  matchVariations
};
