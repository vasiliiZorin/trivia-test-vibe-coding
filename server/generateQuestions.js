require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs');
const path = require('path');

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const CATEGORIES = [
  { value: 'popmusic', label: 'Pop Music 2010-2025', description: 'Pop music, artists, songs, albums, and music trends from 2010 to 2025' },
  { value: 'general', label: 'General Knowledge', description: 'General knowledge covering various topics like world events, culture, science basics, and common facts' },
  { value: 'gayhistory', label: 'Gay History', description: 'LGBTQ+ history, important events, activists, cultural milestones, and queer rights movements' },
  { value: 'geography', label: 'Geography', description: 'World geography including countries, capitals, landmarks, physical features, and cultural geography' },
  { value: 'cooking', label: 'Cooking', description: 'Cooking techniques, cuisines, ingredients, recipes, culinary history, and food culture' },
  { value: 'nature', label: 'Nature', description: 'Nature, wildlife, ecosystems, plants, animals, natural phenomena, and environmental topics' }
];

const QUESTIONS_PER_CATEGORY = 100;

async function generateQuestion(category, questionNumber, totalQuestions) {
  const prompt = `Generate a trivia question about ${category.description}.

This is question ${questionNumber} of ${totalQuestions} for this category, so make it unique and interesting.

Return ONLY valid JSON in this exact format:
{
  "question": "string",
  "options": ["string", "string", "string", "string"],
  "correctAnswer": "string (must match one option exactly)",
  "explanation": "string (1-2 sentences)"
}

Requirements:
- Question should be challenging but fair
- All 4 options should be plausible
- The correctAnswer must exactly match one of the options
- Explanation should educate the user about why the answer is correct
- Return ONLY the JSON object, no other text`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const responseText = message.content[0].text;
    let jsonText = responseText.trim();

    // Remove markdown code blocks if present
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\n/, '').replace(/\n```$/, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\n/, '').replace(/\n```$/, '');
    }

    const data = JSON.parse(jsonText);

    // Validate the response structure
    if (!data.question || !Array.isArray(data.options) || data.options.length !== 4 ||
        !data.correctAnswer || !data.explanation || !data.options.includes(data.correctAnswer)) {
      throw new Error('Invalid question structure');
    }

    return data;
  } catch (error) {
    console.error(`Error generating question ${questionNumber} for ${category.label}:`, error.message);
    throw error;
  }
}

async function generateAllQuestions() {
  const database = {
    categories: {},
    generated: new Date().toISOString(),
    totalQuestions: 0
  };

  console.log('Starting question generation...\n');

  for (const category of CATEGORIES) {
    console.log(`\n📚 Generating ${QUESTIONS_PER_CATEGORY} questions for: ${category.label}`);
    database.categories[category.value] = {
      label: category.label,
      questions: []
    };

    for (let i = 0; i < QUESTIONS_PER_CATEGORY; i++) {
      try {
        const question = await generateQuestion(category, i + 1, QUESTIONS_PER_CATEGORY);
        database.categories[category.value].questions.push({
          id: `${category.value}_${i + 1}`,
          ...question,
          used: false
        });

        // Progress indicator
        const progress = Math.round(((i + 1) / QUESTIONS_PER_CATEGORY) * 100);
        process.stdout.write(`\r   Progress: ${i + 1}/${QUESTIONS_PER_CATEGORY} (${progress}%)`);

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error(`\n   ❌ Failed to generate question ${i + 1}, retrying...`);
        // Retry once
        try {
          await new Promise(resolve => setTimeout(resolve, 1000));
          const question = await generateQuestion(category, i + 1, QUESTIONS_PER_CATEGORY);
          database.categories[category.value].questions.push({
            id: `${category.value}_${i + 1}`,
            ...question,
            used: false
          });
          process.stdout.write(`\r   Progress: ${i + 1}/${QUESTIONS_PER_CATEGORY} (${Math.round(((i + 1) / QUESTIONS_PER_CATEGORY) * 100)}%)`);
        } catch (retryError) {
          console.error(`\n   ❌ Failed again, skipping question ${i + 1}`);
        }
      }
    }

    console.log(`\n   ✅ Completed ${category.label}: ${database.categories[category.value].questions.length} questions`);
  }

  database.totalQuestions = Object.values(database.categories)
    .reduce((sum, cat) => sum + cat.questions.length, 0);

  // Save to JSON file
  const dbPath = path.join(__dirname, 'questionsDatabase.json');
  fs.writeFileSync(dbPath, JSON.stringify(database, null, 2));

  console.log(`\n\n✅ Database generated successfully!`);
  console.log(`   Total questions: ${database.totalQuestions}`);
  console.log(`   Saved to: ${dbPath}`);
  console.log(`\nBreakdown by category:`);
  Object.entries(database.categories).forEach(([key, cat]) => {
    console.log(`   - ${cat.label}: ${cat.questions.length} questions`);
  });
}

// Run the generation
generateAllQuestions()
  .then(() => {
    console.log('\n🎉 All done! You can now start the server.');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  });
