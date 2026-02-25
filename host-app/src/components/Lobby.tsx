import type { Player } from '../../../packages/shared-types/src/index';

interface LobbyProps {
  quizCode: string;
  players: Player[];
  onStart: () => void;
}

export function Lobby({ quizCode, players, onStart }: LobbyProps) {
  return (
    <div className="card">
      <h1>En attente des joueurs...</h1>

      <div className="quiz-code">{quizCode}</div>

      <p className="text-center mb-2">
        Partagez ce code avec les joueurs pour qu'ils rejoignent le quiz
      </p>

      <h2>Joueurs connectés ({players.length})</h2>

      {players.length === 0 ? (
        <p>Aucun joueur pour l'instant...</p>
      ) : (
        <ul className="player-list">
          {players.map((player) => (
            <li key={player.id} className="player-item">
              {player.name}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-2">
        <button
          className="btn btn-success"
          onClick={onStart}
          disabled={players.length === 0}
        >
          Démarrer le quiz
        </button>
      </div>
    </div>
  );
}
