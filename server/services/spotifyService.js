/**
 * Spotify Web API Integration
 * Handles authentication and track data fetching
 */

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';
const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';

let accessToken = null;
let tokenExpiry = null;

/**
 * Get Spotify access token using Client Credentials flow
 * @returns {Promise<string>} Access token
 */
async function getAccessToken() {
  // Return cached token if still valid
  if (accessToken && tokenExpiry && Date.now() < tokenExpiry) {
    return accessToken;
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Spotify credentials not configured. Please set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env');
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  try {
    const response = await fetch(SPOTIFY_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'grant_type=client_credentials'
    });

    if (!response.ok) {
      throw new Error(`Spotify auth failed: ${response.status}`);
    }

    const data = await response.json();
    accessToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // Refresh 1 min early

    return accessToken;
  } catch (error) {
    console.error('Failed to get Spotify access token:', error);
    throw error;
  }
}

/**
 * Search for a track on Spotify
 * @param {string} artist - Artist name
 * @param {string} title - Track title
 * @returns {Promise<Object|null>} Track data or null if not found
 */
async function searchTrack(artist, title) {
  const token = await getAccessToken();
  const query = encodeURIComponent(`${title} ${artist}`);

  try {
    const response = await fetch(`${SPOTIFY_API_BASE}/search?q=${query}&type=track&limit=5`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Spotify search failed: ${response.status}`);
    }

    const data = await response.json();

    if (!data.tracks || !data.tracks.items || data.tracks.items.length === 0) {
      console.warn(`No Spotify results for: ${artist} - ${title}`);
      return null;
    }

    // Find best match (exact or closest)
    const exactMatch = data.tracks.items.find(track => {
      const trackArtist = track.artists[0].name.toLowerCase();
      const trackTitle = track.name.toLowerCase();
      return trackArtist.includes(artist.toLowerCase()) &&
             trackTitle.includes(title.toLowerCase());
    });

    const track = exactMatch || data.tracks.items[0];

    return {
      spotifyTrackId: track.id,
      spotifyPreviewUrl: track.preview_url,
      artist: track.artists[0].name,
      title: track.name,
      album: track.album.name,
      duration: 30, // Preview is always 30 seconds
      albumArt: track.album.images[0]?.url
    };
  } catch (error) {
    console.error(`Error searching for ${artist} - ${title}:`, error);
    return null;
  }
}

/**
 * Get track by Spotify ID
 * @param {string} trackId - Spotify track ID
 * @returns {Promise<Object|null>} Track data
 */
async function getTrackById(trackId) {
  const token = await getAccessToken();

  try {
    const response = await fetch(`${SPOTIFY_API_BASE}/tracks/${trackId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to get track: ${response.status}`);
    }

    const track = await response.json();

    return {
      spotifyTrackId: track.id,
      spotifyPreviewUrl: track.preview_url,
      artist: track.artists[0].name,
      title: track.name,
      album: track.album.name,
      duration: 30
    };
  } catch (error) {
    console.error(`Error getting track ${trackId}:`, error);
    return null;
  }
}

module.exports = {
  getAccessToken,
  searchTrack,
  getTrackById
};
