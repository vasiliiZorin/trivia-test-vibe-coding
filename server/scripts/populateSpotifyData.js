/**
 * Populate songsDatabase.json with Spotify track IDs and preview URLs
 * Run this script to fetch Spotify data for all 100 songs
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '..', '.env') });
const fs = require('fs');
const path = require('path');
const spotifyService = require('../services/spotifyService');

const DB_PATH = path.join(__dirname, '..', 'songsDatabase.json');

async function populateSpotifyData() {
  console.log('🎵 Populating Spotify data for songs database...\n');

  // Load current database
  let database;
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    database = JSON.parse(data);
  } catch (error) {
    console.error('❌ Failed to load database:', error.message);
    process.exit(1);
  }

  console.log(`📊 Found ${database.songs.length} songs in database\n`);

  let successCount = 0;
  let failCount = 0;
  const failed = [];

  // Process each song
  for (let i = 0; i < database.songs.length; i++) {
    const song = database.songs[i];
    console.log(`[${i + 1}/${database.songs.length}] Processing: ${song.artist} - ${song.title}`);

    try {
      // Search for track on Spotify
      const spotifyData = await spotifyService.searchTrack(song.artist, song.title);

      if (spotifyData && spotifyData.spotifyPreviewUrl) {
        // Update song with Spotify data
        song.spotifyTrackId = spotifyData.spotifyTrackId;
        song.spotifyPreviewUrl = spotifyData.spotifyPreviewUrl;
        song.duration = spotifyData.duration;

        // Remove old audioFiles field if it exists
        if (song.audioFiles) {
          delete song.audioFiles;
        }

        console.log(`  ✅ Found preview: ${spotifyData.spotifyPreviewUrl.substring(0, 50)}...`);
        successCount++;
      } else {
        console.log(`  ⚠️  No preview available`);
        failCount++;
        failed.push(`${song.artist} - ${song.title}`);
      }

      // Rate limiting - wait 100ms between requests
      await new Promise(resolve => setTimeout(resolve, 100));

    } catch (error) {
      console.log(`  ❌ Error: ${error.message}`);
      failCount++;
      failed.push(`${song.artist} - ${song.title}`);
    }
  }

  // Update database metadata
  database.version = '2.0.0';
  database.lastUpdated = new Date().toISOString().split('T')[0];
  database.dataSource = 'Spotify Web API';

  // Save updated database
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(database, null, 2));
    console.log(`\n✅ Database updated successfully!`);
  } catch (error) {
    console.error('\n❌ Failed to save database:', error.message);
    process.exit(1);
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 Summary:');
  console.log('='.repeat(60));
  console.log(`✅ Successfully populated: ${successCount} songs`);
  console.log(`⚠️  Failed/No preview: ${failCount} songs`);
  console.log(`📈 Success rate: ${Math.round((successCount / database.songs.length) * 100)}%`);

  if (failed.length > 0) {
    console.log('\n⚠️  Songs without previews:');
    failed.forEach(song => console.log(`   - ${song}`));
  }

  console.log('\n✨ Done! Database saved to:', DB_PATH);
}

// Run the script
populateSpotifyData().catch(error => {
  console.error('\n❌ Fatal error:', error);
  process.exit(1);
});
