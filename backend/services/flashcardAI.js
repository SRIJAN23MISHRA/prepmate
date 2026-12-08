const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({apiKey: GEMINI_API_KEY});
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const MODELS = [
   
  process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
];
function validateCards(cards) {
  if (!Array.isArray(cards) || cards.length === 0) {
    throw new Error("AI did not return a list of flashcards");
  }

  const allGood = cards.every(
    (c) =>
      typeof c.question === "string" &&
      c.question.trim() !== "" &&
      typeof c.answer === "string" &&
      c.answer.trim() !== ""
  );

  if (!allGood) {
    throw new Error("Some flashcards are missing a question or an answer");
  }
}
async function generateCards(note) {
  let lastError;

  for (let attempt = 1; attempt <= MODELS.length; attempt++) {
    const currentModel = MODELS[attempt - 1];
    try {
      const response = await ai.models.generateContent({
        model: currentModel,
        contents: `Generate exactly 5 flashcards from the note below. Your output must be a valid JSON array of objects only. Each object must have only the keys "question" and "answer". Do not include markdown code fences, explanations, or any extra text.

Note: ${note} `,
        config: { responseMimeType: "application/json" },
      });
      const cards = JSON.parse(response.text);
      validateCards(cards);
      return cards;                       // success: leave the function
    } catch (err) {
      lastError = err;
      console.log(`attempt ${attempt} (${currentModel}) failed: ${err.message}`);
      if (attempt < MODELS.length) await sleep(2000); // wait 2 seconds, then try next model
    }
  }

  throw lastError;                        // all models failed
}

module.exports = { generateCards };


