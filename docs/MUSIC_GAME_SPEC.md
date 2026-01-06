# Music Recognition Game - Technical Specification

## Executive Summary

A music recognition game where players identify pop songs (2010-2025) by listening to progressively longer audio clips (2, 4, 8, 15, 30 seconds) from **Spotify Preview API**. Players type artist/band and song title with fuzzy matching for typos. Scoring rewards both accuracy (artist + title correct) and efficiency (shorter clips = higher scores). Each game round consists of 10 randomly selected songs from a 100-song database.

## User Requirements (Confirmed)

- **Audio Source**: Spotify Preview API (30-second legal preview clips)
- **Round Structure**: 10 songs per round, randomly selected from 100-song database
- **Clip Progression**: 2s → 4s → 8s → 15s → 30s (progressively longer clips)
- **Scoring System**: Points based on answer quality and clip duration
- **Fuzzy Matching**: Very lenient (70%+ similarity)
- **Answer Format**: Separate scoring for artist and title (partial credit)

---

## Game Flow

```
Load Song → Play 2 Seconds (can replay unlimited)
                 ↓
         Player Types Artist + Title
                 ↓
           Submit Answer
                 ↓
         ┌───────┴────────┐
         ↓                ↓
    Both Correct    Wrong/Partial
         ↓                ↓
   Calculate Score  Show Feedback + 3 Buttons:
   Show Feedback    - Try Again (replay current)
         ↓          - Play 4s/8s/15s/30s (longer clip)
   Next Song        - Give Up (reveal answer, 0 points)
```

**Clip Progression:**
- Start: 2 seconds (auto-play from Spotify preview)
- Player can replay current clip **unlimited times**
- Player clicks **dynamic button** → unlock longer clip:
  - At 2s: "Play 4 Seconds" button
  - At 4s: "Play 8 Seconds" button
  - At 8s: "Play 15 Seconds" button (+ year hint shown)
  - At 15s: "Play 30 Seconds" button (+ genre hint shown)
  - At 30s: Only "Give Up" available (full preview played)
- Wrong answer does NOT automatically unlock next clip
- Correct answer at any level → Calculate score → Show feedback and "Next Song" button

**Scoring System:**

| Clip Duration | Both Correct | Artist Only | Title Only |
|---------------|--------------|-------------|------------|
| 2 seconds     | 100 points   | 50 points   | 50 points  |
| 4 seconds     | 80 points    | 40 points   | 40 points  |
| 8 seconds     | 60 points    | 30 points   | 30 points  |
| 15 seconds    | 40 points    | 20 points   | 20 points  |
| 30 seconds    | 20 points    | 10 points   | 10 points  |
| Give Up       | 0 points     | 0 points    | 0 points   |

**Score Display:**
- Song counter shown (e.g., "Song 3 of 10")
- Running total score shown at top of screen
- Individual song score shown in feedback
- Final score after 10 songs (max: 1,000 points per round)

**Round Completion:**
- After song 10, show final score summary
- Option to start new round (new random 10 songs from 100-song pool)
- Option to return to category selection

---

## Technical Architecture

### Integration Approach

**Recommended: New Category in Existing System**
- Add `musicrecognition` to existing categories
- Detect category and render different UI
- Reuse existing: LoadingSpinner, Settings, error handling
- New components: MusicPlayer, TextAnswerInput, HintProgress

### System Diagram

```
Frontend (React)
├── App.js (detect music category)
├── useMusicGame.js (hook, mirrors useTriviaGame.js)
├── Components/
│   ├── MusicPlayer/ (Spotify preview playback + time limits)
│   ├── TextAnswerInput/ (artist + title fields)
│   ├── HintProgressIndicator/ (2s/4s/8s/15s/30s visual)
│   └── MusicFeedback/ (correct/partial/wrong feedback)
└── services/musicService.js (API calls)

Backend (Express)
├── routes/music.js (new)
│   ├── POST /api/music/question
│   └── POST /api/music/validate
├── services/musicService.js (game logic + scoring)
├── services/musicDatabase.js (song data management)
├── services/spotifyService.js (Spotify API integration)
└── utils/levenshteinDistance.js (fuzzy matching)

External APIs
└── Spotify Web API (preview URLs for tracks)

Data Layer
└── server/songsDatabase.json (100 songs with Spotify track IDs)
```

