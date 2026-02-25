import type { LeaderboardEntry } from '../../../packages/shared-types/src/index';

interface ScoreScreenProps {
  entries: LeaderboardEntry[];
  playerName: string;
}

export function ScoreScreen({ entries, playerName }: ScoreScreenProps) {
  return (
    <div className="score-screen">
      <h1>Classement Final</h1>

      <div className="leaderboard">
        {entries.map((entry) => (
          <div
            key={entry.playerId}
            className={`leaderboard-row ${entry.name === playerName ? 'highlight' : ''}`}
          >
            <div className="leaderboard-rank">#{entry.rank}</div>
            <div className="leaderboard-name">{entry.name}</div>
            <div className="leaderboard-score">{entry.score} pts</div>
          </div>
        ))}
      </div>
    </div>
  );
}
