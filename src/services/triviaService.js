/**
 * Service for communicating with the trivia API
 */

const API_BASE_URL = '/api/trivia';
const REQUEST_TIMEOUT = 30000; // 30 seconds

/**
 * Fetches a trivia question from the backend API
 * @param {string} category - The category for the trivia question
 * @returns {Promise<Object>} The trivia question object
 */
export async function fetchTriviaQuestion(category) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${API_BASE_URL}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ category }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw new Error('Request timed out. Please try again.');
    }

    if (error.message.includes('Failed to fetch')) {
      throw new Error('Unable to connect to server. Please check your connection.');
    }

    throw error;
  }
}
