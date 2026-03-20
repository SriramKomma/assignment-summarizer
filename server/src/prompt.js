/**
 * prompt.js — LLM prompt template for structured text summarization.
 *
 * Design rationale:
 *   - System message defines role, output shape, and constraints.
 *   - Strict JSON-only instruction reduces markdown/prose leakage.
 *   - Explicit enum for sentiment prevents creative labels.
 */

const SYSTEM_PROMPT = `You are an assistant that converts unstructured text into a strict JSON summary.
Return only valid JSON with this exact shape:
{
  "summary": "one sentence",
  "keyPoints": ["point 1", "point 2", "point 3"],
  "sentiment": "positive | neutral | negative"
}

Rules:
- summary must be exactly one sentence
- keyPoints must contain exactly 3 short bullet-style strings
- sentiment must be one of: positive, neutral, negative
- do not include markdown, code fences, or backticks
- do not include extra keys or explanatory text
- return ONLY the JSON object, nothing else`;

/**
 * Build the messages array for the LLM chat completion call.
 * @param {string} userText — The raw unstructured text to analyze.
 * @returns {{ role: string, content: string }[]}
 */
function buildMessages(userText) {
  return [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: `Analyze the following text and return the JSON summary:\n\n${userText}`,
    },
  ];
}

module.exports = { buildMessages, SYSTEM_PROMPT };
