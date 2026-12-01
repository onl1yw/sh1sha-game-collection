import { TeamLeaderboard } from "../../../shared/ui/TeamLeaderboard";
import { leadingTeamIds } from "../domain/scoring";
import type { AliasSession } from "../domain/types";

export function AliasLeaderboard({ session, activeTeamId, final = false }: {
  session: AliasSession;
  activeTeamId?: string | undefined;
  final?: boolean;
}) {
  const hasResults = Object.values(session.roundsPlayed).some((rounds) => rounds > 0);
  const leaders = final || hasResults ? leadingTeamIds(session) : [];
  return (
    <TeamLeaderboard activeTeamId={activeTeamId} leaderIds={leaders}
      teams={session.setup.teams.map((team) => ({
        ...team, score: session.scores[team.id] ?? 0,
      }))} />
  );
}
