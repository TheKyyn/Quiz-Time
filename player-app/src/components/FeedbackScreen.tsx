interface FeedbackScreenProps {
  correct: boolean;
  score: number;
}

export function FeedbackScreen({ correct, score }: FeedbackScreenProps) {
  return (
    <div className={`feedback ${correct ? 'correct' : 'incorrect'}`}>
      <div className="feedback-icon">
        {correct ? '✓' : '✗'}
      </div>

      <h1>{correct ? 'Correct !' : 'Incorrect'}</h1>

      <div className="score">
        +{score} pts
      </div>
    </div>
  );
}
