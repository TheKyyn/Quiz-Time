import type { QuestionForPlayer } from '../../../packages/shared-types/src/index';

interface AnswerScreenProps {
  question: QuestionForPlayer;
  timeRemaining: number;
  hasAnswered: boolean;
  selectedAnswer: number | null;
  onAnswer: (choiceIndex: number) => void;
}

export function AnswerScreen({
  question,
  timeRemaining,
  hasAnswered,
  selectedAnswer,
  onAnswer
}: AnswerScreenProps) {
  const timerPercent = (timeRemaining / question.timerSeconds) * 100;
  const timerClass = timeRemaining <= 5 ? 'danger' : timeRemaining <= 10 ? 'warning' : '';

  return (
    <div className="question-screen">
      <div className="timer-bar">
        <div
          className={`timer-bar-fill ${timerClass}`}
          style={{ width: `${timerPercent}%` }}
        />
      </div>

      <div className="question-header">
        <span>{timeRemaining}s</span>
      </div>

      <div className="question-text">{question.text}</div>

      <div className="answer-grid">
        {question.choices.map((choice, index) => (
          <button
            key={index}
            className={`answer-btn answer-btn-${index} ${selectedAnswer === index ? 'selected' : ''}`}
            onClick={() => onAnswer(index)}
            disabled={hasAnswered}
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}
