import type { Player } from '../../../packages/shared-types/src/index';

interface WaitingLobbyProps {
  players: Player[];
  playerName: string;
}

export function WaitingLobby({ players, playerName }: WaitingLobbyProps) {
  return (
    <div className="waiting-screen">
      <h1>En attente du host...</h1>

      <div className="waiting-animation">
        ⏳
      </div>

      <p>Tu es connecté en tant que <strong>{playerName}</strong></p>

      <ul className="player-list">
        {players.map((player) => (
          <li
            key={player.id}
            className={`player-item ${player.name === playerName ? 'highlight' : ''}`}
          >
            {player.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