---

## Database Schema

### songsDatabase.json

```json
{
  "totalSongs": 100,
  "version": "2.0.0",
  "lastUpdated": "2026-01-05",
  "dataSource": "Spotify Web API",
  "songs": [
    {
      "id": "song-001",
      "spotifyTrackId": "0V3wPSX9ygBnCm8psDIegu",
      "spotifyPreviewUrl": "https://p.scdn.co/mp3-preview/...",
      "artist": "Taylor Swift",
      "title": "Anti-Hero",
      "year": 2022,
      "album": "Midnights",
      "genre": "Pop",
      "duration": 30,
      "artistVariations": ["Taylor Swift", "T Swift", "T. Swift", "Swift"],
      "titleVariations": ["Anti-Hero", "Anti Hero", "Antihero"]
    }
    // ... 99 more songs
  ]
}
```

**Key Fields:**
- `spotifyTrackId`: Spotify's unique track identifier
- `spotifyPreviewUrl`: Direct URL to 30-second preview (from Spotify API)
- `duration`: Preview clip duration in seconds (always 30 for Spotify)
- `artistVariations`: Accepted name variations for fuzzy matching
- `titleVariations`: Accepted title variations for fuzzy matching

**Note:**
- No local audio files needed - all audio streamed from Spotify
- Songs are randomly selected for each 10-song round
- Songs can repeat across different rounds but not within the same round
- Preview URLs may expire and need periodic refresh from Spotify API

---

## API Endpoints

### POST /api/music/question
Fetch random song from 100-song database for current round (10 songs per round)

**Request:**
```json
{
  "category": "musicrecognition",
  "roundSongs": ["song-001", "song-023", ...]  // Optional: songs already used this round
  "songNumber": 3  // Optional: current song number (1-10)
}
```

**Response:**
```json
{
  "questionId": "song-042",
  "songNumber": 3,
  "totalSongs": 10,
  "spotifyPreviewUrl": "https://p.scdn.co/mp3-preview/abc123...",
  "clipDurations": [2, 4, 8, 15, 30],
  "year": 2019,
  "genre": "Pop"
}
```

**Note:** Frontend will play the same Spotify preview URL but limit playback duration to 2s, 4s, 8s, 15s, or 30s based on current clip level.

### POST /api/music/validate
Validate player's answer with fuzzy matching and calculate score

**Request:**
```json
{
  "questionId": "song-042",
  "artistGuess": "Billie Ellish",
  "titleGuess": "Bad Guy",
  "clipDuration": 2
}
```

**Response (Both Correct):**
```json
{
  "result": "both_correct",
  "artistCorrect": true,
  "titleCorrect": true,
  "correctArtist": "Billie Eilish",
  "correctTitle": "Bad Guy",
  "artistSimilarity": 0.92,
  "titleSimilarity": 1.0,
  "points": 100,
  "clipDuration": 2,
  "message": "Perfect! Both artist and title are correct!"
}
```

**Response (Partial):**
```json
{
  "result": "partial",
  "artistCorrect": false,
  "titleCorrect": true,
  "correctArtist": "Billie Eilish",
  "correctTitle": "Bad Guy",
  "points": 30,
  "clipDuration": 8,
  "message": "Song title is correct! Artist incorrect."
}
```

**Response (Wrong):**
```json
{
  "result": "incorrect",
  "artistCorrect": false,
  "titleCorrect": false,
  "correctArtist": "Billie Eilish",
  "correctTitle": "Bad Guy",
  "points": 0,
  "clipDuration": 4,
  "nextClipDuration": 8,
  "message": "Not quite! Try again or play the next clip."
}
```

---

## Fuzzy String Matching

### Levenshtein Distance Algorithm

**File:** `/server/utils/levenshteinDistance.js`

**Core Logic:**
```javascript
function calculateSimilarity(str1, str2) {
  const distance = levenshteinDistance(str1, str2);
  const maxLength = Math.max(str1.length, str2.length);
  return 1 - (distance / maxLength);
}

function normalizeString(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, '')      // Remove punctuation
    .replace(/\s+/g, ' ')         // Normalize whitespace
    .replace(/\bfeat\b|\bft\b/g, '') // Remove "feat"
    .replace(/\band\b/g, '&')     // Normalize "and"
    .trim();
}

function isMatch(guess, correct, threshold = 0.7) {
  const normalizedGuess = normalizeString(guess);
  const normalizedCorrect = normalizeString(correct);
  const similarity = calculateSimilarity(normalizedGuess, normalizedCorrect);
  return similarity >= threshold;
}
```

