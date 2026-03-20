/**
 * llm.js — Google Gemini SDK integration for text summarization.
 */

const { GoogleGenerativeAI } = require("@google/generative-ai");
const { buildMessages } = require("./prompt");
const { validateLLMResponse } = require("./validate");

/**
 * Send text to Gemini and return a structured summary.
 * @param {string} text — The raw unstructured text to analyze.
 * @returns {Promise<{ summary: string, keyPoints: string[], sentiment: string }>}
 */
async function summarizeText(text) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: process.env.MODEL_NAME || "gemini-2.5-flash",
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 1024,
      responseMimeType: "application/json",
    },
  });

  const messages = buildMessages(text);
  const systemPrompt = messages[0].content;
  const userPrompt = messages[1].content;

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: userPrompt }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
  });

  const response = result.response;
  const content = response.text();

  if (!content) {
    throw new Error("Gemini returned an empty response.");
  }

  console.log("📥 Raw Gemini response:", content);

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error(
      `Failed to parse Gemini response as JSON. Raw content: ${content.substring(0, 300)}`
    );
  }

  const validation = validateLLMResponse(parsed);
  if (!validation.valid) {
    throw new Error(`Invalid LLM output: ${validation.error}`);
  }

  return {
    summary: parsed.summary,
    keyPoints: parsed.keyPoints,
    sentiment: parsed.sentiment,
  };
}

module.exports = { summarizeText };
