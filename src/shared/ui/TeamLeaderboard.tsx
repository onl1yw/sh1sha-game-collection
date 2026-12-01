import { Medal } from "lucide-react";

import { Card } from "./Card";
import styles from "./TeamLeaderboard.module.css";

export interface TeamLeaderboardProps {
  teams: readonly { id: string; name: string; score: number }[];
  leaderIds?: readonly string[];
  activeTeamId?: string | undefined;
}

/** A bounded ranking; games decide which leaders should be highlighted. */
export function TeamLeaderboard({ teams, leaderIds = [], activeTeamId }: TeamLeaderboardProps) {
  const sorted = [...teams].sort((left, right) => right.score - left.score);
  return (
    <Card className={styles.scoreboard}>
      <ol className={styles.list} aria-label="Счёт команд" tabIndex={0}>
        {sorted.map((team) => {
          const place = sorted.filter((other) => other.score > team.score).length + 1;
          const leading = leaderIds.includes(team.id);
          return (
            <li className={styles.team} key={team.id} data-leading={leading}
              aria-current={team.id === activeTeamId ? "true" : undefined}>
              <span className={styles.place} aria-label={`${place} место`}>
                {leading ? <Medal aria-hidden="true" size={26} /> : place}
              </span>
              <strong className={styles.name}>{team.name}</strong>
              <span className={styles.score}>{team.score}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
