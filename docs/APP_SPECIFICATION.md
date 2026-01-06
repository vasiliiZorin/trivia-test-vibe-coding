# Trivia Challenge - Complete Application Specification

**Version:** 2.0.0
**Last Updated:** 2026-01-06
**Author:** Technical Specification Document

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [System Architecture](#system-architecture)
3. [Question Types](#question-types)
   - [Text Questions (Multiple Choice)](#text-questions-multiple-choice)
   - [Music Questions (Audio Recognition)](#music-questions-audio-recognition)
4. [Category System](#category-system)
5. [Shared Components & Infrastructure](#shared-components--infrastructure)
6. [API Endpoints](#api-endpoints)
7. [Database Schemas](#database-schemas)
8. [Security & Performance](#security--performance)
9. [Deployment Guide](#deployment-guide)
10. [Testing Requirements](#testing-requirements)

---

## Executive Summary

### Application Overview

Trivia Challenge is a modern, full-stack web application featuring multiple trivia categories with two question types:

1. **Text Questions**: Multiple-choice questions with 4 answer options
2. **Music Questions**: Song recognition with progressive audio clips (2s → 30s)

### Key Features

- **Unified Trivia Game**: All categories work the same way - continuous question flow
- **Instant Start**: App opens directly to General Knowledge question (no loading screen)
- **Two Question Types**: Text-based multiple choice and audio-based music recognition
- **Category System**: 7 total categories (6 text-based + 1 music-based)
- **Smart Question Management**: Database-driven questions with usage tracking
- **Background Preloading**: All categories preloaded on app start for instant switching
- **Settings-Based Navigation**: Category selection via persistent Settings button
- **Audio Playback**: Spotify Preview API integration with time-limited playback
- **Progressive Hints**: Unlock longer audio clips for more context
- **Fuzzy Matching**: Levenshtein distance algorithm for typo-tolerant answers
- **Responsive Design**: Mobile-first approach with gradient UI
- **Continuous Flow**: All categories work the same - answer, feedback, next question
- **Click-to-Continue**: Entire feedback area clickable for seamless progression

### User Experience Flow

**Initial Load:**
```
App Opens → General Knowledge Question → Start Playing Immediately
                        ↓
              [Settings Button Available]
                        ↓
              Click Settings → Category Grid
                        ↓
              Select Any Category → Instant Switch
```

**Key UX Decisions:**
- No category selection screen - users start playing immediately
- Settings button always visible (never blocked)
- Category switching is instant (preloaded questions)
- Feedback screen is fully clickable (no need to find "Next" button)
- All categories work the same way - continuous question flow
- No scoring system - focus on learning and fun

### Tech Stack

**Frontend:**
- React 19.2.3
- Custom Hooks (useTriviaGame, useMusicGame)
- Fetch API for HTTP requests
- HTML5 Audio API
- CSS3 with animations

**Backend:**
- Node.js with Express
- Pre-generated question database (JSON)
- Spotify Web API integration
- Levenshtein distance algorithm
- Security middleware (Helmet, CORS, Rate Limiting)

**External Services:**
- Spotify Preview API (30-second clips)

---

## System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  App.js (Main Container & Mode Router)              │  │
│  │  ├── CategorySelector                                │  │
│  │  ├── Trivia Mode Components                          │  │
│  │  └── Music Mode Components                           │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Custom Hooks                                         │  │
│  │  ├── useTriviaGame.js (state management)            │  │
│  │  └── useMusicGame.js (state management)             │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Services                                             │  │
│  │  ├── triviaService.js (API calls)                   │  │
│  │  └── musicService.js (API calls)                    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                             │
                    HTTP/HTTPS (Proxy)
                             │
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Express)                         │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Routes                                               │  │
│  │  ├── /api/trivia (question generation)              │  │
│  │  ├── /api/music (song validation)                   │  │
│  │  └── /api/health (health check)                     │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Services                                             │  │
│  │  ├── claudeService.js (question logic)              │  │
│  │  ├── musicService.js (validation & scoring)         │  │
│  │  ├── questionDatabase.js (DB management)            │  │
│  │  ├── musicDatabase.js (song management)             │  │
│  │  └── spotifyService.js (API integration)            │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Utilities                                            │  │
│  │  └── levenshteinDistance.js (fuzzy matching)        │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Data Stores (JSON)                                   │  │
│  │  ├── questionsDatabase.json (~3000 questions)       │  │
│  │  └── songsDatabase.json (100 songs)                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                             │
                      Spotify Web API
                             │
                    Preview URLs (30s clips)
```

### Directory Structure

```
trivia-app/
├── public/
│   ├── index.html                    # HTML template
│   └── favicon.ico                   # App icon
├── src/
│   ├── components/
│   │   ├── CategorySelector/         # Category selection UI
│   │   ├── TriviaQuestion/           # Trivia question display
│   │   ├── AnswerFeedback/           # Trivia answer feedback
│   │   ├── MusicPlayer/              # Audio player with time limits
│   │   ├── TextAnswerInput/          # Text input for music mode
│   │   ├── HintProgressIndicator/    # Clip duration progress
│   │   ├── MusicFeedback/            # Music answer feedback
│   │   ├── RoundComplete/            # Round completion screen
│   │   └── LoadingSpinner/           # Loading state
│   ├── hooks/
│   │   ├── useTriviaGame.js          # Trivia state management
│   │   └── useMusicGame.js           # Music state management
│   ├── services/
│   │   ├── triviaService.js          # Trivia API client
│   │   └── musicService.js           # Music API client
│   ├── constants/
│   │   └── categories.js             # Category definitions
│   ├── App.js                        # Main application component
│   ├── App.css                       # Global styles
│   └── index.js                      # React entry point
├── server/
│   ├── routes/
│   │   ├── trivia.js                 # Trivia endpoints
│   │   └── music.js                  # Music endpoints
│   ├── services/
│   │   ├── claudeService.js          # Question logic
│   │   ├── questionDatabase.js       # Question DB management
│   │   ├── musicService.js           # Music game logic
│   │   ├── musicDatabase.js          # Song DB management
│   │   └── spotifyService.js         # Spotify API client
│   ├── utils/
│   │   └── levenshteinDistance.js    # Fuzzy matching algorithm
│   ├── middleware/
│   │   └── errorHandler.js           # Global error handler
│   ├── scripts/
│   │   ├── generateQuestions.js      # Question generator
│   │   └── populateSpotifyData.js    # Spotify data fetcher
│   ├── questionsDatabase.json        # Question data store
│   ├── songsDatabase.json            # Song data store
│   ├── server.js                     # Express server
│   └── package.json                  # Backend dependencies
├── .env                              # Environment variables
├── .env.example                      # Env template
├── package.json                      # Frontend dependencies
└── README.md                         # User documentation
```

---

## Question Types

### Text Questions (Multiple Choice)

**Overview**

Text questions are multiple-choice questions where users select from 6 different categories and answer pre-generated questions. Questions are stored in a JSON database and served randomly, with usage tracking to prevent repetition.

### Categories

```javascript
CATEGORIES = [
  'popmusic',      // Pop Music 2010-2025
  'general',       // General Knowledge
  'gayhistory',    // Gay History
  'geography',     // Geography
  'cooking',       // Cooking
  'nature'         // Nature
]
```

### Game Flow

```
1. App Load
   ↓
2. General Knowledge Question Displayed (immediate)
   ├── Question text
   ├── 4 answer options (buttons)
   ├── Settings button (top-right)
   └── Question preloaded from database
   ↓
3. User Can Either:
   ├─→ Select Answer (continue playing)
   └─→ Click Settings → Category Dropdown Opens
       ↓
       Select Different Category
       ↓
       Question Changes Instantly
   ↓
4. User Selects Answer
   ↓
5. Answer Feedback Displayed (immediate)
   ├── Correct: ✓ Green highlight
   ├── Incorrect: ✗ Red highlight + show correct
   └── Explanation text
   ↓
6. User Clicks Anywhere on Feedback or "Next Question"
   ↓
7. Next Question Loads (same category)
   └── User can change category anytime via Settings
```

**Key Features:**
- **Immediate Start**: No category selection screen - question appears instantly
- **Default Category**: General Knowledge
- **Background Preloading**: All categories preload one question on app start
- **Instant Switching**: Category changes are immediate (no loading delay)
- **Persistent Settings**: Settings button always visible in top-right
- **Click-to-Continue**: Entire feedback area is clickable to advance

### Component Architecture

#### 1. useTriviaGame Hook

**File:** `src/hooks/useTriviaGame.js`

**Purpose:** Manages all trivia game state and logic

**State Variables:**
```javascript
{
  category: string,              // Current category
  question: Object,              // Current question data
  preloadedQuestions: Object,    // Category -> Question map
  selectedAnswer: string,        // User's selected answer
  showFeedback: boolean,         // Show/hide feedback
  loading: boolean,              // Loading state
  error: string,                 // Error message
  showSettings: boolean          // Settings panel state
}
```

**Methods:**
- `selectCategory(category)` - Switch to a new category
- `selectAnswer(answer)` - Mark answer as selected
- `revealAnswer()` - Show feedback
- `nextQuestion()` - Load next question in same category
- `changeCategory()` - Return to category selection
- `toggleSettings()` - Toggle settings menu
- `preloadNextQuestion(category)` - Background preloading

**Key Features:**
- **Instant Start**: Loads General Knowledge question immediately on mount
- **Smart Preloading**: Preloads one question per category on app load
- **Instant Navigation**: Uses preloaded questions for immediate category switching (0ms perceived delay)
- **Background Refresh**: Preloads next question after each usage
- **Auto-Reset**: Returns to unused questions after category exhaustion
- **Persistent Background**: Preloading continues even during active gameplay

**Initial Load Sequence:**
```javascript
useEffect(() => {
  const loadInitialData = async () => {
    // 1. Load first question for General Knowledge
    const initialQuestion = await fetchTriviaQuestion('general');
    setQuestion(initialQuestion);

    // 2. Preload one question for each category in background
    CATEGORIES.forEach(cat => {
      preloadNextQuestion(cat.value);
    });
  };

  loadInitialData();
}, []);
```

This ensures:
- User sees a question immediately (no waiting)
- All categories are ready for instant switching
- No loading spinners when changing categories

#### 2. TriviaQuestion Component

**File:** `src/components/TriviaQuestion/TriviaQuestion.js`

**Props:**
```javascript
{
  question: Object,              // Question data
  selectedAnswer: string,        // Currently selected answer
  onSelectAnswer: Function,      // Answer selection handler
  onRevealAnswer: Function       // Reveal feedback handler
}
```

**UI Elements:**
- Question text (h2)
- 4 option buttons (grid layout)
- Selected state (highlighted)
- Disabled state (after selection)

**Behavior:**
- Clicking an option selects it and immediately reveals the answer
- 100ms delay before revealing for smooth UX

#### 3. AnswerFeedback Component

**File:** `src/components/AnswerFeedback/AnswerFeedback.js`

**Props:**
```javascript
{
  question: Object,              // Question data
  selectedAnswer: string,        // User's answer
  onNextQuestion: Function,      // Next question handler
  onChangeCategory: Function     // Category change handler
}
```

**UI Elements:**
- Question text
- All 4 options with visual feedback:
  - Correct answer: Green with ✓
  - Incorrect selection: Red with ✗
  - Other options: Grayed out
- Feedback message:
  - "Correct!" or "Not quite!"
  - Explanation text
- Action button: "Next Question"

**Click Behavior:**
- Entire feedback area is clickable → triggers next question

### Question Database Structure

**File:** `server/questionsDatabase.json`

```json
{
  "version": "1.0.0",
  "lastUpdated": "2026-01-06",
  "totalQuestions": 3000,
  "categories": {
    "popmusic": {
      "label": "Pop Music 2010-2025",
      "questions": [
        {
          "id": "popmusic-001",
          "question": "Which artist released 'Blinding Lights' in 2020?",
          "options": [
            "The Weeknd",
            "Drake",
            "Post Malone",
            "Travis Scott"
          ],
          "correctAnswer": "The Weeknd",
          "explanation": "The Weeknd released 'Blinding Lights' in 2020, which became one of the most successful singles of all time.",
          "used": false
        }
      ]
    },
    "general": { ... },
    "gayhistory": { ... },
    "geography": { ... },
    "cooking": { ... },
    "nature": { ... }
  }
}
```

**Question Schema:**
- `id`: Unique identifier
- `question`: Question text
- `options`: Array of 4 possible answers
- `correctAnswer`: The correct answer (must match one option exactly)
- `explanation`: Educational explanation text
- `used`: Boolean flag for tracking usage

### Question Management System

**File:** `server/services/questionDatabase.js`

**Core Functions:**

1. **getUnusedQuestion(category)**
   - Returns random unused question from category
   - Auto-resets if all questions used
   - Returns null if category not found

2. **markQuestionAsUsed(questionId)**
   - Marks question as used
   - Persists to JSON file
   - Prevents immediate repetition

3. **getStats()**
   - Returns usage statistics per category
   - Shows total, used, and remaining counts

4. **resetAllQuestions()**
   - Marks all questions as unused
   - Useful for testing or database refresh

**Usage Pattern:**
```javascript
// 1. Get unused question
const question = getUnusedQuestion('popmusic');

// 2. Mark as used
markQuestionAsUsed(question.id);

// 3. Return to client (without id and used flag)
return {
  question: question.question,
  options: question.options,
  correctAnswer: question.correctAnswer,
  explanation: question.explanation
};
```

### Question Generation

**File:** `server/generateQuestions.js`

**Purpose:** Generates the initial question database

**Process:**
1. Uses Claude API to generate questions
2. Creates 500 questions per category
3. Ensures question quality and variety
4. Saves to `questionsDatabase.json`

**Usage:**
```bash
cd server
node generateQuestions.js
```

---

### Music Questions (Audio Recognition)

**Overview**

Music questions work just like text questions but use audio clips instead of text. Users listen to progressively longer audio clips (2s → 4s → 8s → 15s → 30s) from Spotify's preview API and type the artist name and song title. The game uses fuzzy matching to accept typos and variations.

**Game Mechanics:**
- Continuous question flow (same as text questions)
- Random selection from 100-song database
- Songs don't repeat until all have been used (usage tracking)
- No scoring - just correct/incorrect feedback
- Click feedback to continue to next song

**Clip Progression:**
- Start: 2 seconds (auto-play)
- User can replay current clip unlimited times
- User clicks button to unlock longer clips:
  - 2s → 4s → 8s → 15s → 30s
- Hints appear at longer clips:
  - 8s: Year hint shown
  - 15s: Genre hint shown
- No penalties for unlocking clips - just additional context

### Game Flow

```
1. User Opens App (General Knowledge question shown)
   ↓
2. User Clicks Settings → Selects "🎵 Music Recognition"
   ↓
3. Music Question Loads
   ├── 2-second clip auto-plays
   └── Show clip progress: ●○○○○ (2s 4s 8s 15s 30s)
   ↓
4. User Input
   ├── Text field: "Artist/Band"
   ├── Text field: "Song Title"
   └── Submit button (enabled if ≥1 field filled)
   ↓
5. Validation & Feedback
   ├── Both Correct → Show ✓✓ feedback
   ├── One Correct (Partial) → Show ✓✗ feedback
   └── Both Incorrect → Show ✗✗ feedback
   ↓
6. Feedback Options:
   ├── If Correct: Click feedback → Next song
   └── If Incorrect:
       ├── Try Again: Clear inputs, same clip
       ├── Play [Next Duration]: Unlock longer clip
       └── Give Up: Reveal answer, click to continue
   ↓
7. Next Song Loads (continuous flow)
   └── Repeat indefinitely
```

**Key Differences from Text Questions:**
- Audio playback instead of text
- Progressive clip unlocking (2s → 30s)
- Text input instead of multiple choice
- Fuzzy matching for answers
- Otherwise same flow: question → answer → feedback → next

**Navigation:**
- Settings button always visible
- Switch to any category anytime
- No progress tracking - continuous play

### Component Architecture

#### 1. useMusicGame Hook

**File:** `src/hooks/useMusicGame.js`

**Purpose:** Manages music question state (similar to useTriviaGame but with audio)

**State Variables:**
```javascript
{
  // Question state
  currentQuestion: Object,        // Current song data
  currentClipDuration: number,    // Current clip (2,4,8,15,30)
  unlockedClips: number[],        // Unlocked durations

  // Answer state
  artistGuess: string,            // User's artist input
  titleGuess: string,             // User's title input
  validationResult: Object,       // Validation response
  showFeedback: boolean,          // Show/hide feedback

  // UI state
  loading: boolean,               // Loading state
  error: string                   // Error message
}
```

**Methods:**
- `loadQuestion()` - Fetch next song from database
- `unlockNextClip()` - Unlock next clip duration
- `submitAnswer()` - Validate user's answer
- `giveUpSong()` - Reveal answer
- `tryAgain()` - Clear inputs, keep same clip
- `nextSong()` - Load next song
- `updateArtistGuess(value)` - Update artist input
- `updateTitleGuess(value)` - Update title input
- `switchClipDuration(duration)` - Switch to unlocked clip

**Key Similarities to useTriviaGame:**
- Loads questions on demand
- Shows feedback after answer
- Continues to next question
- No scoring or round tracking
- Same continuous flow pattern

#### 2. MusicPlayer Component

**File:** `src/components/MusicPlayer/MusicPlayer.js`

**Props:**
```javascript
{
  spotifyPreviewUrl: string,      // Spotify preview URL
  currentClipDuration: number,    // Current duration (2,4,8,15,30)
  unlockedClips: number[],        // Unlocked durations
  onUnlockNextClip: Function,     // Unlock next clip handler
  year: number,                   // Song year (for hint)
  genre: string                   // Song genre (for hint)
}
```

**Features:**
- **HTML5 Audio API**: Native browser audio playback
- **Time-Limited Playback**: Uses `setTimeout` to pause after clip duration
- **Replay**: Always starts from beginning
- **Auto-play**: New clips auto-play when unlocked
- **Visual Feedback**: Playing icon (🎵) vs paused (🎼)

**Implementation Details:**
```javascript
// Play clip for specific duration
const playClip = () => {
  audio.currentTime = 0;
  audio.play();

  // Auto-pause after duration
  setTimeout(() => {
    audio.pause();
    setIsPlaying(false);
  }, currentClipDuration * 1000);
};
```

**Hint Display:**
- Year hint: Shows when `currentClipDuration >= 8`
- Genre hint: Shows when `currentClipDuration >= 15`

#### 3. TextAnswerInput Component

**File:** `src/components/TextAnswerInput/TextAnswerInput.js`

**Props:**
```javascript
{
  artistGuess: string,            // Current artist input
  titleGuess: string,             // Current title input
  onArtistChange: Function,       // Artist input handler
  onTitleChange: Function,        // Title input handler
  onSubmit: Function,             // Submit handler
  disabled: boolean               // Disable during loading
}
```

**Features:**
- Two text input fields
- Submit enabled if ≥1 field has content
- Enter key submits
- Max 100 characters per field
- Clear validation feedback

#### 4. HintProgressIndicator Component

**File:** `src/components/HintProgressIndicator/HintProgressIndicator.js`

**Props:**
```javascript
{
  currentClipDuration: number,    // Current duration
  unlockedClips: number[]         // Unlocked durations
}
```

**Visual Display:**
```
Clip Progress
● ● ○ ○ ○
2s 4s 8s 15s 30s

● = Unlocked/Current (green)
○ = Locked (gray)
```

#### 5. MusicFeedback Component

**File:** `src/components/MusicFeedback/MusicFeedback.js`

**Props:**
```javascript
{
  validationResult: Object,       // Validation response
  onTryAgain: Function,          // Try again handler
  onNextSong: Function,          // Next song handler
  onUnlockNextClip: Function,    // Unlock clip handler
  onGiveUp: Function,            // Give up handler
  canUnlockMore: boolean         // Can unlock more clips
}
```

**UI Variants:**

**Both Correct:**
```
✓ Artist: Taylor Swift
✓ Title: Anti-Hero

Perfect! Both correct!

[Click to Continue]
```

**Partial Correct:**
```
✓ Artist: Ed Sheeran
✗ Title: Shape of You

Artist correct!
Title incorrect. Keep trying!

[Try Again] [Play 8 Seconds] [Give Up]
```

**Both Incorrect:**
```
✗ Artist: Wrong Name
✗ Title: Wrong Title

Not quite! Try again or unlock the next clip.

[Try Again] [Play 8 Seconds] [Give Up]
```

**Button Behavior:**
- **Try Again**: Clears inputs, keeps current clip
- **Play [X] Seconds**: Unlocks next clip for more context
- **Give Up**: Reveals answer, click to continue

**Design Note:** Same feedback pattern as text questions - click anywhere to continue when correct

### Song Database Structure

**File:** `server/songsDatabase.json`

```json
{
  "totalSongs": 100,
  "version": "2.0.0",
  "lastUpdated": "2026-01-06",
  "dataSource": "Spotify Web API",
  "songs": [
    {
      "id": "song-001",
      "spotifyTrackId": "0V3wPSX9ygBnCm8psDIegu",
      "spotifyPreviewUrl": "https://p.scdn.co/mp3-preview/...",
      "artist": "The Weeknd",
      "title": "Blinding Lights",
      "year": 2020,
      "album": "After Hours",
      "genre": "Pop",
      "duration": 30,
      "artistVariations": ["The Weeknd", "Weeknd"],
      "titleVariations": ["Blinding Lights"]
    }
  ]
}
```

**Song Schema:**
- `id`: Unique song identifier
- `spotifyTrackId`: Spotify's track ID
- `spotifyPreviewUrl`: Direct URL to 30-second preview
- `artist`: Canonical artist name
- `title`: Canonical song title
- `year`: Release year (for hints)
- `album`: Album name
- `genre`: Genre (for hints)
- `duration`: Preview duration (always 30)
- `artistVariations`: Accepted name variations
- `titleVariations`: Accepted title variations
- `used`: Boolean flag for usage tracking (same as text questions)

**Usage Tracking:**
- Songs marked as `used: true` after being shown
- Prevents immediate repetition
- Auto-resets when all songs used (same as text questions)
- Works identically to question database system

**Note:** Preview URLs may expire and need periodic refresh from Spotify API.

### Fuzzy Matching Algorithm

**File:** `server/utils/levenshteinDistance.js`

**Purpose:** Accept typos and variations in user input

**Core Algorithm:** Levenshtein Distance
- Calculates minimum edit distance between two strings
- Converts distance to similarity score (0-1)
- Threshold: 70% similarity required

**Normalization:**
```javascript
function normalizeString(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, '')           // Remove punctuation
    .replace(/\s+/g, ' ')              // Normalize whitespace
    .replace(/\bfeat\b|\bft\b/gi, '')  // Remove "feat"/"ft"
    .replace(/\band\b/g, '&')          // Normalize "and"
    .replace(/\bthe\b/g, '')           // Remove "the"
    .trim();
}
```

**Matching Examples:**
```
Input            | Canonical         | Match? | Similarity
-----------------+-------------------+--------+-----------
"Tylor Swift"    | "Taylor Swift"    | ✓      | 85%
"Billie Ellish"  | "Billie Eilish"   | ✓      | 92%
"Anti Hero"      | "Anti-Hero"       | ✓      | 100%
"Shape Of You"   | "Shape of You"    | ✓      | 100%
"John Smith"     | "Taylor Swift"    | ✗      | 27%
```

**Validation Logic:**
1. Normalize user input and correct answer
2. Check against canonical name
3. Check against all variations in database
4. Use highest similarity score
5. Accept if ≥70%

### Music Validation Logic

**File:** `server/services/musicService.js`

**Purpose:** Validate user's guess against correct answer using fuzzy matching

**Validation Process:**
```javascript
function validateAnswer(questionId, artistGuess, titleGuess, clipDuration) {
  // 1. Get song from database
  const song = musicDatabase.getSongById(questionId);

  // 2. Validate artist (if provided)
  const artistMatch = matchVariations(
    artistGuess,
    [song.artist, ...song.artistVariations],
    0.7  // 70% threshold
  );

  // 3. Validate title (if provided)
  const titleMatch = matchVariations(
    titleGuess,
    [song.title, ...song.titleVariations],
    0.7
  );

  // 4. Determine result
  if (artistMatch.matched && titleMatch.matched) {
    result = 'both_correct';
  } else if (artistMatch.matched || titleMatch.matched) {
    result = 'partial';
  } else {
    result = 'incorrect';
  }

  // 5. Return result (no scoring)
  return {
    result,
    artistCorrect: artistMatch.matched,
    titleCorrect: titleMatch.matched,
    correctArtist: song.artist,
    correctTitle: song.title,
    clipDuration,
    nextClipDuration: NEXT_CLIP[clipDuration],
    message: generateMessage(result)
  };
}
```

**Key Points:**
- No scoring system - just correct/incorrect feedback
- Same fuzzy matching as before (70% threshold)
- Returns which parts are correct for partial matches
- clipDuration tracked for UI hints, not scoring

### Spotify Integration

**File:** `server/services/spotifyService.js`

**Authentication:** Client Credentials Flow
- No user login required
- Uses app Client ID and Secret
- Token cached with expiry tracking

**Key Functions:**

1. **getAccessToken()**
   - Fetches OAuth token from Spotify
   - Caches token with 1-minute early refresh
   - Returns: Access token string

2. **searchTrack(artist, title)**
   - Searches Spotify for specific track
   - Returns: Track data with preview URL
   - Finds best match or returns first result

3. **getTrackById(trackId)**
   - Fetches track by Spotify ID
   - Returns: Full track data

**Database Population:**

**File:** `server/scripts/populateSpotifyData.js`

**Usage:**
```bash
cd server
node scripts/populateSpotifyData.js
```

**Process:**
1. Loads existing `songsDatabase.json`
2. For each song:
   - Search Spotify API
   - Extract preview URL and metadata
   - Update song object
3. Save updated database
4. Report success/failure stats

**Rate Limiting:**
- 100ms delay between requests
- Prevents API throttling

**Preview URL Expiry:**
- Preview URLs may expire after ~weeks/months
- Re-run script to refresh URLs
- No impact on game logic

---

## Shared Components & Infrastructure

### Category System

**File:** `src/constants/categories.js`

```javascript
export const CATEGORIES = [
  { value: 'musicrecognition', label: '🎵 Music Recognition Game' },
  { value: 'popmusic', label: 'Pop Music 2010-2025' },
  { value: 'general', label: 'General Knowledge' },
  { value: 'gayhistory', label: 'Gay History' },
  { value: 'geography', label: 'Geography' },
  { value: 'cooking', label: 'Cooking' },
  { value: 'nature', label: 'Nature' }
];
```

**Category Routing Logic:**

**File:** `src/App.js`

```javascript
const isMusicMode = selectedCategory === 'musicrecognition';

if (isMusicMode) {
  // Render Music Recognition UI
  // Use useMusicGame hook
} else {
  // Render Trivia UI
  // Use useTriviaGame hook
}
```

### CategorySelector Component

**File:** `src/components/CategorySelector/CategorySelector.js`

**Features:**
- Grid layout (responsive)
- Category buttons with labels
- Emoji icons for visual appeal
- Click handler for selection

**Usage Locations:**
1. **Settings Dropdown** (main use case)
   - Accessed via Settings button in top-right
   - Overlays current game view
   - Allows category switching without leaving game

2. **Initial Load** (not used by default)
   - App shows General Knowledge question immediately
   - CategorySelector only shown via Settings

**Integration in App.js:**
```javascript
// Settings dropdown
{showSettings && (
  <div className="settings-dropdown">
    <div className="settings-header">Select Category</div>
    <CategorySelector onSelectCategory={handleCategorySelect} />
  </div>
)}
```

### LoadingSpinner Component

**File:** `src/components/LoadingSpinner/LoadingSpinner.js`

**Props:**
```javascript
{
  message: string  // Loading message (optional)
}
```

**Features:**
- Animated spinner
- Custom message display
- Used in both modes

---

## API Endpoints

### Trivia Endpoints

#### POST /api/trivia/generate

**Purpose:** Generate a trivia question for specified category

**Request:**
```json
{
  "category": "popmusic"
}
```

**Response:**
```json
{
  "question": "Which artist released 'Blinding Lights' in 2020?",
  "options": [
    "The Weeknd",
    "Drake",
    "Post Malone",
    "Travis Scott"
  ],
  "correctAnswer": "The Weeknd",
  "explanation": "The Weeknd released 'Blinding Lights' in 2020..."
}
```

**Status Codes:**
- `200`: Success
- `400`: Invalid category
- `500`: Server error

**Validation:**
- Category must be in VALID_CATEGORIES
- Category is case-insensitive

#### GET /api/trivia/categories

**Purpose:** Get list of valid categories

**Response:**
```json
{
  "categories": [
    "popmusic",
    "general",
    "gayhistory",
    "geography",
    "cooking",
    "nature"
  ]
}
```

### Music Endpoints

#### POST /api/music/question

**Purpose:** Get a random unused song for music recognition

**Request:**
```json
{
  "category": "musicrecognition"
}
```

**Response:**
```json
{
  "questionId": "song-042",
  "spotifyPreviewUrl": "https://p.scdn.co/mp3-preview/...",
  "clipDurations": [2, 4, 8, 15, 30],
  "year": 2019,
  "genre": "Pop"
}
```

**Status Codes:**
- `200`: Success
- `500`: Server error

**Notes:**
- Returns a random unused song (same as text question system)
- Marks song as used to prevent immediate repetition
- Auto-resets when all songs have been used

#### POST /api/music/validate

**Purpose:** Validate user's answer using fuzzy matching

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
  "clipDuration": 8,
  "nextClipDuration": 15,
  "message": "Song title correct! Artist incorrect."
}
```

**Response (Incorrect):**
```json
{
  "result": "incorrect",
  "artistCorrect": false,
  "titleCorrect": false,
  "correctArtist": "Billie Eilish",
  "correctTitle": "Bad Guy",
  "clipDuration": 4,
  "nextClipDuration": 8,
  "message": "Not quite! Try again or unlock the next clip."
}
```

**Status Codes:**
- `200`: Success
- `400`: Invalid parameters
- `404`: Song not found
- `500`: Server error

**Validation:**
- questionId is required
- clipDuration must be [2, 4, 8, 15, 30]
- At least one guess must be provided

**Notes:**
- Uses fuzzy matching with 70% similarity threshold
- No scoring - just validation feedback
- clipDuration parameter used for UI state, not scoring

#### POST /api/music/giveup

**Purpose:** Give up on current question and reveal answer

**Request:**
```json
{
  "questionId": "song-042"
}
```

**Response:**
```json
{
  "result": "gave_up",
  "artistCorrect": false,
  "titleCorrect": false,
  "correctArtist": "Billie Eilish",
  "correctTitle": "Bad Guy",
  "message": "The correct answer was: Billie Eilish - Bad Guy"
}
```

#### GET /api/music/stats

**Purpose:** Get stats about the music database

**Response:**
```json
{
  "totalSongs": 100,
  "genres": {
    "Pop": 60,
    "Hip-Hop": 20,
    "Rock": 10,
    "Electronic": 10
  },
  "yearRanges": {
    "2010-2014": 25,
    "2015-2019": 40,
    "2020-2025": 35
  },
  "version": "2.0.0"
}
```

### Health Endpoint

#### GET /api/health

**Purpose:** Health check for monitoring

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-06T12:00:00.000Z",
  "environment": "development"
}
```

---

## Database Schemas

### Questions Database Schema

**File:** `server/questionsDatabase.json`

**Structure:**
```typescript
interface QuestionDatabase {
  version: string;
  lastUpdated: string;
  totalQuestions: number;
  categories: {
    [categoryKey: string]: {
      label: string;
      questions: Question[];
    }
  }
}

interface Question {
  id: string;
  question: string;
  options: string[4];
  correctAnswer: string;
  explanation: string;
  used: boolean;
}
```

**Example:**
```json
{
  "version": "1.0.0",
  "lastUpdated": "2026-01-06",
  "totalQuestions": 3000,
  "categories": {
    "popmusic": {
      "label": "Pop Music 2010-2025",
      "questions": [...]
    }
  }
}
```

### Songs Database Schema

**File:** `server/songsDatabase.json`

**Structure:**
```typescript
interface SongDatabase {
  totalSongs: number;
  version: string;
  lastUpdated: string;
  dataSource: string;
  songs: Song[];
}

interface Song {
  id: string;
  spotifyTrackId: string;
  spotifyPreviewUrl: string;
  artist: string;
  title: string;
  year: number;
  album: string;
  genre: string;
  duration: number;
  artistVariations: string[];
  titleVariations: string[];
}
```

**Example:**
```json
{
  "totalSongs": 100,
  "version": "2.0.0",
  "lastUpdated": "2026-01-06",
  "dataSource": "Spotify Web API",
  "songs": [
    {
      "id": "song-001",
      "spotifyTrackId": "0V3wPSX9ygBnCm8psDIegu",
      "spotifyPreviewUrl": "https://p.scdn.co/mp3-preview/...",
      "artist": "The Weeknd",
      "title": "Blinding Lights",
      "year": 2020,
      "album": "After Hours",
      "genre": "Pop",
      "duration": 30,
      "artistVariations": ["The Weeknd", "Weeknd"],
      "titleVariations": ["Blinding Lights"]
    }
  ]
}
```

---

## Security & Performance

### Security Measures

#### 1. Helmet.js

**Purpose:** Sets secure HTTP headers

**Headers:**
- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security

#### 2. CORS (Cross-Origin Resource Sharing)

**Configuration:**
```javascript
cors({
  origin: FRONTEND_URL,  // Only allow configured frontend
  credentials: true
})
```

#### 3. Rate Limiting

**Configuration:**
```javascript
rateLimit({
  windowMs: 60 * 1000,  // 1 minute
  max: 30,               // 30 requests per minute
  message: { error: 'Too many requests, please try again later.' }
})
```

**Applied to:** `/api/*` endpoints

#### 4. Input Validation

- Category validation (whitelist)
- Clip duration validation (enum)
- Question ID validation
- Max input length (100 chars)

#### 5. Error Handling

**Global Error Handler:**
```javascript
function errorHandler(err, req, res, next) {
  console.error('Error:', err);

  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
}
```

**Error Types:**
- Validation errors (400)
- Not found errors (404)
- Internal errors (500)

### Performance Optimizations

#### 1. Question Preloading

**Strategy:**
- Preload one question per category on app load
- Preload next question after each usage
- Instant category switching

**Impact:**
- 0ms perceived load time for category changes
- Smooth user experience

#### 2. HTTP Request Timeouts

**Trivia:** 30 seconds
**Music:** 10 seconds

**Abort Controllers:**
```javascript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), timeout);

fetch(url, { signal: controller.signal });
```

#### 3. Response Caching

**Spotify Token:**
- Cached in memory
- Auto-refresh 1 minute before expiry
- Reduces API calls

#### 4. Database Operations

**Question Database:**
- Loaded once on server start
- Kept in memory
- Periodic saves on updates

**Song Database:**
- Loaded once on server start
- Read-only (except refresh script)

#### 5. Audio Optimization

**Spotify Previews:**
- 30-second clips (~500KB each)
- Browser caching enabled
- No local file storage needed

---

## Deployment Guide

### Prerequisites

- Node.js v14+
- npm or yarn
- Claude API key (for trivia mode)
- Spotify credentials (for music mode - optional)

### Environment Variables

**File:** `.env`

```bash
# Required for Trivia mode
ANTHROPIC_API_KEY=sk-ant-api03-...

# Optional for Music Recognition mode
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret

# Server configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Installation Steps

#### 1. Clone Repository

```bash
git clone <repository-url>
cd trivia-app
```

#### 2. Install Dependencies

```bash
# Frontend
npm install

# Backend
cd server
npm install
cd ..
```

#### 3. Configure Environment

```bash
# Copy example env file
cp .env.example .env

# Edit .env and add your API keys
nano .env
```

#### 4. Generate Question Database (if needed)

```bash
cd server
node generateQuestions.js
cd ..
```

#### 5. Populate Spotify Data (if using music mode)

```bash
cd server
node scripts/populateSpotifyData.js
cd ..
```

#### 6. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd server
npm start
```

**Terminal 2 - Frontend:**
```bash
npm start
```

**Access:** http://localhost:3000

### Production Deployment

#### 1. Build Frontend

```bash
npm run build
```

Creates optimized production build in `build/` directory.

#### 2. Serve Static Files

**Option A: Express Static Middleware**
```javascript
app.use(express.static(path.join(__dirname, '../build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../build/index.html'));
});
```

**Option B: Separate Static Server**
- Deploy `build/` to CDN or static host
- Update FRONTEND_URL in backend .env

#### 3. Environment Configuration

```bash
# Production .env
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://yourdomain.com
```

#### 4. Process Manager

**Using PM2:**
```bash
npm install -g pm2

cd server
pm2 start server.js --name trivia-backend
pm2 startup
pm2 save
```

#### 5. Reverse Proxy (Optional)

**Nginx Example:**
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /path/to/trivia-app/build;
        try_files $uri /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## Testing Requirements

### Unit Tests

**Backend:**
- Fuzzy matching algorithm tests
- Scoring calculation tests
- Database operations tests

**Frontend:**
- Component rendering tests
- Hook state management tests
- Service API call tests

### Integration Tests

- End-to-end trivia flow
- End-to-end music game flow
- API endpoint tests
- Error handling tests

### Manual Testing Checklist

#### Trivia Mode

- [ ] Category selection works
- [ ] Questions load correctly
- [ ] All 4 options are clickable
- [ ] Correct answer highlights green
- [ ] Incorrect answer highlights red
- [ ] Explanation displays
- [ ] Next question loads
- [ ] Category switching works
- [ ] Questions don't repeat immediately
- [ ] Error states display properly

#### Music Recognition Mode

- [ ] Music mode loads from category selection
- [ ] 2-second clip auto-plays
- [ ] Play/pause controls work
- [ ] Replay restarts from beginning
- [ ] Text inputs accept typing
- [ ] Submit enabled with ≥1 field
- [ ] Fuzzy matching accepts typos
- [ ] Scoring calculation correct
- [ ] Clip unlock buttons work
- [ ] Hints appear at correct durations
- [ ] Round completes after 10 songs
- [ ] Final score displays correctly

#### Cross-Browser Testing

- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

#### Mobile Testing

- [ ] iOS Safari
- [ ] Android Chrome
- [ ] Responsive layout
- [ ] Touch interactions

---

## Appendix

### Song Selection Criteria

**Requirements:**
- Billboard Hot 100 top 10 hits (2010-2025)
- Spotify preview available
- Recognizable from first few seconds
- Appropriate content

**Genre Distribution:**
- Pop: 60%
- Hip-Hop/R&B: 20%
- Rock: 10%
- Electronic: 10%

**Year Distribution:**
- 2010-2015: 25 songs
- 2016-2020: 40 songs
- 2021-2025: 35 songs

### Spotify API Limits

- **Rate Limit:** Default is sufficient for this use case
- **Preview Availability:** ~80-90% of tracks have previews
- **Token Expiry:** 1 hour (auto-refreshed)
- **Cost:** Free tier sufficient

### Future Enhancements

**Planned:**
- User accounts and score tracking
- Leaderboards
- Daily challenges
- Multiplayer mode
- Custom playlists
- More categories

**Technical Debt:**
- Migrate to TypeScript
- Add E2E tests
- Implement caching layer
- Add analytics

---

**End of Application Specification**

*For questions or issues, please refer to the README.md or create an issue in the repository.*
