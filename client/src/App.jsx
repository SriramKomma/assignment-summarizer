import { useState } from "react";
import ResultCard from "./components/ResultCard";

const API_URL = "http://localhost:3001/api/summarize";

const SAMPLE_TEXT = `Tesla reported record quarterly revenue of $25.2 billion in Q3 2024, exceeding Wall Street expectations. 
The electric vehicle maker delivered 462,890 vehicles during the quarter, a 6.4% increase from the previous year. 
CEO Elon Musk highlighted strong demand for the Model Y and announced plans to launch more affordable models in early 2025. 
However, the company's profit margins declined due to aggressive price cuts and increased spending on AI and autonomous driving technology. 
Analysts remain divided on the stock's outlook, with concerns about competition from Chinese EV manufacturers like BYD.`;

export default function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    // Client-side validation
    if (!text.trim()) {
      setError("Please enter some text to analyze.");
      return;
    }

    setError("");
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Network error. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleLoadSample = () => {
    setText(SAMPLE_TEXT);
    setError("");
    setResult(null);
  };

  const handleClear = () => {
    setText("");
    setError("");
    setResult(null);
  };

  const handleKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      handleSubmit();
    }
  };

  return (
    <div className="app-wrapper">
      {/* Decorative background orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      <main className="app-container">
        {/* Header */}
        <header className="app-header">
          <div className="logo-icon">✦</div>
          <h1 className="app-title">Text Summarizer</h1>
          <p className="app-subtitle">
            Paste unstructured text and get an AI-powered structured summary with key points and sentiment analysis.
          </p>
        </header>

        {/* Input Area */}
        <div className="input-card">
          <div className="textarea-wrapper">
            <textarea
              id="text-input"
              className="text-input"
              placeholder="Paste your text here… (news article, email, report, etc.)"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={8}
              disabled={loading}
            />
            <span className="char-count">
              {text.length.toLocaleString()} characters
            </span>
          </div>

          {/* Action Buttons */}
          <div className="button-row">
            <button
              id="sample-btn"
              className="btn btn-ghost"
              onClick={handleLoadSample}
              disabled={loading}
              type="button"
            >
              📄 Load Sample
            </button>
            <button
              id="clear-btn"
              className="btn btn-ghost"
              onClick={handleClear}
              disabled={loading || (!text && !result)}
              type="button"
            >
              ✕ Clear
            </button>
            <button
              id="analyze-btn"
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading || !text.trim()}
              type="button"
            >
              {loading ? (
                <span className="loading-content">
                  <span className="spinner" />
                  Analyzing…
                </span>
              ) : (
                "⚡ Analyze"
              )}
            </button>
          </div>

          <span className="shortcut-hint">⌘ + Enter to analyze</span>
        </div>

        {/* Error */}
        {error && (
          <div className="error-banner animate-in" role="alert">
            <span className="error-icon">⚠</span>
            <span>{error}</span>
          </div>
        )}

        {/* Results */}
        {result && <ResultCard data={result} />}

        {/* Footer */}
        <footer className="app-footer">
          Powered by LLM · Built with React + Express
        </footer>
      </main>
    </div>
  );
}