**Matching Examples:**

| Input | Canonical | Match? | Similarity |
|-------|-----------|--------|------------|
| "Tylor Swift" | "Taylor Swift" | ✓ | 85% |
| "Ed Sheeran" | "Ed Sheeran" | ✓ | 100% |
| "Billie Ellish" | "Billie Eilish" | ✓ | 92% |
| "Anti Hero" | "Anti-Hero" | ✓ | 100% (normalized) |
| "Shape Of You" | "Shape of You" | ✓ | 100% (case-insensitive) |
| "John Smith" | "Taylor Swift" | ✗ | 27% |

**Validation Logic:**
1. Check guess against canonical name
2. Check guess against all variations in database
3. Use highest similarity score
4. Accept if ≥70%

---

## Audio Implementation

### HTML5 Audio API (No External Libraries)

**AudioManager Class:**
```javascript
class AudioManager {
  constructor() {
    this.audioCache = new Map();
    this.currentAudio = null;
  }

  async preload(audioFiles) {
    // Load all 5 hint files
    const promises = Object.entries(audioFiles).map(([level, url]) => {
      return new Promise((resolve, reject) => {
        const audio = new Audio(url);
        audio.preload = 'auto';
        audio.onloadeddata = () => {
          this.audioCache.set(level, audio);
          resolve();
        };
        audio.onerror = reject;
      });
    });
    await Promise.all(promises);
  }

  play(hintLevel) {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }
    this.currentAudio = this.audioCache.get(`${hintLevel}notes`);
    if (this.currentAudio) {
      this.currentAudio.play();
    }
  }
}
```

### Audio File Structure

```
/public/audio/midi/
├── song-001/
│   ├── 3-notes.mp3  (~50KB)
│   ├── 5-notes.mp3  (~80KB)
│   ├── 10-notes.mp3 (~150KB)
│   ├── 15-notes.mp3 (~220KB)
│   └── 20-notes.mp3 (~300KB)
├── song-002/
│   └── ...
└── song-100/
    └── ...

Total: 500 files, ~80MB
```

---

## Component Specifications

### 1. MusicPlayer Component

**Location:** `/src/components/MusicPlayer/MusicPlayer.js`

**Props:**
```javascript
{
  audioFiles: Object,       // All 5 MIDI file paths
  currentHintLevel: Number, // 3, 5, 10, 15, or 20
  unlockedHints: Array,     // [3, 5, 10]
  onHintChange: Function    // Switch between unlocked hints
}
```

**Features:**
- Play/pause/replay controls (unlimited replays)
- **Dynamic hint button** with text "Play 5 Notes", "Play 10 Notes", etc.
- Visual waveform (optional)
- Hint level tabs (3/5/10/15/20) - only unlocked levels clickable
- Auto-play on hint unlock
- Preloading next hint
- Score display (current song + total)

### 2. TextAnswerInput Component

**Location:** `/src/components/TextAnswerInput/TextAnswerInput.js`

**Props:**
```javascript
{
  onSubmit: Function,
  disabled: Boolean,
  previousGuess: Object // { artist, title }
}
```

**Features:**
- Two input fields: "Artist/Band" and "Song Title"
- Submit button (enabled when ≥1 field has content)
- Enter key submits
- Clear validation feedback
- Max 100 characters per field

### 3. HintProgressIndicator Component

**Location:** `/src/components/HintProgressIndicator/HintProgressIndicator.js`

**Visual:**
```
┌─────────────────────────────────┐
│  Hints Progress                 │
│  ● ● ○ ○ ○                      │
│  3  5  10  15  20  notes        │
└─────────────────────────────────┘
```

● = Unlocked/Current
○ = Locked

### 4. MusicFeedback Component

**Location:** `/src/components/MusicFeedback/MusicFeedback.js`

**Feedback Types:**

