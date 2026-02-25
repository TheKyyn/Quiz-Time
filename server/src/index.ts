import { WebSocketServer, WebSocket } from 'ws';
import type { ClientMessage } from '../../packages/shared-types/src/index.js';
import { QuizRoom } from './QuizRoom.js';
import { generateCode, send } from './utils.js';

const PORT = 3001;
const wss = new WebSocketServer({ port: PORT });

const rooms: Map<string, QuizRoom> = new Map();
const socketToRoom: Map<WebSocket, string> = new Map();
const socketToPlayer: Map<WebSocket, string> = new Map();

console.log(`WebSocket server running on ws://localhost:${PORT}`);

wss.on('connection', (ws: WebSocket) => {
  ws.on('message', (data: Buffer) => {
    let message: ClientMessage;
    try {
      message = JSON.parse(data.toString());
    } catch {
      return;
    }

    switch (message.type) {
      case 'host:create': {
        let code: string;
        do {
          code = generateCode();
        } while (rooms.has(code));

        const room = new QuizRoom(code, message.title, message.questions);
        room.hostSocket = ws;
        rooms.set(code, room);
        socketToRoom.set(ws, code);

        send(ws, { type: 'created', quizCode: code });
        break;
      }

      case 'host:start': {
        const roomCode = socketToRoom.get(ws);
        if (!roomCode) return;
        const room = rooms.get(roomCode);
        if (!room) return;

        room.start();
        break;
      }

      case 'host:next': {
        const roomCode = socketToRoom.get(ws);
        if (!roomCode) return;
        const room = rooms.get(roomCode);
        if (!room) return;

        room.nextQuestion();
        break;
      }

      case 'host:end': {
        const roomCode = socketToRoom.get(ws);
        if (!roomCode) return;
        const room = rooms.get(roomCode);
        if (!room) return;

        room.end();
        rooms.delete(roomCode);
        socketToRoom.delete(ws);
        break;
      }

      case 'join': {
        const room = rooms.get(message.quizCode);
        if (!room) {
          send(ws, { type: 'error', message: 'Quiz introuvable' });
          return;
        }

        const playerId = crypto.randomUUID();
        room.addPlayer(playerId, message.name, ws);
        socketToRoom.set(ws, message.quizCode);
        socketToPlayer.set(ws, playerId);

        send(ws, { type: 'joined', playerId, players: room.getPlayerList() });
        room.broadcastToAll({ type: 'player-joined', players: room.getPlayerList() });
        break;
      }

      case 'answer': {
        const roomCode = socketToRoom.get(ws);
        if (!roomCode) return;
        const room = rooms.get(roomCode);
        if (!room) return;

        const playerId = socketToPlayer.get(ws);
        if (!playerId) return;

        room.handleAnswer(playerId, message.choiceIndex);
        break;
      }
    }
  });

  ws.on('close', () => {
    const roomCode = socketToRoom.get(ws);
    const playerId = socketToPlayer.get(ws);

    if (roomCode && playerId) {
      const room = rooms.get(roomCode);
      if (room) {
        room.removePlayer(playerId);
        room.broadcastToAll({ type: 'player-left', players: room.getPlayerList() });
      }
    }

    socketToRoom.delete(ws);
    socketToPlayer.delete(ws);
  });
});
