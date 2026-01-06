const musicDatabase = require('./musicDatabase');
const { matchVariations } = require('../utils/levenshteinDistance');

// Valid clip durations (in seconds)
const VALID_CLIP_DURATIONS = [2, 4, 8, 15, 30];

// Next clip duration mapping (in seconds)
const NEXT_CLIP_DURATION = {
  2: 4,
  4: 8,
  8: 15,
  15: 30,
  30: null  // No next level after 30 seconds (full preview)
};

/**
 * Get a random unused song for a new question
 * Works like text questions - returns unused song, marks as used
 * @returns {Object} Question data with song info
 */
function getQuestion() {
  try {
    const song = musicDatabase.getUnusedSong();

    // Mark the song as used
    musicDatabase.markSongAsUsed(song.id);

    return {
      questionId: song.id,
      spotifyPreviewUrl: song.spotifyPreviewUrl,
      clipDurations: VALID_CLIP_DURATIONS,
      year: song.year,
      genre: song.genre
    };
  } catch (error) {
    console.error('Error getting question:', error);
    throw new Error('Failed to get question: ' + error.message);
  }
}

/**
 * Validate answer using fuzzy matching
 * @param {string} questionId - The song ID
 * @param {string} artistGuess - User's guess for artist
 * @param {string} titleGuess - User's guess for title
 * @param {number} clipDuration - Current clip duration in seconds (2, 4, 8, 15, or 30)
 * @returns {Object} Validation result (no scoring)
 */
function validateAnswer(questionId, artistGuess, titleGuess, clipDuration) {
  try {
    // Get the song from database
    const song = musicDatabase.getSongById(questionId);
    if (!song) {
      throw new Error('Song not found: ' + questionId);
    }

    // Validate clip duration
    if (!VALID_CLIP_DURATIONS.includes(clipDuration)) {
      throw new Error('Invalid clip duration: ' + clipDuration);
    }

    // Check if user provided at least one guess
    const hasArtistGuess = artistGuess && artistGuess.trim().length > 0;
    const hasTitleGuess = titleGuess && titleGuess.trim().length > 0;

    if (!hasArtistGuess && !hasTitleGuess) {
      return {
        result: 'no_input',
        artistCorrect: false,
        titleCorrect: false,
        correctArtist: song.artist,
        correctTitle: song.title,
        clipDuration: clipDuration,
        nextClipDuration: NEXT_CLIP_DURATION[clipDuration],
        message: 'Please enter an artist name or song title.'
      };
    }

    // Validate artist guess
    let artistCorrect = false;
    let artistSimilarity = 0;

    if (hasArtistGuess) {
      const artistMatch = matchVariations(
        artistGuess,
        [song.artist, ...song.artistVariations],
        0.7  // 70% similarity threshold
      );
      artistCorrect = artistMatch.matched;
      artistSimilarity = artistMatch.similarity;
    }

    // Validate title guess
    let titleCorrect = false;
    let titleSimilarity = 0;

    if (hasTitleGuess) {
      const titleMatch = matchVariations(
        titleGuess,
        [song.title, ...song.titleVariations],
        0.7  // 70% similarity threshold
      );
      titleCorrect = titleMatch.matched;
      titleSimilarity = titleMatch.similarity;
    }

    // Determine result (no scoring)
    let result = 'incorrect';
    let message = '';

    if (artistCorrect && titleCorrect) {
      // Both correct
      result = 'both_correct';
      message = 'Perfect! Both artist and title are correct!';
    } else if (artistCorrect || titleCorrect) {
      // Partial correct
      result = 'partial';

      if (artistCorrect && !hasTitleGuess) {
        message = 'Artist correct! Try guessing the song title too.';
      } else if (titleCorrect && !hasArtistGuess) {
        message = 'Song title correct! Try guessing the artist too.';
      } else if (artistCorrect) {
        message = 'Artist correct! Title incorrect. Keep trying!';
      } else {
        message = 'Song title correct! Artist incorrect. Keep trying!';
      }
    } else {
      // Both incorrect
      result = 'incorrect';
      message = 'Not quite! Try again or unlock the next clip.';
    }

    return {
      result,
      artistCorrect,
      titleCorrect,
      correctArtist: song.artist,
      correctTitle: song.title,
      artistSimilarity,
      titleSimilarity,
      clipDuration,
      nextClipDuration: NEXT_CLIP_DURATION[clipDuration],
      message
    };
  } catch (error) {
    console.error('Error validating answer:', error);
    throw new Error('Failed to validate answer: ' + error.message);
  }
}

/**
 * Give up and reveal the answer
 * @param {string} questionId - The song ID
 * @returns {Object} Result with correct answer
 */
function giveUp(questionId) {
  try {
    const song = musicDatabase.getSongById(questionId);
    if (!song) {
      throw new Error('Song not found: ' + questionId);
    }

    return {
      result: 'gave_up',
      artistCorrect: false,
      titleCorrect: false,
      correctArtist: song.artist,
      correctTitle: song.title,
      message: `The correct answer was: ${song.artist} - ${song.title}`
    };
  } catch (error) {
    console.error('Error in giveUp:', error);
    throw new Error('Failed to give up: ' + error.message);
  }
}

/**
 * Get stats about the music database
 * @returns {Object} Database stats
 */
function getStats() {
  return musicDatabase.getStats();
}

module.exports = {
  getQuestion,
  validateAnswer,
  giveUp,
  getStats,
  NEXT_CLIP_DURATION,
  VALID_CLIP_DURATIONS
};