**Both Correct:**
```
┌────────────────────────────────────┐
│  ✓ Artist: Taylor Swift            │
│  ✓ Title: Anti-Hero                │
│                                    │
│  Perfect! Both correct!            │
│  +100 points (3 notes)             │
│                                    │
│  Total Score: 1,250 points         │
│                                    │
│  [Next Song]                       │
└────────────────────────────────────┘
```

**Partial:**
```
┌────────────────────────────────────────┐
│  ✓ Artist: Ed Sheeran                  │
│  ✗ Title: Thinking Out Loud            │
│                                        │
│  Artist correct! (+40 points)          │
│  Title incorrect. Keep trying!         │
│                                        │
│  Total Score: 1,290 points             │
│                                        │
│  [Try Again] [Play 10 Notes] [Give Up]│
└────────────────────────────────────────┘
```

**Wrong:**
```
┌────────────────────────────────────────┐
│  ✗ Artist: Wrong Name                  │
│  ✗ Title: Wrong Title                  │
│                                        │
│  Not quite! Try the next hint.        │
│                                        │
│  Total Score: 1,290 points             │
│                                        │
│  [Try Again] [Play 10 Notes] [Give Up]│
└────────────────────────────────────────┘
```

**Buttons Explained:**
- **Try Again**: Clears input, replays current hint level (same potential points)
- **Play X Notes**: Unlocks next hint level, reduces potential points
- **Give Up**: Reveals correct answer, awards 0 points, shows "Next Song" button

### 5. RoundComplete Component

**Location:** `/src/components/RoundComplete/RoundComplete.js`

**Visual:**
```
┌────────────────────────────────────┐
│  Round Complete!                   │
│                                    │
│  Final Score: 720 / 1,000          │
│  (72%)                             │
│                                    │
│  Songs Correct: 7 / 10             │
│  Perfect Scores: 3                 │
│                                    │
│  [Play New Round] [Change Category]│
└────────────────────────────────────┘
```

**Props:**
```javascript
{
  finalScore: Number,
  songsCompleted: Number,
  perfectScores: Number,
  onNewRound: Function,
  onChangeCategory: Function
}
```

---

## Spotify API Integration

### Song Selection (100 Total)

**Criteria:**
- Billboard Hot 100 top 10 hits (2010-2025)
- Must have Spotify preview available (30-second clips)
- Recognizable from first few seconds
- Pop-focused (60%), Hip-Hop/R&B (20%), Rock (10%), Electronic (10%)
- Year distribution: 2010-2015 (25), 2016-2020 (40), 2021-2025 (35)

**Example Song List:**
1. Taylor Swift - Anti-Hero (2022)
2. Ed Sheeran - Shape of You (2017)
3. Billie Eilish - Bad Guy (2019)
4. The Weeknd - Blinding Lights (2020)
5. Dua Lipa - Levitating (2020)
... (95 more)

### Spotify API Setup

**Step 1: Create Spotify Developer Account**
1. Go to https://developer.spotify.com/dashboard
2. Log in with Spotify account (create one if needed - free)
3. Click "Create an App"
4. Fill in app details:
   - App Name: "Music Recognition Game"
   - App Description: "Educational music trivia game"
   - Redirect URI: `http://localhost:3001/callback` (for development)
5. Accept terms and create app
6. Copy **Client ID** and **Client Secret**

**Step 2: Configure Environment Variables**
```bash
# Add to .env file
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
```

**Step 3: Fetch Track Data**
Use Spotify Web API to get track IDs and preview URLs:
```javascript
// Example: Search for track
GET https://api.spotify.com/v1/search?q=Anti-Hero%20Taylor%20Swift&type=track

// Response includes:
{
  "tracks": {
    "items": [{
      "id": "0V3wPSX9ygBnCm8psDIegu",
      "name": "Anti-Hero",
      "artists": [{"name": "Taylor Swift"}],
      "preview_url": "https://p.scdn.co/mp3-preview/...",
      "album": {...},
      "duration_ms": 200690
    }]
  }
}
```

**Step 4: Populate Database**
Run script to fetch Spotify data for all 100 songs and update `songsDatabase.json`:
```bash
node server/scripts/populateSpotifyData.js
```

