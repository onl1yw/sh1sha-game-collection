import { TeamLeaderboard } from "../../../shared/ui/TeamLeaderboard";
import { leadingHatTeamIds } from "../domain/scoring";
import type { HatSession } from "../domain/types";

export function HatLeaderboard({ session, activeTeamId }: {
  session: HatSession;
  activeTeamId?: string | undefined;
}) {
  const leaders = Object.values(session.scores).some((score) => score > 0)
    ? leadingHatTeamIds(session) : [];
  return (
    <TeamLeaderboard activeTeamId={activeTeamId} leaderIds={leaders}
      teams={session.setup.teams.map((team) => ({
        ...team, score: session.scores[team.id] ?? 0,
      }))} />
  );
}
