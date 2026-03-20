/**
 * index.js — Express server entry point.
 *
 * Single-responsibility API: one POST route for text summarization.
 */

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { validateInput } = require("./validate");
const { summarizeText } = require("./llm");

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ──────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// ─── Health Check ───────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Summarize Endpoint ─────────────────────────────────────
app.post("/api/summarize", async (req, res) => {
  // 1. Validate input
  const { valid, error } = validateInput(req.body);
  if (!valid) {
    return res.status(400).json({ error });
  }

  // 2. Check API key is configured
  if (!process.env.GEMINI_API_KEY) {
    console.error("❌ GEMINI_API_KEY is not set in environment variables.");
    return res.status(500).json({
      error: "Server misconfiguration: LLM API key is not set. See .env.example.",
    });
  }

  // 3. Call LLM and return result
  try {
    const result = await summarizeText(req.body.text.trim());
    return res.json(result);
  } catch (err) {
    console.error("❌ Summarization failed:", err.message);
    return res.status(500).json({
      error: "Failed to summarize text. Please try again later.",
    });
  }
});

// ─── Start Server ───────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`   POST /api/summarize — Send { "text": "..." } to summarize`);
  console.log(`   GET  /api/health    — Health check\n`);

  if (!process.env.GEMINI_API_KEY) {
    console.warn("⚠️  Warning: GEMINI_API_KEY is not set. API calls will fail.");
    console.warn("   Copy .env.example to .env and add your key.\n");
  }
});
