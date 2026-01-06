const express = require('express');
const musicService = require('../services/musicService');

const router = express.Router();

/**
 * POST /api/music/question
 * Get a random unused song question (works like text questions)
 *
 * Request body:
 * {
 *   "category": "musicrecognition"
 * }
 *
 * Response:
 * {
 *   "questionId": "song-042",
 *   "spotifyPreviewUrl": "https://p.scdn.co/mp3-preview/...",
 *   "clipDurations": [2, 4, 8, 15, 30],
 *   "year": 2019,
 *   "genre": "Pop"
 * }
 */
router.post('/question', (req, res, next) => {
  try {
    // Get a random unused question (usage tracking handles repetition)
    const question = musicService.getQuestion();

    res.json(question);
  } catch (error) {
    console.error('Error in /api/music/question:', error);
    next(error);
  }
});

/**
 * POST /api/music/validate
 * Validate user's answer using fuzzy matching (no scoring)
 *
 * Request body:
 * {
 *   "questionId": "song-042",
 *   "artistGuess": "Billie Ellish",
 *   "titleGuess": "Bad Guy",
 *   "clipDuration": 2
 * }
 *
 * Response (Both Correct):
 * {
 *   "result": "both_correct",
 *   "artistCorrect": true,
 *   "titleCorrect": true,
 *   "correctArtist": "Billie Eilish",
 *   "correctTitle": "Bad Guy",
 *   "artistSimilarity": 0.92,
 *   "titleSimilarity": 1.0,
 *   "clipDuration": 2,
 *   "message": "Perfect! Both artist and title are correct!"
 * }
 *
 * Response (Partial):
 * {
 *   "result": "partial",
 *   "artistCorrect": false,
 *   "titleCorrect": true,
 *   "correctArtist": "Billie Eilish",
 *   "correctTitle": "Bad Guy",
 *   "clipDuration": 8,
 *   "nextClipDuration": 15,
 *   "message": "Song title correct! Artist incorrect."
 * }
 *
 * Response (Incorrect):
 * {
 *   "result": "incorrect",
 *   "artistCorrect": false,
 *   "titleCorrect": false,
 *   "correctArtist": "Billie Eilish",
 *   "correctTitle": "Bad Guy",
 *   "clipDuration": 4,
 *   "nextClipDuration": 8,
 *   "message": "Not quite! Try again or unlock the next clip."
 * }
 */
router.post('/validate', (req, res, next) => {
  try {
    const { questionId, artistGuess = '', titleGuess = '', clipDuration } = req.body;

    // Validate required fields
    if (!questionId) {
      return res.status(400).json({
        error: 'questionId is required'
      });
    }

    if (clipDuration === undefined || clipDuration === null) {
      return res.status(400).json({
        error: 'clipDuration is required'
      });
    }

    // Validate clipDuration
    if (![2, 4, 8, 15, 30].includes(clipDuration)) {
      return res.status(400).json({
        error: 'clipDuration must be one of: 2, 4, 8, 15, 30',
        received: clipDuration
      });
    }

    // Validate answer
    const result = musicService.validateAnswer(
      questionId,
      artistGuess,
      titleGuess,
      clipDuration
    );

    res.json(result);
  } catch (error) {
    console.error('Error in /api/music/validate:', error);
    next(error);
  }
});

/**
 * POST /api/music/giveup
 * Give up on current question and reveal the answer
 *
 * Request body:
 * {
 *   "questionId": "song-042"
 * }
 *
 * Response:
 * {
 *   "result": "gave_up",
 *   "artistCorrect": false,
 *   "titleCorrect": false,
 *   "correctArtist": "Billie Eilish",
 *   "correctTitle": "Bad Guy",
 *   "message": "The correct answer was: Billie Eilish - Bad Guy"
 * }
 */
router.post('/giveup', (req, res, next) => {
  try {
    const { questionId } = req.body;

    if (!questionId) {
      return res.status(400).json({
        error: 'questionId is required'
      });
    }

    const result = musicService.giveUp(questionId);

    res.json(result);
  } catch (error) {
    console.error('Error in /api/music/giveup:', error);
    next(error);
  }
});

/**
 * GET /api/music/stats
 * Get stats about the music database
 */
router.get('/stats', (req, res, next) => {
  try {
    const stats = musicService.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error in /api/music/stats:', error);
    next(error);
  }
});

module.exports = router;
