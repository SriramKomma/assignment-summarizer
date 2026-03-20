/**
 * validate.js — Input and output validation helpers.
 */

const ALLOWED_SENTIMENTS = ["positive", "neutral", "negative"];
const MAX_INPUT_LENGTH = 50_000; // characters

/**
 * Validate the incoming request body.
 * @param {object} body — req.body from Express
 * @returns {{ valid: boolean, error?: string }}
 */
function validateInput(body) {
  if (!body || typeof body.text !== "string") {
    return { valid: false, error: "Request body must include a \"text\" field (string)." };
  }

  const trimmed = body.text.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: "Input text must not be empty." };
  }

  if (trimmed.length > MAX_INPUT_LENGTH) {
    return {
      valid: false,
      error: `Input text exceeds maximum length of ${MAX_INPUT_LENGTH.toLocaleString()} characters.`,
    };
  }

  return { valid: true };
}

/**
 * Validate the parsed LLM response matches the expected schema.
 * @param {object} parsed — Parsed JSON from the LLM
 * @returns {{ valid: boolean, error?: string }}
 */
function validateLLMResponse(parsed) {
  if (!parsed || typeof parsed !== "object") {
    return { valid: false, error: "LLM response is not a valid object." };
  }

  if (typeof parsed.summary !== "string" || parsed.summary.trim().length === 0) {
    return { valid: false, error: "LLM response missing valid \"summary\" string." };
  }

  if (!Array.isArray(parsed.keyPoints) || parsed.keyPoints.length !== 3) {
    return { valid: false, error: "LLM response must contain exactly 3 keyPoints." };
  }

  if (!parsed.keyPoints.every((p) => typeof p === "string" && p.trim().length > 0)) {
    return { valid: false, error: "All keyPoints must be non-empty strings." };
  }

  if (!ALLOWED_SENTIMENTS.includes(parsed.sentiment)) {
    return {
      valid: false,
      error: `Sentiment must be one of: ${ALLOWED_SENTIMENTS.join(", ")}. Got: "${parsed.sentiment}"`,
    };
  }

  return { valid: true };
}

module.exports = { validateInput, validateLLMResponse };
