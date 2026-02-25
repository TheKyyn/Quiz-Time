import { useState, useEffect } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import { JoinScreen } from './components/JoinScreen';
import { WaitingLobby } from './components/WaitingLobby';
import { AnswerScreen } from './components/AnswerScreen';
import { FeedbackScreen } from './components/FeedbackScreen';
import { ScoreScreen } from './components/ScoreScreen';
import type {
  Player,
  QuestionForPlayer,
  LeaderboardEntry,
  ServerMessage,
  AnswerResult
} from '../../packages/shared-types/src/index';

type PlayerPhase = 'join' | 'lobby' | 'question' | 'feedback' | 'leaderboard' | 'ended';

export default function App() {
  const { lastMessage, sendMessage, isConnected } = useWebSocket();

  const [phase, setPhase] = useState<PlayerPhase>('join');
  const [playerId, setPlayerId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionForPlayer | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<AnswerResult | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    if (!lastMessage) return;

    const msg = lastMessage as ServerMessage;

    switch (msg.type) {
      case 'joined':
        setPlayerId(msg.playerId);
        setPlayers(msg.players);
        setPhase('lobby');
        setError(null);
        break;

      case 'player-joined':
      case 'player-left':
        setPlayers(msg.players);
        break;

      case 'question':
        setCurrentQuestion(msg.question);
        setTimeRemaining(msg.question.timerSeconds);
        setHasAnswered(false);
        setSelectedAnswer(null);
        setPhase('question');
        break;

      case 'tick':
        setTimeRemaining(msg.remaining);
        break;

      case 'results':
        if (playerId && msg.data.playerResults[playerId]) {
          setLastResult(msg.data.playerResults[playerId]);
        } else {
          setLastResult({ choiceIndex: -1, timestamp: 0, score: 0, correct: false });
        }
        setPhase('feedback');
        break;

      case 'leaderboard':
        setLeaderboard(msg.entries);
        setPhase('leaderboard');
        break;

      case 'ended':
        setPhase('ended');
        break;

      case 'error':
        setError(msg.message);
        break;
    }
  }, [lastMessage, playerId]);

  const handleJoin = (code: string, name: string) => {
    setPlayerName(name);
    sendMessage({ type: 'join', quizCode: code, name });
  };

  const handleAnswer = (choiceIndex: number) => {
    if (hasAnswered || !currentQuestion) return;

    setHasAnswered(true);
    setSelectedAnswer(choiceIndex);
    sendMessage({ type: 'answer', questionId: currentQuestion.id, choiceIndex });
  };

  if (!isConnected) {
    return (
      <div className="app">
        <div className="card text-center">
          <h1>Connexion...</h1>
          <p>Connexion au serveur en cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {phase === 'join' && (
        <JoinScreen onJoin={handleJoin} error={error} />
      )}

      {phase === 'lobby' && (
        <WaitingLobby players={players} playerName={playerName} />
      )}

      {phase === 'question' && currentQuestion && (
        <AnswerScreen
          question={currentQuestion}
          timeRemaining={timeRemaining}
          hasAnswered={hasAnswered}
          selectedAnswer={selectedAnswer}
          onAnswer={handleAnswer}
        />
      )}

      {phase === 'feedback' && lastResult && (
        <FeedbackScreen correct={lastResult.correct} score={lastResult.score} />
      )}

      {phase === 'leaderboard' && (
        <ScoreScreen entries={leaderboard} playerName={playerName} />
      )}

      {phase === 'ended' && (
        <div className="ended-screen">
          <h1>Quiz terminé !</h1>
          <p className="mt-2">Merci d'avoir joué</p>
        </div>
      )}
    </div>
  );
}