**Important Notes:**
- ✅ Preview URLs are legal and free to use
- ⚠️ Preview URLs may expire - refresh periodically
- ✅ No audio file storage needed
- ✅ Always uses highest quality from Spotify CDN
- ⚠️ Requires internet connection to play

---

## Implementation Plan

### Phase 1: Backend Foundation (Week 1)

**Tasks:**
1. Create `server/songsDatabase.json` structure
2. Implement `server/services/musicDatabase.js` (mirrors questionDatabase.js)
3. Implement `server/services/musicService.js` (mirrors claudeService.js)
4. Create `server/utils/levenshteinDistance.js`
5. Add `server/routes/music.js`
6. Update `server/server.js` to mount music routes
7. Write unit tests

**Critical Files:**
- `/server/songsDatabase.json` - 100 songs metadata
- `/server/services/musicService.js` - Core logic
- `/server/utils/levenshteinDistance.js` - Fuzzy matching
- `/server/routes/music.js` - API endpoints

### Phase 2: MIDI Preparation (Week 2)

**Tasks:**
1. Research and select 100 songs (Billboard charts)
2. Acquire/create MIDI files for each song
3. Edit MIDIs to create 5 progressive versions
4. Convert MIDI to MP3 (batch process)
5. Organize files in `/public/audio/midi/`
6. Update database with file paths
7. Quality check all 500 files

**Deliverable:**
- 500 MP3 files (~80MB total)
- Organized directory structure
- Verified audio quality

### Phase 3: Frontend Core (Week 3)

**Tasks:**
1. Create `src/hooks/useMusicGame.js` (tracks 10-song rounds, song counter)
2. Create `src/services/musicService.js`
3. Build `TextAnswerInput` component
4. Build `HintProgressIndicator` component
5. Build `MusicFeedback` component
6. Build `RoundComplete` component (final score after 10 songs)
7. Add category detection in `App.js`
8. Write React component tests

**Critical Files:**
- `/src/hooks/useMusicGame.js` - Game state (tracks 10-song round, song counter, score)
- `/src/components/TextAnswerInput/TextAnswerInput.js`
- `/src/components/HintProgressIndicator/HintProgressIndicator.js`
- `/src/components/MusicFeedback/MusicFeedback.js`
- `/src/components/RoundComplete/RoundComplete.js` - Final score summary after 10 songs

### Phase 4: Audio Integration (Week 4)

**Tasks:**
1. Create AudioManager class
2. Build `MusicPlayer` component
3. Implement preloading logic
4. Add play/pause/replay controls
5. Test on Chrome, Firefox, Safari
6. Optimize loading performance
7. Add error handling

**Critical File:**
- `/src/components/MusicPlayer/MusicPlayer.js` - Audio playback

### Phase 5: Integration & Testing (Week 5)

**Tasks:**
1. Integrate music mode with existing app
2. Add `musicrecognition` to categories
3. Complete manual testing checklist
4. Fix bugs from testing
5. Mobile responsive testing
6. Accessibility review (ARIA labels)
7. Performance optimization

### Phase 6: Polish & Deploy (Week 6)

**Tasks:**
1. Add loading states and animations
2. User documentation
3. Deploy backend changes
4. Upload audio files to CDN/static hosting
5. Production testing
6. Monitor error logs
7. Gather user feedback

---

## Testing Checklist

### Audio Playback
- [ ] 3-note snippet plays automatically on load
- [ ] Play/pause controls work
- [ ] Replay restarts from beginning
- [ ] Switching hints works smoothly
- [ ] No audio delay or lag
- [ ] Volume consistent across files

### Input Validation
- [ ] Artist field accepts text
- [ ] Title field accepts text
- [ ] Submit disabled when both empty
- [ ] Enter key submits
- [ ] Special characters handled
- [ ] Long input handled (100+ chars)

### Fuzzy Matching
- [ ] Exact matches accepted
- [ ] Typos 70%+ accepted
- [ ] Variations accepted
- [ ] Case-insensitive
- [ ] Punctuation ignored

