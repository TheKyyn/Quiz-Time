import { WebSocket } from 'ws';
import type { Question, QuizPhase, Player, ResultsData, LeaderboardEntry, ServerMessage } from '../../packages/shared-types/src/index.js';
import { send, broadcast } from './utils.js';

interface StoredAnswer {
  choiceIndex: number;
  timestamp: number;
}

export class QuizRoom {
  code: string;
  title: string;
  questions: Question[];
  players: Map<string, Player> = new Map();
  playerSockets: Map<string, WebSocket> = new Map();
  hostSocket: WebSocket | null = null;
  phase: QuizPhase = 'lobby';
  currentQuestionIndex: number = 0;
  answers: Map<string, StoredAnswer> = new Map();
  timerInterval: ReturnType<typeof setInterval> | null = null;
  timeRemaining: number = 0;
  questionStartTime: number = 0;

  constructor(code: string, title: string, questions: Question[]) {
    this.code = code;
    this.title = title;
    this.questions = questions;
  }

  start(): void {
    if (this.phase !== 'lobby' || this.questions.length === 0) return;

    this.phase = 'question';
    this.currentQuestionIndex = 0;
    this.startQuestion();
  }

  private startQuestion(): void {
    const question = this.questions[this.currentQuestionIndex];
    this.answers.clear();
    this.timeRemaining = question.timerSeconds;
    this.questionStartTime = Date.now();

    this.broadcastToAll({
      type: 'question',
      question: {
        id: question.id,
        text: question.text,
        choices: question.choices,
        timerSeconds: question.timerSeconds
      },
      questionIndex: this.currentQuestionIndex,
      totalQuestions: this.questions.length
    });

    this.timerInterval = setInterval(() => this.tick(), 1000);
  }

  nextQuestion(): void {
    if (this.phase !== 'results') return;

    if (this.currentQuestionIndex >= this.questions.length - 1) {
      this.showLeaderboard();
    } else {
      this.currentQuestionIndex++;
      this.phase = 'question';
      this.startQuestion();
    }
  }

  private showLeaderboard(): void {
    this.phase = 'leaderboard';
    const entries = this.getLeaderboard();
    this.broadcastToAll({ type: 'leaderboard', entries });
  }

  handleAnswer(playerId: string, choiceIndex: number): void {
    if (this.phase !== 'question') return;
    if (this.answers.has(playerId)) return;

    const question = this.questions[this.currentQuestionIndex];
    if (choiceIndex < 0 || choiceIndex >= question.choices.length) return;

    const timestamp = Date.now();

    this.answers.set(playerId, { choiceIndex, timestamp });

    const isCorrect = choiceIndex === question.correctIndex;
    if (isCorrect) {
      const elapsed = (timestamp - this.questionStartTime) / 1000;
      const remaining = Math.max(0, question.timerSeconds - elapsed);
      const score = Math.round(1000 * (remaining / question.timerSeconds));

      const player = this.players.get(playerId);
      if (player) {
        player.score += score;
      }
    }

    this.broadcastToAll({
      type: 'answered',
      playerId,
      totalAnswered: this.answers.size,
      totalPlayers: this.players.size
    });

    if (this.answers.size === this.players.size) {
      this.timeUp();
    }
  }

  private tick(): void {
    this.timeRemaining--;
    this.broadcastToAll({ type: 'tick', remaining: this.timeRemaining });

    if (this.timeRemaining <= 0) {
      this.timeUp();
    }
  }

  private timeUp(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    this.phase = 'results';
    const question = this.questions[this.currentQuestionIndex];

    const distribution = question.choices.map(() => 0);
    const playerResults: ResultsData['playerResults'] = {};

    for (const [odlId, answer] of this.answers) {
      if (answer.choiceIndex < distribution.length) {
        distribution[answer.choiceIndex]++;
      }
      const isCorrect = answer.choiceIndex === question.correctIndex;
      const elapsed = (answer.timestamp - this.questionStartTime) / 1000;
      const remaining = Math.max(0, question.timerSeconds - elapsed);
      const score = isCorrect ? Math.round(1000 * (remaining / question.timerSeconds)) : 0;

      playerResults[odlId] = {
        choiceIndex: answer.choiceIndex,
        timestamp: answer.timestamp,
        score,
        correct: isCorrect
      };
    }

    this.broadcastToAll({
      type: 'results',
      data: {
        questionId: question.id,
        correctIndex: question.correctIndex,
        distribution,
        playerResults
      }
    });
  }

  private getLeaderboard(): LeaderboardEntry[] {
    const sorted = Array.from(this.players.values())
      .sort((a, b) => b.score - a.score);

    return sorted.map((player, index) => ({
      playerId: player.id,
      name: player.name,
      score: player.score,
      rank: index + 1
    }));
  }

  addPlayer(playerId: string, name: string, ws: WebSocket): void {
    this.players.set(playerId, {
      id: playerId,
      name,
      score: 0,
      connected: true
    });
    this.playerSockets.set(playerId, ws);
  }

  removePlayer(playerId: string): void {
    this.players.delete(playerId);
    this.playerSockets.delete(playerId);
  }

  checkAllAnswered(): void {
    if (this.phase !== 'question') return;
    const connectedCount = this.players.size;
    if (connectedCount > 0 && this.answers.size >= connectedCount) {
      this.timeUp();
    }
  }

  getPlayerList(): Player[] {
    return Array.from(this.players.values());
  }

  broadcastToAll(message: ServerMessage): void {
    if (this.hostSocket && this.hostSocket.readyState === WebSocket.OPEN) {
      send(this.hostSocket, message);
    }
    broadcast(Array.from(this.playerSockets.values()), message);
  }

  end(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.phase = 'ended';
    this.broadcastToAll({ type: 'ended' });
  }
}
