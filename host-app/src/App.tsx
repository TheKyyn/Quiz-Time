import { useState, useEffect } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { CreateQuiz } from './components/CreateQuiz';
import { Lobby } from './components/Lobby';
import { QuestionView } from './components/QuestionView';
import { Results } from './components/Results';
import { Leaderboard } from './components/Leaderboard';
import type {
  QuizPhase,
  Question,
  Player,
  QuestionForPlayer,
  ResultsData,
  LeaderboardEntry,
  ServerMessage
} from '../../packages/shared-types/src/index';

export default function App() {
  const { lastMessage, sendMessage, isConnected } = useWebSocket();

  const [phase, setPhase] = useState<QuizPhase | 'create'>('create');
  const [quizCode, setQuizCode] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionForPlayer | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [results, setResults] = useState<ResultsData | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    if (!lastMessage) return;

    const msg = lastMessage as ServerMessage;

    switch (msg.type) {
      case 'created':
        setQuizCode(msg.quizCode);
        setPhase('lobby');
        break;

      case 'player-joined':
      case 'player-left':
        setPlayers(msg.players);
        break;

      case 'question':
        setCurrentQuestion(msg.question);
        setQuestionIndex(msg.questionIndex);
        setTotalQuestions(msg.totalQuestions);
        setTimeRemaining(msg.question.timerSeconds);
        setAnsweredCount(0);
        setPhase('question');
        break;

      case 'tick':
        setTimeRemaining(msg.remaining);
        break;

      case 'answered':
        setAnsweredCount(msg.totalAnswered);
        break;

      case 'results':
        setResults(msg.data);
        setPhase('results');
        break;

      case 'leaderboard':
        setLeaderboard(msg.entries);
        setPhase('leaderboard');
        break;

      case 'ended':
        setPhase('create');
        setQuizCode('');
        setPlayers([]);
        setQuestions([]);
        break;
    }
  }, [lastMessage]);

  const handleCreateQuiz = (title: string, questionList: Question[]) => {
    setQuestions(questionList);
    sendMessage({ type: 'host:create', title, questions: questionList });
  };

  const handleStart = () => {
    sendMessage({ type: 'host:start' });
  };

  const handleNext = () => {
    sendMessage({ type: 'host:next' });
  };

  const handleEnd = () => {
    sendMessage({ type: 'host:end' });
  };

  if (!isConnected) {
    return (
      <div className="app">
        <div className="card text-center">
          <h1>Connexion au serveur...</h1>
          <p>Assurez-vous que le serveur est démarré sur le port 3001</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {phase === 'create' && (
        <CreateQuiz onSubmit={handleCreateQuiz} />
      )}

      {phase === 'lobby' && (
        <Lobby
          quizCode={quizCode}
          players={players}
          onStart={handleStart}
        />
      )}

      {phase === 'question' && currentQuestion && (
        <QuestionView
          question={currentQuestion}
          questionIndex={questionIndex}
          totalQuestions={totalQuestions}
          timeRemaining={timeRemaining}
          answeredCount={answeredCount}
          totalPlayers={players.length}
        />
      )}

      {phase === 'results' && currentQuestion && results && (
        <Results
          question={currentQuestion}
          results={results}
          onNext={handleNext}
        />
      )}

      {phase === 'leaderboard' && (
        <Leaderboard
          entries={leaderboard}
          isFinal={true}
          onEnd={handleEnd}
        />
      )}
    </div>
  );
}
