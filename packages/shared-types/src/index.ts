export type QuizPhase = 'lobby' | 'question' | 'results' | 'leaderboard' | 'ended';

export interface Question {
  id: number;
  text: string;
  choices: string[];
  correctIndex: number;
  timerSeconds: number;
}

export interface QuestionForPlayer {
  id: number;
  text: string;
  choices: string[];
  timerSeconds: number;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  connected: boolean;
}

export interface AnswerResult {
  choiceIndex: number;
  timestamp: number;
  score: number;
  correct: boolean;
}

export interface ResultsData {
  questionId: number;
  correctIndex: number;
  distribution: number[];
  playerResults: Record<string, AnswerResult>;
}

export interface LeaderboardEntry {
  playerId: string;
  name: string;
  score: number;
  rank: number;
}

export type ClientMessage =
  | { type: 'host:create'; title: string; questions: Question[] }
  | { type: 'host:start' }
  | { type: 'host:next' }
  | { type: 'host:end' }
  | { type: 'join'; quizCode: string; name: string }
  | { type: 'answer'; questionId: number; choiceIndex: number };

export type ServerMessage =
  | { type: 'created'; quizCode: string }
  | { type: 'joined'; playerId: string; players: Player[] }
  | { type: 'player-joined'; players: Player[] }
  | { type: 'player-left'; players: Player[] }
  | { type: 'question'; question: QuestionForPlayer; questionIndex: number; totalQuestions: number }
  | { type: 'tick'; remaining: number }
  | { type: 'answered'; playerId: string; totalAnswered: number; totalPlayers: number }
  | { type: 'results'; data: ResultsData }
  | { type: 'leaderboard'; entries: LeaderboardEntry[] }
  | { type: 'ended' }
  | { type: 'error'; message: string }
  | { type: 'sync'; phase: QuizPhase; data: unknown };
