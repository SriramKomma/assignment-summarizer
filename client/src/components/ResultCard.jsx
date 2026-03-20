/**
 * ResultCard — Displays the structured LLM summary result.
 * Shows summary, key points, and sentiment with visual polish.
 */

const SENTIMENT_CONFIG = {
  positive: { emoji: "😊", label: "Positive", className: "sentiment-positive" },
  neutral: { emoji: "😐", label: "Neutral", className: "sentiment-neutral" },
  negative: { emoji: "😟", label: "Negative", className: "sentiment-negative" },
};

export default function ResultCard({ data }) {
  if (!data) return null;

  const { summary, keyPoints, sentiment } = data;
  const sentimentInfo = SENTIMENT_CONFIG[sentiment] || SENTIMENT_CONFIG.neutral;

  return (
    <div className="result-card animate-in">
      {/* Summary */}
      <div className="result-section">
        <h3 className="section-label">
          <span className="section-icon">📝</span> Summary
        </h3>
        <p className="summary-text">{summary}</p>
      </div>

      {/* Key Points */}
      <div className="result-section">
        <h3 className="section-label">
          <span className="section-icon">🔑</span> Key Points
        </h3>
        <ul className="key-points-list">
          {keyPoints.map((point, i) => (
            <li key={i} className="key-point-item" style={{ animationDelay: `${i * 0.1}s` }}>
              <span className="bullet">→</span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Sentiment */}
      <div className="result-section">
        <h3 className="section-label">
          <span className="section-icon">💭</span> Sentiment
        </h3>
        <span className={`sentiment-badge ${sentimentInfo.className}`}>
          {sentimentInfo.emoji} {sentimentInfo.label}
        </span>
      </div>
    </div>
  );
}
