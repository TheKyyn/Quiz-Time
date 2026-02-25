import type { QuestionForPlayer } from '../../../packages/shared-types/src/index';

interface QuestionViewProps {
  question: QuestionForPlayer;
  questionIndex: number;
  totalQuestions: number;
  timeRemaining: number;
  answeredCount: number;
  totalPlayers: number;
}

export function QuestionView({
  question,
  questionIndex,
  totalQuestions,
  timeRemaining,
  answeredCount,
  totalPlayers
}: QuestionViewProps) {
  const progress = ((questionIndex + 1) / totalQuestions) * 100;
  const timerClass = timeRemaining <= 5 ? 'danger' : timeRemaining <= 10 ? 'warning' : '';

  return (
    <div className="card">
      <div className="progress-bar">
        <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
      </div>

      <p className="text-center mb-1">
        Question {questionIndex + 1} / {totalQuestions}
      </p>

      <div className={`timer ${timerClass}`}>{timeRemaining}</div>

      <h2 className="question-text">{question.text}</h2>

      <div className="choices">
        {question.choices.map((choice, index) => (
          <div key={index} className={`choice choice-${index}`}>
            {choice}
          </div>
        ))}
      </div>

      <p className="response-count">
        {answeredCount} / {totalPlayers} ont répondu
      </p>
    </div>
  );
}