### Game Flow
- [ ] Song counter displays correctly (e.g., "Song 3 of 10")
- [ ] Correct answer shows success with score and "Next Song" button
- [ ] Partial correct shows partial score and 3 buttons
- [ ] Wrong shows 3 buttons: Try Again, Play X Notes, Give Up
- [ ] Dynamic button text shows next hint level (e.g., "Play 10 Notes")
- [ ] "Try Again" keeps current hint level and potential score
- [ ] "Play X Notes" unlocks next hint, reduces potential score
- [ ] "Give Up" reveals correct answer, awards 0 points
- [ ] Player can replay current audio unlimited times
- [ ] Score displayed: individual song + running total
- [ ] Final score shown after 10 songs
- [ ] Round ends after 10 songs with final score display
- [ ] Songs don't repeat within the same 10-song round
- [ ] New round can have songs from previous rounds (random selection)

### Scoring
- [ ] 3 notes both correct = 100 points
- [ ] 5 notes both correct = 80 points
- [ ] 10 notes both correct = 60 points
- [ ] 15 notes both correct = 40 points
- [ ] 20 notes both correct = 20 points
- [ ] Partial correct = 50% of full points
- [ ] Give up = 0 points
- [ ] Running total updates correctly
- [ ] Max possible score per round: 1,000 (10 songs × 100 points)

### Edge Cases
- [ ] Network error handling
- [ ] Audio file fails to load
- [ ] Empty string submission
- [ ] XSS attempt in inputs
- [ ] Rapid clicking submit
- [ ] Navigating away mid-game

---

## Critical Files Summary

### Backend (6 files)
1. `/server/songsDatabase.json` - Song metadata (100 songs)
2. `/server/services/musicDatabase.js` - Database management
3. `/server/services/musicService.js` - Core game logic
4. `/server/utils/levenshteinDistance.js` - Fuzzy matching
5. `/server/routes/music.js` - API endpoints
6. `/server/server.js` - Mount music routes

### Frontend (7 files)
1. `/src/hooks/useMusicGame.js` - Game state hook (10-song rounds)
2. `/src/services/musicService.js` - API calls
3. `/src/components/MusicPlayer/MusicPlayer.js` - Audio player
4. `/src/components/TextAnswerInput/TextAnswerInput.js` - Input form
5. `/src/components/HintProgressIndicator/HintProgressIndicator.js` - Progress UI
6. `/src/components/MusicFeedback/MusicFeedback.js` - Feedback display
7. `/src/components/RoundComplete/RoundComplete.js` - Round end summary

### Data (500 audio files)
- `/public/audio/midi/song-001/` through `/public/audio/midi/song-100/`
- Each folder: 5 MP3 files (3, 5, 10, 15, 20 notes)

---

## Dependencies

### Backend (No New Dependencies)
- Existing Express stack sufficient
- Levenshtein distance: Pure JavaScript implementation

### Frontend (No New Dependencies)
- HTML5 Audio API (native browser feature)
- React hooks (existing)

### Development Tools
```bash
# MIDI to audio conversion
brew install fluidsynth lame  # macOS
sudo apt-get install fluidsynth lame  # Linux
```

---

## Performance Considerations

### File Size Optimization
- Target: ~800KB per song (5 files)
- Total: ~80MB for all 100 songs
- Use MP3 VBR quality 2
- Mono audio (not stereo)
- Serve from CDN with gzip

### Loading Strategy
- Only preload 3-note initially (~50KB)
- Lazy load additional hints on-demand
- Browser caching headers
- HTTP/2 parallel loading

### Response Time Targets
- API response: <200ms
- Audio preload: <500ms
- Page load: <2s

---

## Open Questions

1. **Copyright**: Legal clearance for 100 MIDI files of copyrighted songs?
2. **Budget**: Budget for purchasing MIDI files or hiring musician?
3. **Timeline**: Is 6-week timeline acceptable?
4. **Hosting**: Where to host 80MB audio? CDN budget?
5. **Scope**: Start with 100 songs or MVP with 25?

---

## Success Metrics

**Technical:**
- API response: <200ms (p95)
- Audio load: <500ms
- Error rate: <1%

**Engagement:**
- Average hints used: 2.5-3.5 per song
- Round completion rate: >80% (finish all 10 songs)
- Songs per session: 10 (one complete round)
- Average score per round: 600-700 points (out of 1,000)

**User Satisfaction:**
- Easy to use: >4/5
- Fun: >4/5
- Fuzzy matching fair: >4/5
- Scoring feels fair: >4/5
