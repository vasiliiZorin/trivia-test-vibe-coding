# Trivia Challenge - Multi-Category Trivia Game

A modern, responsive trivia application featuring multiple categories with two question types: text-based multiple choice and audio-based music recognition. Test your knowledge and musical skills!

## Features

### Text Questions (Multiple Choice)
- 6 categories: Pop Music, General Knowledge, Gay History, Geography, Cooking, Nature
- Pre-generated questions with 4 multiple-choice options
- Database-driven with usage tracking (no repetition)
- Instant feedback with explanations
- Continuous question flow

### Music Questions (Audio Recognition)
- Guess songs from progressively longer audio clips (2s → 4s → 8s → 15s → 30s)
- 100 popular songs from 2010-2025
- Fuzzy matching for artist and title guesses (accepts typos)
- Progressive hints (year at 8s, genre at 15s)
- Continuous question flow (same as text questions)
- Powered by Spotify Preview API

### General
- **Unified game flow**: All categories work the same way
- **Instant start**: Opens directly to a question (no loading screen)
- **Smart preloading**: Category switching is instant
- **Mobile-responsive** design
- **Beautiful gradient UI** with smooth animations
- **No scoring system** - focus on learning and fun

## Tech Stack

### Frontend
- React 19.2.3
- Custom hooks for state management
- Mobile-first responsive CSS

### Backend
- Node.js with Express
- Claude API (Anthropic SDK)
- Security middleware (Helmet, CORS, Rate Limiting)

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Claude API key from Anthropic (for Trivia mode)
- Spotify Developer credentials (for Music Recognition mode - optional)

## Getting Started

### 1. Get Your Claude API Key

1. Visit [Anthropic Console](https://console.anthropic.com/settings/keys)
2. Sign in with your Claude Pro account
3. Generate a new API key
4. Copy the key (you'll need it in step 4)

### 2. Get Spotify Developer Credentials (Optional - for Music Recognition Game)

1. Visit [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account (free account works)
3. Click "Create an App"
4. Fill in the app details:
   - App Name: "Music Recognition Game"
   - App Description: "Educational music trivia game"
   - Redirect URI: `http://localhost:3001/callback`
5. Accept terms and create the app
6. Copy your **Client ID** and **Client Secret**

**Note:** The Spotify Preview API is free to use and only requires app credentials (no user authentication needed). Preview URLs are legal 30-second clips provided by Spotify.

### 3. Install Dependencies

Install frontend dependencies:
```bash
npm install
```

Install backend dependencies:
```bash
cd server
npm install
cd ..
```

### 4. Configure Environment Variables

Open the `.env` file in the root directory and add your API keys:

```env
# Required for Trivia mode
ANTHROPIC_API_KEY=sk-ant-api03-...your-actual-key...

# Optional for Music Recognition mode
SPOTIFY_CLIENT_ID=your_spotify_client_id_here
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here

# Server configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Note:** If you skip the Spotify credentials, the Music Recognition mode will not work, but the Trivia mode will still function normally.

### 5. Populate Spotify Song Database (Optional)

If you configured Spotify credentials and want to use the Music Recognition game:

```bash
cd server
node scripts/populateSpotifyData.js
cd ..
```

This script fetches Spotify preview URLs for all 100 songs in the database. It takes about 2-3 minutes to complete.

### 6. Run the Application

You'll need two terminal windows:

**Terminal 1 - Start the Backend Server:**
```bash
cd server
npm start
```

You should see:
```
🚀 Server running on http://localhost:3001
📡 Frontend URL: http://localhost:3000
🌍 Environment: development
✅ Claude API key configured
```

**Terminal 2 - Start the Frontend:**
```bash
npm start
```

The app will open automatically at `http://localhost:3000`

## How to Play

### Trivia Mode

1. **Start Playing** - App opens with a General Knowledge question ready to answer
2. **Read the Question** - Question from the pre-generated database
3. **Select Your Answer** - Click on one of the four options
4. **See Feedback** - Answer feedback appears immediately with explanation
5. **Continue** - Click anywhere on the feedback screen for the next question
6. **Change Category** (optional) - Click the "Settings" button (top-right) to choose a different category:
   - Pop Music 2010-2025
   - General Knowledge
   - Gay History
   - Geography
   - Cooking
   - Nature
   - 🎵 Music Recognition Game

### Music Recognition Mode

1. **Select Music Recognition** - Click "Settings" (top-right) → Choose "🎵 Music Recognition"
2. **Listen to the Clip** - A 2-second clip of a popular song plays automatically
3. **Type Your Guess** - Enter the artist name and/or song title
4. **Submit** - Click "Submit Answer" to check your guess
5. **Get Feedback**:
   - **Both Correct**: See the answer and click to continue to next song
   - **Partial Correct**: One part is correct - try again or unlock more audio
   - **Incorrect**: Try again, unlock a longer clip (4s, 8s, 15s, or 30s), or give up
6. **Continue Playing** - Keep going with continuous song flow (just like text questions)

**Progressive Hints:**
- Start with 2 seconds
- Unlock longer clips for more context: 4s → 8s → 15s → 30s
- Year hint appears at 8 seconds
- Genre hint appears at 15 seconds
- No scoring - just learning and fun!

## Project Structure

```
trivia-app/
├── public/              # Static files
├── src/
│   ├── components/      # React components
│   │   ├── CategorySelector/
│   │   ├── TriviaQuestion/
│   │   ├── AnswerFeedback/
│   │   └── LoadingSpinner/
│   ├── hooks/           # Custom React hooks
│   ├── services/        # API services
│   ├── constants/       # App constants
│   ├── App.js          # Main app component
│   └── App.css         # Global styles
├── server/
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── middleware/     # Express middleware
│   └── server.js       # Express server
├── .env                # Environment variables (not committed)
└── package.json        # Dependencies
```

## API Endpoints

### POST /api/trivia/generate
Generate a new trivia question

**Request:**
```json
{
  "category": "science"
}
```

**Response:**
```json
{
  "question": "What is the speed of light?",
  "options": ["299,792 km/s", "300,000 km/s", "150,000 km/s", "450,000 km/s"],
  "correctAnswer": "299,792 km/s",
  "explanation": "The speed of light in vacuum is approximately 299,792 km/s."
}
```

### GET /api/trivia/categories
Get list of valid categories

### GET /api/health
Health check endpoint

## Troubleshooting

### Backend won't start - "ANTHROPIC_API_KEY is not set"
- Make sure you've edited the `.env` file in the root directory
- Replace `your_api_key_here` with your actual Claude API key
- The key should start with `sk-ant-api03-`

### Frontend can't connect to backend
- Make sure the backend is running on port 3001
- Check that both terminal windows are running
- Verify the proxy setting in `package.json` is `"proxy": "http://localhost:3001"`

### "Rate limit exceeded" error
- The backend limits requests to 30 per minute per IP
- Wait a minute and try again
- This prevents excessive API usage and costs

### Questions take a long time to generate
- Claude API responses typically take 2-5 seconds
- Slower connections may take longer
- If it takes more than 30 seconds, it will timeout

## Security Notes

- Your Claude API key is stored securely in the backend
- The API key is never exposed to the frontend or browser
- Rate limiting prevents API abuse
- CORS is configured to only allow requests from localhost:3000

## Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
npm run build
```

## License

This project is for educational purposes.

## Credits

- Powered by Claude AI (Anthropic)
- Created with Create React App
- Uses the Anthropic SDK

---

Enjoy playing Trivia Challenge! 🎯
