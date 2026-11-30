import { Bot, Eye, MicVocal } from "lucide-react";
import { useId } from "react";

import { Switch } from "../../../../shared/ui/Switch";
import styles from "./RulesSettings.module.css";

export interface RulesSettingsProps {
  aiHost: boolean;
  hostByLot: boolean;
  revealRoles: boolean;
  onHostByLotChange: (enabled: boolean) => void;
  onAiHostChange: (enabled: boolean) => void;
  onRevealRolesChange: (enabled: boolean) => void;
}

export function RulesSettings({
  aiHost,
  hostByLot,
  revealRoles,
  onHostByLotChange,
  onAiHostChange,
  onRevealRolesChange,
}: RulesSettingsProps) {
  const hostHintId = useId();
  return (
    <fieldset className={styles.root}>
      <legend className={styles.legend}>Правила</legend>
      <div className={styles.row}>
        <Bot aria-hidden="true" focusable="false" size={24} strokeWidth={1.8} />
        <div className={styles.copy}>
          <span className={styles.title}>ИИ-ведущий</span>
          <span className={styles.hint}>{aiHost
            ? "Телефон ведёт ночь, озвучивает роли и считает результаты."
            : "Вы ведёте игру. После раздачи — памятка с порядком ролей."}</span>
        </div>
        <Switch checked={aiHost} label="ИИ-ведущий" onCheckedChange={onAiHostChange} />
      </div>
      <div className={styles.row} data-disabled={aiHost}>
        <MicVocal aria-hidden="true" focusable="false" size={24} strokeWidth={1.8} />
        <div className={styles.copy}>
          <span className={styles.title}>Ведущий по жеребьёвке</span>
          <span className={styles.hint} id={hostHintId}>{aiHost
            ? "Доступно без ИИ-ведущего."
            : "Случайный ведущий из участников. Иначе выберите его заранее."}</span>
        </div>
        <Switch
          checked={hostByLot}
          disabled={aiHost}
          aria-describedby={hostHintId}
          label="Выбирать ведущего по жеребьёвке"
          onCheckedChange={onHostByLotChange}
        />
      </div>
      <div className={styles.row}>
        <Eye aria-hidden="true" focusable="false" size={24} strokeWidth={1.8} />
        <span className={styles.title}>Раскрывать роли</span>
        <Switch
          checked={revealRoles}
          label="Раскрывать роли выбывших игроков"
          onCheckedChange={onRevealRolesChange}
        />
      </div>
    </fieldset>
  );
}
