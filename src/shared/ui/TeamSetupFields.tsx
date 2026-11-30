import { Card } from "./Card";
import { NumberStepper } from "./NumberStepper";
import { TeamNamesFieldset, type TeamNameItem } from "./TeamNamesFieldset";

export interface TeamSetupFieldsProps<T extends TeamNameItem> {
  teams: readonly T[];
  min: number;
  max: number;
  createTeam: (index: number) => T;
  onTeamsChange: (teams: T[]) => void;
  onRename: (teamId: string, name: string) => void;
}

/** Controlled team count and names; the game supplies limits and new-team data. */
export function TeamSetupFields<T extends TeamNameItem>({
  teams, min, max, createTeam, onTeamsChange, onRename,
}: TeamSetupFieldsProps<T>) {
  const changeCount = (count: number) => {
    const next = teams.slice(0, count);
    while (next.length < count) next.push(createTeam(next.length));
    onTeamsChange(next);
  };
  return (
    <>
      <Card>
        <NumberStepper label="Команд" value={teams.length} min={min} max={max} onChange={changeCount} />
      </Card>
      <Card>
        <TeamNamesFieldset teams={teams} onRename={onRename} />
      </Card>
    </>
  );
}
