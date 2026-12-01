import { WinnerCelebration } from "../../../../shared/ui/WinnerCelebration";
import { leadingHatTeamIds } from "../../domain/scoring";
import type { HatSession } from "../../domain/types";

export function HatWinner({ session }: { session: HatSession }) {
  const leaders = leadingHatTeamIds(session);
  return <WinnerCelebration names={session.setup.teams
    .filter((team) => leaders.includes(team.id)).map((team) => team.name)} />;
}
