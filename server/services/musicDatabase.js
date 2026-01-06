const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'songsDatabase.json');

// Load the database
let database = null;

function loadDatabase() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      throw new Error('Songs database not found at: ' + DB_PATH);
    }
    const data = fs.readFileSync(DB_PATH, 'utf8');
    database = JSON.parse(data);
    console.log(`✅ Loaded songs database: ${database.totalSongs} songs`);
    return database;
  } catch (error) {
    console.error('❌ Failed to load songs database:', error.message);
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
 * Get a random song from the database, excluding songs already used in this round
 * @param {string[]} excludeSongIds - Array of song IDs to exclude (already used this round)
 * @returns {Object} Song object
 */
function getRandomSong(excludeSongIds = []) {
  if (!database) {
    loadDatabase();
  }

  // Filter out excluded songs
  const availableSongs = database.songs.filter(
    song => !excludeSongIds.includes(song.id)
  );

  if (availableSongs.length === 0) {
    throw new Error('No available songs (all songs have been used in this round)');
  }

  // Pick a random song
  const randomIndex = Math.floor(Math.random() * availableSongs.length);
  const selectedSong = availableSongs[randomIndex];

  return selectedSong;
}

/**
 * Get an unused song (usage tracking prevents repetition)
 * @returns {Object} Song object
 */
function getUnusedSong() {
  if (!database) {
    loadDatabase();
  }

  // Find all unused songs
  const unusedSongs = database.songs.filter(s => !s.used);

  if (unusedSongs.length === 0) {
    // Reset all songs if we've used them all
    database.songs.forEach(s => s.used = false);
    saveDatabase();
    // Get first song after reset
    return database.songs[0];
  }

  // Pick a random unused song
  const randomIndex = Math.floor(Math.random() * unusedSongs.length);
  const selectedSong = unusedSongs[randomIndex];

  return selectedSong;
}

/**
 * Mark a song as used
 * @param {string} songId - The song ID
 */
function markSongAsUsed(songId) {
  if (!database) {
    loadDatabase();
  }

  const song = database.songs.find(s => s.id === songId);
  if (song) {
    song.used = true;
    saveDatabase();
  }
}

/**
 * Get a song by ID
 * @param {string} songId - The song ID
 * @returns {Object|null} Song object or null if not found
 */
function getSongById(songId) {
  if (!database) {
    loadDatabase();
  }

  const song = database.songs.find(s => s.id === songId);
  return song || null;
}

/**
 * Get all songs (for admin/testing purposes)
 * @returns {Array} Array of all songs
 */
function getAllSongs() {
  if (!database) {
    loadDatabase();
  }

  return database.songs;
}

/**
 * Get database stats
 * @returns {Object} Stats about the database
 */
function getStats() {
  if (!database) {
    loadDatabase();
  }

  const genres = {};
  const yearRanges = {
    '2010-2014': 0,
    '2015-2019': 0,
    '2020-2025': 0
  };

  let usedCount = 0;

  database.songs.forEach(song => {
    // Count by genre
    genres[song.genre] = (genres[song.genre] || 0) + 1;

    // Count by year range
    if (song.year >= 2010 && song.year <= 2014) {
      yearRanges['2010-2014']++;
    } else if (song.year >= 2015 && song.year <= 2019) {
      yearRanges['2015-2019']++;
    } else if (song.year >= 2020 && song.year <= 2025) {
      yearRanges['2020-2025']++;
    }

    // Count used songs
    if (song.used) {
      usedCount++;
    }
  });

  return {
    totalSongs: database.totalSongs,
    used: usedCount,
    remaining: database.totalSongs - usedCount,
    genres,
    yearRanges,
    version: database.version
  };
}

/**
 * Search songs by artist or title
 * @param {string} query - Search query
 * @returns {Array} Array of matching songs
 */
function searchSongs(query) {
  if (!database) {
    loadDatabase();
  }

  const lowerQuery = query.toLowerCase();

  return database.songs.filter(song =>
    song.artist.toLowerCase().includes(lowerQuery) ||
    song.title.toLowerCase().includes(lowerQuery) ||
    song.artistVariations.some(v => v.toLowerCase().includes(lowerQuery)) ||
    song.titleVariations.some(v => v.toLowerCase().includes(lowerQuery))
  );
}

module.exports = {
  loadDatabase,
  getRandomSong,  // Keep for backwards compatibility (deprecated)
  getUnusedSong,
  markSongAsUsed,
  getSongById,
  getAllSongs,
  getStats,
  searchSongs
};
