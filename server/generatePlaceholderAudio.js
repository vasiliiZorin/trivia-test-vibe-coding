const fs = require('fs');
const path = require('path');

/**
 * Generate placeholder audio files for music recognition game
 * These are minimal MP3 files that will play silence
 * Replace with real MIDI-to-MP3 files for production
 */

// Minimal valid MP3 file (silence) - Base64 encoded
const SILENT_MP3_BASE64 =
  'SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAADhAC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAAA4T/jC5OAAAAAAD/+xDEAAPAAAGkAAAAIAAANIAAAARMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';

const SILENT_MP3_BUFFER = Buffer.from(SILENT_MP3_BASE64, 'base64');

function createDirectoryStructure() {
  const baseDir = path.join(__dirname, '..', 'public', 'audio', 'midi');

  console.log('Creating directory structure...');

  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
  }

  return baseDir;
}

function generatePlaceholderFiles() {
  const baseDir = createDirectoryStructure();
  const hintLevels = [3, 5, 10, 15, 20];
  let filesCreated = 0;

  console.log('Generating placeholder audio files for 100 songs...\n');

  // Generate files for songs 1-100
  for (let songNum = 1; songNum <= 100; songNum++) {
    const songId = `song-${String(songNum).padStart(3, '0')}`;
    const songDir = path.join(baseDir, songId);

    // Create song directory
    if (!fs.existsSync(songDir)) {
      fs.mkdirSync(songDir, { recursive: true });
    }

    // Generate audio files for each hint level
    for (const notes of hintLevels) {
      const filename = `${notes}-notes.mp3`;
      const filepath = path.join(songDir, filename);

      // Write the silent MP3 file
      fs.writeFileSync(filepath, SILENT_MP3_BUFFER);
      filesCreated++;
    }

    // Progress indicator
    if (songNum % 10 === 0) {
      console.log(`✓ Generated files for songs 1-${songNum} (${filesCreated} files created)`);
    }
  }

  console.log(`\n✅ Complete! Generated ${filesCreated} placeholder audio files`);
  console.log(`📁 Location: ${baseDir}`);
  console.log('\n📝 Next Steps:');
  console.log('   1. These are silent placeholder files for development/testing');
  console.log('   2. Replace with real audio files for production:');
  console.log('      - Create MIDI files of popular songs (3, 5, 10, 15, 20 notes)');
  console.log('      - Convert MIDI to MP3 using tools like FluidSynth + LAME');
  console.log('      - Place in the same directory structure');
  console.log('\n💡 Alternative: Use Spotify Preview API or other streaming services');
}

// Run the generator
try {
  generatePlaceholderFiles();
} catch (error) {
  console.error('❌ Error generating files:', error);
  process.exit(1);
}
