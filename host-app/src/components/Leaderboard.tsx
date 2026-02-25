import type { LeaderboardEntry } from '../../../packages/shared-types/src/index';

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  isFinal?: boolean;
  onEnd?: () => void;
}

export function Leaderboard({ entries, isFinal = true, onEnd }: LeaderboardProps) {
  return (
    <div className="card">
      <h1>{isFinal ? 'Classement Final' : 'Classement'}</h1>

      <div className="leaderboard">
        {entries.map((entry) => (
          <div key={entry.playerId} className="leaderboard-row">
            <div className="leaderboard-rank">#{entry.rank}</div>
            <div className="leaderboard-name">{entry.name}</div>
            <div className="leaderboard-score">{entry.score} pts</div>
          </div>
        ))}

        {entries.length === 0 && (
          <p className="text-center">Aucun joueur</p>
        )}
      </div>

      {isFinal && onEnd && (
        <div className="mt-2 text-center">
          <button className="btn btn-secondary" onClick={onEnd}>
            Terminer
          </button>
        </div>
      )}
    </div>
  );
}
