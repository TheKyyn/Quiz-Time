import { useState, useEffect } from 'react';
import type { ResultsData, QuestionForPlayer } from '../../../packages/shared-types/src/index';

interface ResultsProps {
  question: QuestionForPlayer;
  results: ResultsData;
  onNext: () => void;
}

export function Results({ question, results, onNext }: ResultsProps) {
  const [widths, setWidths] = useState<number[]>([0, 0, 0, 0]);

  useEffect(() => {
    const total = results.distribution.reduce((a, b) => a + b, 0);
    const percentages = results.distribution.map(count =>
      total > 0 ? Math.round((count / total) * 100) : 0
    );
    const timer = setTimeout(() => {
      setWidths(percentages);
    }, 50);
    return () => clearTimeout(timer);
  }, [results]);

  return (
    <div className="card">
      <h1>Résultats</h1>

      <h2 className="question-text">{question.text}</h2>

      <div className="results-bars">
        {question.choices.map((choice, index) => (
          <div key={index} className="result-row">
            <div className="result-label">
              {choice}
              {index === results.correctIndex && ' ✓'}
            </div>
            <div className="result-bar-container">
              <div
                className={`result-bar ${index === results.correctIndex ? 'correct' : 'incorrect'}`}
                style={{ width: `${widths[index]}%` }}
              >
                {results.distribution[index]}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 text-center">
        <button className="btn" onClick={onNext}>
          Suivant
        </button>
      </div>
    </div>
  );
}
